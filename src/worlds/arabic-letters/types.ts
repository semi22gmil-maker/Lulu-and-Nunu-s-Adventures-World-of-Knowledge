import { DifficultyLevel } from '../../types/game';

export type ArabicActivityKind =
  | 'farm'
  | 'catch'
  | 'trace'
  | 'forms'
  | 'builder'
  | 'phonics';

export type ArabicLetterPosition = 'isolated' | 'initial' | 'middle' | 'final';
export type ArabicVowel = 'fatha' | 'damma' | 'kasra';

export interface ArabicLetter {
  id: string;
  symbol: string;
  nameAr: string;
  exampleWordAr: string;
  exampleEmoji: string;
  connectsNext: boolean;
}

export interface ArabicWord {
  id: string;
  displayAr: string;
  answerAr: string;
  emoji: string;
  letters: readonly string[];
  hintAr: string;
  minimumDifficulty: DifficultyLevel;
}

export interface ArabicActivityOption {
  id: string;
  labelAr: string;
  isCorrect: boolean;
  emoji?: string;
  letter?: string;
  position?: ArabicLetterPosition;
}

interface RoundBase {
  id: string;
  kind: ArabicActivityKind;
  promptAr: string;
  helperAr: string;
}

export interface ArabicChoiceRound extends RoundBase {
  kind: 'farm' | 'catch' | 'forms' | 'phonics';
  options: ArabicActivityOption[];
}

export interface TracePoint {
  x: number;
  y: number;
}

export interface TraceLetterDefinition {
  id: string;
  letterId: string;
  symbol: string;
  nameAr: string;
  points: readonly TracePoint[];
}

export interface ArabicTraceRound extends RoundBase {
  kind: 'trace';
  trace: TraceLetterDefinition;
  tolerancePx: number;
}

export interface ArabicBuilderTile {
  id: string;
  letter: string;
}

export interface ArabicBuilderRound extends RoundBase {
  kind: 'builder';
  word: ArabicWord;
  tiles: ArabicBuilderTile[];
  solutionTileIds: string[];
}

export type ArabicRound = ArabicChoiceRound | ArabicTraceRound | ArabicBuilderRound;

export interface ArabicStagePlan {
  stageId: string;
  kind: ArabicActivityKind;
  contentVariant: number;
  rounds: ArabicRound[];
}

export interface ArabicActivityProps {
  plan: ArabicStagePlan;
  roundIndex: number;
  difficulty: DifficultyLevel;
  hintLevel: number;
  disabled: boolean;
  onAnswer: (isCorrect: boolean, hintsUsed?: number) => void | Promise<void>;
}
