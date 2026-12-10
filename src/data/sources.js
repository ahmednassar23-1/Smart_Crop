export const seedSources = [
  {
    id: 'plantexpertvqa', name: 'PlantExpertVQA', kind: 'IMAGE + QA + DISEASE KNOWLEDGE BASE', role: 'ALREADY WIRED IN PROJECT', roleKey: 'benchmark',
    scope: '150,841 distinct images · 38 crops · 89 conditions',
    description: 'The fastest dataset path with your uploaded project: its existing Python workflow has a PlantExpertVQA downloader, a crop-coverage audit, and a PyTorch disease trainer. The Hugging Face card shows 765k question–answer rows; the cited paper reports 150,841 distinct images. Rows are annotations, not extra photos. Check the actual manifest and supported crop coverage after download.',
    bestFor: 'Start here to exercise your existing 22-crop coverage audit and disease-training workflow; consider the included knowledge base as a separately reviewed reference.',
    license: 'Dataset card declares CC BY 4.0, but image sources have varying rights, including CC BY-NC. Verify per-image/source provenance and attribution before redistribution or commercial use.',
    limit: 'Several-GB download; mixed lab/field sources; broad crop counts do not prove every SmartCrop disease class is covered or every treatment is region-appropriate.',
    url: 'https://huggingface.co/datasets/SyedNazmusSakib/PlantExpertVQA', paper: 'https://www.nature.com/articles/s41597-026-07779-y', ingestion: 'DOWNLOAD + RIGHTS REVIEW'
  },
  {
    id: 'plantvillage-tfds', name: 'PlantVillage · TFDS v1.0.2', kind: 'LEAF CLASSIFICATION · CONTROLLED', role: 'BASELINE', roleKey: 'benchmark',
    scope: '54,303 images · 38 classes · 14 crops',
    description: 'A strong first benchmark for building the image-classification pipeline. This TensorFlow Datasets release contains 54,303 unaugmented images in 38 crop–disease/healthy categories. The original photos were captured in controlled conditions with mostly homogeneous backgrounds, so high benchmark scores do not imply field reliability.',
    bestFor: 'Reproducible leaf-image baseline and label pipeline; use the exact TFDS version and report class-wise metrics.',
    license: 'Review the exact TFDS/Mendeley data version and image rights. Open-access wording and the paper’s article license do not establish image reuse rights.',
    limit: 'Controlled backgrounds; TFDS exposes a single train split. Reserve independent, local field photos for a meaningful test.',
    url: 'https://www.tensorflow.org/datasets/catalog/plant_village', paper: 'https://www.frontiersin.org/journals/plant-science/articles/10.3389/fpls.2016.01419/full', ingestion: 'NOT DOWNLOADED'
  },
  {
    id: 'plantdoc', name: 'PlantDoc', kind: 'LEAF CLASSIFICATION + DETECTION · WEB-SOURCED', role: 'FIELD-LIKE COMPLEMENT', roleKey: 'field',
    scope: '2,598 full images · 13 species · 27 classes',
    description: 'A smaller, more visually varied set of internet-sourced images with natural backgrounds and non-uniform lighting. The paper distinguishes 2,598 source images from 9,216 leaf crops/boxes—those crops are not additional independent photographs. “Field-like” does not mean every image was verified as field-captured.',
    bestFor: 'A secondary cross-domain check and a modest leaf-localization experiment; keep source-image groups together.',
    license: 'The authors’ GitHub repositories state CC BY 4.0; the photos were web-scraped, so verify rights for the underlying images before redistribution or commercial use.',
    limit: 'Small and noisy; visually similar labels and web provenance need review. It is not an expert field survey.',
    url: 'https://github.com/pratikkayal/PlantDoc-Object-Detection-Dataset', paper: 'https://arxiv.org/abs/1911.10317', ingestion: 'NOT DOWNLOADED'
  },
  {
    id: 'plant-pathology-2020', name: 'Plant Pathology 2020 · FGVC7', kind: 'APPLE LEAF CLASSIFICATION · ORCHARD', role: 'FIELD VALIDATION', roleKey: 'field',
    scope: '3,644 final images · apple · 4 categories',
    description: 'The study describes 3,651 manually captured symptom photos from a Cornell AgriTech research orchard; after removing seven duplicates it reports 3,644 final images. Four labels cover healthy, apple scab, cedar apple rust, and complex symptoms. Photos include varied cultivar, lighting, surface, and angle conditions.',
    bestFor: 'A narrow real-orchard check for apple disease recognition; report results separately from broader crop datasets.',
    license: 'Access through Kaggle competition rules, which state Competition and Academic Research use. Do not treat the paper’s article license as a standalone image license.',
    limit: 'Apple-only and four labels; complex disease symptoms are difficult. Not evidence of general crop coverage.',
    url: 'https://www.kaggle.com/competitions/plant-pathology-2020-fgvc7/data', paper: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7526434/', ingestion: 'RULES REVIEW REQUIRED'
  },
  {
    id: 'ip102', name: 'IP102', kind: 'INSECT-PEST RECOGNITION · NOT LEAF DISEASE', role: 'PEST MODULE ONLY', roleKey: 'complement',
    scope: '75,222 images · 102 insect-pest classes',
    description: 'A large, long-tailed collection of insect images from web and specialist sources. This is for insect-pest recognition, not for diagnosing fungal, bacterial, or viral leaf symptoms. Keep it as a separate pest feature if your use case needs it.',
    bestFor: 'A complementary pest-recognition experiment, scoped explicitly to insects and validated on local field photos.',
    license: 'The project README says free for academic use and asks users to contact the authors for other uses. Verify image-level rights before reuse.',
    limit: 'Highly imbalanced classes and different visual targets; must not be mixed into a leaf-disease classifier as if it were disease data.',
    url: 'https://github.com/xpwu95/IP102', paper: 'https://openaccess.thecvf.com/content_CVPR_2019/html/Wu_IP102_A_Large-Scale_Benchmark_Dataset_for_Insect_Pest_Recognition_CVPR_2019_paper.html', ingestion: 'SCOPE + RIGHTS REVIEW'
  },
];
