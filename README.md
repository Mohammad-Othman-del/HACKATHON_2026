<div align="center">

# حكاية سوق · Old City Stories

**كل باب في البلدة القديمة له حكاية — Every door in the Old City has a story**

[العربية](#-حكاية-سوق--قصص-البلدة-القديمة) · [English](#-hikayat-suq--old-city-stories)

</div>

---

# 🏛️ حكاية سوق — قصص البلدة القديمة

تطبيق ويب تقدّمي (PWA) ثنائي اللغة (**العربية والإنجليزية**) طُوّر ضمن **هاكاثون ITIQ 2026** لإحياء القصص الإنسانية والتاريخية لأسواق وورش ومعالم **البلدة القديمة في القدس**. يربط التطبيق الزوار بأصحاب المحلات والحرفيين عبر رمز **QR** على باب كل مكان، ليحوّل المشي في الأزقة إلى تجربة استكشاف تفاعلية تدعم الاقتصاد المحلي وتعمل حتى مع ضعف الإنترنت داخل الأسوار.

## 🎯 المشكلة والحل

- **المشكلة:** يمرّ آلاف الزوار يوميًا بجانب ورش عريقة ومحلات عائلية عمرها عقود دون معرفة قصتها أو تاريخها، بينما يعاني أصحاب المحلات من ضعف الترويج الرقمي، كما يعاني الزوار من ضعف شبكة الإنترنت داخل أزقة البلدة القديمة.
- **الحل:** يمنح **حكاية سوق** كل محل ومعلم لوحة QR تفتح حكايته باللغتين العربية والإنجليزية بالصوت والنص، مع مرشد ذكي، ومسار مشي مخصص يمر بالمحلات المحلية، وجواز حكايات يحفّز الزائر على الشراء والاستكشاف عبر النقاط والخصومات.

## ✨ المميزات الرئيسية

1. **حكايات الأماكن بالصوت والنص (`/place/:id`)**
   - عرض قصة المحل أو المعلم بالعربية والإنجليزية مع زر لتبديل لغة القصة في أي وقت.
   - تشغيل التسجيل الصوتي لصاحب المكان، أو **القراءة الصوتية التلقائية (Text-to-Speech)** عند عدم وجود تسجيل صوتي بعد.
   - ألبوم صور تفاعلي، وخريطة مصغّرة للموقع مع زر اتجاهات المشي.

2. **ماسح QR مدمج ولوحات جاهزة للطباعة (`/scan`, `/owner/qr`)**
   - مسح سريع لرموز QR مباشرة من كاميرا المتصفح (`jsQR`) مع خيار تجربة بدون كاميرا للعرض التقديمي.
   - صفحة مخصصة لطباعة بطاقات QR بتصميم قوس مقدسي جاهزة للتعليق على أبواب المحلات.

3. **مخطط المسارات الذكي داخل الأسوار (`/trail`)**
   - يختار الزائر **نقطة البداية** (باب العامود، باب الخليل، أي مكان، أو موقعه عبر GPS)، و**المدة** (1–4 ساعات)، و**الاهتمامات** (تاريخ، أماكن دينية، طعام وحلويات، حِرف وورش)، وخيار **معي أطفال** و**الأماكن التي لم أزرها بعد**.
   - **محرك هجين (ذكاء اصطناعي + تحسين جغرافي):** يختار الذكاء الاصطناعي المحطات مع ضمان إدراج محلات محلية، ثم يرتّبها محرك `trailGeo` باستخدام **Haversine + Nearest-Neighbor + 2-Opt** لمنع التعرج والعودة للخلف، مع حساب وقت ومسافة المشي بين كل محطة وأخرى.
   - إمكانية حذف أي محطة، وتتبع التقدم في المسار، وفتح المسار كاملًا في **خرائط جوجل (Google Maps)**.

4. **خريطة البلدة القديمة التفاعلية والعمل بدون إنترنت (`/map`)**
   - خريطة شوارع حقيقية (`Leaflet` + `OpenStreetMap`) ترسم مسار المشي عبر الأزقة الفعلية باستخدام موجه المشاة `routed-foot` مع **سياج جغرافي (Geofence)** يضمن بقاء المسار بالكامل داخل أسوار البلدة القديمة.
   - تبديل فوري أو تلقائي إلى **خريطة تخطيطية مرسومة (SVG)** عند انقطاع الإنترنت.

5. **اسأل المرشد بالذكاء الاصطناعي (`GuideChat`)**
   - محادثة تفاعلية متعددة الأدوار تجيب عن أسئلة الزائر **من حقائق وقصة المكان فقط** دون اختلاق معلومات، مع دعم Google Gemini وOpenAI ووضع تجريبي بدون مفتاح.

6. **جواز الحكايات والنقاط والعروض (`/passport`)**
   - جمع الأختام والنقاط تلقائيًا (`+10` نقاط لاكتشاف حكاية، `+30` نقطة عند تأكيد الشراء برمز المحل مع حماية ضد التكرار خلال 24 ساعة).
   - استبدال النقاط بقسائم خصم ذات رموز فريدة (`CODE-XXXX`) مع خيار لصاحب المحل لتحديد القسيمة كمستخدمة، وشريط تقدم لإنجازات الاستكشاف.

7. **لوحة صاحب المحل وباني الحكايات بالذكاء الاصطناعي (`/owner`, `/owner/story`)**
   - معالج من 3 خطوات يتيح لصاحب المحل تسجيل صوته (مع تفريغ تلقائي للعربية في Chrome/Edge)، ورفع صور المحل، وتحديد منطقته أو موقعه عبر GPS، ليصوغ الذكاء الاصطناعي الحكاية ويترجمها للإنجليزية وينشرها فورًا مع رمز QR الخاص بها.

8. **تطبيق يعمل بدون إنترنت (Offline-First PWA)**
   - يدعم التثبيت على الهاتف وزر **"احفظ للعمل بدون إنترنت"** عبر Service Worker لحفظ الصفحات والصور قبل الدخول إلى الأزقة.

## 🛠️ التقنيات المستخدمة

| الطبقة | التقنيات |
| --- | --- |
| الواجهة الأمامية | React 19 · Vite 8 · React Router 7 · CSS Variables (RTL/LTR) |
| الخرائط والمسارات | Leaflet · OpenStreetMap · OSM Pedestrian Routing (`routed-foot`) · Haversine + 2-Opt |
| رموز QR والوسائط | `jsqr` · `qrcode.react` · Web Speech API (STT & TTS) · MediaRecorder |
| الذكاء الاصطناعي والخادم | Vercel Serverless Function (`api/ai.js`) · Google Gemini (`gemini-2.5-flash`) / OpenAI (`gpt-4o-mini`) بوضع JSON |
| العمل بدون إنترنت | PWA Manifest · Service Worker (`public/sw.js`) · `localStorage` |

## 🚀 التشغيل المحلي

### المتطلبات
- Node.js 18 أو أحدث

### الخطوات

```bash
git clone https://github.com/Mohammad-Othman-del/HACKATHON_2026.git
cd HACKATHON_2026
npm install
npm run dev
```

*(على Windows PowerShell في حال حظر سكربتات `npm.ps1`، استخدم `npm.cmd install` و`npm.cmd run dev`.)*

افتح المتصفح على: **http://localhost:5173**

### تفعيل الذكاء الاصطناعي (اختياري)

بدون مفتاح API يعمل التطبيق بالكامل باستخدام مسارات وحكايات تجريبية ذكية. لتفعيل الذكاء الاصطناعي الحقيقي:

1. انسخ ملف `.env.example` إلى `.env`
2. أضف أحد المفتاحين:
   ```env
   GEMINI_API_KEY=your_gemini_key_here
   # أو
   OPENAI_API_KEY=your_openai_key_here
   ```
3. أعد تشغيل `npm run dev`

### تجربة وضع عدم الاتصال (الإنتاج)

يعمل الـ Service Worker في نسخة البناء النهائية:

```bash
npm run build
npm run preview
```

## ☁️ النشر على Vercel

1. ادفع المستودع إلى GitHub (فرع `main`).
2. من لوحة Vercel اختر **New Project** واستورد المستودع.
3. أضف `GEMINI_API_KEY` (أو `OPENAI_API_KEY`) في **Settings → Environment Variables**.
4. بعد النشر، افتح صفحة `/owner/qr` على الرابط الحي واطبع أكواد QR.

## 📁 هيكل المشروع

| المسار | الوصف |
| --- | --- |
| `src/pages/` | الصفحات الرئيسية: `Home`, `Place`, `MapPage`, `TrailPlanner`, `Passport`, `Scan`, `Owner`, `StoryBuilder`, `QrCodes` |
| `src/components/` | المكونات القابلة لإعادة الاستخدام: `RealMap`, `PlaceMap`, `PlaceMedia`, `PlaceImage`, `GuideChat`, `ShopOffers`, `Icon` |
| `src/lib/trailGeo.js` | محرك المسارات الجغرافي (Haversine، تحسين 2-Opt، موجه المشاة، السياج الجغرافي، روابط خرائط جوجل) |
| `src/data/places.json` | بيانات الأماكن والورش والحكايات والعروض باللغتين |
| `src/store.js` | إدارة الحالة المحلية، الجواز، النقاط، القسائم، الوسائط، وطلبات الذكاء الاصطناعي |
| `src/i18n.jsx` | نصوص الواجهة بالكامل بالعربية والإنجليزية وإدارة اتجاه RTL/LTR |
| `src/index.css` | نظام التصميم والألوان المستوحى من حجر القدس والذهب |
| `api/` | دالة الخادم للذكاء الاصطناعي (`api/ai.js`, `api/_ai-core.js`) |
| `public/` | صور الأماكن، أيقونة التطبيق، ملف `manifest.webmanifest`، و`sw.js` |

---

# 🏛️ Hikayat Suq — Old City Stories

A bilingual (**Arabic & English**, RTL/LTR) Progressive Web App built for the **ITIQ Hackathon 2026** that brings the human and historical stories of **Jerusalem's Old City** shops, workshops, and landmarks to life. By placing a QR plaque on every door, the app turns walking through the alleys into an interactive storytelling journey that drives foot traffic and sales to local artisans—even where mobile reception is weak.

## 🎯 Problem & Solution

- **The Problem:** Visitors walk past multi-generational Old City workshops without knowing their heritage, shop owners lack simple digital storytelling tools, and narrow stone alleys have unreliable cellular connectivity.
- **The Solution:** **Hikayat Suq** gives every shop and landmark a door-mounted QR code that opens its bilingual story in text and audio, paired with a grounded AI local guide, an Old City walking trail planner that always includes local shops, and a points-and-coupons passport that rewards visiting and buying locally.

## ✨ Key Features

1. **Bilingual Place Stories & Audio / TTS (`/place/:id`)**
   - Read stories in Arabic or English with a per-story language toggle.
   - Plays recorded owner audio when available, or provides built-in **Text-to-Speech (Web Speech API)** narration automatically in the story's language.
   - Includes a photo album lightbox and an embedded mini-map with Google Maps walking directions.

2. **Built-In QR Scanner & Printable Door Plaques (`/scan`, `/owner/qr`)**
   - In-browser camera QR scanner (`jsQR`, throttled to save battery) with a one-tap demo scan mode for live pitches.
   - Print-ready arched QR cards for every shop and landmark.

3. **Hybrid AI + Geographic Trail Planner (`/trail`)**
   - Pick a **starting point** (Damascus Gate, Jaffa Gate, Anywhere, or live GPS), **duration** (1–4 hours), **interests** (History, Holy Sites, Food & Sweets, Crafts), **with kids**, and **unvisited places only**.
   - **Hybrid Route Engine:** AI selects relevant stops (ensuring local shops are included), then `src/lib/trailGeo.js` optimizes stop order with **Haversine + Nearest-Neighbor + 2-Opt** so routes never zig-zag, calculates leg-by-leg walking times and distances, tracks stamped progress, supports removing stops, and exports the full multi-stop walk to **Google Maps**.

4. **Interactive & Offline Old City Map (`/map`)**
   - Real street map (`Leaflet` + `OpenStreetMap`) rendering pedestrian alleyway routes via OpenStreetMap's `routed-foot` service with an **Old City walls polygon geofence** so routes strictly stay inside the walls.
   - Seamless fallback (and manual toggle) to a hand-drawn **offline SVG map** when there is no internet.

5. **Grounded AI Local Guide (`GuideChat`)**
   - Multi-turn Q&A assistant (6-turn memory) that answers visitor questions strictly from the place's story and facts. Supports **Google Gemini** and **OpenAI**, with graceful offline/demo messaging.

6. **Story Passport, Points & Shop Offers (`/passport`)**
   - Collect passport stamps and earn points (`+10` pts per discovered story, `+30` pts per shopkeeper-confirmed purchase with a 24-hour anti-farming cooldown).
   - Redeem points for unique single-use voucher codes (`CODE-XXXX`) with a shopkeeper "Mark used" action, a dedicated **My Coupons** section, and a discovery progress bar.

7. **Shop Owner Panel & AI Story Builder (`/owner`, `/owner/story`)**
   - 3-step onboarding wizard: record or upload the owner's voice (with live Arabic speech-to-text in Chrome/Edge), upload shop photos, pick an Old City quarter or GPS coordinates, and let AI craft & translate the story into Arabic and English—ready to publish and print its QR code immediately.

8. **Offline-First PWA**
   - Installable web app with a Service Worker (`public/sw.js`) and a **"Save for offline use"** button so stories and photos keep working inside the Old City alleys.

## 🛠️ Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19 · Vite 8 · React Router 7 · Custom CSS Design System (RTL/LTR) |
| Maps & Geo-Routing | Leaflet · OpenStreetMap · OSM `routed-foot` Pedestrian Routing · Haversine + 2-Opt |
| QR & Media | `jsqr` · `qrcode.react` · Web Speech API (SpeechRecognition & SpeechSynthesis) · MediaRecorder |
| AI & Serverless API | Vercel Serverless Function (`api/ai.js`) · Google Gemini (`gemini-2.5-flash`) / OpenAI (`gpt-4o-mini`) JSON mode |
| Offline / Storage | PWA Manifest · Service Worker (`public/sw.js`) · `localStorage` |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+

### Run Locally

```bash
git clone https://github.com/Mohammad-Othman-del/HACKATHON_2026.git
cd HACKATHON_2026
npm install
npm run dev
```

*(On Windows PowerShell where `npm.ps1` execution is restricted, use `npm.cmd install` and `npm.cmd run dev`.)*

Open **http://localhost:5173** in your browser.

### Enable Live AI (Optional)

Without an API key, the app works out of the box using smart offline trails and demo answers. To enable live AI:

1. Copy `.env.example` to `.env`
2. Add one provider key:
   ```env
   GEMINI_API_KEY=your_gemini_key_here
   # or
   OPENAI_API_KEY=your_openai_key_here
   ```
3. Restart `npm run dev`

### Test Production Build & Offline Mode

The service worker activates on production builds:

```bash
npm run build
npm run preview
```

## ☁️ Deploy on Vercel

1. Push the repository to GitHub (`main` branch).
2. In Vercel, click **New Project** and import the repository.
3. Add `GEMINI_API_KEY` (or `OPENAI_API_KEY`) under **Settings → Environment Variables**.
4. Open `/owner/qr` on the live URL to print QR door plaques.

## 📁 Project Structure

| Path | Description |
| --- | --- |
| `src/pages/` | App routes: `Home`, `Place`, `MapPage`, `TrailPlanner`, `Passport`, `Scan`, `Owner`, `StoryBuilder`, `QrCodes` |
| `src/components/` | Reusable UI: `RealMap`, `PlaceMap`, `PlaceMedia`, `PlaceImage`, `GuideChat`, `ShopOffers`, `Icon` |
| `src/lib/trailGeo.js` | Geo-routing engine (Haversine, Nearest-Neighbor + 2-Opt, OSM foot routing, Old City geofence, Google Maps URLs) |
| `src/data/places.json` | Curated Old City shops, landmarks, bilingual stories, coordinates, and offers |
| `src/store.js` | Local state, passport stamps, points/cooldowns, unique vouchers, media, and `/api/ai` client |
| `src/i18n.jsx` | Complete Arabic and English UI dictionary and RTL/LTR provider |
| `src/index.css` | Jerusalem stone, wood brown, and gold leaf design tokens and responsive layout |
| `api/` | Serverless AI endpoint (`api/ai.js`, `api/_ai-core.js`) with input validation and native JSON mode |
| `public/` | Place photos, SVG icon, `manifest.webmanifest`, and offline `sw.js` |

> **Pitch note:** Place coordinates in `src/data/places.json` are approximate, and demo shops (`demo-*`) use demo purchase code `2026` for testing the loyalty flow.
