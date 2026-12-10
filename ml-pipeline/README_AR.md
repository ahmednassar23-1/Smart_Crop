# SmartCrop AI — النسخة المتكاملة (Crop Recommendation + Plant Disease Detection)

هذه النسخة مبنية على ملفات مشروع SmartCrop AI التي رفعها المستخدم. تم الإبقاء على نموذج التوصية الأصلي GaussianNB وواجهة التوصية الحالية، وإضافة واجهة وAPI مستقلين لاكتشاف أمراض النباتات.

## مهم جدًا قبل التشغيل

- جزء **Crop Recommendation** جاهز ويستخدم النموذج الأصلي الموجود في `models/crop_recommendation_pipeline.joblib` وبيانات `Crop_recommendation.csv`.
- جزء **Plant Disease Detection** يحتوي على الواجهة والـ API وسكريبت تنزيل البيانات والتدريب.
- لا يوجد نموذج أمراض مدرّب داخل هذه الحزمة؛ لأن صور مجموعة البيانات الكاملة متعددة الجيجابايت ولا يصح توزيعها داخل ZIP صغير أو إعادة توزيع صور دون مراجعة تراخيص مصادرها.
- لا تفترض أن مصدر الصور يغطي كل محاصيل SmartCrop الـ22. بعد التنزيل، شغّل تدقيق التغطية. إذا كان محصول غير موجود، يجب إضافة صور موثقة له قبل الادعاء بدعمه أو تدريبه.

## 1) متطلبات التشغيل

- Python 3.11 (64-bit) موصى به على Windows.
- Node.js 18 أو أحدث.
- Node.js 18 أو أحدث.
- مساحة فارغة لا تقل عن 25 GB لتنزيل وفك ضغط مجموعة PlantExpertVQA (حجم ملفات الصور المنشور يقارب 11.7 GB، وقد تحتاج مساحة إضافية).
- اتصال إنترنت لتنزيل Dataset.

## 2) تثبيت Backend

من مجلد المشروع:

```bash
python -m venv .venv
```

Windows:
```bash
.venv\\Scripts\\activate
```

macOS/Linux:
```bash
source .venv/bin/activate
```

ثبّت المكتبات الأساسية أولًا:

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

بعد التثبيت أعد بناء نموذج التوصية باستخدام إصدار scikit-learn المثبت على جهازك؛ هذه الخطوة تمنع عدم توافق ملف النموذج القديم المحفوظ بإصدار مختلف:

```bash
python scripts/train_crop_model.py
```

مكتبات PyTorch وTorchVision وHugging Face اختيارية ولا يلزم تثبيتها لتشغيل توصية المحاصيل أو لوحة التحكم. لتفعيل تنزيل وتدريب نموذج الأمراض، ثبّت PyTorch وTorchVision المناسبين لجهازك من https://pytorch.org/get-started/locally/ ثم ثبّت:

```bash
pip install -r requirements-disease.txt
```

شغّل Backend:

```bash
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

توثيق API:
http://127.0.0.1:8000/docs

## 3) تشغيل Frontend

في Terminal آخر:

```bash
cd frontend
npm install
npm run dev
```

افتح:
http://127.0.0.1:5173

## 4) وحدتا النظام

### A. Crop Recommendation

- Endpoint: `POST /predict`
- Inputs: N, P, K, temperature, humidity, ph, rainfall
- Model: GaussianNB Pipeline الأصلي.

### B. Plant Disease Detection

- Status: `GET /disease/status`
- Prediction: `POST /disease/predict` (multipart form field اسمه `file`)
- Image types: JPG, PNG, WEBP؛ الحد الأقصى 12 MB.
- Model: EfficientNet-B0، ويجب تدريبه محليًا قبل تفعيل التنبؤ.

## 5) تنزيل Dataset وصور الأمراض

المصدر الأساسي المقترح: PlantExpertVQA:
https://huggingface.co/datasets/SyedNazmusSakib/PlantExpertVQA

وفق بطاقة البيانات المنشورة: يحتوي على 150,841 صورة، و38 نوع محصول، و89 حالة مرضية، و203 بطاقة معرفة للأمراض، مع تقسيم Train/Validation/Test على مستوى الصور. حجم الملفات موزع على أربعة أرشيفات صور متعددة الجيجابايت. Dataset card يذكر CC BY 4.0، لكن يجب مراجعة تراخيص المصادر الأصلية الخمسة والأربعين وبيانات الإسناد قبل إعادة التوزيع أو الاستخدام التجاري.

لتنزيل الصور والملفات المطلوبة:

```bash
python scripts/download_plant_expert.py
```

إذا طلب Hugging Face تسجيل الدخول أو الموافقة على شروط الاستخدام، اتبع تعليمات الموقع ثم أعد تشغيل الأمر.

## 6) تدقيق هل المصدر يغطي محاصيل SmartCrop الـ22

```bash
python scripts/audit_disease_coverage.py
```

سيُنشئ:
`disease_coverage_audit.csv`

هذا الملف يبين المحاصيل التي ظهرت في المصدر والفئات المرضية المتاحة. عدد صفوف QA ليس عدد الصور الفريدة؛ استخدم image_id أو image_path عند حساب عدد الصور. أي محصول يظهر كـ MISSING_FROM_THIS_SOURCE يحتاج مصدرًا إضافيًا قبل التدريب.

## 7) تدريب نموذج اكتشاف الأمراض

بعد تنزيل الصور وملفات CSV:

```bash
python scripts/train_disease_model.py --epochs 12 --batch-size 24
```

لإيقاف التدريب إذا لم تكن كل المحاصيل الـ22 ممثلة في بيانات المصدر:

```bash
python scripts/train_disease_model.py --require-all-22
```

سيحفظ التدريب:
- `models/plant_disease_efficientnet_b0.pth`
- `models/disease_class_names.json`
- `models/disease_test_report.json`

بعد حفظ النموذج، أعد تشغيل Backend. ستظهر حالة Disease Model Ready في واجهة اكتشاف الأمراض.

## 8) حدود علمية مهمة

- لا يتم اختراع تشخيص أو علاج. إذا لم توجد بطاقة معرفة مطابقة، تعرض الواجهة أن معلومات العلاج غير متاحة.
- درجة Softmax ليست احتمالًا معايرًا ولا إثباتًا لصحة التشخيص.
- يجب اختبار النموذج على صور حقلية مستقلة. التقسيم الرسمي على مستوى الصور لا يضمن منع تسرب صور النبات أو المصدر نفسه؛ راجع مصادر الصور والتكرارات القريبة، وأنشئ Group Split بحسب النبات/المصدر متى توفرت المعرفات.
- النموذج لا ينبغي استخدامه وحده لاتخاذ قرارات رش المبيدات. راجع مختصًا زراعيًا، واتبع الملصق الرسمي للمبيد والاشتراطات المحلية.
- نتائج نموذج التوصية الحالية تخص Dataset التجريبية الأصلية ولا تضمن صلاحية المحصول في حقل حقيقي.

## 9) بنية الملفات المضافة

```text
backend/
  main.py                 # API الأصلي + disease router
  schemas.py
  disease_routes.py       # Upload/predict/status endpoints\n  training_routes.py      # Dataset readiness and latest experiment report
  disease_service.py      # EfficientNet loading + KB lookup
scripts/
  download_plant_expert.py
  audit_disease_coverage.py
  train_disease_model.py
frontend/src/
  App.jsx                 # Tabs for both modules
  components/DiseaseDetection.jsx
  services/api.js         # Disease API client
models/
  crop_recommendation_pipeline.joblib
  (disease model generated after training)\n  plant_disease_model_config.json\n  disease_test_report.json\n  disease_training_history.csv
data/
  raw/Crop_recommendation.csv
  plant_expert/           # Dataset downloads/extracted images
```

## إدارة السيناريوهات (Scenario Management)

أضيفت وحدة لإدارة سيناريوهات توصية المحاصيل. بعد تنفيذ توصية ناجحة، افتح تبويب **Scenario Management** واحفظ لقطة من اسم السيناريو والمدخلات السبعة ونتيجة النموذج. تُحفظ اللقطات محليًا في قاعدة SQLite باسم `data/smartcrop_history.db` وتبقى متاحة بعد إعادة تشغيل الـ Backend.

الوظائف المتاحة:
- حفظ سيناريو مع اسم وملاحظات اختيارية ومدخلات التربة والمناخ ونتيجة التنبؤ.
- عرض سجل السيناريوهات مرتّبًا من الأحدث إلى الأقدم.
- استرجاع سيناريو واحد بواسطة معرّفه.
- اختيار 2 إلى 5 سيناريوهات ومقارنة المحصول المتوقع وأفضل 3 احتمالات والمدخلات والتاريخ.
- حذف سيناريو من السجل.

### Scenario API Endpoints

| Method | Endpoint | الوظيفة |
|---|---|---|
| POST | `/scenarios` | حفظ سيناريو جديد |
| GET | `/scenarios` | عرض السجل (يدعم `limit` و`offset`) |
| GET | `/scenarios/{scenario_id}` | استرجاع سيناريو محدد |
| DELETE | `/scenarios/{scenario_id}` | حذف سيناريو |
| POST | `/scenarios/compare` | مقارنة 2–5 سيناريوهات باستخدام `scenario_ids` |

يمكن تجربة جميع المسارات من Swagger عبر `http://127.0.0.1:8000/docs` تحت قسم **Scenario Management**. لا يتم حفظ أي سجل تلقائيًا؛ يجب على المستخدم الضغط على **Save scenario** بعد ظهور نتيجة توصية ناجحة.


## لوحة التحكم والتحليلات وشرح التنبؤ وسجل التوقعات

أضيفت الوحدات التالية إلى الواجهة:
- **Dashboard:** ملخص Dataset (عدد الصفوف، المحاصيل، الخصائص، عدد التوقعات المسجلة)، توزيع فئات المحاصيل، والمدى المرصود لكل خاصية.
- **Model Comparison:** تدريب ومقارنة KNN وDecision Tree وRandom Forest وGaussian Naive Bayes وSVM على نفس تقسيم Stratified 80/20، مع Accuracy وMacro Precision وMacro Recall وMacro F1 ونتائج 5-fold CV ومصفوفة الالتباس.
- **Explainability:** مساهمة كل خاصية في قرار GaussianNB مقارنة بالمحصول صاحب ثاني أعلى درجة، مع تنبيه الثقة المنخفضة والمدخلات خارج نطاق بيانات التدريب. هذه مساهمات تفسيرية للنموذج وليست أسبابًا زراعية أو سببية.
- **Prediction History:** تسجيل تلقائي لكل تنبؤ ناجح في SQLite، مع عرض السجل وإمكانية مسحه. هذا سجل منفصل عن السيناريوهات المحفوظة يدويًا.
- **Scenario Management:** حفظ لقطات سيناريوهات التوصية ومقارنتها وحذفها.

### Endpoints الجديدة

| Method | Endpoint | الوظيفة |
|---|---|---|
| GET | `/dashboard/summary` | ملخص لوحة التحكم والبيانات |
| GET | `/models/compare` | مقارنة خمسة مصنفات مع مقاييس التقييم ومصفوفات الالتباس |
| POST | `/explain` | شرح تنبؤ GaussianNB للمدخلات السبعة |
| GET | `/history` | عرض سجل التوقعات الناجحة |
| DELETE | `/history` | مسح سجل التوقعات |

### تشغيل Windows المقترح (Python 3.11)

من مجلد المشروع الرئيسي:

```powershell
py -3.11 -m venv .venv
.venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
python scripts/train_crop_model.py
python -m uvicorn backend.main:app --reload
```

وفي نافذة Terminal ثانية:

```powershell
cd frontend
npm install
npm run dev
```

افتح `http://localhost:5173`، ووثائق جميع Endpoints في `http://127.0.0.1:8000/docs`.

**ملاحظة تقييم:** نتائج مقارنة النماذج تُحسب من ملف البيانات الحالي وتقسيم ثابت Stratified، ولا تمثل أداءً ميدانيًا في المزارع. كما أن مصفوفة الالتباس 22×22 كبيرة؛ يمكن تمريرها ومراجعتها في صفحة المقارنة.
