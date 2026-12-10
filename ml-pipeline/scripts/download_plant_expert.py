"""Download PlantExpertVQA images, split metadata and disease knowledge base."""
from importlib import import_module
from pathlib import Path, PurePosixPath
from shutil import copyfileobj
import zipfile

# This file lives in scripts/; the trainer and coverage audit both read from
# the ml-pipeline/data/plant_expert directory.
ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "data" / "plant_expert"
CACHE = ROOT / "data" / "hf_cache"


def safe_extract(archive: zipfile.ZipFile, destination: Path) -> None:
    """Extract files only within destination, including on Python < 3.12."""
    root = destination.resolve()
    for member in archive.infolist():
        normalized = member.filename.replace("\\", "/")
        relative = PurePosixPath(normalized)
        if relative.is_absolute() or not relative.parts or ".." in relative.parts or "" in relative.parts:
            raise ValueError(f"Unsafe path in dataset archive: {member.filename!r}")
        if relative.parts[0].endswith(":"):
            raise ValueError(f"Unsafe drive path in dataset archive: {member.filename!r}")
        output_path = root.joinpath(*relative.parts).resolve()
        if output_path != root and root not in output_path.parents:
            raise ValueError(f"Archive entry escapes the target folder: {member.filename!r}")
        if member.is_dir():
            output_path.mkdir(parents=True, exist_ok=True)
            continue
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with archive.open(member, "r") as source, output_path.open("wb") as target:
            copyfileobj(source, target)


def main() -> None:
    try:
        snapshot_download = getattr(import_module("huggingface_hub"), "snapshot_download")
    except ModuleNotFoundError as error:
        if error.name != "huggingface_hub":
            raise
        raise SystemExit("Install ml-pipeline/requirements-disease.txt before downloading the dataset.") from error

    TARGET.mkdir(parents=True, exist_ok=True)
    CACHE.mkdir(parents=True, exist_ok=True)
    print("This dataset is multi-GB; the source project recommends at least 25 GB free disk space.")
    print("Review dataset terms and constituent image licenses before reuse.")
    repo_dir = Path(snapshot_download(
        repo_id="SyedNazmusSakib/PlantExpertVQA",
        repo_type="dataset",
        local_dir=str(CACHE),
        allow_patterns=["images_part*.zip", "data/*.csv", "data/*.json", "disease_kb/**"],
    ))

    for part in sorted(repo_dir.glob("images_part*.zip")):
        print(f"Extracting {part.name} ...")
        with zipfile.ZipFile(part) as archive:
            safe_extract(archive, TARGET)

    for folder in ("data", "disease_kb"):
        source = repo_dir / folder
        destination = TARGET / folder
        if source.exists() and source.resolve() != destination.resolve():
            import shutil
            if destination.exists():
                shutil.rmtree(destination)
            shutil.copytree(source, destination)

    print("Dataset files downloaded and extracted to:", TARGET)
    print("Next: python scripts/audit_disease_coverage.py")


if __name__ == "__main__":
    main()
