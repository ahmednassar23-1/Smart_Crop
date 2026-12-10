# ملف مذاكرة الشخص الرابع
## Image Classification والبيانات والتدريب

## الهدف الرئيسي

مسؤوليتك هي فهم دورة حياة نموذج الأمراض من dataset إلى preprocessing ثم التدريب والتقييم ثم inference، مع تحديد المحاصيل المدعومة فعليًا وعدم تقديم ادعاءات أكبر من البيانات.

## الملفات المطلوب مذاكرتها

### Dataset pipeline

- `ml-pipeline/scripts/download_plant_expert.py`
- `ml-pipeline/scripts/audit_disease_coverage.py`
- `ml-pipeline/data/plant_expert/`
- `ml-pipeline/data/hf_cache/` ككاش فقط وليس كملف تسليم
- `ml-pipeline/disease_coverage_audit.csv`
- `DATASET-RESEARCH.md`

### Training

- `ml-pipeline/scripts/train_disease_model.py`
- `ml-pipeline/scripts/run_disease_experiments.py`
- `ml-pipeline/requirements-disease.txt`
- `ml-pipeline/train_disease_windows.bat`

### Models and reports

- `ml-pipeline/models/plant_disease_efficientnet_b0.pth`
- `ml-pipeline/models/plant_disease_model_config.json`
- `ml-pipeline/models/disease_class_names.json`
- `ml-pipeline/models/disease_test_report.json`
- `ml-pipeline/models/disease_training_history.csv`

### Backend inference

- `ml-pipeline/backend/disease_service.py`
- `ml-pipeline/backend/disease_routes.py`
- `ml-pipeline/backend/training_routes.py`

### Frontend disease interface

- `ml-pipeline/frontend/src/components/DiseaseDetection.jsx`
- `ml-pipeline/frontend/src/components/TrainingLab.jsx`
- `ml-pipeline/frontend/src/services/api.js`

## ما يجب فهمه

1. كيف يتم تنزيل PlantExpertVQA وفك الملفات بطريقة تمنع path traversal.
2. الفرق بين image rows وQA rows.
3. كيف يعمل canonical crop وaliases.
4. كيف ينشئ التدريب label بصيغة `crop__condition`.
5. كيف يتم حل مسار الصورة والتأكد من وجودها.
6. كيف تعمل transforms: resize، augmentation، normalization.
7. لماذا يتم استخدام pretrained EfficientNet-B0 أو MobileNetV3.
8. كيف تعمل class weights وearly stopping وReduceLROnPlateau.
9. كيف يتم اختيار checkpoint حسب validation macro-F1.
10. كيف يحسب التقرير accuracy وmacro-F1 وclassification report وconfusion matrix.
11. كيف يتم تحميل model/config/labels معًا في `disease_service.py`.
12. كيف يعمل top-3 وconfidence threshold و`needs_review`.
13. كيف يبحث النظام عن knowledge card منفصلة عن التصنيف.

## الحالة الحالية التي يجب حفظها

التقرير الموجود يثبت:

- 52 disease classes.
- 1895 train images.
- 259 validation images.
- 505 test images.
- Accuracy تقريبًا 82.18%.
- Macro-F1 تقريبًا 64.45%.
- تغطية 8 من 22 محصولًا فقط.
- المحاصيل المدعومة: apple، cotton، grapes، maize، mango، orange، papaya، rice.
- 14 محصولًا مفقودًا من تغطية التدريب.

لذلك لا يجوز القول إن النموذج يدعم 22 محصولًا أو أنه تشخيص ميداني جاهز.

## المهام العملية قبل التسليم

- تشغيل coverage audit وحفظ CSV النهائي.
- مراجعة license/attribution لكل مصدر.
- فحص exact duplicates وnear duplicates.
- التحقق من عدم وجود صور لنفس النبات في أكثر من split.
- عرض class-wise precision/recall/F1.
- تحديد الفئات ذات support قليل أو F1 منخفض.
- التأكد من تطابق checkpoint مع config وعدد labels.
- اختبار confidence threshold.
- اختبار crop غير مدعوم والتأكد من abstention أو رسالة واضحة.
- الفصل بين condition classification وبين cause/treatment knowledge base.
- كتابة Model Card تحتوي على dataset وarchitecture وmetrics والقيود.

## أسئلة يجب أن تجيب عنها

1. لماذا لا تكفي accuracy لتقييم نموذج الأمراض؟
2. ما معنى Macro-F1 في حالة class imbalance؟
3. ما الفرق بين validation وtest؟
4. لماذا قد تكون نتيجة 82% مضللة؟
5. ما هو data leakage في صور الأوراق؟
6. لماذا PlantVillage لا يمثل دائمًا صور الحقل؟
7. ماذا يحدث عند عدم وجود knowledge card؟
8. لماذا لا ينبغي للنموذج أن يقترح مبيدًا تلقائيًا؟
9. متى نستخدم abstention؟
10. ما الفرق بين model confidence وcalibrated probability؟

## مخرجاتك النهائية

- coverage audit CSV.
- Model Card.
- تقرير metrics شامل.
- جدول المحاصيل المدعومة والمفقودة.
- وصف preprocessing والتدريب.
- اختبار inference لصور صحيحة وغير صالحة ومنخفضة الثقة.
- توصية واضحة هل النموذج جاهز للعرض فقط أم جاهز لتجربة محدودة.
