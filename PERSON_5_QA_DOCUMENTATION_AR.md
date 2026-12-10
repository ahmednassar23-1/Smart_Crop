# ملف مذاكرة الشخص الخامس
## ML Lab والاختبارات والتوثيق وضمان الجودة

## الهدف الرئيسي

مسؤوليتك هي التأكد من أن ميزات المختبر وسجل التنبؤات والسيناريوهات تعمل، وأن الوثائق تطابق الواقع، وأن العرض النهائي لا يحتوي على ادعاءات أو خطوات تشغيل غير صحيحة.

## الملفات المطلوب مذاكرتها

### Frontend services والمكونات

- `ml-pipeline/frontend/src/services/api.js`
- `ml-pipeline/frontend/src/components/TrainingLab.jsx`
- `ml-pipeline/frontend/src/components/DiseaseDetection.jsx`
- `ml-pipeline/frontend/src/components/ScenarioManagement.jsx`
- `ml-pipeline/frontend/src/components/PredictionHistory.jsx`
- `ml-pipeline/frontend/src/components/ResultCard.jsx`
- `ml-pipeline/frontend/src/components/ModelComparison.jsx`
- `ml-pipeline/frontend/src/App.jsx`

### Backend المرتبط بالاختبار

- `ml-pipeline/backend/training_routes.py`
- `ml-pipeline/backend/scenario_routes.py`
- `ml-pipeline/backend/history_routes.py`
- `ml-pipeline/backend/analytics_routes.py`

### الوثائق والتخطيط

- `README.md`
- `ml-pipeline/README.md`
- `ml-pipeline/README_AR.md`
- `ml-pipeline/README-SMARTCROP.md`
- `TODO.md`
- `DATASET-RESEARCH.md`
- `WINDOWS-QUICKSTART.txt`
- `PROJECT_TEAM_REPORT_AR.md`

## ما يجب فهمه

1. كيف يرسل `services/api.js` requests إلى FastAPI.
2. ما الفرق بين `VITE_API_BASE_URL` وURL افتراضي 127.0.0.1:8000.
3. كيف يقرأ TrainingLab حالة dataset والتغطية وتقرير التدريب.
4. كيف يتم عرض learning curves وper-class metrics.
5. كيف تحفظ ScenarioManagement مدخلات ونتيجة prediction.
6. كيف يعرض PredictionHistory السجلات ويمسحها.
7. كيف تتعامل الواجهة مع backend unavailable.
8. كيف تفرق الواجهة بين model not trained وmodel loaded وneeds review.
9. كيف يجب أن تكون الوثائق متطابقة مع الحالة الحقيقية للنماذج والبيانات.
10. كيف تكتب test matrix للميزات الأساسية.

## خطة اختبار شاملة

### اختبار التشغيل

- Backend يعمل على المنفذ المتوقع.
- Frontend يفتح دون أخطاء JavaScript.
- `/health` يستجيب.
- الواجهة تعرض حالة النموذج الصحيحة.
- build production ينجح.

### اختبار Crop Recommendation

- إرسال profile صحيح.
- إرسال حقول ناقصة.
- إرسال N/P/K سالبة.
- إرسال humidity أكبر من 100.
- إرسال pH أكبر من 14.
- التأكد من عرض top-3 وdisclaimer.
- التأكد من تسجيل prediction في history.

### اختبار Disease Detection

- JPG صالح.
- PNG صالح.
- WEBP صالح.
- ملف نصي باسم صورة.
- صورة تالفة.
- ملف أكبر من 12 MB.
- عدم وجود model checkpoint.
- وجود model لكن crop غير مدعوم.
- confidence أقل من threshold.
- غياب knowledge card.

### اختبار Scenario Management

- حفظ scenario باسم صحيح.
- رفض اسم فارغ.
- عرض السيناريوهات.
- مقارنة 2 إلى 5 سيناريوهات.
- رفض IDs مكررة.
- حذف scenario.
- التعامل مع ID غير موجود.

### اختبار Training Lab

- عدم وجود CSV.
- وجود train فقط.
- وجود train/val/test.
- تقرير موجود.
- تقرير غير موجود.
- عرض 8/22 وعدم تحويلها إلى 22/22.
- تحديث البيانات بزر Refresh.

## مشاكل وثائق يجب مراجعتها

- بعض README تقول إن checkpoint غير موجود، بينما يوجد checkpoint فعليًا داخل `ml-pipeline/models`.
- وثائق المسار الجذري تشير إلى Node/Express، بينما الوثائق داخل `ml-pipeline` تشير إلى FastAPI.
- يجب توضيح أن disease model الحالي يدعم 8/22 فقط.
- يجب إصلاح الترميز النصي الخاطئ في بعض ملفات HTML وREADME.
- يجب حذف أو توضيح أوامر التشغيل القديمة أو المتعارضة.
- يجب توثيق أن dataset الكاملة لا تُسلّم داخل المشروع بسبب الحجم والحقوق.

## أسئلة يجب أن تجيب عنها

1. كيف تعرف أن الواجهة متصلة بالBackend الصحيح؟
2. ما الفرق بين test failure بسبب الكود وtest failure بسبب غياب dataset؟
3. ماذا يجب أن يظهر للمستخدم إذا لم يكن النموذج جاهزًا؟
4. لماذا يجب ألا نخفي missing crops في Training Lab؟
5. ما الفرق بين scenario history وprediction history؟
6. ما أقل مجموعة اختبارات يجب تشغيلها قبل العرض؟
7. ما الملفات التي يجب ألا تُسلّم مثل node_modules و.venv والكاش؟
8. كيف تكتب خطوات إعادة تشغيل المشروع لشخص جديد؟

## مخرجاتك النهائية

- Test Matrix مكتوبة.
- تقرير QA مع Pass/Fail/Blocked.
- README نهائي موحد.
- Demo script من 5 إلى 10 دقائق.
- قائمة known limitations.
- قائمة الملفات التي يجب استبعادها من النسخة النهائية.
- مراجعة نهائية لكل claims العلمية في الواجهة والتقرير.
