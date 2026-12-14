"""Read-only training readiness and experiment report endpoints."""
from functools import lru_cache
from pathlib import Path
import json
import pandas as pd
from fastapi import APIRouter

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "plant_expert"
MODEL_DIR = ROOT / "models"
SMARTCROP = ["apple","banana","blackgram","chickpea","coconut","coffee","cotton","grapes","jute","kidneybeans","lentil","maize","mango","mothbeans","mungbean","muskmelon","orange","papaya","pigeonpeas","pomegranate","rice","watermelon"]
ALIASES = {"corn":"maize","cornmaize":"maize","grape":"grapes","citrus":"orange","kidneybean":"kidneybeans","pigeonpea":"pigeonpeas","mothbean":"mothbeans"}
def canonical(value):
    import re
    key = re.sub(r"[^a-z0-9]+", "", str(value).lower())
    return ALIASES.get(key, key)

router = APIRouter(prefix="/training", tags=["Disease Model Training"])


@lru_cache(maxsize=6)
def _summarize_split(path_str: str, mtime_ns: int, size: int, is_train: bool):
    """Read only crop/disease/image_path columns and cache by file mtime+size."""
    needed = {"crop", "disease", "image_path"}
    frame = pd.read_csv(path_str, usecols=lambda col: col in needed)
    if {"crop", "disease"}.issubset(frame.columns):
        frame["crop_key"] = frame.crop.map(canonical)
        frame["label"] = frame.crop_key.astype(str) + "__" + frame.disease.astype(str)
        frame = frame[frame.crop_key.isin(SMARTCROP)]
        summary = {
            "available": True,
            "images": int(frame.image_path.nunique()) if "image_path" in frame else len(frame),
            "classes": int(frame.label.nunique()),
        }
        crops = tuple(sorted(frame.crop_key.unique())) if is_train else ()
        return summary, crops
    return {"available": True, "images": 0, "classes": 0, "error": "Missing crop/disease columns"}, ()


@router.get("/status")
def training_status():
    splits = {}
    crops = set()
    for split, filename in [("train","train.csv"),("validation","val.csv"),("test","test.csv")]:
        path = DATA / "data" / filename
        if not path.exists():
            splits[split] = {"available": False, "images": 0, "classes": 0}
            continue
        try:
            stat = path.stat()
            summary, train_crops = _summarize_split(str(path), stat.st_mtime_ns, stat.st_size, split == "train")
            splits[split] = summary
            if split == "train" and train_crops:
                crops = set(train_crops)
        except Exception as exc:
            splits[split] = {"available": True, "images": 0, "classes": 0, "error": str(exc)}
    report_path = MODEL_DIR / "disease_test_report.json"
    report = None
    if report_path.exists():
        try:
            report = json.loads(report_path.read_text(encoding="utf-8"))
        except Exception:
            report = None

    # Railway deployments may contain the saved report but omit the large CSV manifests.
    # Use report counts for display while keeping dataset_ready tied to real CSV splits.
    experiment = report.get("experiment") if isinstance(report, dict) else None
    if isinstance(experiment, dict):
        report_split_counts = {
            "train": experiment.get("train_images", 0),
            "validation": experiment.get("validation_images", 0),
            "test": experiment.get("test_images", 0),
        }
        for split, image_count in report_split_counts.items():
            if not splits[split]["available"] and image_count:
                splits[split] = {
                    "available": False,
                    "images": int(image_count),
                    "classes": int(experiment.get("class_count", 0)),
                    "source": "training_report",
                }

    coverage_source = "dataset_csv" if crops else "none"
    if not crops and report and isinstance(report.get("experiment"), dict):
        reported_crops = report["experiment"].get("supported_crops") or []
        if reported_crops:
            crops = {canonical(c) for c in reported_crops if canonical(c) in SMARTCROP}
            coverage_source = "training_report"

    missing = sorted(set(SMARTCROP) - crops)
    return {
        "dataset_ready": all(splits[name]["available"] and splits[name]["images"] > 0 for name in ("train","validation","test")),
        "splits": splits, "supported_crops": sorted(crops), "missing_crops": missing,
        "crop_coverage_count": len(crops), "total_smartcrop_crops": 22,
        "coverage_source": coverage_source,
        "training_report": report,
        "checkpoint_exists": (MODEL_DIR / "plant_disease_efficientnet_b0.pth").exists(),
    }
