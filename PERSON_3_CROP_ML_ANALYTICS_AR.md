# ملف مذاكرة الشخص الثالث
## Crop Recommendation وExplainability وAnalytics

## الهدف الرئيسي

مسؤوليتك هي فهم نموذج توصية المحاصيل المبني على GaussianNB، والتحقق من المدخلات والنتائج، وشرح المقارنة بين النماذج بطريقة صحيحة علميًا.

## الملفات المطلوب مذاكرتها

### التدريب والبيانات

- `ml-pipeline/scripts/train_crop_model.py`
- `ml-pipeline/notebooks/01_eda.ipynb`
- `ml-pipeline/notebooks/02_model_training.ipynb`
- `ml-pipeline/data/raw/Crop_recommendation.csv`
- `ml-pipeline/models/crop_recommendation_pipeline.joblib`
- `public/crop-model.json`

### Backend

- `ml-pipeline/backend/schemas.py`
- `ml-pipeline/backend/main.py`
- `ml-pipeline/backend/analytics_routes.py`

### Frontend

- `ml-pipeline/frontend/src/components/CropForm.jsx`
- `ml-pipeline/frontend/src/components/ResultCard.jsx`
- `ml-pipeline/frontend/src/components/Explainability.jsx`
- `ml-pipeline/frontend/src/components/AnalyticsDashboard.jsx`
- `ml-pipeline/frontend/src/components/ModelComparison.jsx`
- `ml-pipeline/frontend/src/services/api.js`

## ما يجب فهمه

1. معنى كل feature من N وP وK والحرارة والرطوبة وpH والأمطار.
2. كيف يقرأ `train_crop_model.py` البيانات ويبني Pipeline من GaussianNB.
3. لماذا ترتيب الخصائص مهم جدًا.
4. كيف يتم حساب `predict` و`predict_proba`.
5. الفرق بين predicted crop وtop probabilities.
6. كيف يتم تقسيم البيانات إلى train/test بطريقة stratified.
7. كيف تعمل 5-fold cross-validation.
8. معنى Accuracy وMacro Precision وMacro Recall وMacro-F1.
9. كيف تعمل مقارنة KNN وDecision Tree وRandom Forest وGaussianNB وSVM.
10. كيف يحسب `/explain` مساهمة كل feature إحصائيًا مقارنة بالمحصول المنافس.
11. لماذا explainability لا يثبت سببًا زراعيًا أو ضمان نجاح المحصول.
12. لماذا dataset benchmark لا يضمن suitability في حقل حقيقي.

## نقاط يجب التحقق منها

- عدد المحاصيل يجب أن يكون 22.
- عدد الخصائص يجب أن يكون 7.
- تطابق classes بين `crop-model.json` وjoblib.
- تطابق نتائج المتصفح مع نتائج FastAPI.
- عدم عرض score على أنه probability معاير ميدانيًا.
- توضيح وحدات القياس وعدم الخلط بين ratio وkg/ha وmg/kg.

## المهام العملية قبل التسليم

- تشغيل `train_crop_model.py` في البيئة الصحيحة.
- تشغيل notebook الأول وتسجيل shape وmissing values وduplicates وclass distribution.
- تشغيل notebook الثاني وتسجيل نتائج المقارنة.
- اختبار أربعة profiles من `CropForm.jsx`.
- إرسال نفس profile إلى `/predict` ومقارنة النتيجة مع المتصفح.
- تجربة قيمة خارج نطاق dataset والتأكد من ظهور warning في explainability.
- توثيق أعلى نموذج حسب Macro-F1، مع ذكر أن المقارنة ليست تقييمًا ميدانيًا.
- فحص مصفوفة الالتباس وتحديد أكثر المحاصيل التباسًا.

## أسئلة يجب أن تجيب عنها

1. لماذا استُخدم GaussianNB؟
2. ما الافتراض الإحصائي الأساسي لـGaussianNB؟
3. لماذا نستخدم Macro-F1 وليس Accuracy فقط؟
4. ما الفرق بين train/test split وcross-validation؟
5. لماذا لا تعني نسبة 95% أن المحصول سينجح في مزرعة حقيقية؟
6. ماذا يحدث إذا تغير ترتيب features؟
7. كيف تشرح feature contribution لشخص غير متخصص؟
8. ما الفرق بين التفسير الإحصائي والسبب الزراعي؟

## مخرجاتك النهائية

- تقرير EDA مختصر.
- جدول مقارنة النماذج.
- جدول sample inputs ونتائجها.
- توثيق للـ7 features والـunits.
- شرح واضح لحدود النموذج.
- اختبارات تطابق بين frontend وbackend.
