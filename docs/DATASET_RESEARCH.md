# Plant disease image data for SmartCrop AI

**Fastest path for this project: use the PlantExpertVQA workflow already present in the uploaded code, then verify its crop coverage and image-level rights before training.** The archive includes a dataset downloader, coverage audit, and disease classifier trainer under `ml-pipeline/scripts/`. The project documentation reports 150,841 unique images, 38 crops, 89 conditions, and a disease-knowledge resource. The current Hugging Face preview shows roughly 765,000 question–answer rows, which are annotations, not extra photos. Check the downloaded release and manifest for the precise class inventory and image provenance [8] [9].

For a smaller, well-known baseline, PlantVillage’s TensorFlow Datasets 1.0.2 catalog contains 54,303 images in 38 crop–disease/healthy classes. These are predominantly controlled single-leaf images, so use them to build the image pipeline, not to claim field readiness. TFDS publishes one train split, so preserve a genuinely independent field evaluation set [1] [2]. Different PlantVillage releases must not be conflated: the original paper/repository reports 54,306, while the linked Mendeley dataset contains 61,486 augmented images [2] [3]. Rights are version-specific. The paper’s article license and the TFDS page’s documentation license do not automatically license the underlying photos [1] [2].

For out-of-lab appearance, PlantDoc is a small complement: its paper reports 2,598 original images from 13 species and 27 total disease/healthy classes. Its 9,216 leaf crops/boxes are not additional independent photographs. The images were gathered from web search, so varied backgrounds do not mean every image was taken in a field. The authors’ repositories state CC BY 4.0; verify the rights and attribution for constituent photographs before redistribution or commercial use [4] [5].

Plant Pathology 2020 provides a separate, narrow orchard check: a final 3,644-image apple set with four categories after duplicate removal. It was captured in a Cornell research orchard under varied field conditions. Kaggle’s competition rules limit the dataset to competition and academic-research use; an open-access research paper does not create blanket reuse rights for the photos [6] [7].

IP102 should not be used as plant-leaf-disease data. It contains 75,222 insect images across 102 pest classes and can support a separate pest-recognition feature. Its project README describes free academic use and asks users to contact the authors for other uses [10] [11].

## Recommended sequence

1. Download PlantExpertVQA with the included script, inspect its version and item-level provenance, then run the project’s audit against the 22 SmartCrop target crops. Do not assume the broad source count means complete coverage for every SmartCrop crop or disease.
2. Train a bounded image-classification baseline on approved classes. Remove exact and near duplicates and keep related images from the same plant, leaf, source, location, or capture session in one split. Report class-wise recall and macro-F1.
3. Evaluate separately on PlantDoc and, for apples, Plant Pathology 2020. Reserve independently collected regional field images for the deployment-relevant test. Only connect disease inference after field validation and confidence/abstention checks.

Disease cause and treatment require a separate, cited agronomy knowledge base. A photo dataset alone does not supply a reliable treatment recommendation. Match guidance to crop, pathogen, region, season, and current product registrations; abstain where the evidence is missing. Confirm a suspected diagnosis with local extension or plant-pathology expertise.

## References

[1]: https://www.tensorflow.org/datasets/catalog/plant_village "TensorFlow Datasets PlantVillage catalog"
[2]: https://www.frontiersin.org/journals/plant-science/articles/10.3389/fpls.2016.01419/full "Using Deep Learning for Image-Based Plant Disease Detection"
[3]: https://data.mendeley.com/datasets/tywbtsjrjv/1 "Plant leaf disease dataset on Mendeley Data"
[4]: https://arxiv.org/abs/1911.10317 "PlantDoc: A Dataset for Visual Plant Disease Detection"
[5]: https://github.com/pratikkayal/PlantDoc-Object-Detection-Dataset "PlantDoc object-detection repository"
[6]: https://pmc.ncbi.nlm.nih.gov/articles/PMC7526434/ "The Plant Pathology Challenge 2020 data set to classify foliar disease of apples"
[7]: https://www.kaggle.com/competitions/plant-pathology-2020-fgvc7/rules "Plant Pathology 2020 competition rules"
[8]: https://huggingface.co/datasets/SyedNazmusSakib/PlantExpertVQA "PlantExpertVQA dataset card"
[9]: https://www.nature.com/articles/s41597-026-07779-y "PlantExpertVQA research article"
[10]: https://openaccess.thecvf.com/content_CVPR_2019/html/Wu_IP102_A_Large-Scale_Benchmark_Dataset_for_Insect_Pest_Recognition_CVPR_2019_paper.html "IP102 CVPR 2019 paper"
[11]: https://github.com/xpwu95/IP102 "IP102 project repository"
