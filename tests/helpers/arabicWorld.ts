import { expect, Page } from '@playwright/test';
import { DifficultyLevel } from '../../src/types/game';
import { createArabicStagePlan } from '../../src/worlds/arabic-letters/arabicStagePlan';
import {
  ArabicBuilderRound,
  ArabicChoiceRound,
  ArabicTraceRound,
} from '../../src/worlds/arabic-letters/types';

const CLEAN_RUN_DIFFICULTIES: Record<string, DifficultyLevel> = {
  'ar-1': DifficultyLevel.Beginner,
  'ar-2': DifficultyLevel.Intermediate,
  'ar-3': DifficultyLevel.Advanced,
  'ar-4': DifficultyLevel.Advanced,
  'ar-5': DifficultyLevel.Advanced,
  'ar-6': DifficultyLevel.Advanced,
};

export interface CompleteArabicStageOptions {
  wrongFirst?: boolean;
  useTouch?: boolean;
  difficulty?: DifficultyLevel;
  onRoundReady?: (roundIndex: number) => Promise<void>;
}

async function waitForAdvanceOrVictory(
  page: Page,
  roundIndex: number,
  totalRounds: number
) {
  if (roundIndex < totalRounds - 1) {
    await expect(page.getByText(`الخطوة ${roundIndex + 2} من ${totalRounds}`)).toBeVisible({
      timeout: 20_000,
    });
  } else {
    await expect(page.getByTestId('screen-victory')).toBeVisible({ timeout: 20_000 });
  }
}

async function clickOrTap(page: Page, testId: string, useTouch: boolean) {
  const target = page.getByTestId(testId);
  await expect(target).toBeVisible({ timeout: 20_000 });
  if (useTouch) await target.tap();
  else await target.click();
}

async function expectWrongAttemptFeedback(page: Page) {
  await expect(page.getByText('المحاولات المتبقية: 2')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('status')).toContainText('محاولة لطيفة');
}

async function completeChoiceRound(
  page: Page,
  round: ArabicChoiceRound,
  useTouch: boolean,
  wrongFirst: boolean
) {
  const correct = round.options.find((option) => option.isCorrect);
  if (!correct) throw new Error(`No correct option in ${round.id}`);

  if (wrongFirst) {
    const wrong = round.options.find((option) => !option.isCorrect);
    if (!wrong) throw new Error(`No distractor in ${round.id}`);
    await clickOrTap(page, `arabic-option-${wrong.id}`, useTouch);
    await expectWrongAttemptFeedback(page);
  }

  await clickOrTap(page, `arabic-option-${correct.id}`, useTouch);
}

async function completeBuilderRound(
  page: Page,
  round: ArabicBuilderRound,
  useTouch: boolean,
  wrongFirst: boolean
) {
  if (wrongFirst) {
    for (const tileId of [...round.solutionTileIds].reverse()) {
      await clickOrTap(page, `arabic-builder-tile-${tileId}`, useTouch);
    }
    await expectWrongAttemptFeedback(page);
  }

  for (const tileId of round.solutionTileIds) {
    await clickOrTap(page, `arabic-builder-tile-${tileId}`, useTouch);
  }
}

async function traceWithMouse(page: Page, points: Array<{ x: number; y: number }>) {
  await page.mouse.move(points[0].x, points[0].y);
  await page.mouse.down();
  for (const point of points.slice(1)) {
    await page.mouse.move(point.x, point.y, { steps: 4 });
  }
  await page.mouse.up();
}

async function traceWithTouch(
  page: Page,
  points: Array<{ x: number; y: number }>
) {
  const session = await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: points[0].x, y: points[0].y }],
  });
  for (const point of points.slice(1)) {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: point.x, y: point.y }],
    });
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await session.detach();
}

async function completeTraceRound(
  page: Page,
  round: ArabicTraceRound,
  useTouch: boolean,
  wrongFirst: boolean
) {
  if (wrongFirst) {
    await clickOrTap(page, 'arabic-trace-check', useTouch);
    await expectWrongAttemptFeedback(page);
  }

  const canvas = page.getByTestId('arabic-trace-canvas');
  await canvas.scrollIntoViewIfNeeded();
  const points: Array<{ x: number; y: number }> = [];
  for (let index = 0; index < round.trace.points.length; index += 1) {
    const locator = page.getByTestId(`arabic-trace-point-${index}`);
    const box = await locator.boundingBox();
    if (!box) throw new Error(`Trace point ${index} has no bounding box`);
    points.push({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
  }

  if (useTouch) await traceWithTouch(page, points);
  else await traceWithMouse(page, points);
}

export async function completeArabicStage(
  page: Page,
  stageId: string,
  options: CompleteArabicStageOptions = {}
) {
  const difficulty = options.difficulty ?? CLEAN_RUN_DIFFICULTIES[stageId];
  if (!difficulty) throw new Error(`No test difficulty mapping for ${stageId}`);
  const activity = page.getByTestId(`arabic-activity-${stageId}`);
  await expect(activity).toBeVisible({ timeout: 25_000 });
  const contentVariant = Number(await activity.getAttribute('data-content-variant') ?? 0);
  const plan = createArabicStagePlan(stageId, difficulty, contentVariant);

  for (let roundIndex = 0; roundIndex < plan.rounds.length; roundIndex += 1) {
    const round = plan.rounds[roundIndex];
    await options.onRoundReady?.(roundIndex);
    const wrongFirst = Boolean(options.wrongFirst && roundIndex === 0);

    if (round.kind === 'trace') {
      await completeTraceRound(page, round, Boolean(options.useTouch), wrongFirst);
    } else if (round.kind === 'builder') {
      await completeBuilderRound(page, round, Boolean(options.useTouch), wrongFirst);
    } else {
      await completeChoiceRound(page, round, Boolean(options.useTouch), wrongFirst);
    }

    await waitForAdvanceOrVictory(page, roundIndex, plan.rounds.length);
  }
}
