# تقرير قراءة مشروع SmartCrop AI وتقسيم العمل على خمسة أشخاص

**تاريخ القراءة:** 2026-12-05  
**نطاق القراءة:** ملفات المصدر والإعدادات والوثائق والسكربتات والنماذج الموجودة فعليًا داخل المشروع، مع استبعاد التبعيات المولدة مثل `.venv` و`node_modules` و`__pycache__` والبيانات/الكاش الضخمة من القراءة التفصيلية.

## 1. الملخص التنفيذي

المشروع عبارة عن نظام SmartCrop AI يجمع بين:

1. توصية المحصول اعتمادًا على سبع خصائص للتربة والمناخ: `N`, `P`, `K`, `temperature`, `humidity`, `ph`, `rainfall`.
2. تصنيف صور أوراق النباتات والأمراض باستخدام PyTorch/EfficientNet أو MobileNet.
3. واجهات React وتجارب مقارنة النماذج وشرح التنبؤ وسجل التنبؤات وإدارة السيناريوهات.
4. كتالوج لمصادر البيانات وخطة لإدارة الحقوق والتقسيم والتقييم الميداني.

**أهم نتيجة في القراءة:** توجد حاليًا معماريتان متوازيتان:

- **المسار الجذري الحالي:** واجهة `src/` مع Vite وخادم Node في `server/`. هذا المسار يعرض توصية المحاصيل محليًا من `public/crop-model.json`، ويعرض شاشة الصور كـ preview فقط دون تشخيص.
- **مسار ML المتكامل:** داخل `ml-pipeline/`، ويحتوي على FastAPI في `ml-pipeline/backend/` وواجهة React ثانية في `ml-pipeline/frontend/`، إضافة إلى النماذج وسكربتات التدريب والتقييم.

لذلك لا ينبغي أن يبدأ الأشخاص الخمسة بالعمل عشوائيًا قبل الاتفاق على **مسار التسليم الرسمي**. توصياتي في هذا التقرير تفترض اعتماد `ml-pipeline/backend` + `ml-pipeline/frontend` كالمسار الكامل للتسليم، مع إبقاء الواجهة الجذرية كواجهة redesigned/demo فقط أو دمجها لاحقًا، لا تشغيل النظامين على أنهما تطبيق واحد دون توحيد.

## 2. جرد الملفات المهمة

### أ. ملفات الجذر والإعداد العام

| الملف | الوظيفة | الملاحظة |
|---|---|---|
| `README.md` | شرح تشغيل النسخة الجذرية، حدود النموذج، ومصادر البيانات | يصف المسار الجذري وليس كل ميزات FastAPI الموجودة داخل `ml-pipeline` |
| `TODO.md` | حالة الإنجاز والمهام المتبقية | يوضح أن تشخيص الأمراض في الواجهة الجذرية متوقف عمدًا حتى يتم التحقق |
| `DATASET-RESEARCH.md` | بحث ومقارنة PlantExpertVQA وPlantVillage وPlantDoc وPlant Pathology وIP102 | مرجع مهم لعضو البيانات والحقوق |
| `WINDOWS-QUICKSTART.txt` | تعليمات Windows للمسار الجذري | يحتاج تحديثًا بعد حسم المسار الرسمي |
| `package.json` | أوامر Vite وNode وخادم الجذر | يعتمد React 19 وVite 7 وExpress 5 وMySQL |
| `vite.config.js` | تشغيل الواجهة الجذرية على المنفذ 3000 وproxy لـ `/api` إلى 3100 | لا يوجه إلى FastAPI على 8000 |
| `app.config.ts` | رابط الشعار | ملف إعداد صغير |
| `index.html` | صفحة HTML الأولية والعنوان والوصف والخطوط | توجد مشكلة ترميز ظاهرة في بعض النصوص مثل `Â·` |
| `pyrightconfig.json` | إعداد فحص Python داخل `ml-pipeline/scripts` | يستبعد البيانات والنماذج |

### ب. الواجهة الجذرية الحالية

| الملف | الوظيفة |
|---|---|
| `src/main.jsx` | نقطة تشغيل React |
| `src/App.jsx` | كل صفحات الواجهة الجذرية: Overview، Crop Fit، Leaf Diagnosis، Dataset Lab، وتحميل `/api/registry` و`/crop-model.json` |
| `src/styles.css` | التصميم الكامل responsive بأسلوب Spectral Crop Lab |
| `src/data/sources.js` | كتالوج المصادر الخمسة مع الأدوار والروابط والقيود والتراخيص |
| `public/crop-model.json` | معاملات GaussianNB: الفئات الـ22 والمتوسطات والتباينات والـpriors |
| `public/manus-routes.json` | ملف routes بسيط خاص بالبيئة |

**وظيفة `src/App.jsx` الحالية:**

- توصية المحاصيل تتم داخل المتصفح من خلال `runGaussianNB` ولا ترسل طلب prediction إلى الخادم.
- صفحة الأمراض تتحقق من الصورة وتعرض preview محليًا فقط وتكتب صراحة أن النموذج غير متصل.
- صفحة Dataset Lab تصدر starter manifest وتعرض كتالوج المصادر، لكنها لا تعرض inventory صور فعليًا.

### ج. خادم Node وقاعدة MySQL في الجذر

| الملف | الوظيفة |
|---|---|
| `server/index.js` | Express؛ يعرّف `/api/health` و`/api/registry` فقط، وينشئ جداول MySQL عند وجود `DATABASE_URL`، ويخدم `dist` |
| `server/schema.sql` | جداول `dataset_sources` و`dataset_assets` و`experiment_registry` |
| `server/dev-api.js` | يستورد `server/index.js` للتشغيل التطويري |
| `scripts/archive_dataset_asset.mjs` | يرفع أصلًا إلى التخزين المدعوم، يحسب SHA-256، ويسجل metadata في `dataset_assets` |

**تنبيه:** `server/index.js` لا يحتوي على مسارات `/predict` أو `/disease/predict` أو `/scenarios` أو `/history`. هذه المسارات موجودة في FastAPI داخل `ml-pipeline/backend` فقط.

### د. Backend الكامل داخل `ml-pipeline/backend`

| الملف | الوظيفة |
|---|---|
| `main.py` | إنشاء FastAPI، تحميل crop joblib، `/health` و`/predict` وضم كل routers |
| `schemas.py` | Pydantic validation للمدخلات السبعة ونتيجة التنبؤ |
| `disease_routes.py` | `/disease/status` و`/disease/predict`، فحص نوع وحجم وصحة الصورة |
| `disease_service.py` | تحميل EfficientNet/MobileNet، preprocessing، inference، top-3، threshold، البحث عن knowledge card |
| `training_routes.py` | `/training/status`، قراءة splits والتغطية وتقرير التدريب |
| `analytics_routes.py` | Dashboard summary، مقارنة خمسة مصنفات، وشرح مساهمة الخصائص في GaussianNB |
| `scenario_routes.py` | حفظ/عرض/حذف/مقارنة السيناريوهات في SQLite |
| `history_routes.py` | سجل التنبؤات الناجحة ومسحه في SQLite |

### هـ. واجهة React الثانية داخل `ml-pipeline/frontend`

| المسار/الملف | الوظيفة |
|---|---|
| `frontend/src/App.jsx` | التنقل بين Dashboard، Recommendation، Disease، Models، Training، Scenarios، History |
| `frontend/src/services/api.js` | عميل FastAPI على `VITE_API_BASE_URL` أو `http://127.0.0.1:8000` |
| `components/CropForm.jsx` | إدخال السبع خصائص والتحقق والـsample profiles |
| `components/ResultCard.jsx` | عرض التنبؤ وأفضل 3 احتمالات والتنبيه العلمي |
| `components/DiseaseDetection.jsx` | رفع الصورة، حالة النموذج، prediction، top-3، knowledge card، وdisclaimer |
| `components/AnalyticsDashboard.jsx` | لوحة البيانات والتحليلات |
| `components/ModelComparison.jsx` | عرض مقارنة النماذج ومصفوفة الالتباس |
| `components/TrainingLab.jsx` | readiness والتغطية والمنحنيات وتقرير كل فئة وأوامر التدريب |
| `components/Explainability.jsx` | عرض مساهمات الخصائص وتجاوز نطاق التدريب |
| `components/ScenarioManagement.jsx` | إدارة السيناريوهات |
| `components/PredictionHistory.jsx` | عرض ومسح سجل التنبؤات |
| `components/Header.jsx`, `Icons.jsx`, `AmbientField.jsx`, `Tilt3D.jsx` | مكونات التصميم المشتركة والمؤثرات |
| `frontend/src/App.css`, `index.css`, `main.jsx` | التصميم ونقطة التشغيل |
| `frontend/package.json`, `vite.config.js`, `index.html` | إعداد واجهة المختبر الثانية |

### و. Machine Learning والبيانات

| الملف/المجلد | الوظيفة |
|---|---|
| `ml-pipeline/scripts/train_crop_model.py` | إعادة تدريب GaussianNB من `data/raw/Crop_recommendation.csv` وحفظ joblib |
| `ml-pipeline/scripts/download_plant_expert.py` | تنزيل PlantExpertVQA وفك الأرشيف بأمان داخل `data/plant_expert` |
| `ml-pipeline/scripts/audit_disease_coverage.py` | حساب unique images وQA rows لكل crop/condition وإنشاء `disease_coverage_audit.csv` |
| `ml-pipeline/scripts/train_disease_model.py` | EfficientNet-B0 أو MobileNetV3، augmentation، class weights، early stopping، metrics، checkpoint |
| `ml-pipeline/scripts/run_disease_experiments.py` | تشغيل المعماريتين وحفظ comparison CSV واختيار الفائز حسب validation macro-F1 |
| `ml-pipeline/notebooks/01_eda.ipynb` | EDA للبيانات الأصلية: shape، missing، duplicates، ranges، distribution، correlation |
| `ml-pipeline/notebooks/02_model_training.ipynb` | مقارنة مصنفات المحاصيل وتقسيم stratified وCV وconfusion matrix |
| `ml-pipeline/models/crop_recommendation_pipeline.joblib` | نموذج GaussianNB الأصلي/المعاد بناؤه |
| `ml-pipeline/models/plant_disease_efficientnet_b0.pth` | checkpoint موجود فعليًا بحجم يقارب 16.6 MB |
| `ml-pipeline/models/disease_class_names.json` | أسماء فئات الأمراض |
| `ml-pipeline/models/plant_disease_model_config.json` | EfficientNet-B0، صورة 224، normalization، 52 class |
| `ml-pipeline/models/disease_test_report.json` | تقرير التدريب والاختبار وclassification report وconfusion matrix |
| `ml-pipeline/models/disease_training_history.csv` | history مختصر للتدريب |
| `ml-pipeline/data/raw` | البيانات الأصلية لتوصية المحاصيل |
| `ml-pipeline/data/plant_expert` | مكان CSV والصور وknowledge base بعد التنزيل |
| `ml-pipeline/data/hf_cache` | cache للتنزيل؛ لا ينبغي اعتباره source code أو تسليمه كاملًا |

## 3. حالة النماذج والنتائج الموجودة

### نموذج توصية المحاصيل

- 22 محصولًا.
- 7 خصائص رقمية.
- GaussianNB.
- يوجد نسخة JSON للمتصفح ونسخة joblib لمسار FastAPI.
- الاحتمالات معروضة كـmodel scores وليست ضمانًا زراعيًا أو probabilities معايرة ميدانيًا.

### نموذج الأمراض الموجود فعليًا

يوجد checkpoint فعلي داخل `ml-pipeline/models/`، رغم أن عدة ملفات README الجذرية تقول إن النموذج غير مدرج أو غير جاهز. التقرير الموجود يوضح:

- EfficientNet-B0.
- 52 فئة.
- `train_images=1895`, `validation_images=259`, `test_images=505`.
- تغطية **8 من 22 محصولًا فقط**: apple, cotton, grapes, maize, mango, orange, papaya, rice.
- **14 محصولًا مفقودًا** من تغطية التدريب.
- Test accuracy حوالي **82.18%**.
- Test macro-F1 حوالي **64.45%**.
- توجد فئات بدعم قليل جدًا وF1 يساوي صفرًا لبعض الفئات؛ لذلك لا يجوز تقديمه كنموذج عام لكل المحاصيل أو كنظام تشخيص ميداني جاهز.

## 4. التقسيم المقترح على خمسة أشخاص

### الشخص 1: قائد التكامل والمعمارية والـBackend الرئيسي

**المسؤولية:** توحيد مسار التشغيل وربط الـAPI مع الواجهة وإدارة التشغيل النهائي.

**الملفات التي يذاكرها:**

- `ml-pipeline/backend/main.py`
- `ml-pipeline/backend/schemas.py`
- `server/index.js`
- `server/schema.sql`
- `server/dev-api.js`
- `scripts/archive_dataset_asset.mjs`
- `package.json`
- `vite.config.js`
- `ml-pipeline/requirements.txt`
- `ml-pipeline/run_backend_windows.bat`
- `ml-pipeline/setup_backend_windows.bat`
- `README.md` و`ml-pipeline/README_AR.md`

**المهام قبل التسليم:**

1. اختيار FastAPI أو Node كـBackend رسمي، والأفضل اعتماد FastAPI لأنه يحتوي على كل المسارات.
2. توحيد المنافذ وCORS وenvironment variables.
3. التأكد من أن الواجهة الرسمية تستدعي نفس الـAPI الذي سيتم تشغيله في العرض.
4. إضافة health/readiness واضح للنموذجين.
5. كتابة اختبار smoke لكل endpoint.
6. توثيق أمر تشغيل واحد واضح على Windows بدل وجود مسارين متضاربين.

**مخرج التسليم:** رسم معماري، ملف تشغيل واحد، جدول endpoints، واختبارات API.

### الشخص 2: Frontend الأساسي وتجربة المستخدم

**المسؤولية:** الواجهة التي سيشاهدها المستخدم/المناقش، وتوحيد التصميم والتنقل وحالات الخطأ.

**الملفات التي يذاكرها:**

- `src/App.jsx`
- `src/styles.css`
- `src/main.jsx`
- `src/data/sources.js`
- `public/crop-model.json`
- وإذا تم اعتماد الواجهة المتكاملة: `ml-pipeline/frontend/src/App.jsx`
- `ml-pipeline/frontend/src/App.css`
- `ml-pipeline/frontend/src/index.css`
- `ml-pipeline/frontend/src/main.jsx`
- `ml-pipeline/frontend/src/components/Header.jsx`
- `ml-pipeline/frontend/src/components/Icons.jsx`
- `ml-pipeline/frontend/src/components/AmbientField.jsx`

**المهام قبل التسليم:**

1. منع وجود واجهتين متنافستين في العرض النهائي أو توضيح واحدة على أنها legacy.
2. توحيد أسماء الوحدات: Recommendation، Disease، Dataset/Training.
3. مراجعة responsive وaccessibility وkeyboard focus ورسائل الخطأ.
4. إصلاح النصوص ذات الترميز الخاطئ.
5. جعل حالة backend/model ظاهرة دون ادعاء أن النموذج جاهز.

**مخرج التسليم:** نسخة UI نهائية تعمل من أمر تشغيل واحد مع screenshots أو walkthrough جاهز للمناقشة.

### الشخص 3: Crop Recommendation وExplainability وAnalytics

**المسؤولية:** نموذج التوصية الجدولي، التحقق من المدخلات، المقارنة، والتفسير.

**الملفات التي يذاكرها:**

- `ml-pipeline/scripts/train_crop_model.py`
- `ml-pipeline/notebooks/01_eda.ipynb`
- `ml-pipeline/notebooks/02_model_training.ipynb`
- `ml-pipeline/backend/analytics_routes.py`
- `ml-pipeline/backend/schemas.py`
- `ml-pipeline/frontend/src/components/CropForm.jsx`
- `ml-pipeline/frontend/src/components/ResultCard.jsx`
- `ml-pipeline/frontend/src/components/Explainability.jsx`
- `ml-pipeline/frontend/src/components/AnalyticsDashboard.jsx`
- `ml-pipeline/frontend/src/components/ModelComparison.jsx`
- `public/crop-model.json`

**المهام قبل التسليم:**

1. إعادة بناء joblib من نسخة scikit-learn محددة وتوثيق الإصدار.
2. مقارنة نتائج JSON والمتصفح مع FastAPI والتأكد من تطابقها.
3. توضيح أن explainability يشرح قرار GaussianNB إحصائيًا وليس سببًا زراعيًا.
4. توثيق dataset split وmetrics وقيود البيانات.
5. مراجعة الوحدات والـranges حتى لا تختلط mg/kg أو ratio أو kg/ha في النصوص.

**مخرج التسليم:** تقرير EDA، جدول model comparison، شرح للنتيجة، واختبارات predictions لملفات sample profiles.

### الشخص 4: Image Classification والبيانات والتدريب

**المسؤولية:** مسار الصور من dataset إلى التدريب والتقييم، وليس مجرد رفع صورة في الواجهة.

**الملفات التي يذاكرها:**

- `ml-pipeline/scripts/download_plant_expert.py`
- `ml-pipeline/scripts/audit_disease_coverage.py`
- `ml-pipeline/scripts/train_disease_model.py`
- `ml-pipeline/scripts/run_disease_experiments.py`
- `ml-pipeline/backend/disease_service.py`
- `ml-pipeline/backend/disease_routes.py`
- `ml-pipeline/backend/training_routes.py`
- `ml-pipeline/models/disease_class_names.json`
- `ml-pipeline/models/plant_disease_model_config.json`
- `ml-pipeline/models/disease_test_report.json`
- `ml-pipeline/models/disease_training_history.csv`
- `ml-pipeline/requirements-disease.txt`
- `ml-pipeline/train_disease_windows.bat`

**المهام قبل التسليم:**

1. تشغيل coverage audit بعد تنزيل النسخة المعتمدة، وعدم الاعتماد على الأرقام المنشورة فقط.
2. مراجعة التكرار وتسرب الصور والتقسيم على مستوى النبات/المصدر/جلسة التصوير حيثما أمكن.
3. عرض class-wise precision/recall/F1 وmacro-F1، وليس accuracy فقط.
4. تحديد المحاصيل المدعومة فعليًا؛ حاليًا التقرير يدعم 8/22 فقط.
5. إضافة confidence threshold وabstention واضحين.
6. عدم تفعيل disease inference في الواجهة قبل التأكد من توافق checkpoint مع labels/config.
7. فصل image classification عن cause/treatment knowledge base.

**مخرج التسليم:** manifest، audit CSV، تقرير تقييم، model card، وأمر تدريب قابل لإعادة التنفيذ.

### الشخص 5: Frontend ML Lab والاختبارات والتوثيق وضمان الجودة

**المسؤولية:** شاشات الميزات المتقدمة، تكامل السيناريوهات والسجل، الاختبار الشامل، وتجهيز التسليم.

**الملفات التي يذاكرها:**

- `ml-pipeline/frontend/src/services/api.js`
- `ml-pipeline/frontend/src/components/DiseaseDetection.jsx`
- `ml-pipeline/frontend/src/components/TrainingLab.jsx`
- `ml-pipeline/frontend/src/components/ScenarioManagement.jsx`
- `ml-pipeline/frontend/src/components/PredictionHistory.jsx`
- `ml-pipeline/frontend/src/components/ResultCard.jsx`
- `ml-pipeline/frontend/src/components/ModelComparison.jsx`
- `ml-pipeline/backend/scenario_routes.py`
- `ml-pipeline/backend/history_routes.py`
- `ml-pipeline/README_AR.md`
- `README.md`
- `TODO.md`
- `DATASET-RESEARCH.md`
- `WINDOWS-QUICKSTART.txt`

**المهام قبل التسليم:**

1. اختبار كل شاشة مع backend متوقف، dataset ناقص، model غير موجود، وmodel موجود.
2. اختبار رفع صور غير صالحة وكبيرة وcontent-type مزيف.
3. التأكد من أن السيناريوهات وسجل التنبؤات لا يكسران النظام عند وجود SQLite فارغة.
4. تحديث README لتطابق الملفات الموجودة فعليًا، خصوصًا وجود checkpoint الحالي وتغطية 8/22.
5. مراجعة claims العلمية واللغة في الواجهة والتقرير.
6. إعداد checklist للعرض النهائي وdemo script.

**مخرج التسليم:** تقرير QA، test matrix، README نهائي، وخطة demo من 5–10 دقائق.

## 5. ملفات يجب أن يراجعها الجميع

حتى لو لم تكن مسؤولية الشخص مباشرة، يجب على الجميع فهم:

- `ml-pipeline/backend/schemas.py` لأن المدخلات هي عقدة الربط بين الواجهة والنموذج.
- `ml-pipeline/frontend/src/services/api.js` لأن أي اختلاف endpoint يكسر التكامل.
- `README_AR.md` و`README.md` لأنهما يحددان أوامر التشغيل والحدود العلمية.
- `TODO.md` و`DATASET-RESEARCH.md` لفهم ما هو منجز وما يزال غير جاهز.
- `public/crop-model.json` أو `ml-pipeline/models/crop_recommendation_pipeline.joblib` لفهم مصدر توصية المحاصيل.

## 6. مشكلات وتعديلات مقترحة قبل التسليم

### أولوية قصوى: توحيد المعمارية

المسار الجذري يرسل `/api/registry` إلى Node على 3100، بينما واجهة `ml-pipeline/frontend` ترسل `/health` و`/predict` و`/disease/*` إلى FastAPI على 8000. لا يمكن اعتبارهما تطبيقًا واحدًا قبل توحيد ذلك.

**الاقتراح:** اعتماد FastAPI + `ml-pipeline/frontend` للتسليم الكامل، ثم نقل التصميم الجيد من `src/styles.css` أو العكس. إذا أردتم الإبقاء على الواجهة الجذرية، يجب إضافة proxy ومسارات FastAPI لها أو إعادة تنفيذ كل الميزات المطلوبة في Node، وهذا أقل ترجيحًا.

### أولوية قصوى: تصحيح حالة نموذج الأمراض

يوجد checkpoint وتقرير فعليان داخل `ml-pipeline/models`، لكن README الجذري يقول إن النموذج غير موجود. يجب تحديث الوثائق إلى:

- النموذج موجود تجريبيًا.
- مدعوم حاليًا 8/22 محصولًا فقط.
- غير صالح لادعاء تشخيص عام أو ميداني.
- يجب تفعيل inference فقط للفئات المدربة، مع abstention للمفقود/غير المدعوم.

### أولوية قصوى: منع ادعاء أن Softmax احتمال مؤكد

الـsoftmax score ليس calibration ولا دليلًا على صحة التشخيص. يجب استخدام عبارات `model score` و`needs specialist review` وبيان مجموعة التدريب.

### أولوية عالية: التحقق من تقسيم الصور وتسرب البيانات

التقرير الحالي يحذر من أن image-level split قد يسمح بتسرب صور لنفس النبات أو المصدر. قبل أي claim قوي، يلزم group split أو على الأقل audit للتكرارات exact/perceptual.

### أولوية عالية: فصل المرض عن العلاج

صورة الورقة تصنف condition فقط. السبب والعلاج يجب أن يأتي من knowledge base موثق حسب المحصول والمنطقة والموسم والمنتج، مع إظهار المصدر وعدم اختراع نص عند غياب البطاقة.

### أولوية متوسطة: تنظيف المستودع والوثائق

- عدم تسليم `.venv` و`node_modules` و`__pycache__` و`hf_cache` وملفات البيانات الضخمة داخل النسخة النهائية.
- إضافة `.gitignore` واضح للجذر، لأن الأمر `git` غير متاح في بيئة القراءة الحالية ولم يتم التحقق من حالة Git.
- إصلاح encoding في ملفات README وHTML وبعض النصوص التي ظهرت بصيغة `â...`.
- حذف التكرار في `README_AR.md` مثل تكرار Node.js 18.
- توحيد Node/pnpm/npm بين المسارين.
- إضافة `.env.example` بدون أسرار.

## 7. قائمة التحقق قبل التسليم النهائي

### التشغيل

- [ ] أمر تشغيل واحد موثق على Windows.
- [ ] Backend وFrontend يستخدمان نفس الـports والـAPI.
- [ ] `/health` يعطي حالة مفهومة.
- [ ] لا توجد روابط أو secrets داخل المستودع.
- [ ] build production ينجح من مجلد نظيف.

### Crop Recommendation

- [ ] التحقق من السبع features والـunits.
- [ ] نجاح sample profiles ومطابقة النتائج بين الواجهة وFastAPI.
- [ ] عرض top-3 وdisclaimer.
- [ ] توثيق dataset وsplit وmetrics والقيود.

### Image Classification

- [ ] dataset version وlicense evidence موثقان.
- [ ] coverage audit محفوظ ومراجع.
- [ ] train/validation/test لا تحتوي leakage معروفًا.
- [ ] class-wise metrics وmacro-F1 موجودة.
- [ ] unsupported crops تؤدي إلى abstention لا تخمين.
- [ ] checkpoint/config/labels متطابقة.
- [ ] low confidence يؤدي إلى specialist review.

### Frontend وUX

- [ ] كل حالات loading/error/empty/offline تعمل.
- [ ] رفع الصور يتحقق من النوع والحجم وصحة الملف.
- [ ] التصميم يعمل على desktop وmobile.
- [ ] الأزرار والنماذج قابلة للاستخدام بلوحة المفاتيح.
- [ ] النصوص لا تحتوي على encoding corruption.

### العرض والمناقشة

- [ ] كل شخص يستطيع شرح ملفاته والعلاقة بينها.
- [ ] يوجد رسم معماري يوضح Browser → API → Model/Data.
- [ ] يوجد demo معروف مسبقًا لا يعتمد على الإنترنت أو تنزيل dataset أثناء العرض.
- [ ] الفريق يعرف الفرق بين crop recommendation وdisease classification.
- [ ] الفريق يذكر بوضوح أن النتائج البحثية ليست ضمانًا للمحصول أو قرار مبيد.

## 8. خطة مذاكرة مختصرة لكل عضو

1. اقرأ أولًا الملفات التي تحت اسمك قراءة سطرية، وارسم على ورقة: المدخلات، المعالجة، المخرجات.
2. شغّل مثالًا واحدًا يدويًا أو اختبر endpoint/واجهة واحدة.
3. اكتب صفحة واحدة بعنوان: ماذا يدخل؟ ماذا يحدث؟ ماذا يخرج؟ ما القيود؟
4. اشرح الملف لشخص آخر من الفريق دون فتحه، ثم بدّلوا الأدوار.
5. في اليوم الأخير، كل شخص يراجع ملفًا من عضو آخر للتأكد من عدم وجود نقطة وحيدة للفشل.

## الخلاصة

التقسيم المقترح يوزع المشروع على: قائد Backend/integration، Frontend أساسي، Crop ML/Explainability، Image Classification/Data، وFrontend Lab/QA/Documentation. لكن النجاح يعتمد أولًا على قرار معماري واحد: **عدم تقديم Node/`src` وFastAPI/`ml-pipeline/frontend` كأنهما تطبيق واحد قبل توحيدهما**. من الناحية العلمية، أهم نقطة في التسليم هي عدم وصف نموذج الأمراض الحالي بأنه يغطي 22 محصولًا؛ الملف الموجود يثبت 8/22 فقط مع macro-F1 اختباري يقارب 64.45%، وبالتالي يلزم إعلان حدود واضحة وabstention وتقييم ميداني مستقل.
