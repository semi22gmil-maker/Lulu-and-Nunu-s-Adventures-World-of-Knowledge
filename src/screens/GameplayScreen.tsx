import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Heart, HelpCircle } from 'lucide-react';
import { audioManager } from '../audio/audioManager';
import {
  CharacterCanvas,
  CharacterStageHandle,
} from '../components/characters/CharacterCanvas';
import { GameHeader } from '../components/layout/GameHeader';
import { FacialExpression } from '../characters/shared/CharacterTypes';
import { buildStructuralStageSteps } from '../data/phase2Activities';
import { isStageUnlockedForProfile } from '../navigation/screenRouter';
import { worldRegistry } from '../registry/worldRegistry';
import { useGameState } from '../state/gameStore';
import { CharacterAnimState, ScreenId, WorldId } from '../types/game';
import { ArabicActivity } from '../worlds/arabic-letters/ArabicActivity';
import { createArabicStagePlan } from '../worlds/arabic-letters/arabicStagePlan';

export const GameplayScreen: React.FC = () => {
  const {
    state,
    currentNav,
    activeProfile,
    replaceScreen,
    recordAttemptAndAdapt,
    completeStageRun,
  } = useGameState();
  const stageRef = useRef<CharacterStageHandle | null>(null);

  const worldId = currentNav.params?.worldId;
  const stageId = currentNav.params?.stageId;
  const world = worldId ? worldRegistry.getById(worldId) : undefined;
  const stage = world?.stages.find((s) => s.id === stageId);
  const canPlay =
    Boolean(activeProfile && world && stage) &&
    isStageUnlockedForProfile(activeProfile!, world!.id, stage!.id);

  const [stepIdx, setStepIdx] = useState(0);
  const [attemptsLeft, setAttemptsLeft] = useState(3);
  const [correctCount, setCorrectCount] = useState(0);
  const [stepMistakes, setStepMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; textAr: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const startedAtRef = useRef<number>(Date.now());
  const stepStartedRef = useRef<number>(Date.now());
  const planDifficultyRef = useRef(
    activeProfile && world
      ? activeProfile.worldProgress[world.id].currentDifficulty
      : null
  );
  if (planDifficultyRef.current === null && activeProfile && world) {
    planDifficultyRef.current = activeProfile.worldProgress[world.id].currentDifficulty;
  }

  useEffect(() => {
    if (!canPlay) {
      replaceScreen(ScreenId.WorldMap);
    }
  }, [canPlay, replaceScreen]);

  if (!activeProfile || !world || !stage || !canPlay) return null;

  const currentDifficulty =
    planDifficultyRef.current ?? activeProfile.worldProgress[world.id].currentDifficulty;
  const useArabicModule = world.id === WorldId.ArabicLetters && world.implemented;
  const arabicPlan = useArabicModule
    ? createArabicStagePlan(
        stage.id,
        currentDifficulty,
        currentNav.params?.contentVariant ?? 0
      )
    : null;
  const structuralSteps = buildStructuralStageSteps(world, stage);
  const totalSteps = arabicPlan?.rounds.length ?? structuralSteps.length;
  const currentStep = arabicPlan?.rounds[stepIdx] ?? structuralSteps[stepIdx];
  const progressPct = Math.round(((stepIdx + 1) / totalSteps) * 100);

  const handleOptionSelect = async (isCorrect: boolean, hintsUsed = 0) => {
    if (busy) return;
    setBusy(true);
    const stepDurationMs = Math.max(250, Date.now() - stepStartedRef.current);

    await recordAttemptAndAdapt({
      worldId: world.id,
      stageId: stage.id,
      skill: stage.targetSkill,
      success: isCorrect,
      hintsUsed,
      durationMs: stepDurationMs,
      difficulty: activeProfile.worldProgress[world.id].currentDifficulty,
    });

    if (isCorrect) {
      audioManager.playSfx('success');
      stageRef.current?.playAnimation(
        'both',
        stepIdx === totalSteps - 1 ? CharacterAnimState.Celebrate : CharacterAnimState.Clap,
        false
      );
      stageRef.current?.setExpression('both', FacialExpression.Laugh);
      const nextCorrect = correctCount + 1;
      setCorrectCount(nextCorrect);
      setFeedback({ ok: true, textAr: 'أحسنت! استجابة ممتازة وتشجيع من لولو ونونو.' });

      window.setTimeout(async () => {
        if (stepIdx < totalSteps - 1) {
          setStepIdx((prev) => prev + 1);
          setStepMistakes(0);
          stepStartedRef.current = Date.now();
          setFeedback(null);
          setBusy(false);
          stageRef.current?.playAnimation('both', CharacterAnimState.Think, true);
          stageRef.current?.setExpression('both', FacialExpression.Focus);
        } else {
          const durationSec = Math.max(2, Math.round((Date.now() - startedAtRef.current) / 1000));
          await completeStageRun(world.id, stage.id, nextCorrect, totalSteps, durationSec);
          replaceScreen(ScreenId.Victory, { worldId: world.id, stageId: stage.id });
        }
      }, state.settings.reducedMotion ? 150 : 450);
    } else {
      audioManager.playSfx('gentle-try');
      stageRef.current?.playAnimation('both', CharacterAnimState.GentleSad, false);
      stageRef.current?.setExpression('both', FacialExpression.Encourage);
      setAttemptsLeft((prev) => Math.max(1, prev - 1));
      setStepMistakes((prev) => prev + 1);
      setFeedback({
        ok: false,
        textAr: 'محاولة لطيفة! تشجعك لولو على اختيار الخيار الصحيح للمتابعة.',
      });
      setBusy(false);
    }
  };

  return (
    <div dir="rtl" data-testid="screen-gameplay" className="min-h-screen bg-slate-50">
      <GameHeader titleAr={`${world.nameAr} · ${stage.titleAr}`} showBack={true} />

      <main className="animate-screen-enter mx-auto max-w-6xl space-y-5 px-4 py-5 sm:px-6">
        <section className="rounded-3xl border border-slate-200 bg-white px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-[200px] flex-1 space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>الخطوة {stepIdx + 1} من {totalSteps}</span>
                <span className="tabular-nums text-teal-800">{progressPct}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-teal-700 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold tabular-nums text-rose-800">
              <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
              <span>المحاولات المتبقية: {attemptsLeft}</span>
            </div>
          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <section
            data-testid={arabicPlan ? `arabic-activity-${stage.id}` : 'structural-activity'}
            data-content-variant={arabicPlan?.contentVariant}
            className="space-y-6 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 lg:col-span-7"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-800">
                <HelpCircle className="h-4 w-4" />
                <span>{arabicPlan ? 'نشاط تعليمي تفاعلي' : 'واجهة النشاط التفاعلي'} — {stage.titleAr}</span>
              </div>
              <h1 className="font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
                {currentStep.promptAr}
              </h1>
              <p className="text-sm text-slate-600">{currentStep.helperAr}</p>
            </div>

            {arabicPlan ? (
              <ArabicActivity
                key={`${stage.id}-${stepIdx}`}
                plan={arabicPlan}
                roundIndex={stepIdx}
                difficulty={currentDifficulty}
                hintLevel={stepMistakes}
                disabled={busy}
                onAnswer={handleOptionSelect}
              />
            ) : (
              <div className="grid gap-3">
                {structuralSteps[stepIdx].options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={busy}
                    data-testid={`gameplay-option-${opt.id}`}
                    onClick={() => handleOptionSelect(opt.isCorrect)}
                    className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-right font-display text-base font-bold text-slate-900 transition-colors hover:border-teal-700 hover:bg-teal-50 disabled:opacity-60"
                  >
                    <span>{opt.labelAr}</span>
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-slate-400" />
                  </button>
                ))}
              </div>
            )}

            {feedback && (
              <div
                role="status"
                className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
                  feedback.ok
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                    : 'border-amber-300 bg-amber-50 text-amber-950'
                }`}
              >
                {feedback.textAr}
              </div>
            )}
          </section>

          <aside className="space-y-3 rounded-3xl border border-slate-200 bg-white p-4 lg:col-span-5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>لولو ونونو يشجعانك</span>
              <span className="text-teal-700">تفاعل مباشر</span>
            </div>
            <div className="h-[260px] w-full sm:h-[320px]">
              <CharacterCanvas
                ref={stageRef}
                viewMode="both"
                lightingPreset="studioWarm"
                qualityTier={state.settings.qualityTier}
                initialAnimation={CharacterAnimState.Think}
                initialExpression={FacialExpression.Focus}
                allowOrbit={false}
                minHeightClass="min-h-[260px]"
              />
            </div>
            <p className="text-center text-xs text-slate-500">
              {arabicPlan
                ? 'أنشطة عالم الحروف حقيقية ومحلية، وتُحفظ محاولاتك وتقدمك تلقائيًا.'
                : 'هيكل واجهة اللعب جاهز؛ المحتوى التفصيلي لهذا العالم يُضاف في مرحلته المخصصة.'}
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
};
