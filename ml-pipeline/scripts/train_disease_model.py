"""Train and evaluate plant-disease image classifiers for SmartCrop AI.

Expected dataset layout (created by download_plant_expert.py):
data/plant_expert/data/{train.csv,val.csv,test.csv}
Each CSV must contain crop,disease,image_path.
"""
from __future__ import annotations
import argparse, json, random, re, time
from pathlib import Path

import numpy as np
import pandas as pd
import torch
from torch import nn
from torch.utils.data import Dataset, DataLoader
from torchvision import models, transforms
from PIL import Image, ImageFile
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score

ImageFile.LOAD_TRUNCATED_IMAGES = True
ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "plant_expert"
MODEL_DIR = ROOT / "models"
SMARTCROP = {"apple","banana","blackgram","chickpea","coconut","coffee","cotton","grapes","jute","kidneybeans","lentil","maize","mango","mothbeans","mungbean","muskmelon","orange","papaya","pigeonpeas","pomegranate","rice","watermelon"}
ALIASES = {"corn":"maize","cornmaize":"maize","grape":"grapes","citrus":"orange","kidneybean":"kidneybeans","pigeonpea":"pigeonpeas","mothbean":"mothbeans"}

def normalize(value):
    return re.sub(r"[^a-z0-9]+", "", str(value).lower())

def canonical_crop(value):
    key = normalize(value)
    return ALIASES.get(key, key)

def make_label(crop, disease):
    disease_key = re.sub(r"[^a-z0-9]+", "_", str(disease).lower()).strip("_")
    return f"{canonical_crop(crop)}__{disease_key}"

class PlantImageDataset(Dataset):
    def __init__(self, frame, transform, class_to_idx):
        self.frame = frame.reset_index(drop=True)
        self.transform = transform
        self.class_to_idx = class_to_idx

    def __len__(self):
        return len(self.frame)

    def __getitem__(self, index):
        row = self.frame.iloc[index]
        with Image.open(row.resolved_path) as image:
            image = image.convert("RGB")
        return self.transform(image), self.class_to_idx[row.label]

def build_model(architecture, class_count, pretrained=True):
    if architecture == "efficientnet_b0":
        weights = models.EfficientNet_B0_Weights.DEFAULT if pretrained else None
        model = models.efficientnet_b0(weights=weights)
        model.classifier[1] = nn.Linear(model.classifier[1].in_features, class_count)
    elif architecture == "mobilenet_v3_small":
        weights = models.MobileNet_V3_Small_Weights.DEFAULT if pretrained else None
        model = models.mobilenet_v3_small(weights=weights)
        model.classifier[3] = nn.Linear(model.classifier[3].in_features, class_count)
    else:
        raise ValueError(f"Unsupported architecture: {architecture}")
    return model

def resolve_image_path(value):
    raw = Path(str(value))
    if raw.is_absolute():
        return str(raw)
    candidates = [DATA / raw, DATA / "data" / raw, ROOT / raw]
    for candidate in candidates:
        if candidate.is_file():
            return str(candidate.resolve())
    return str(candidates[0].resolve())

def load_splits():
    splits = {}
    for key, filename in [("train", "train.csv"), ("validation", "val.csv"), ("test", "test.csv")]:
        path = DATA / "data" / filename
        if not path.exists():
            raise SystemExit(f"Missing {path}. Run: python scripts/download_plant_expert.py")
        frame = pd.read_csv(path)
        required = {"crop", "disease", "image_path"}
        if not required.issubset(frame.columns):
            raise SystemExit(f"{filename} must contain columns: {sorted(required)}")
        frame["canonical_crop"] = frame.crop.map(canonical_crop)
        frame = frame[frame.canonical_crop.isin(SMARTCROP)].copy()
        frame["label"] = [make_label(c, d) for c, d in zip(frame.crop, frame.disease)]
        frame["resolved_path"] = frame.image_path.map(resolve_image_path)
        frame = frame[frame.resolved_path.map(lambda value: Path(value).is_file())].copy()
        frame = frame.drop_duplicates(subset=["resolved_path"])
        splits[key] = frame
    return splits

def evaluate(model, loader, device, class_names):
    model.eval()
    truth, predictions = [], []
    with torch.inference_mode():
        for images, labels in loader:
            logits = model(images.to(device))
            predictions.extend(logits.argmax(1).cpu().tolist())
            truth.extend(labels.tolist())
    if not truth:
        return None
    return {
        "accuracy": float(accuracy_score(truth, predictions)),
        "macro_f1": float(f1_score(truth, predictions, average="macro", zero_division=0)),
        "classification_report": classification_report(
            truth, predictions, labels=list(range(len(class_names))),
            target_names=class_names, zero_division=0, output_dict=True
        ),
        "confusion_matrix": confusion_matrix(truth, predictions, labels=list(range(len(class_names)))).tolist(),
        "sample_count": len(truth),
    }

def main():
    parser = argparse.ArgumentParser(description="Train an image classifier and save validation/test experiment results.")
    parser.add_argument("--architecture", choices=["efficientnet_b0", "mobilenet_v3_small"], default="efficientnet_b0")
    parser.add_argument("--epochs", type=int, default=15)
    parser.add_argument("--batch-size", type=int, default=24)
    parser.add_argument("--learning-rate", type=float, default=0.0001)
    parser.add_argument("--patience", type=int, default=4)
    parser.add_argument("--image-size", type=int, default=224)
    parser.add_argument("--workers", type=int, default=0)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--no-pretrained", action="store_true", help="Train from random initialization (not recommended for small datasets).")
    parser.add_argument("--require-all-22", action="store_true")
    args = parser.parse_args()
    if args.epochs < 1 or args.batch_size < 1 or args.image_size < 64:
        raise SystemExit("epochs/batch-size must be positive and image-size must be >= 64.")

    random.seed(args.seed); np.random.seed(args.seed); torch.manual_seed(args.seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(args.seed)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    splits = load_splits()
    train, validation, test = splits["train"], splits["validation"], splits["test"]
    if train.empty:
        raise SystemExit("No supported SmartCrop images with existing files were found.")
    classes = sorted(train.label.unique().tolist())
    class_to_idx = {label: index for index, label in enumerate(classes)}
    for key in ("validation", "test"):
        splits[key] = splits[key][splits[key].label.isin(class_to_idx)].copy()
    validation, test = splits["validation"], splits["test"]
    found_crops = sorted({label.split("__", 1)[0] for label in classes})
    missing_crops = sorted(SMARTCROP - set(found_crops))
    if args.require_all_22 and missing_crops:
        raise SystemExit("Cannot train: missing SmartCrop crops: " + ", ".join(missing_crops))
    if validation.empty:
        raise SystemExit("Validation split is empty for the retained training classes.")
    if test.empty:
        raise SystemExit("Test split is empty for the retained training classes.")

    size = args.image_size
    train_transform = transforms.Compose([
        transforms.Resize((size, size)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomRotation(15),
        transforms.ColorJitter(brightness=0.15, contrast=0.15, saturation=0.12, hue=0.025),
        transforms.ToTensor(),
        transforms.Normalize([.485,.456,.406], [.229,.224,.225]),
    ])
    eval_transform = transforms.Compose([
        transforms.Resize((size, size)), transforms.ToTensor(),
        transforms.Normalize([.485,.456,.406], [.229,.224,.225]),
    ])
    train_loader = DataLoader(PlantImageDataset(train, train_transform, class_to_idx),
        batch_size=args.batch_size, shuffle=True, num_workers=args.workers,
        pin_memory=device.type == "cuda")
    val_loader = DataLoader(PlantImageDataset(validation, eval_transform, class_to_idx),
        batch_size=args.batch_size, shuffle=False, num_workers=args.workers,
        pin_memory=device.type == "cuda")
    test_loader = DataLoader(PlantImageDataset(test, eval_transform, class_to_idx),
        batch_size=args.batch_size, shuffle=False, num_workers=args.workers,
        pin_memory=device.type == "cuda")

    counts = train.label.value_counts()
    weights = torch.tensor([len(train) / (len(classes) * counts.get(name, 1)) for name in classes],
                           dtype=torch.float32, device=device)
    model = build_model(args.architecture, len(classes), pretrained=not args.no_pretrained).to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=args.learning_rate, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode="max", factor=0.5, patience=2)
    criterion = nn.CrossEntropyLoss(weight=weights)
    scaler = torch.cuda.amp.GradScaler(enabled=device.type == "cuda")
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    checkpoint = MODEL_DIR / "plant_disease_efficientnet_b0.pth"
    labels_path = MODEL_DIR / "disease_class_names.json"
    history, best_f1, stale = [], -1.0, 0
    start = time.time()
    print(f"Device: {device} | Architecture: {args.architecture} | Classes: {len(classes)}")
    print(f"Images: train={len(train)}, validation={len(validation)}, test={len(test)}")
    print(f"SmartCrop coverage: {len(found_crops)}/22 | Missing: {missing_crops or 'none'}")

    for epoch in range(1, args.epochs + 1):
        model.train()
        running_loss, correct, seen = 0.0, 0, 0
        for images, labels in train_loader:
            images, labels = images.to(device), labels.to(device)
            optimizer.zero_grad(set_to_none=True)
            with torch.autocast(device_type=device.type, enabled=device.type == "cuda"):
                logits = model(images)
                loss = criterion(logits, labels)
            scaler.scale(loss).backward()
            scaler.step(optimizer)
            scaler.update()
            running_loss += loss.item() * labels.size(0)
            correct += (logits.argmax(1) == labels).sum().item()
            seen += labels.size(0)

        val_metrics = evaluate(model, val_loader, device, classes)
        val_f1 = val_metrics["macro_f1"]
        scheduler.step(val_f1)
        row = {
            "epoch": epoch, "train_loss": running_loss / max(seen, 1),
            "train_accuracy": correct / max(seen, 1),
            "validation_accuracy": val_metrics["accuracy"],
            "validation_macro_f1": val_f1,
            "learning_rate": optimizer.param_groups[0]["lr"],
        }
        history.append(row)
        print("Epoch {epoch:02d}/{total} | loss={loss:.4f} | train_acc={train:.4f} | val_acc={val:.4f} | val_macro_f1={f1:.4f}".format(
            epoch=epoch, total=args.epochs, loss=row["train_loss"], train=row["train_accuracy"],
            val=row["validation_accuracy"], f1=val_f1))
        if val_f1 > best_f1:
            best_f1, stale = val_f1, 0
            torch.save(model.state_dict(), checkpoint)
            labels_path.write_text(json.dumps(classes, indent=2), encoding="utf-8")
            (MODEL_DIR / "plant_disease_model_config.json").write_text(json.dumps({
                "architecture": args.architecture, "image_size": size, "classes": len(classes),
                "normalization_mean": [.485,.456,.406], "normalization_std": [.229,.224,.225],
            }, indent=2), encoding="utf-8")
        else:
            stale += 1
            if stale >= args.patience:
                print(f"Early stopping: validation macro-F1 did not improve for {args.patience} epochs.")
                break

    # Test set is evaluated once, after selecting the checkpoint by validation macro-F1.
    best_model = build_model(args.architecture, len(classes), pretrained=False).to(device)
    best_model.load_state_dict(torch.load(checkpoint, map_location=device, weights_only=True))
    test_metrics = evaluate(best_model, test_loader, device, classes)
    report = {
        "experiment": {
            "architecture": args.architecture, "epochs_requested": args.epochs,
            "epochs_completed": len(history), "batch_size": args.batch_size,
            "learning_rate": args.learning_rate, "seed": args.seed, "device": str(device),
            "pretrained": not args.no_pretrained, "image_size": size,
            "train_images": len(train), "validation_images": len(validation),
            "test_images": len(test), "class_count": len(classes),
            "supported_crops": found_crops, "missing_crops": missing_crops,
            "elapsed_seconds": round(time.time() - start, 2),
        },
        "history": history, "test": test_metrics,
    }
    (MODEL_DIR / "disease_test_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    pd.DataFrame(history).to_csv(MODEL_DIR / "disease_training_history.csv", index=False)
    print(f"\nTest accuracy: {test_metrics['accuracy']:.4f} | Test macro-F1: {test_metrics['macro_f1']:.4f}")
    print(f"Saved checkpoint: {checkpoint}")
    print(f"Saved experiment report: {MODEL_DIR / 'disease_test_report.json'}")
    print("Reminder: image-level splits may still leak near-duplicate plants/source backgrounds. Validate with plant/source-grouped splits before claiming field generalization.")

if __name__ == "__main__":
    main()
