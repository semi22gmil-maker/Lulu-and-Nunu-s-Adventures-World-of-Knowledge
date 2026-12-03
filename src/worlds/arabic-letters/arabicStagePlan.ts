import { DifficultyLevel } from '../../types/game';
import {
  ARABIC_FORM_CHALLENGES,
  ARABIC_LETTERS,
  ARABIC_PHONICS_CHALLENGES,
  ARABIC_POSITION_LABELS,
  ARABIC_TRACE_LETTERS,
  ARABIC_WORD_BUILDER_WORDS,
  getArabicLetterById,
  getArabicLetterForm,
} from './arabicData';
import {
  ArabicActivityKind,
  ArabicActivityOption,
  ArabicBuilderRound,
  ArabicChoiceRound,
  ArabicLetterPosition,
  ArabicRound,
  ArabicStagePlan,
  ArabicTraceRound,
} from './types';

export const ARABIC_STAGE_IDS = ['ar-1', 'ar-2', 'ar-3', 'ar-4', 'ar-5', 'ar-6'] as const;

const STAGE_KINDS: Record<(typeof ARABIC_STAGE_IDS)[number], ArabicActivityKind> = {
  'ar-1': 'farm',
  'ar-2': 'catch',
  'ar-3': 'trace',
  'ar-4': 'forms',
  'ar-5': 'builder',
  'ar-6': 'phonics',
};

const DIFFICULTY_RANK: Record<DifficultyLevel, number> = {
  [DifficultyLevel.Beginner]: 0,
  [DifficultyLevel.Intermediate]: 1,
  [DifficultyLevel.Advanced]: 2,
};

function seedFromString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

/** Returns a new array and never mutates educational source data. */
export function shuffleDeterministic<T>(items: readonly T[], seed: number): T[] {
  const random = createRandom(seed);
  const output = [...items];
  for (let index = output.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [output[index], output[swapIndex]] = [output[swapIndex], output[index]];
  }
  return output;
}

function optionCountFor(difficulty: DifficultyLevel, kind: ArabicActivityKind): number {
  if (difficulty === DifficultyLevel.Beginner) return 3;
  if (difficulty === DifficultyLevel.Intermediate) return 4;
  return kind === 'catch' ? 6 : 5;
}

function buildLetterChoiceRounds(
  kind: 'farm' | 'catch',
  difficulty: DifficultyLevel,
  contentVariant: number
): ArabicChoiceRound[] {
  const seed = seedFromString(`${kind}-${difficulty}-${contentVariant}`);
  const targets = shuffleDeterministic(ARABIC_LETTERS, seed).slice(0, 3);
  const optionCount = optionCountFor(difficulty, kind);

  return targets.map((target, roundIndex) => {
    const correctOption: ArabicActivityOption = {
      id: `${kind}-${roundIndex}-${target.id}`,
      labelAr: kind === 'farm' ? target.exampleWordAr : target.symbol,
      emoji: kind === 'farm' ? target.exampleEmoji : undefined,
      letter: target.symbol,
      isCorrect: true,
    };
    const distractors = shuffleDeterministic(
      ARABIC_LETTERS.filter((letter) => letter.id !== target.id),
      seed + roundIndex + 11
    )
      .slice(0, optionCount - 1)
      .map((letter): ArabicActivityOption => ({
        id: `${kind}-${roundIndex}-${letter.id}`,
        labelAr: kind === 'farm' ? letter.exampleWordAr : letter.symbol,
        emoji: kind === 'farm' ? letter.exampleEmoji : undefined,
        letter: letter.symbol,
        isCorrect: false,
      }));

    return {
      id: `${kind}-round-${roundIndex}`,
      kind,
      promptAr:
        kind === 'farm'
          ? `اضغط على الشيء الذي يبدأ بحرف ${target.symbol}`
          : `التقط حرف ${target.nameAr} (${target.symbol})`,
      helperAr:
        kind === 'farm'
          ? 'اقرأ أول صوت في اسم كل صورة، ثم اختر الإجابة.'
          : 'الحروف تتحرك بهدوء؛ ركّز على شكل الحرف المطلوب.',
      options: shuffleDeterministic(
        [correctOption, ...distractors],
        seed + roundIndex + 101
      ),
    };
  });
}

function buildTraceRounds(difficulty: DifficultyLevel, contentVariant: number): ArabicTraceRound[] {
  const tolerancePx =
    difficulty === DifficultyLevel.Beginner
      ? 34
      : difficulty === DifficultyLevel.Intermediate
        ? 26
        : 19;

  return shuffleDeterministic(
    ARABIC_TRACE_LETTERS,
    seedFromString(`trace-${difficulty}-${contentVariant}`)
  )
    .slice(0, 3)
    .map((trace, roundIndex) => ({
      id: `trace-round-${roundIndex}`,
      kind: 'trace' as const,
      promptAr: `تتبّع حرف ${trace.nameAr} من النقطة 1 حتى النهاية`,
      helperAr: 'اسحب بإصبعك أو بالفأرة فوق النقاط المضيئة بالترتيب.',
      trace,
      tolerancePx,
    }));
}

function buildFormRounds(difficulty: DifficultyLevel, contentVariant: number): ArabicChoiceRound[] {
  const seed = seedFromString(`forms-${difficulty}-${contentVariant}`);
  const challenges = shuffleDeterministic(ARABIC_FORM_CHALLENGES, seed).slice(0, 3);
  const optionCount = optionCountFor(difficulty, 'forms');

  return challenges.map((challenge, roundIndex) => {
    const letter = getArabicLetterById(challenge.letterId);
    const otherPositions = shuffleDeterministic(
      (['isolated', 'initial', 'middle', 'final'] as ArabicLetterPosition[]).filter(
        (position) => position !== challenge.position
      ),
      seed + roundIndex + 33
    ).slice(0, optionCount - 1);
    const positions = shuffleDeterministic(
      [challenge.position, ...otherPositions],
      seed + roundIndex + 77
    );
    const options = positions.map((position): ArabicActivityOption => ({
      id: `forms-${roundIndex}-${challenge.letterId}-${position}`,
      labelAr: getArabicLetterForm(letter, position),
      letter: letter.symbol,
      position,
      isCorrect: position === challenge.position,
    }));

    return {
      id: `forms-round-${roundIndex}`,
      kind: 'forms' as const,
      promptAr: `اختر شكل حرف ${letter.nameAr} ${ARABIC_POSITION_LABELS[challenge.position]} في «${challenge.wordAr}»`,
      helperAr: 'لاحظ: هل يتصل الحرف بما قبله أو بما بعده؟',
      options,
    };
  });
}

function buildWordBuilderRounds(difficulty: DifficultyLevel, contentVariant: number): ArabicBuilderRound[] {
  const rank = DIFFICULTY_RANK[difficulty];
  const eligible = ARABIC_WORD_BUILDER_WORDS.filter(
    (word) => DIFFICULTY_RANK[word.minimumDifficulty] === rank
  );
  const selectedWords = shuffleDeterministic(
    eligible,
    seedFromString(`builder-${difficulty}-${contentVariant}`)
  ).slice(0, 3);

  return selectedWords.map((word, roundIndex) => {
    const originalTiles = word.letters.map((letter, index) => ({
      id: `builder-${roundIndex}-${word.id}-${index}`,
      letter,
    }));
    const tiles = shuffleDeterministic(
      originalTiles,
      seedFromString(`builder-tiles-${difficulty}-${contentVariant}-${roundIndex}`)
    );
    const usedTileIds = new Set<string>();
    const solutionTileIds = word.letters.map((letter) => {
      const tile = originalTiles.find(
        (candidate) => candidate.letter === letter && !usedTileIds.has(candidate.id)
      );
      if (!tile) throw new Error(`Unable to map solution for ${word.id}`);
      usedTileIds.add(tile.id);
      return tile.id;
    });

    return {
      id: `builder-round-${roundIndex}`,
      kind: 'builder' as const,
      promptAr: 'كوّن الكلمة التي تعبّر عن الصورة بترتيب حروفها الصحيح',
      helperAr: 'اضغط البطاقات حرفًا بعد حرف، ويمكنك التراجع أو إعادة الترتيب.',
      word,
      tiles,
      solutionTileIds,
    };
  });
}

function buildPhonicsRounds(difficulty: DifficultyLevel, contentVariant: number): ArabicChoiceRound[] {
  const seed = seedFromString(`phonics-${difficulty}-${contentVariant}`);
  const optionCount = optionCountFor(difficulty, 'phonics');
  return shuffleDeterministic(ARABIC_PHONICS_CHALLENGES, seed)
    .slice(0, 3)
    .map((challenge, roundIndex) => {
      const currentOptions = challenge.options.map((option) => ({
        id: `phonics-${roundIndex}-${challenge.id}-${option.id}`,
        labelAr: option.labelAr,
        isCorrect: option.isCorrect,
      }));
      const currentLabels = new Set(currentOptions.map((option) => option.labelAr));
      const additionalDistractors = shuffleDeterministic(
        ARABIC_PHONICS_CHALLENGES.filter((item) => item.id !== challenge.id).flatMap((item) =>
          item.options.map((option) => ({
            id: `phonics-${roundIndex}-${item.id}-${option.id}`,
            labelAr: option.labelAr,
            isCorrect: false,
          }))
        ),
        seed + roundIndex + 91
      )
        .filter((option) => !currentLabels.has(option.labelAr))
        .slice(0, Math.max(0, optionCount - currentOptions.length));

      return {
        id: `phonics-round-${roundIndex}`,
        kind: 'phonics' as const,
        promptAr: `انطق المقطع «${challenge.syllableAr}» ثم اختر الكلمة التي تبدأ به`,
        helperAr: 'انتبه إلى الحركة: الفتحة «َ» والضمة «ُ» والكسرة «ِ» تغيّر صوت المقطع.',
        options: shuffleDeterministic(
          [...currentOptions, ...additionalDistractors],
          seed + roundIndex + 55
        ),
      };
    });
}

export function createArabicStagePlan(
  stageId: string,
  difficulty: DifficultyLevel,
  contentVariant = 0
): ArabicStagePlan {
  if (!(ARABIC_STAGE_IDS as readonly string[]).includes(stageId)) {
    throw new Error(`Unsupported Arabic stage: ${stageId}`);
  }

  const normalizedVariant =
    Number.isSafeInteger(contentVariant) && contentVariant >= 0 ? contentVariant : 0;
  const kind = STAGE_KINDS[stageId as (typeof ARABIC_STAGE_IDS)[number]];
  let rounds: ArabicRound[];
  if (kind === 'farm' || kind === 'catch') {
    rounds = buildLetterChoiceRounds(kind, difficulty, normalizedVariant);
  } else if (kind === 'trace') {
    rounds = buildTraceRounds(difficulty, normalizedVariant);
  } else if (kind === 'forms') {
    rounds = buildFormRounds(difficulty, normalizedVariant);
  } else if (kind === 'builder') {
    rounds = buildWordBuilderRounds(difficulty, normalizedVariant);
  } else {
    rounds = buildPhonicsRounds(difficulty, normalizedVariant);
  }

  if (rounds.length !== 3) {
    throw new Error(`Arabic stage ${stageId} must contain exactly 3 rounds`);
  }
  return { stageId, kind, contentVariant: normalizedVariant, rounds };
}
