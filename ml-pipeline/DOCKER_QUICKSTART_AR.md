# تشغيل SmartCrop AI باستخدام Docker

## المتطلبات

- تثبيت **Docker Desktop** وتشغيله.

## التشغيل السريع

يمكن تشغيل المشروع من **المجلد الرئيسي** (`SmartCrop_AI_Project`) أو من داخل **`ml-pipeline`**:

```powershell
docker compose up --build
```

وللتشغيل في الخلفية:

```powershell
docker compose up --build -d
```

## الروابط بعد التشغيل

- **الواجهة الأمامية (Frontend):** `http://localhost:8080`
- **توثيق API التفاعلي (Swagger):** `http://localhost:8000/docs`
- **فحص جاهزية الخادم (Health):** `http://localhost:8000/health`
- **حالة نموذج الأمراض:** `http://localhost:8000/disease/status`

## ما الذي تم تجهيزه داخل Docker؟

1. **ملفات `.dockerignore`:** تستبعد `.venv` و`node_modules` و`data/hf_cache` و`data/plant_expert/images` وملفات التدريب الضخمة حتى يكون البناء سريعًا وخفيفًا.
2. **Backend (`Dockerfile.backend`):** مبني على `python:3.11-slim` مع `requirements.txt` ومكتبات PyTorch/TorchVision نسخة CPU لتشغيل نموذج **GaussianNB** ونموذج **EfficientNet-B0** مع `HEALTHCHECK` تلقائي.
3. **Frontend (`frontend/Dockerfile` + `nginx.conf`):** بناء Vite/React وتقديمه عبر `nginx:1.27-alpine` مع reverse proxy لمسار `/api/` إلى الخادم الخلفي ودعم رفع صور حتى 15 MB.
4. **استمرارية البيانات:** حفظ قاعدة SQLite (`smartcrop_history.db`) داخل Docker volume باسم `smartcrop_storage` حتى لا تضيع السجلات والسيناريوهات عند إعادة التشغيل.

## التحقق والاختبار

```powershell
docker compose ps
python ml-pipeline/smoke_test.py
```

## الإيقاف

```powershell
docker compose down
```

ولحذف البيانات المخزنة في الـ volume أيضًا:

```powershell
docker compose down -v
```
