import React from 'react';
import { CheckCircle2, Lightbulb } from 'lucide-react';
import { ArabicChoiceRound } from '../types';
import { getEmojiAssetPath } from '../emojiAssets';

interface ChoiceOptionsProps {
  round: ArabicChoiceRound;
  disabled: boolean;
  hintLevel: number;
  onAnswer: (isCorrect: boolean, hintsUsed?: number) => void | Promise<void>;
}

export const ChoiceOptions: React.FC<ChoiceOptionsProps> = ({
  round,
  disabled,
  hintLevel,
  onAnswer,
}) => {
  const isFarm = round.kind === 'farm';
  const isCatch = round.kind === 'catch';
  const isForms = round.kind === 'forms';

  return (
    <div className="space-y-4">
      <div
        className={
          isFarm
            ? 'grid grid-cols-2 gap-3 sm:grid-cols-3'
            : isCatch
              ? 'grid grid-cols-3 gap-3 py-4 sm:grid-cols-3'
              : isForms
                ? 'grid grid-cols-2 gap-3 sm:grid-cols-4'
                : 'grid gap-3'
        }
      >
        {round.options.map((option, index) => {
          const showCorrectHint = hintLevel > 0 && option.isCorrect;
          return (
            <button
              key={option.id}
              type="button"
              disabled={disabled}
              data-testid={`arabic-option-${option.id}`}
              aria-label={isForms ? `شكل الحرف ${index + 1}` : option.labelAr}
              onClick={() => void onAnswer(option.isCorrect, hintLevel)}
              className={`relative flex min-h-16 items-center justify-center gap-3 rounded-2xl border px-3 py-3 text-center font-display font-bold transition-colors disabled:opacity-60 ${
                isFarm ? 'min-h-32 flex-col' : ''
              } ${isCatch ? 'min-h-24 text-4xl' : ''} ${
                isForms ? 'min-h-24 text-5xl' : 'text-lg'
              } ${
                showCorrectHint
                  ? 'border-teal-500 bg-teal-50 ring-2 ring-teal-200'
                  : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-teal-600 hover:bg-teal-50'
              }`}
            >
              {option.emoji && (
                <img
                  src={getEmojiAssetPath(option.emoji)}
                  alt=""
                  width={64}
                  height={64}
                  loading="eager"
                  className="h-16 w-16 object-contain"
                />
              )}
              <span
                dir="rtl"
                className={`${isCatch || isForms ? 'leading-none' : ''} ${
                  isCatch ? 'arabic-letter-catch inline-block' : ''
                }`}
                style={
                  isCatch
                    ? {
                        animationDelay: `${index * -0.55}s`,
                        animationDuration: `${3.2 + (index % 3) * 0.45}s`,
                      }
                    : undefined
                }
              >
                {option.labelAr}
              </span>
              {!isFarm && !isCatch && !isForms && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-slate-400" />
              )}
            </button>
          );
        })}
      </div>

      {hintLevel > 0 && (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <span>التلميح: أضأنا لك الإجابة الصحيحة. قارنها بالسؤال ثم اضغط عليها.</span>
        </div>
      )}
    </div>
  );
};
