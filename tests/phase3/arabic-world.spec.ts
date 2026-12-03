import fs from 'node:fs';
import path from 'node:path';
import { expect, Page, test } from '@playwright/test';
import { completeArabicStage } from '../helpers/arabicWorld';

const SCREENSHOT_DIR = path.resolve('reports/phase3/screenshots');
const QA_RESULTS_PATH = path.resolve('reports/phase3/qa-results.json');

const STAGE_SCREENSHOTS: Record<string, string> = {
  'ar-1': '01-word-farm.png',
  'ar-2': '02-letter-catch.png',
  'ar-3': '03-letter-tracing.png',
  'ar-4': '04-letter-forms.png',
  'ar-5': '05-word-builder.png',
  'ar-6': '06-phonics.png',
};

const EXPECTED_SKILLS = [
  'letter-recognition',
  'letter-matching',
  'letter-writing',
  'letter-positions',
  'word-building',
  'phonics',
];

interface Phase3Results {
  generatedAt: string;
  environment: string;
  baseUrl: string;
  runtimeErrors: {
    consoleErrors: string[];
    pageErrors: string[];
    failedRequests: string[];
  };
  summary: { totalChecks: number; passedChecks: number; failedChecks: number };
  checks: Record<string, unknown>;
  screenshots: string[];
}

const results: Phase3Results = {
  generatedAt: new Date().toISOString(),
  environment: 'Headless Chromium + ANGLE SwiftShader WebGL2 against production dist/ build',
  baseUrl: 'http://127.0.0.1:4173',
  runtimeErrors: { consoleErrors: [], pageErrors: [], failedRequests: [] },
  summary: { totalChecks: 0, passedChecks: 0, failedChecks: 0 },
  checks: {},
  screenshots: [],
};

function attachErrorListeners(page: Page) {
  page.on('console', (message) => {
    if (message.type() === 'error') results.runtimeErrors.consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => results.runtimeErrors.pageErrors.push(error.message));
  page.on('requestfailed', (request) => {
    results.runtimeErrors.failedRequests.push(
      `${request.method()} ${request.url()} -> ${request.failure()?.errorText ?? 'failed'}`
    );
  });
}

async function capture(page: Page, filename: string) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, filename),
    fullPage: false,
    animations: 'disabled',
  });
  const relative = `reports/phase3/screenshots/${filename}`;
  if (!results.screenshots.includes(relative)) results.screenshots.push(relative);
}

async function activate(page: Page, name: string | RegExp, useTouch: boolean) {
  const button = page.getByRole('button', { name, exact: typeof name === 'string' });
  if (useTouch) await button.tap();
  else await button.click();
}

async function openNextArabicStagesFromHome(page: Page, useTouch = false) {
  await activate(page, 'متابعة المغامرة', useTouch);
  await expect(page.getByTestId('screen-world-details')).toBeVisible({ timeout: 20_000 });
  await activate(page, 'بدء المغامرة', useTouch);
  await expect(page.getByTestId('screen-stage-select')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('stage-card-ar-1')).toBeVisible();
}

async function createChildAndOpenStageSelect(
  page: Page,
  childName: string,
  useTouch = false
) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByTestId('screen-welcome-story')).toBeVisible({ timeout: 30_000 });
  await activate(page, 'تخطي القصة', useTouch);
  await expect(page.getByTestId('screen-create-profile')).toBeVisible();
  await page.locator('#child-nickname-input').fill(childName);
  await activate(page, /حفظ الملف/, useTouch);
  await expect(page.getByTestId('screen-home')).toBeVisible({ timeout: 20_000 });
  await openNextArabicStagesFromHome(page, useTouch);
}

async function continueAfterVictory(page: Page, useTouch = false) {
  await activate(page, 'متابعة المغامرة', useTouch);
  await expect(page.getByTestId('screen-stage-select')).toBeVisible({ timeout: 20_000 });
}

async function openStage(page: Page, stageId: string, useTouch = false) {
  const card = page.getByTestId(`stage-card-${stageId}`);
  if (useTouch) await card.tap();
  else await card.click();
  await expect(page.getByTestId(`arabic-activity-${stageId}`)).toBeVisible({
    timeout: 25_000,
  });
}

interface StoredAttempt {
  worldId: string;
  stageId: string;
  skill: string;
  success: boolean;
  difficulty: string;
}

async function readStoredArabicProgress(page: Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('lulu_nono_knowledge_db');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const getAll = <T,>(storeName: string) =>
      new Promise<T[]>((resolve, reject) => {
        const request = db.transaction(storeName, 'readonly').objectStore(storeName).getAll();
        request.onsuccess = () => resolve(request.result as T[]);
        request.onerror = () => reject(request.error);
      });
    const attempts = await getAll<StoredAttempt>('activity_logs');
    const profiles = await getAll<{
      xp: number;
      coins: number;
      worldProgress: Record<string, {
        completedStageIds: string[];
        currentDifficulty: string;
        starRestored: boolean;
      }>;
    }>('profiles');
    db.close();
    const profile = profiles[0];
    return {
      attempts: attempts.filter((attempt) => attempt.worldId === 'arabic-letters'),
      profile: profile
        ? {
            xp: profile.xp,
            coins: profile.coins,
            arabic: profile.worldProgress['arabic-letters'],
          }
        : null,
    };
  });
}

test.describe.serial('Phase 3 — Real Arabic Letters World', () => {
  test.beforeAll(() => fs.mkdirSync(SCREENSHOT_DIR, { recursive: true }));

  test.afterAll(() => {
    const entries = Object.values(results.checks);
    results.summary.totalChecks = entries.length;
    results.summary.passedChecks = entries.filter(
      (entry) => (entry as { status?: string }).status === 'PASS'
    ).length;
    results.summary.failedChecks = results.summary.totalChecks - results.summary.passedChecks;
    results.generatedAt = new Date().toISOString();
    results.screenshots.sort();
    fs.writeFileSync(QA_RESULTS_PATH, JSON.stringify(results, null, 2), 'utf-8');
  });

  test('1. Complete all six educational stages, restore the star, and verify skill/adaptivity logs', async ({
    page,
  }) => {
    test.setTimeout(480_000);
    attachErrorListeners(page);
    await page.setViewportSize({ width: 1440, height: 960 });
    await createChildAndOpenStageSelect(page, 'ليان');

    for (const stageId of Object.keys(STAGE_SCREENSHOTS)) {
      await openStage(page, stageId);
      await completeArabicStage(page, stageId, {
        onRoundReady: async (roundIndex) => {
          if (roundIndex === 0) await capture(page, STAGE_SCREENSHOTS[stageId]);
        },
      });
      results.checks[`stage_${stageId}`] = { status: 'PASS', roundsCompleted: 3 };
      if (stageId !== 'ar-6') await continueAfterVictory(page);
    }

    await page.getByRole('button', { name: /استعادة نجمة البيان/ }).click();
    await expect(page.getByTestId('screen-star-restore')).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText('تمت استعادة نجمة البيان!')).toBeVisible({ timeout: 20_000 });
    await capture(page, '07-star-restored.png');
    await page.getByRole('button', { name: 'الانتقال لخريطة العوالم' }).click();
    await expect(page.getByText('النجوم المستعادة: 1 من 7')).toBeVisible();

    const stored = await readStoredArabicProgress(page);
    expect(stored.attempts).toHaveLength(18);
    expect(stored.attempts.every((attempt) => attempt.success)).toBe(true);
    for (const skill of EXPECTED_SKILLS) {
      expect(stored.attempts.some((attempt) => attempt.skill === skill)).toBe(true);
    }
    expect(stored.attempts.filter((attempt) => attempt.stageId === 'ar-1').every(
      (attempt) => attempt.difficulty === 'beginner'
    )).toBe(true);
    expect(stored.attempts.filter((attempt) => attempt.stageId === 'ar-2').every(
      (attempt) => attempt.difficulty === 'intermediate'
    )).toBe(true);
    expect(stored.attempts.filter((attempt) => attempt.stageId === 'ar-3').every(
      (attempt) => attempt.difficulty === 'advanced'
    )).toBe(true);
    expect(stored.profile?.arabic.completedStageIds).toHaveLength(6);
    expect(stored.profile?.arabic.currentDifficulty).toBe('advanced');
    expect(stored.profile?.arabic.starRestored).toBe(true);
    expect(stored.profile?.xp).toBeGreaterThan(0);
    expect(stored.profile?.coins).toBeGreaterThan(0);

    results.checks.fullJourneySkillsAndStar = {
      status: 'PASS',
      attemptsLogged: stored.attempts.length,
      skills: EXPECTED_SKILLS,
      difficultyProgression: ['beginner', 'intermediate', 'advanced'],
      completedStages: stored.profile?.arabic.completedStageIds,
      starRestored: stored.profile?.arabic.starRestored,
      xp: stored.profile?.xp,
      coins: stored.profile?.coins,
    };
    expect(results.runtimeErrors.consoleErrors).toEqual([]);
    expect(results.runtimeErrors.pageErrors).toEqual([]);
    expect(results.runtimeErrors.failedRequests).toEqual([]);
  });

  test('2. Mobile touch tracing at 390x844, wrong-attempt hint, and no horizontal overflow', async ({
    browser,
  }) => {
    test.setTimeout(300_000);
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    attachErrorListeners(page);
    await createChildAndOpenStageSelect(page, 'سارة', true);

    await openStage(page, 'ar-1', true);
    await completeArabicStage(page, 'ar-1', { useTouch: true });
    await continueAfterVictory(page, true);
    await openStage(page, 'ar-2', true);
    await completeArabicStage(page, 'ar-2', { useTouch: true });
    await continueAfterVictory(page, true);

    await openStage(page, 'ar-3', true);
    await completeArabicStage(page, 'ar-3', {
      useTouch: true,
      wrongFirst: true,
      onRoundReady: async (roundIndex) => {
        if (roundIndex === 0) await capture(page, '08-mobile-tracing.png');
      },
    });

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
    results.checks.mobileTouchTracing = {
      status: 'PASS',
      viewport: '390x844',
      touchEvents: 'CDP Input.dispatchTouchEvent',
      wrongAttemptHintShown: true,
      overflow: `${overflow.scrollWidth}/${overflow.innerWidth}`,
    };
    await context.close();
  });

  test('3. Complete a real stage offline and preserve its completion after reload', async ({ browser }) => {
    test.setTimeout(300_000);
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    attachErrorListeners(page);
    await createChildAndOpenStageSelect(page, 'كريم');

    await openStage(page, 'ar-1');
    await completeArabicStage(page, 'ar-1');
    await page.evaluate(async () => {
      if ('serviceWorker' in navigator) await navigator.serviceWorker.ready;
    });
    await page.waitForTimeout(800);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('screen-home')).toBeVisible({ timeout: 25_000 });
    expect(await page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    await openNextArabicStagesFromHome(page);

    await context.setOffline(true);
    await openStage(page, 'ar-2');
    await completeArabicStage(page, 'ar-2');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('screen-home')).toBeVisible({ timeout: 25_000 });
    await openNextArabicStagesFromHome(page);
    await expect(page.getByTestId('stage-card-ar-2')).toBeVisible();
    await expect(page.getByTestId('stage-card-ar-2')).toContainText('مكتملة');
    await capture(page, '09-offline-progress.png');

    const stored = await readStoredArabicProgress(page);
    expect(stored.profile?.arabic.completedStageIds).toEqual(
      expect.arrayContaining(['ar-1', 'ar-2'])
    );
    results.checks.offlineRealStage = {
      status: 'PASS',
      completedOffline: 'ar-2',
      persistedAfterReload: stored.profile?.arabic.completedStageIds,
      serviceWorkerControlled: true,
    };

    await openStage(page, 'ar-2');
    await expect(page.getByTestId('arabic-activity-ar-2')).toHaveAttribute(
      'data-content-variant',
      '1'
    );
    await page.reload({ waitUntil: 'domcontentloaded' });
    // Incomplete gameplay intentionally returns Home; the per-child variant counter persists.
    await expect(page.getByTestId('screen-home')).toBeVisible({ timeout: 25_000 });
    const nextVariantCounter = await page.evaluate(() => {
      const key = Object.keys(localStorage).find(
        (item) =>
          item.startsWith('lulu_nono_v1_content_variant_') && item.endsWith('_ar-2')
      );
      return key ? Number(localStorage.getItem(key)) : null;
    });
    expect(nextVariantCounter).toBe(2);
    results.checks.contentVariantOnReplay = {
      status: 'PASS',
      stageId: 'ar-2',
      initialVariant: 0,
      replayVariant: 1,
      nextVariantCounterAfterReload: nextVariantCounter,
      incompleteRunDestination: 'home',
    };
    await context.close();
  });
});
