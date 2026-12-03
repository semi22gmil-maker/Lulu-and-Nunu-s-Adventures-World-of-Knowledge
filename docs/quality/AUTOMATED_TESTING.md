# الاختبار الآلي (Unit & Playwright & CI) — AUTOMATED TESTING

## 1. الإعداد المعتمد (`playwright.config.ts`)
- مجلد الاختبارات: `./tests`، و`testMatch: **/*.spec.ts` لعزل اختبارات `node:test` عن runner المتصفح.
- المتصفح: Headless Chromium مع رايات WebGL البرمجية:
  `--use-gl=angle --use-angle=swiftshader --enable-webgl --ignore-gpu-blocklist`.
- خادم الاختبار التلقائي: `npm run build && npm run preview -- --port 4173 --host 127.0.0.1`.
- عدد العمال: `workers: 1` (`fullyParallel: false`) لتجنب تداخل سياقات WebGL وموارد CPU أثناء قياس البكسلات.

---

## 2. الحزم الموجودة حاليًا في المستودع

### أ. اختبارات الوحدة: `tests/unit/arabicWorld.test.ts`
- **الأمر:** `npm run test:unit` (`tsx --test tests/unit/*.test.ts`).
- **النطاق:** 10 اختبارات لبنك 28 حرفًا وصحة الأمثلة، حتمية الخطط، نسخ المحتوى، فرادة الخيارات وصحة المشتتات، أعداد الخيارات، أطوال الكلمات، البلاطات المكررة، الحركات والأشكال، ومسارات وتسامح التتبع.
- **الحالة الفعلية:** `10/10 PASS`.

### ب. حزمة المرحلة الأولى: `tests/phase1/character-lab.spec.ts`
- **المسار المختبر:** `/?mode=character-lab`.
- **النطاق:** 7 اختبارات للشخصيتين، 13 حركة، 8 تعبيرات، 9 تفاعلات، الكاميرا والإضاءة، اللمس، و3 دورات تركيب/فك لموارد WebGL.
- **الحالة الفعلية بعد تغييرات Phase 3:** `7/7 PASS` و13 لقطة محدثة.

### ج. حزمة المرحلة الثانية: `tests/phase2/game-flow.spec.ts`
- **النطاق:** 3 اختبارات للشاشات الـ14 والتنقل والحفظ وبوابة الوالدين والمكافآت، مع إكمال العالم العربي الحقيقي بدل المحددات الهيكلية القديمة، والجوال وOffline.
- **الحالة الفعلية بعد تغييرات Phase 3:** `3/3 PASS` و`6/6 Checks PASS` و14 لقطة وصفر أخطاء.

### د. حزمة المرحلة الثالثة: `tests/phase3/arabic-world.spec.ts`
- **المساعد المشترك:** `tests/helpers/arabicWorld.ts` يعيد توليد الخطة العامة من الصعوبة ورقم النسخة، ولا يقرأ إجابات مخفية من DOM.
- **النطاق:** إكمال المراحل الست وقراءة المهارات والتكيف والنجمة من IndexedDB؛ الرسم اللمسي على `390×844` مع خطأ وتلميح؛ إكمال مرحلة Offline والحفظ بعد Reload؛ تغير نسخة المحتوى عند إعادة اللعب.
- **الحالة الفعلية:** `3/3 PASS` و`10/10 Checks PASS` و9 لقطات وصفر Console/Page/Network errors.
- **التقرير:** `reports/phase3/PHASE3_QA_REPORT.md`.

---

## 3. أوامر التشغيل
```bash
npm run test:unit                    # اختبارات البيانات والمولّد
npm run test:e2e -- tests/phase1     # اختبارات المرحلة 1
npm run test:e2e -- tests/phase2     # اختبارات المرحلة 2
npm run test:e2e -- tests/phase3     # اختبارات المرحلة 3
npm run test:e2e                     # 13 اختبار Playwright
```

## 4. CI وحدود النتائج
- workflow يشغل `npm ci` ثم TypeScript وUnit وBuild، ويتيح Playwright يدويًا لكل مرحلة أو للجميع.
- نجح Run 47216250466 على PR #1 في lint و10/10 Unit وBuild. مهمة Playwright اليدوية بقيت `skipped` بسبب صلاحية dispatch؛ نتيجة 13/13 الموثقة محلية.
- جميع نتائج WebGL الحالية من SwiftShader، واللمس محاكاة Chromium/CDP؛ يلزم جهاز Android حقيقي قبل الإطلاق.
