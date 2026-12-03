import assert from 'node:assert/strict';
import test from 'node:test';
import { DifficultyLevel } from '../../src/types/game';
import {
  ARABIC_FORM_CHALLENGES,
  ARABIC_LETTERS,
  ARABIC_PHONICS_CHALLENGES,
  ARABIC_VOWEL_MARKS,
  getArabicLetterById,
  getArabicLetterForm,
  getLetterWithVowel,
} from '../../src/worlds/arabic-letters/arabicData';
import {
  ARABIC_STAGE_IDS,
  createArabicStagePlan,
  shuffleDeterministic,
} from '../../src/worlds/arabic-letters/arabicStagePlan';
import {
  ArabicBuilderRound,
  ArabicChoiceRound,
  ArabicTraceRound,
} from '../../src/worlds/arabic-letters/types';

function normalizedInitialLetter(word: string): string {
  const firstLetter = Array.from(word.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, ''))[0] ?? '';
  return /[أإآٱ]/.test(firstLetter) ? 'ا' : firstLetter;
}

const DIFFICULTIES = [
  DifficultyLevel.Beginner,
  DifficultyLevel.Intermediate,
  DifficultyLevel.Advanced,
];

test('Arabic bank contains the 28 unique letters with local examples', () => {
  assert.equal(ARABIC_LETTERS.length, 28);
  assert.equal(new Set(ARABIC_LETTERS.map((letter) => letter.id)).size, 28);
  assert.equal(new Set(ARABIC_LETTERS.map((letter) => letter.symbol)).size, 28);
  for (const letter of ARABIC_LETTERS) {
    assert.ok(letter.nameAr.length > 1);
    assert.ok(letter.exampleWordAr.length > 1);
    assert.ok(letter.exampleEmoji.length > 0);
    assert.equal(normalizedInitialLetter(letter.exampleWordAr), letter.symbol);
    assert.ok(!/https?:\/\//.test(letter.exampleWordAr));
  }
});

test('Every stage produces three deterministic rounds at every difficulty', () => {
  const expectedKinds = ['farm', 'catch', 'trace', 'forms', 'builder', 'phonics'];
  ARABIC_STAGE_IDS.forEach((stageId, stageIndex) => {
    for (const difficulty of DIFFICULTIES) {
      const first = createArabicStagePlan(stageId, difficulty);
      const second = createArabicStagePlan(stageId, difficulty);
      assert.deepEqual(first, second);
      assert.equal(first.kind, expectedKinds[stageIndex]);
      assert.equal(first.rounds.length, 3);
      assert.equal(new Set(first.rounds.map((round) => round.id)).size, 3);
    }
  });
});

test('Seeded content variants cover all 28 letters as direct targets', () => {
  const targetedLetters = new Set<string>();
  for (let contentVariant = 0; contentVariant < 28; contentVariant += 1) {
    for (const stageId of ['ar-1', 'ar-2']) {
      const first = createArabicStagePlan(
        stageId,
        DifficultyLevel.Beginner,
        contentVariant
      );
      const second = createArabicStagePlan(
        stageId,
        DifficultyLevel.Beginner,
        contentVariant
      );
      assert.deepEqual(first, second);
      assert.equal(first.contentVariant, contentVariant);
      for (const round of first.rounds as ArabicChoiceRound[]) {
        const correct = round.options.find((option) => option.isCorrect);
        assert.ok(correct?.letter);
        targetedLetters.add(correct.letter);
      }
    }
  }
  assert.equal(targetedLetters.size, 28);
  assert.deepEqual(targetedLetters, new Set(ARABIC_LETTERS.map((letter) => letter.symbol)));
});

test('Choice activities have unique options and exactly one correct answer', () => {
  for (const stageId of ['ar-1', 'ar-2', 'ar-4', 'ar-6']) {
    for (const difficulty of DIFFICULTIES) {
      const plan = createArabicStagePlan(stageId, difficulty);
      for (const round of plan.rounds as ArabicChoiceRound[]) {
        assert.equal(round.options.filter((option) => option.isCorrect).length, 1);
        assert.equal(new Set(round.options.map((option) => option.id)).size, round.options.length);
        assert.equal(new Set(round.options.map((option) => option.labelAr)).size, round.options.length);
        const expectedMinimum = difficulty === DifficultyLevel.Beginner ? 3 : 4;
        assert.ok(round.options.length >= expectedMinimum);
        if (round.kind === 'farm') {
          const target = round.options.find((option) => option.isCorrect)?.letter;
          assert.ok(target);
          assert.equal(
            round.options.filter((option) => normalizedInitialLetter(option.labelAr) === target)
              .length,
            1
          );
        }
      }
    }
  }
});

test('Letter catch increases options from 3 to 4 to 6', () => {
  const counts = DIFFICULTIES.map((difficulty) => {
    const plan = createArabicStagePlan('ar-2', difficulty);
    return plan.rounds[0].kind === 'catch' ? plan.rounds[0].options.length : 0;
  });
  assert.deepEqual(counts, [3, 4, 6]);
});

test('Phonics distractors never start with the requested syllable and scale from 3 to 4 to 5', () => {
  const counts: number[] = [];
  for (const difficulty of DIFFICULTIES) {
    const plan = createArabicStagePlan('ar-6', difficulty);
    counts.push((plan.rounds[0] as ArabicChoiceRound).options.length);
    for (const round of plan.rounds as ArabicChoiceRound[]) {
      const challenge = ARABIC_PHONICS_CHALLENGES.find((item) =>
        round.promptAr.includes(`«${item.syllableAr}»`)
      );
      assert.ok(challenge, 'Each generated round maps to a known syllable');
      const correctOptions = round.options.filter((option) => option.isCorrect);
      assert.equal(correctOptions.length, 1);
      assert.ok(correctOptions[0].labelAr.startsWith(challenge.syllableAr));
      for (const distractor of round.options.filter((option) => !option.isCorrect)) {
        assert.ok(
          !distractor.labelAr.startsWith(challenge.syllableAr),
          `${distractor.labelAr} must not also answer ${challenge.syllableAr}`
        );
      }
    }
  }
  assert.deepEqual(counts, [3, 4, 5]);
});

test('Tracing rounds have normalized paths and difficulty-sensitive tolerance', () => {
  const tolerances: number[] = [];
  for (const difficulty of DIFFICULTIES) {
    const plan = createArabicStagePlan('ar-3', difficulty);
    const rounds = plan.rounds as ArabicTraceRound[];
    tolerances.push(rounds[0].tolerancePx);
    for (const round of rounds) {
      assert.ok(round.trace.points.length >= 6);
      for (const point of round.trace.points) {
        assert.ok(point.x >= 0 && point.x <= 1);
        assert.ok(point.y >= 0 && point.y <= 1);
      }
    }
  }
  assert.ok(tolerances[0] > tolerances[1]);
  assert.ok(tolerances[1] > tolerances[2]);
});

test('Word builder shuffles preserve letters and every solution reconstructs the word', () => {
  for (const difficulty of DIFFICULTIES) {
    const plan = createArabicStagePlan('ar-5', difficulty);
    for (const round of plan.rounds as ArabicBuilderRound[]) {
      assert.equal(round.tiles.length, round.word.letters.length);
      assert.deepEqual(
        [...round.tiles.map((tile) => tile.letter)].sort(),
        [...round.word.letters].sort()
      );
      const tileById = new Map(round.tiles.map((tile) => [tile.id, tile]));
      const solution = round.solutionTileIds.map((id) => tileById.get(id)?.letter ?? '');
      assert.deepEqual(solution, [...round.word.letters]);
      const expectedLength =
        difficulty === DifficultyLevel.Beginner
          ? 3
          : difficulty === DifficultyLevel.Intermediate
            ? 4
            : 5;
      assert.equal(round.word.letters.length, expectedLength);
    }
  }
});

test('Arabic contextual forms and vowel marks are generated from real joiners', () => {
  const letter = getArabicLetterById('ba');
  const forms = ['isolated', 'initial', 'middle', 'final'] as const;
  assert.equal(new Set(forms.map((position) => getArabicLetterForm(letter, position))).size, 4);
  assert.equal(getLetterWithVowel(letter, 'fatha'), `ب${ARABIC_VOWEL_MARKS.fatha}`);
  assert.equal(getLetterWithVowel(letter, 'damma'), `ب${ARABIC_VOWEL_MARKS.damma}`);
  assert.equal(getLetterWithVowel(letter, 'kasra'), `ب${ARABIC_VOWEL_MARKS.kasra}`);
  for (const challenge of ARABIC_FORM_CHALLENGES) {
    assert.ok(challenge.wordAr.includes(getArabicLetterById(challenge.letterId).symbol));
  }
});

test('Deterministic shuffle does not mutate its input and unknown stages fail loudly', () => {
  const input = [1, 2, 3, 4, 5];
  const copy = [...input];
  assert.deepEqual(shuffleDeterministic(input, 42), shuffleDeterministic(input, 42));
  assert.deepEqual(input, copy);
  assert.throws(() => createArabicStagePlan('unknown', DifficultyLevel.Beginner));
});
