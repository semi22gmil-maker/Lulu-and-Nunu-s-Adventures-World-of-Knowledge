# وثيقة التسليم الشاملة للذكاء الاصطناعي والمطورين — AI HANDOVER

> **قواعد إلزامية لأي مطور يستلم المشروع:**
> 1. اقرأ [`QUICK_RESUME.md`](./QUICK_RESUME.md) و[`../../PROJECT_STATUS.md`](../../PROJECT_STATUS.md) و[`KNOWN_ISSUES.md`](./KNOWN_ISSUES.md) قبل التعديل.
> 2. لا تعِد بناء المشروع أو شخصيتي لولو ونونو من الصفر، ولا تحذف أدلة المراحل السابقة.
> 3. لا تدّعِ نجاح اختبار لم تُشغّله، وميّز دائمًا بين SwiftShader ومحاكاة اللمس وبين جهاز Android حقيقي.
> 4. المرحلة 2 معتمدة، والمرحلة 3 منفذة ومختبرة لكنها تنتظر اعتماد المالك؛ لا تبدأ المرحلة 4 قبل هذه الموافقة.
> 5. حافظ على العربية `RTL` والعمل المحلي، ولا تضف إعلانات أو تتبعًا أو دردشة أو `window.alert`/`window.open`.

## أ. وصف المشروع

لعبة تعليمية عربية للأطفال 4–10 سنوات، تعمل كـ PWA محلية ومهيأة لاحقًا لـ Capacitor Android. تقود لولو ونونو الطفل لاستعادة سبع نجوم عبر سبعة عوالم تعليمية. العالم العربي هو الوحيد المفعّل حاليًا بمحتوى تعليمي حقيقي.

## ب. المعمارية الحالية

- React 19 + TypeScript + Vite 8 + Tailwind CSS 4.
- Three.js في `src/characters/` و`src/components/characters/CharacterCanvas.tsx`.
- حالة وتنقل عبر `useReducer` في `src/state/gameStore.tsx` و`src/navigation/screenRouter.ts`.
- IndexedDB للملفات والمحاولات والرسومات، وlocalStorage للإعدادات وآخر تنقل وعدّاد نسخ المحتوى.
- `src/worlds/arabic-letters/`: بيانات منهجية نقية، مولّد حتمي، Dispatcher، وست واجهات أنشطة.
- `GameplayScreen` يوجّه العالم العربي إلى الوحدة الحقيقية، ويحتفظ باللعب الهيكلي للعوالم الأخرى.
- Service Worker وmanifest للعمل دون اتصال؛ اختُبر إكمال مرحلة عربية وحفظها Offline.
- خطوط Cairo وTajawal و34 صورة Twemoji مضمنة محليًا مع الإسناد؛ لا اعتماد على خدمات صور أو خطوط خارجية.
- Web Audio للمؤثرات وvoice manifest للنص وLipSync؛ لا ملفات `.ogg` بشرية نهائية ولا بديل صوتي اصطناعي.
- npm هو مدير الحزم المعتمد، و`package-lock.json` هو ملف القفل.

## ج. حالة المراحل والأدلة

- **Phase 0:** `COMPLETED — Verified`.
- **Phase 1:** `CONDITIONALLY APPROVED`؛ آخر تشغيل `7/7 PASS` و13 صورة، مع فحص 3 دورات تحرير WebGL.
- **Phase 2:** `APPROVED BY OWNER`؛ آخر تشغيل `3/3 E2E PASS` و`6/6 Checks PASS` و14 صورة وصفر أخطاء.
- **Phase 3:** `READY FOR OWNER APPROVAL`؛ ست مراحل حقيقية، `10/10 Unit` و`3/3 E2E` و`10/10 Checks` و9 صور وصفر أخطاء تشغيل.
- **Phases 4–9:** `PLANNED`؛ العوالم الستة المتبقية هيكلية وليست محتوى نهائيًا.
- **Phases 10–13:** أنوية جزئية للمكافآت والتكيف والوالدين والصوت؛ التكيف اختُبر بمحاولات عربية حقيقية.
- **Phase 14:** بدأ تثبيت الحزم والخطوط والصور المحلية؛ Code Splitting وتجزئة PIN ما زالا مطلوبين.
- **Phases 15–16:** مخططتان؛ لا اختبار نهائي ولا APK/AAB.

## د. أهم ملفات التحقق

- `reports/phase1/qa-results.json` و`reports/phase1/PHASE1_QA_REPORT.md`.
- `reports/phase2/qa-results.json` و`reports/phase2/PHASE2_QA_REPORT.md`.
- `reports/phase3/qa-results.json` و`reports/phase3/PHASE3_QA_REPORT.md`.
- `reports/phase1/screenshots/`: 13 صورة؛ `phase2/`: 14 صورة؛ `phase3/`: 9 صور.
- `tests/unit/arabicWorld.test.ts` و`tests/helpers/arabicWorld.ts`.
- `tests/phase1/character-lab.spec.ts` و`tests/phase2/game-flow.spec.ts` و`tests/phase3/arabic-world.spec.ts`.

## هـ. أهم إصلاحات الجلسة الحالية

1. حل تعارض الاعتماديات، وتوحيد npm، وإزالة حزم القالب غير المستخدمة، وتضمين الخطوط محليًا.
2. انتظار أول إطار WebGL ثم سياج GPU في الوضع البرمجي قبل إعلان الجاهزية.
3. إنشاء العالم العربي الحقيقي بدل الأنشطة الهيكلية، مع Canvas وتقييم مسار فعلي.
4. تصحيح بيانات عربية ومشتتات صوتية، وتثبيت مساحات اللمس، وإضافة صور محلية.
5. إضافة نسخ محتوى متتابعة تغطي 28 حرفًا كأهداف مباشرة، مع بقاء الخطة حتمية وقابلة للاختبار.
6. إتمام اختبارات Phase 1 و2 و3 وإصدار تقاريرها؛ لا ادعاء لجهاز حقيقي أو CI غير مرصود.

## و. الملفات الحساسة

- `src/characters/**` و`CharacterCanvas.tsx`: حافظ على disposables و`webglcontextlost` و`rawDt` وسياج أول إطار.
- `src/worlds/arabic-letters/arabicData.ts`: راجع صحة الحرف والمثال والمقطع قبل أي إضافة.
- `arabicStagePlan.ts`: حافظ على النقاء، عدم تعديل البنك، حتمية `contentVariant`، وعدم توليد جواب ثانٍ.
- `src/navigation/screenRouter.ts`: حراس الملف والعالم والمرحلة وبوابة الوالدين.
- `src/state/gameStore.tsx`: التقدم والتكيف والمكافآت والحفظ.
- `src/storage/indexedDbService.ts` و`public/sw.js`: سلامة البيانات وOffline.
- `package-lock.json`: لا تحذفه أو تخلطه بمدير حزم آخر دون قرار موثق.

## ز. المشاكل المفتوحة الأبرز

راجع [`KNOWN_ISSUES.md`](./KNOWN_ISSUES.md): تعارض كتالوج الأزياء، حجم الحزمة، PIN الخام، الصوت وحد الوقت، واختبار Android الحقيقي وCI بعد الدفع.

## ح. الخطوة التالية

1. راجع PR #1؛ نجح CI المستضاف lint/unit/build في Run 47216250466. تشغيل Playwright اليدوي المستضاف يحتاج إعادة ربط GitHub بصلاحية Actions dispatch، أما النتيجة المحلية فهي 13/13.
2. مراجعة `reports/phase3/PHASE3_QA_REPORT.md` ولقطات المراحل الست والهاتف وOffline.
3. الحصول على موافقة المالك الصريحة على إغلاق Phase 3.
4. بعد الموافقة فقط، تنفيذ `src/worlds/numbers-math/` واختبارات Phase 4 وفق وثيقتها.

## ط. أوامر التشغيل والتحقق

```bash
npm ci
npm run lint
npm run test:unit
npm run build
npx playwright install chromium
npm run test:e2e -- tests/phase1
npm run test:e2e -- tests/phase2
npm run test:e2e -- tests/phase3
```

آخر تحديث لهذه الوثيقة: `2026-12-02`.
