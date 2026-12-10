"""Optional image-classification service for SmartCrop Plant Disease Detection."""
from __future__ import annotations
import json, os, re
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_PATH = BASE_DIR / "models" / "plant_disease_efficientnet_b0.pth"
CONFIG_PATH = BASE_DIR / "models" / "plant_disease_model_config.json"
LABELS_PATH = BASE_DIR / "models" / "disease_class_names.json"
KB_DIR = BASE_DIR / "data" / "plant_expert" / "disease_kb"
DEVICE = "cpu"
_model = None
_classes: list[str] = []
_transform = None
_torch = None

try:
    import torch
    from torch import nn
    from torchvision import models, transforms
    from PIL import Image
    _torch = torch
    DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
    _transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
    ])
    if MODEL_PATH.exists() and LABELS_PATH.exists():
        _classes = json.loads(LABELS_PATH.read_text(encoding="utf-8"))
        config = json.loads(CONFIG_PATH.read_text(encoding="utf-8")) if CONFIG_PATH.exists() else {"architecture": "efficientnet_b0", "image_size": 224}
        architecture = config.get("architecture", "efficientnet_b0")
        if architecture == "mobilenet_v3_small":
            _model = models.mobilenet_v3_small(weights=None)
            _model.classifier[3] = nn.Linear(_model.classifier[3].in_features, len(_classes))
        else:
            _model = models.efficientnet_b0(weights=None)
            _model.classifier[1] = nn.Linear(_model.classifier[1].in_features, len(_classes))
        _transform = transforms.Compose([
            transforms.Resize((int(config.get("image_size", 224)), int(config.get("image_size", 224)))),
            transforms.ToTensor(),
            transforms.Normalize(config.get("normalization_mean", [0.485, 0.456, 0.406]),
                                 config.get("normalization_std", [0.229, 0.224, 0.225])),
        ])
        _model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE, weights_only=True))
        _model.to(DEVICE).eval()
except Exception as exc:  # Keep crop recommendation API available if torch/model is absent.
    _model = None
    _LOAD_ERROR = str(exc)
else:
    _LOAD_ERROR = None


def model_status() -> dict[str, Any]:
    supported = sorted({label.split("__", 1)[0] for label in _classes if "__" in label})
    architecture = "EfficientNet-B0"
    if CONFIG_PATH.exists():
        try:
            architecture = json.loads(CONFIG_PATH.read_text(encoding="utf-8")).get("architecture", "efficientnet_b0").replace("_", " ").title()
        except Exception:
            pass
    return {
        "model_loaded": _model is not None,
        "model_type": architecture if _model is not None else None,
        "classes_count": len(_classes),
        "supported_crops": supported,
        "device": DEVICE,
        "message": "Model ready" if _model is not None else "Disease model is not trained/installed yet. Run scripts/train_disease_model.py after downloading and auditing images.",
    }


def predict_image(image):
    if _model is None:
        raise RuntimeError("Disease model is not ready. Download the dataset and train the model first.")
    tensor = _transform(image.convert("RGB")).unsqueeze(0).to(DEVICE)
    with _torch.no_grad():
        probs = _torch.softmax(_model(tensor), dim=1)[0]
        scores, indices = _torch.topk(probs, k=min(3, len(_classes)))
    idx = int(indices[0])
    score = scores[0]
    label = _classes[idx]
    crop, _, condition = label.partition("__")
    top_predictions = []
    for confidence_value, class_index in zip(scores.tolist(), indices.tolist()):
        class_label = _classes[int(class_index)]
        class_crop, _, class_condition = class_label.partition("__")
        top_predictions.append({
            "crop": class_crop, "condition": class_condition,
            "class_label": class_label, "confidence": round(float(confidence_value), 4)
        })
    threshold = float(os.getenv("DISEASE_MIN_CONFIDENCE", "0.55"))
    confidence = float(score)
    return {
        "crop": crop,
        "condition": condition,
        "class_label": label,
        "confidence": round(confidence, 4),
        "needs_review": confidence < threshold,
        "confidence_threshold": threshold,
        "top_predictions": top_predictions,
        "disclaimer": "The model score is not a calibrated probability or a confirmed field diagnosis. Confirm uncertain results with an agricultural specialist.",
    }


def _norm(value: Any) -> str:
    return re.sub(r"[^a-z0-9]+", "", str(value or "").lower())


def _walk_find(obj: Any, wanted: set[str]) -> Any:
    if isinstance(obj, dict):
        for key, value in obj.items():
            if _norm(key) in wanted and value not in (None, "", [], {}):
                return value
        for value in obj.values():
            found = _walk_find(value, wanted)
            if found not in (None, "", [], {}):
                return found
    elif isinstance(obj, list):
        for value in obj:
            found = _walk_find(value, wanted)
            if found not in (None, "", [], {}):
                return found
    return None


def disease_knowledge(crop: str, condition: str) -> dict[str, Any] | None:
    """Find a matching KB card if the official PlantExpertVQA KB was downloaded."""
    if not KB_DIR.exists():
        return None
    crop_key, condition_key = _norm(crop), _norm(condition)
    candidates = list(KB_DIR.rglob("*.json"))
    for path in candidates:
        stem = _norm(path.stem)
        parent = _norm(path.parent.name)
        if condition_key in stem and (crop_key in parent or crop_key in stem):
            try:
                card = json.loads(path.read_text(encoding="utf-8"))
                return _format_card(card)
            except Exception:
                continue
    all_cards = KB_DIR / "all_cards.jsonl"
    if all_cards.exists():
        try:
            with all_cards.open(encoding="utf-8") as f:
                for line in f:
                    if not line.strip():
                        continue
                    card = json.loads(line)
                    blob = _norm(json.dumps(card, ensure_ascii=False))
                    if crop_key in blob and condition_key in blob:
                        return _format_card(card)
        except Exception:
            return None
    return None


def _format_card(card: dict[str, Any]) -> dict[str, Any]:
    return {
        "cause": _walk_find(card, {"cause", "pathogen", "causalagent", "etiology", "pathogentaxonomy"}),
        "symptoms": _walk_find(card, {"symptoms", "visualsymptoms", "symptomdescription", "visualattributes"}),
        "transmission": _walk_find(card, {"transmission", "transmissionpathways", "spread"}),
        "risk_factors": _walk_find(card, {"riskfactors", "environmentalriskfactors", "favorableconditions"}),
        "treatment": _walk_find(card, {"treatment", "management", "managementstrategies", "control"}),
        "prevention": _walk_find(card, {"prevention", "preventivemeasures"}),
        "source_card": card,
    }
