"""Run both supported image architectures and preserve separate experiment artifacts."""
from __future__ import annotations
import argparse, json, shutil, subprocess, sys
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
MODEL_DIR = ROOT / "models"
TRAINER = ROOT / "scripts" / "train_disease_model.py"

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--epochs", type=int, default=15)
    parser.add_argument("--batch-size", type=int, default=24)
    parser.add_argument("--patience", type=int, default=4)
    parser.add_argument("--learning-rate", type=float, default=0.0001)
    parser.add_argument("--no-pretrained", action="store_true")
    args = parser.parse_args()
    MODEL_DIR.mkdir(exist_ok=True)
    results = []
    for architecture in ("efficientnet_b0", "mobilenet_v3_small"):
        command = [
            sys.executable, str(TRAINER), "--architecture", architecture,
            "--epochs", str(args.epochs), "--batch-size", str(args.batch_size),
            "--patience", str(args.patience), "--learning-rate", str(args.learning_rate),
        ]
        if args.no_pretrained:
            command.append("--no-pretrained")
        print("\n" + "=" * 76 + f"\nRunning {architecture}\n" + "=" * 76, flush=True)
        subprocess.run(command, cwd=ROOT, check=True)
        checkpoint = MODEL_DIR / "plant_disease_efficientnet_b0.pth"
        report_path = MODEL_DIR / "disease_test_report.json"
        config_path = MODEL_DIR / "plant_disease_model_config.json"
        labels_path = MODEL_DIR / "disease_class_names.json"
        report = json.loads(report_path.read_text(encoding="utf-8"))
        experiment = report["experiment"]
        test = report["test"]
        best_val_f1 = max((row["validation_macro_f1"] for row in report["history"]), default=0)
        suffix = architecture
        shutil.copy2(checkpoint, MODEL_DIR / f"plant_disease_{suffix}.pth")
        shutil.copy2(report_path, MODEL_DIR / f"disease_report_{suffix}.json")
        shutil.copy2(config_path, MODEL_DIR / f"disease_config_{suffix}.json")
        shutil.copy2(labels_path, MODEL_DIR / f"disease_labels_{suffix}.json")
        results.append({
            "architecture": architecture,
            "best_validation_macro_f1": best_val_f1,
            "test_accuracy": test["accuracy"],
            "test_macro_f1": test["macro_f1"],
            "test_samples": test["sample_count"],
            "classes": experiment["class_count"],
            "epochs_completed": experiment["epochs_completed"],
        })

    comparison = pd.DataFrame(results).sort_values(
        ["best_validation_macro_f1", "test_macro_f1"], ascending=False
    )
    comparison.to_csv(MODEL_DIR / "disease_experiment_comparison.csv", index=False)
    winner = comparison.iloc[0]["architecture"]
    # Restore the validation-selected winning model to the stable paths consumed by the API.
    shutil.copy2(MODEL_DIR / f"plant_disease_{winner}.pth", MODEL_DIR / "plant_disease_efficientnet_b0.pth")
    shutil.copy2(MODEL_DIR / f"disease_config_{winner}.json", MODEL_DIR / "plant_disease_model_config.json")
    shutil.copy2(MODEL_DIR / f"disease_labels_{winner}.json", MODEL_DIR / "disease_class_names.json")
    shutil.copy2(MODEL_DIR / f"disease_report_{winner}.json", MODEL_DIR / "disease_test_report.json")
    print("\nExperiment comparison:\n", comparison.to_string(index=False))
    print(f"\nSelected model by validation macro-F1: {winner}")
    print("Comparison saved to models/disease_experiment_comparison.csv")

if __name__ == "__main__":
    main()
