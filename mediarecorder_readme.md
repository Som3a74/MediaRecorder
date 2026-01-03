# MediaRecorder Explained - README

## 🧠 الفكرة ببساطة

تخيّل إن عندك:
- كاميرا 🎥
- شاشة 🖥️
- مايك 🎤

كلهم بيطلعوا **Stream** (تدفّق بيانات حي)

📌 `MediaRecorder` هو:
> جهاز تسجيل بيقف على الـ Stream ده ويحوّله لملف فيديو أو صوت

---

## الشكل العام
```js
const recorder = new MediaRecorder(stream, options);
```
- `stream` → مصدر التسجيل
- `options` → صيغة التسجيل

---

## 1️⃣ شرح السطر ده بالتفصيل
```js
mediaRecorder = new MediaRecorder(stream, { mimeType: "video/webm" });
```

### 🔹 stream
- نوعه: `MediaStream`
- بييجي من: `navigator.mediaDevices.getDisplayMedia()`
- يحتوي على:
  - Video Track
  - (اختياري) Audio Track

### 🔹 mimeType: "video/webm"
- MIME Type = وصف رسمي لنوع الملف
- أمثلة:
  | MIME | الملف |
  |------|------|
  | video/webm | webm |
  | video/mp4  | mp4  |
  | audio/webm | صوت  |
- ليه `webm`؟
  ✔ مدعوم في Chrome / Edge / Firefox
  ✔ مناسب للتسجيل المباشر
  ✔ مضغوط كويس

⚠️ المتصفح هو اللي بيحدد الصيغة المدعومة:
```js
MediaRecorder.isTypeSupported("video/webm")
```

---

## 2️⃣ srcObject يعني إيه؟
```js
videoElem.srcObject = stream;
```
- ليه مش `src`؟
  - `src` زمان كان للملفات الثابتة مثل `<video src="video.mp4"></video>`
  - `srcObject` للـ **داتا الحية (Live Data)**

### الفرق بصريًا
| src | srcObject |
|-----|-----------|
| ملف | بث حي |
| mp4 / webm | Camera / Screen |
| ثابت | Live |

### ليه srcObject ضروري؟
- تشوف التسجيل Live
- تعرض كاميرا
- تعرض شاشة

📌 أي حاجة Live = srcObject

---

## 3️⃣ MediaRecorder بيشتغل إزاي جوه؟
- يستقبل Frames من الـ Stream
- يضغطها (Codec)
- يطلع **Chunks**

```js
mediaRecorder.ondataavailable = (e) => {
  recordedChunks.push(e.data);
};
```
- `e.data` = قطعة فيديو نوعها **Blob**

---

## 4️⃣ يعني إيه Blob؟
- تخيّل Blob كده: **شنطة فيها داتا خام (Binary)**
- مش ملف
- مش نص
- مجرد بيانات

### أمثلة Blobs
| Blob | مثال |
|------|------|
| صورة | PNG |
| فيديو | WebM |
| PDF | ملف |

- JavaScript مش بيشتغل على Files مباشرة
- لازم: `Chunks → Blob → URL → Download`

---

## 5️⃣ ليه بنجمع recordedChunks؟
```js
recordedChunks.push(e.data);
```
- التسجيل مش بييجي مرة واحدة
- بييجي على دفعات
- 📦📦📦📦 → 🎥

---

## 6️⃣ تحويل Chunks لـ Blob واحد
```js
const blob = new Blob(recordedChunks, { type: "video/webm" });
```
- دمج كل القطع
- تحديد نوع الفيديو

---

## 7️⃣ ليه Blob مش File؟
| Blob | File |
|------|------|
| داتا خام | داتا + اسم |
| أخف | أثقل |
| مناسب للبث | مناسب للتخزين |

---

## 8️⃣ إزاي نخلي Blob قابل للتحميل؟
```js
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "screen-record.webm";
a.click();
```
- يحوّل Blob لرابط مؤقت
- يحاكي ضغط زر التحميل
- المستخدم ينزل الفيديو

---

## 🔚 الخلاصة الذهنية
```
Screen / Camera
      ↓
  MediaStream
      ↓
 MediaRecorder
      ↓
   Blobs (chunks)
      ↓
   Blob واحد
      ↓
   Object URL
      ↓
   Download
```

