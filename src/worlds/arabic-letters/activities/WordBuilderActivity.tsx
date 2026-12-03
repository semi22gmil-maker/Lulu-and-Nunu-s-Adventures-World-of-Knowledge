import React, { useMemo, useState } from 'react';
import { Lightbulb, RotateCcw, Undo2 } from 'lucide-react';
import { ArabicActivityProps, ArabicBuilderRound } from '../types';
import { getEmojiAssetPath } from '../emojiAssets';

export const WordBuilderActivity: React.FC<ArabicActivityProps> = ({
  plan,
  roundIndex,
  hintLevel,
  disabled,
  onAnswer,
}) => {
  const round = plan.rounds[roundIndex] as ArabicBuilderRound;
  const [selectedTileIds, setSelectedTileIds] = useState<string[]>([]);
  const tileById = useMemo(
    () => new Map(round.tiles.map((tile) => [tile.id, tile])),
    [round.tiles]
  );
  const selectedLetters = selectedTileIds.map((id) => tileById.get(id)?.letter ?? '');

  const selectTile = (tileId: string) => {
    if (disabled || selectedTileIds.includes(tileId)) return;
    const nextIds = [...selectedTileIds, tileId];
    setSelectedTileIds(nextIds);
    if (nextIds.length !== round.word.letters.length) return;

    const attemptLetters = nextIds.map((id) => tileById.get(id)?.letter ?? '');
    const isCorrect = attemptLetters.join('') === round.word.letters.join('');
    void onAnswer(isCorrect, isCorrect ? hintLevel : Math.max(1, hintLevel));
    if (!isCorrect) setSelectedTileIds([]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center justify-center rounded-3xl border border-teal-100 bg-teal-50/60 p-5 text-center">
        <img
          src={getEmojiAssetPath(round.word.emoji)}
          alt={round.word.hintAr}
          width={80}
          height={80}
          loading="eager"
          className="h-20 w-20 object-contain"
        />
        <span className="mt-3 text-sm font-semibold text-teal-900">
          {hintLevel > 0 ? round.word.hintAr : 'ما اسم هذه الصورة؟'}
        </span>
      </div>

      <div
        dir="rtl"
        data-testid="arabic-builder-answer"
        className="flex min-h-24 items-center justify-center rounded-3xl border-2 border-dashed border-teal-300 bg-white px-4 py-3 font-display text-5xl font-extrabold tracking-wider text-teal-900"
        aria-label={`الكلمة المكوّنة: ${selectedLetters.join('') || 'فارغة'}`}
      >
        {selectedLetters.length > 0 ? selectedLetters.join('') : '⋯'}
      </div>

      <div dir="rtl" className="flex flex-wrap items-center justify-center gap-3">
        {round.tiles.map((tile) => {
          const selected = selectedTileIds.includes(tile.id);
          return (
            <button
              key={tile.id}
              type="button"
              disabled={disabled || selected}
              data-testid={`arabic-builder-tile-${tile.id}`}
              aria-label={`حرف ${tile.letter}`}
              onClick={() => selectTile(tile.id)}
              className={`flex h-18 w-18 min-h-16 min-w-16 items-center justify-center rounded-2xl border-2 font-display text-4xl font-extrabold transition-all ${
                selected
                  ? 'border-slate-200 bg-slate-100 text-slate-300'
                  : hintLevel > 0 && tile.letter === round.word.letters[0]
                    ? 'border-amber-400 bg-amber-50 text-amber-950'
                    : 'border-teal-200 bg-teal-50 text-teal-950 hover:border-teal-600 hover:bg-teal-100'
              }`}
            >
              {tile.letter}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          disabled={disabled || selectedTileIds.length === 0}
          onClick={() => setSelectedTileIds((ids) => ids.slice(0, -1))}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-40"
        >
          <Undo2 className="h-4 w-4" />
          تراجع
        </button>
        <button
          type="button"
          disabled={disabled || selectedTileIds.length === 0}
          onClick={() => setSelectedTileIds([])}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-40"
        >
          <RotateCcw className="h-4 w-4" />
          إعادة الترتيب
        </button>
      </div>

      {hintLevel > 0 && (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <span>
            {hintLevel > 1
              ? `الكلمة هي «${round.word.displayAr}». رتّب الحروف كما تظهر.`
              : `تبدأ الكلمة بحرف «${round.word.letters[0]}».`}
          </span>
        </div>
      )}
    </div>
  );
};
