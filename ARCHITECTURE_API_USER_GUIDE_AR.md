# SmartCrop AI — Architecture وAPI ودليل المستخدم

## 1. المسار الرسمي المقترح

استخدموا:

```text
ml-pipeline/frontend + ml-pipeline/backend
```

الواجهة تعمل غالبًا على `http://127.0.0.1:5173`، وFastAPI على `http://127.0.0.1:8000`.

## 2. الرسم المعماري

```text
User Browser
    ↓
React/Vite Frontend
    ↓ HTTP + JSON/FormData
FastAPI Backend
    ├── Crop model: joblib + GaussianNB
    ├── Disease model: EfficientNet checkpoint
    ├── Analytics and explainability
    └── SQLite history/scenarios
```

## 3. أهم Endpoints

| Method | المسار | الاستخدام |
|---|---|---|
| GET | `/health` | التأكد من تشغيل API وتحميل crop model |
| POST | `/predict` | إرسال خصائص التربة والجو |
| GET | `/disease/status` | حالة نموذج الأمراض |
| POST | `/disease/predict` | رفع صورة وتحليلها |
| GET | `/training/status` | حالة البيانات والتدريب والتغطية |
| GET | `/dashboard/summary` | ملخص البيانات والتنبؤات |
| GET | `/models/compare` | مقارنة المصنفات |
| POST | `/explain` | تفسير تنبؤ crop إحصائيًا |
| GET/DELETE | `/history` | عرض أو مسح السجل |
| GET/POST/DELETE | `/scenarios` | إدارة السيناريوهات |

## 4. مثال طلب `/predict`

```json
{
  "N": 90,
  "P": 42,
  "K": 43,
  "temperature": 20.8,
  "humidity": 82.0,
  "ph": 6.5,
  "rainfall": 202.9
}
```

النتيجة تحتوي على `predicted_crop` و`top_probabilities`. لا تفسر الرقم على أنه ضمان نجاح.

## 5. تشغيل Windows

### Backend

من مجلد `ml-pipeline`:

```powershell
.venv\Scripts\activate
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

أو شغل `run_backend_windows.bat`.

### Frontend

في نافذة ثانية:

```powershell
cd ml-pipeline\frontend
npm install
npm run dev
```

أو شغل `ml-pipeline\run_frontend_windows.bat`.

افتح `http://127.0.0.1:5173`.

## 6. دليل المستخدم

### توصية محصول

افتح Recommendation، أدخل القيم السبعة، اضغط Predict، واقرأ المحصول المقترح وأفضل ثلاثة scores. استخدم Explanation لفهم مساهمة الخصائص، ثم احفظ السيناريو إذا أردت مقارنته لاحقًا.

### تحليل صورة

افتح Disease، اختر JPG أو PNG أو WEBP أقل من 12 MB، انتظر النتيجة، واقرأ top-3 وconfidence. إذا ظهرت `needs_review` فلا تعتمد على النتيجة وحدها.

### Training Lab

راجع حالة dataset والتغطية والتقرير. إذا ظهرت 8/22، فهذا يعني أن نموذج الصور لا يغطي المحاصيل الأخرى.

## 7. الأخطاء الشائعة

- `503`: النموذج غير موجود أو غير محمل.
- `422`: بيانات الطلب ناقصة أو نوعها خاطئ.
- CORS error: الواجهة على منفذ غير مسموح به، أو تتصل بعنوان Backend خاطئ.
- Disease model not ready: لم يتم تجهيز checkpoint/config/labels المتوافقة.

## 8. ملاحظة مهمة عن المسار الجذري

`src/` و`server/` يمثلان مسارًا آخر. الواجهة الجذرية تستخدم منفذ 3000 وNode على 3100، بينما واجهة ML تستخدم 5173 وFastAPI على 8000. لا تستخدموهما كأنهما تطبيق واحد إلا بعد توحيد الإعدادات.
