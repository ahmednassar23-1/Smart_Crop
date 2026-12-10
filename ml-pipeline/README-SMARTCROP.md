# Imported SmartCrop ML workflow

This directory preserves the Python/FastAPI API, React components, notebooks, crop model artifact, training scripts, and READMEs from the supplied `SmartCrop_AI_Professional_Complete.zip`. It is the retained ML implementation reference alongside the redesigned project workspace.

The disease-data route is already present: `scripts/download_plant_expert.py` retrieves PlantExpertVQA files; `scripts/audit_disease_coverage.py` checks how its crop labels overlap the SmartCrop target crops; and `scripts/train_disease_model.py` fits a PyTorch image classifier once the images exist. The trained plant-disease weights were not in the archive, so the redesigned website correctly abstains rather than inventing an image diagnosis.

The fastest first experiment is therefore the existing PlantExpertVQA path. Its published project documentation reports 150,841 distinct images and a broad crop/disease knowledge resource; the dataset viewer’s many Q&A rows must not be mistaken for unique photos. Downloads are multi-GB. Audit actual coverage and source-image reuse rights before training or distribution. PlantVillage is a useful controlled baseline; PlantDoc and Plant Pathology 2020 can probe less-controlled conditions. IP102 is an insect-pest dataset, not leaf-disease imagery.

See the original `README.md` and `README_AR.md` here for the original FastAPI, React, dataset, training, and API instructions. From the redesigned project root, see the top-level `README.md` for the shortest supported command path.
