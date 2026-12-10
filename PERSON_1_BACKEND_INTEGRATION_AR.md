# ملف مذاكرة الشخص الأول
## Backend والتكامل والمعمارية

## الهدف الرئيسي

مسؤوليتك هي فهم وربط أجزاء المشروع كلها من جهة الخادم، والتأكد من أن الواجهة والنماذج تعمل من خلال Backend موحد وقابل للتشغيل قبل التسليم.

## الملفات المطلوب مذاكرتها

### Backend الكامل داخل ml-pipeline

- `ml-pipeline/backend/main.py`
- `ml-pipeline/backend/schemas.py`
- `ml-pipeline/backend/disease_routes.py`
- `ml-pipeline/backend/disease_service.py`
- `ml-pipeline/backend/training_routes.py`
- `ml-pipeline/backend/analytics_routes.py`
- `ml-pipeline/backend/scenario_routes.py`
- `ml-pipeline/backend/history_routes.py`

### Backend الجذري الذي يجب فهم تعارضه مع FastAPI

- `server/index.js`
- `server/dev-api.js`
- `server/schema.sql`
- `scripts/archive_dataset_asset.mjs`

### ملفات التشغيل

- `package.json`
- `vite.config.js`
- `ml-pipeline/requirements.txt`
- `ml-pipeline/requirements-disease.txt`
- `ml-pipeline/run_backend_windows.bat`
- `ml-pipeline/setup_backend_windows.bat`

### الوثائق

- `README.md`
- `ml-pipeline/README.md`
- `ml-pipeline/README_AR.md`
- `ml-pipeline/README-SMARTCROP.md`

## ما يجب فهمه

1. كيف يبدأ FastAPI في `main.py` وكيف يتم تحميل نموذج المحاصيل.
2. ما الفرق بين `GET /health` و`POST /predict`.
3. كيف تعمل Pydantic schemas للتحقق من N وP وK والحرارة والرطوبة وpH والأمطار.
4. كيف يتم ربط disease router وtraining router وanalytics router وhistory وscenario.
5. كيف يتعامل `disease_service.py` مع checkpoint وconfig وclass names.
6. كيف تُحفظ السيناريوهات وسجلات التنبؤات في SQLite.
7. كيف يعمل Node/Express الجذري، ولماذا لا يحتوي على كل مسارات FastAPI.
8. الفرق بين المنفذ 8000 الخاص بـ FastAPI والمنفذ 3100 الخاص بـNode API والمنفذ 3000/5173 الخاص بالواجهات.
9. كيف يتم ضبط CORS و`VITE_API_BASE_URL`.
10. كيف يتم التعامل مع حالة عدم وجود النموذج أو قاعدة البيانات.

## خريطة المسارات التي يجب حفظها

| Method | Endpoint | الوظيفة |
|---|---|---|
| GET | `/health` | حالة FastAPI ونموذج المحاصيل |
| POST | `/predict` | توصية محصول من 7 مدخلات |
| GET | `/disease/status` | حالة نموذج الأمراض |
| POST | `/disease/predict` | رفع صورة وتصنيفها |
| GET | `/training/status` | جاهزية dataset والتدريب |
| GET | `/dashboard/summary` | ملخص dataset والتوقعات |
| GET | `/models/compare` | مقارنة النماذج |
| POST | `/explain` | شرح مساهمة الخصائص |
| GET/DELETE | `/history` | سجل التنبؤات |
| GET/POST/DELETE | `/scenarios` | إدارة السيناريوهات |

## المهام العملية قبل التسليم

- تشغيل FastAPI على المنفذ 8000.
- فتح `/docs` وتجربة كل endpoint الأساسي.
- تجربة `/health` عند وجود النموذج وعند غيابه.
- تجربة `/predict` ببيانات صحيحة وبيانات ناقصة وقيم غير منطقية.
- تجربة رفع صورة صحيحة وصورة غير صالحة وصورة أكبر من 12 MB.
- التأكد من أن `VITE_API_BASE_URL` يشير إلى Backend الصحيح.
- إعداد جدول موحد يوضح: الواجهة، المنفذ، الـAPI، النموذج المستخدم.
- اقتراح أمر تشغيل واحد واضح للفريق.

## قرار معماري يجب أن تقدمه للفريق

التوصية هي اعتماد:

```text
ml-pipeline/backend + ml-pipeline/frontend
```

كالمسار الرسمي للتسليم، واعتبار `src/` و`server/` نسخة redesigned/demo أو دمجها بعد توحيد الـAPI. لا يجوز عرض النظامين كأنهما تطبيق واحد قبل حل اختلاف المسارات والمنافذ.

## أسئلة يجب أن تجيب عنها قبل التسليم

1. ما الفرق بين `server/index.js` و`ml-pipeline/backend/main.py`؟
2. أي Backend يستخدمه `ml-pipeline/frontend/src/services/api.js`؟
3. ماذا يحدث إذا لم يوجد `crop_recommendation_pipeline.joblib`؟
4. أين يتم تسجيل prediction history؟
5. ما الفرق بين SQLite وMySQL في المشروع؟
6. لماذا لا يجب وضع أسرار DATABASE_URL أو API keys داخل Git؟
7. ما الاختبارات التي تثبت أن Backend جاهز للعرض؟

## مخرجاتك النهائية

- رسم معماري بسيط Browser → FastAPI → Models/Data.
- جدول endpoints كامل.
- ملف تشغيل Windows واضح.
- نتائج اختبار API.
- قائمة بالمشكلات التي تم حلها أو التي ما زالت pending.
