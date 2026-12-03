# سجل التغييرات — CHANGELOG

يتبع هذا السجل نمط [Keep a Changelog](https://keepachangelog.com/ar/1.0.0/) والترقيم الدلالي المرحلي.

## [0.3.0-phase3-qa] — 2026-12-02
### المضاف (Added)
- عالم الحروف العربية الحقيقي بست مراحل: مزرعة الكلمات، صيد الحروف، تتبع Canvas، أشكال الحروف، تركيب الكلمات، والتحديات الصوتية.
- بنك 28 حرفًا والحركات الثلاث ومولّد الأشكال السياقية و12 كلمة و9 تحديات مواضع و5 مسارات تتبع موجهة.
- مولّد حتمي متعدد النسخ يغطي الحروف الـ28 كأهداف مباشرة، مع تدرج الخيارات وأطوال الكلمات وتسامح التتبع.
- تسجيل مهارات حقيقي وربط بالتكيف والتقدم والمكافآت واستعادة نجمة البيان، مع محاولات لمس وOffline.
- 34 صورة Twemoji محلية مع الإسناد والرخصة، و10 اختبارات وحدة و3 اختبارات Playwright و9 لقطات وتقرير `PHASE3_QA_REPORT.md`.

### الإصلاح والاستقرار (Fixed)
- تصحيح أمثلة عربية غير مطابقة وضمان عدم بدء مشتتات الصوتيات بالمقطع المطلوب.
- تثبيت أهداف اللمس في صيد الحروف ونقل الحركة إلى داخل الأزرار.
- انتظار سياج GPU قبل إعلان جاهزية أول إطار WebGL البرمجي.
- عزل Playwright عن ملفات `node:test` وإضافة اختبارات الوحدة وPhase 3 إلى CI.

### التحقق (Verified)
- `10/10 Unit` و`3/3 Phase 3 E2E` و`10/10 Checks` و`10/10` اختبارات انحدار Phase 1/2.
- صفر Console/Page/Network errors في رحلة Phase 3 النهائية؛ المرحلة جاهزة لاعتماد المالك ولا تُعد معتمدة بعد.
- فُتح PR #1 ونجح GitHub Actions Run 47216250466 في lint و10/10 Unit وBuild؛ Playwright المستضاف اليدوي اختياري ولم يبدأ بسبب صلاحية dispatch.

## [0.2.0-phase2-qa] — 2026-12-02
### الإصلاح والاستقرار (Fixed)
- توحيد npm مع `package-lock.json` وحل تعارض `esbuild` مع Vite والتحقق من `npm ci` دون تجاوزات.
- إزالة Gemini وExpress وdotenv وMotion واعتماديات القالب غير المستخدمة.
- تضمين خطوط Cairo وTajawal محليًا وإزالة طلبات Google Fonts لتحسين Offline والخصوصية.
- إضافة إشارة أول إطار WebGL وانتظار جاهزية المشهد قبل مغادرة Splash تلقائيًا.
- جعل اختبارات Canvas تنتظر الإطار المرسوم بدل مهل ثابتة، وإصلاح إعدادات Vite والمعاينة.

### التحقق (Verified)
- `npm run lint` و`npm run build`: ناجحان.
- `tests/phase1`: `7/7 PASS` و13 لقطة محدثة.
- `tests/phase2`: `3/3 PASS` و`6/6 Checks PASS` و14 لقطة محدثة وصفر أخطاء تشغيل أو شبكة.
- إصدار `reports/phase2/PHASE2_QA_REPORT.md`؛ المرحلة الثانية جاهزة لاعتماد المالك.

## [Unreleased / Docs & Phase 2 Review] — 2026-11-17
### المضاف (Added)
- منظومة التوثيق الشاملة في `docs/` (`project/`, `architecture/`, `roadmap/`, `phases/PHASE_00..16`, `quality/`, `security/`, `development/`, `handover/`, `templates/`, `diagrams/`).
- ملفات حوكمة المستودع في الجذر: `README.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `LICENSE`, `SECURITY.md`, `CODE_OF_CONDUCT.md`.
- قوالب GitHub Issues (`.github/ISSUE_TEMPLATE/*`) وخط أنابيب التحقق المستمر (`.github/workflows/ci.yml`).

### قيد المراجعة (In Review — Phase 2 Code Implemented)
- ربط الشاشات الـ 14 الأساسية في `src/App.tsx` و`src/screens/`.
- حزمة اختبارات `tests/phase2/game-flow.spec.ts` مع 14 لقطة شاشة في `reports/phase2/screenshots/` (بانتظار إغلاق التشغيل المجمع الكامل وإصدار `PHASE2_QA_REPORT.md`).

## [0.1.0-phase1] — 2026-11-15
### المضاف والمُتحقق منه
- استكمال والتحقق من المرحلة الأولى (`CONDITIONALLY APPROVED`): مجسما **لولو** و**نونو** ثلاثيا الأبعاد، 13 حركة، 8 تعبيرات، 9 تفاعلات ثنائية، ومختبر الشخصيات (`?mode=character-lab`).
- معالجة تسرب 22 هندسية وجه وتصفية `RoomEnvironment` و`shadow.map` وحساب `rawDt` الحقيقي.
- حزمة `tests/phase1/character-lab.spec.ts` (`7/7 PASS`) و`reports/phase1/PHASE1_QA_REPORT.md` + 13 لقطة شاشة.

## [0.0.0-phase0] — المرحلة صفر
### المضاف
- تأسيس النواة التقنية: `gameStore.tsx`, `screenRouter.ts`, `worldRegistry.ts`, `indexedDbService.ts`, `localStorageService.ts`, `audioManager.ts`, `public/sw.js`, `capacitor.config.ts`, و`docs/TECHNICAL_ARCHITECTURE.md`.
