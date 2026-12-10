# ملف مذاكرة الشخص الثاني
## Frontend وتجربة المستخدم

## الهدف الرئيسي

مسؤوليتك هي فهم الواجهات الموجودة، اختيار الواجهة الرسمية للتسليم، توحيد التصميم والتنقل، والتأكد من أن المستخدم يرى حالات واضحة للنجاح والخطأ والانتظار وعدم جاهزية النموذج.

## الملفات المطلوب مذاكرتها

### الواجهة الجذرية

- `src/App.jsx`
- `src/styles.css`
- `src/main.jsx`
- `src/data/sources.js`
- `public/crop-model.json`
- `index.html`

### الواجهة المتكاملة داخل ml-pipeline

- `ml-pipeline/frontend/src/App.jsx`
- `ml-pipeline/frontend/src/App.css`
- `ml-pipeline/frontend/src/index.css`
- `ml-pipeline/frontend/src/main.jsx`
- `ml-pipeline/frontend/src/components/Header.jsx`
- `ml-pipeline/frontend/src/components/Icons.jsx`
- `ml-pipeline/frontend/src/components/AmbientField.jsx`
- `ml-pipeline/frontend/src/components/Tilt3D.jsx`
- `ml-pipeline/frontend/src/components/HologramScene3D.jsx`
- `ml-pipeline/frontend/package.json`
- `ml-pipeline/frontend/vite.config.js`

## ما يجب فهمه

1. كيف يحدد `App.jsx` الصفحة أو الوحدة النشطة.
2. الفرق بين الواجهة الجذرية التي تستخدم preview/local crop model والواجهة المتكاملة التي تستخدم FastAPI.
3. كيف تنتقل البيانات من form إلى API ثم إلى ResultCard.
4. كيف تعرض الواجهة حالات loading وerror وempty وoffline.
5. كيف يعمل تصميم Spectral Crop Lab في `src/styles.css`.
6. كيف تتعامل الواجهة مع الشاشات الصغيرة.
7. كيف تعمل accessibility: labels، focus، aria attributes، ورسائل الخطأ.
8. كيف تُعرض حالة نموذج المرض دون اختراع تشخيص.
9. كيف يتم عرض التحذير العلمي وعدم اعتبار النتيجة ضمانًا زراعيًا.

## الصفحات التي يجب أن تراجعها

### Dashboard

- ملخص المشروع.
- حالة Backend.
- حالة النماذج.
- روابط الوحدات الأساسية.

### Crop Recommendation

- إدخال الخصائص السبعة.
- عرض أفضل ثلاثة محاصيل.
- عرض النموذج والقيود.

### Disease Detection

- رفع JPG/PNG/WEBP.
- المعاينة قبل الإرسال.
- رسالة النموذج غير الجاهز.
- عرض confidence وreview عند تفعيل النموذج.

### Training/Data Lab

- حالة dataset.
- crop coverage.
- أوامر التدريب والتدقيق.
- عدم عرض source records كأنها صور محلية.

## المهام العملية قبل التسليم

- تحديد واجهة واحدة رسمية وعدم تشغيل واجهتي `src` و`ml-pipeline/frontend` دون توضيح.
- جعل اسم الـAPI والـport واضحين في الإعدادات.
- اختبار كل شاشة عند توقف Backend.
- اختبار الحقول الفارغة والقيم السالبة والرطوبة خارج 0–100 وpH خارج 0–14.
- اختبار رفع ملف ليس صورة وملف أكبر من 12 MB.
- مراجعة responsive على شاشة كبيرة وشاشة هاتف.
- إصلاح النصوص التي تظهر بترميز خاطئ مثل `Â·` أو `â...`.
- مراجعة العناوين والأزرار والـtooltips قبل العرض.
- التأكد من عدم وجود نص يقول إن المرض مؤكد أو أن العلاج مضمون.

## أسئلة يجب أن تجيب عنها

1. أي ملف هو نقطة تشغيل React؟
2. ما الفرق بين `src/App.jsx` و`ml-pipeline/frontend/src/App.jsx`؟
3. ما الذي يحدث عند فشل `/health`؟
4. أين يتم عرض رسالة `model not ready`؟
5. كيف تمنع الواجهة إرسال ملف غير مقبول؟
6. ما الفرق بين preview المحلي وupload إلى Backend؟
7. كيف تشرح للمستخدم أن model score ليس تشخيصًا مؤكدًا؟

## مخرجاتك النهائية

- UI موحد نهائي.
- جدول بالصفحات وحالاتها.
- قائمة responsive/accessibility checks.
- صور أو تسجيل قصير للعرض النهائي.
- قائمة النصوص العلمية التي تمت مراجعتها.
