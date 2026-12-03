import { DifficultyLevel } from '../../types/game';
import {
  ArabicLetter,
  ArabicLetterPosition,
  ArabicVowel,
  ArabicWord,
  TraceLetterDefinition,
} from './types';

export const ARABIC_LETTERS: readonly ArabicLetter[] = [
  { id: 'alif', symbol: 'ا', nameAr: 'الألف', exampleWordAr: 'أَسَد', exampleEmoji: '🦁', connectsNext: false },
  { id: 'ba', symbol: 'ب', nameAr: 'الباء', exampleWordAr: 'بَطَّة', exampleEmoji: '🦆', connectsNext: true },
  { id: 'ta', symbol: 'ت', nameAr: 'التاء', exampleWordAr: 'تُفَّاح', exampleEmoji: '🍎', connectsNext: true },
  { id: 'tha', symbol: 'ث', nameAr: 'الثاء', exampleWordAr: 'ثَعْلَب', exampleEmoji: '🦊', connectsNext: true },
  { id: 'jim', symbol: 'ج', nameAr: 'الجيم', exampleWordAr: 'جَمَل', exampleEmoji: '🐫', connectsNext: true },
  { id: 'ha', symbol: 'ح', nameAr: 'الحاء', exampleWordAr: 'حِصَان', exampleEmoji: '🐴', connectsNext: true },
  { id: 'kha', symbol: 'خ', nameAr: 'الخاء', exampleWordAr: 'خَرُوف', exampleEmoji: '🐑', connectsNext: true },
  { id: 'dal', symbol: 'د', nameAr: 'الدال', exampleWordAr: 'دُبّ', exampleEmoji: '🐻', connectsNext: false },
  { id: 'dhal', symbol: 'ذ', nameAr: 'الذال', exampleWordAr: 'ذِئْب', exampleEmoji: '🐺', connectsNext: false },
  { id: 'ra', symbol: 'ر', nameAr: 'الراء', exampleWordAr: 'رَدَاء', exampleEmoji: '👘', connectsNext: false },
  { id: 'zay', symbol: 'ز', nameAr: 'الزاي', exampleWordAr: 'زَرَافَة', exampleEmoji: '🦒', connectsNext: false },
  { id: 'sin', symbol: 'س', nameAr: 'السين', exampleWordAr: 'سَمَكَة', exampleEmoji: '🐟', connectsNext: true },
  { id: 'shin', symbol: 'ش', nameAr: 'الشين', exampleWordAr: 'شَمْس', exampleEmoji: '☀️', connectsNext: true },
  { id: 'sad', symbol: 'ص', nameAr: 'الصاد', exampleWordAr: 'صَقْر', exampleEmoji: '🦅', connectsNext: true },
  { id: 'dad', symbol: 'ض', nameAr: 'الضاد', exampleWordAr: 'ضِفْدَع', exampleEmoji: '🐸', connectsNext: true },
  { id: 'taa', symbol: 'ط', nameAr: 'الطاء', exampleWordAr: 'طَائِر', exampleEmoji: '🐦', connectsNext: true },
  { id: 'zaa', symbol: 'ظ', nameAr: 'الظاء', exampleWordAr: 'ظَرْف', exampleEmoji: '✉️', connectsNext: true },
  { id: 'ain', symbol: 'ع', nameAr: 'العين', exampleWordAr: 'عِنَب', exampleEmoji: '🍇', connectsNext: true },
  { id: 'ghain', symbol: 'غ', nameAr: 'الغين', exampleWordAr: 'غَيْمَة', exampleEmoji: '☁️', connectsNext: true },
  { id: 'fa', symbol: 'ف', nameAr: 'الفاء', exampleWordAr: 'فِيل', exampleEmoji: '🐘', connectsNext: true },
  { id: 'qaf', symbol: 'ق', nameAr: 'القاف', exampleWordAr: 'قَمَر', exampleEmoji: '🌙', connectsNext: true },
  { id: 'kaf', symbol: 'ك', nameAr: 'الكاف', exampleWordAr: 'كِتَاب', exampleEmoji: '📚', connectsNext: true },
  { id: 'lam', symbol: 'ل', nameAr: 'اللام', exampleWordAr: 'لَيْمُون', exampleEmoji: '🍋', connectsNext: true },
  { id: 'mim', symbol: 'م', nameAr: 'الميم', exampleWordAr: 'مَوْز', exampleEmoji: '🍌', connectsNext: true },
  { id: 'nun', symbol: 'ن', nameAr: 'النون', exampleWordAr: 'نَحْلَة', exampleEmoji: '🐝', connectsNext: true },
  { id: 'haa', symbol: 'ه', nameAr: 'الهاء', exampleWordAr: 'هَدِيَّة', exampleEmoji: '🎁', connectsNext: true },
  { id: 'waw', symbol: 'و', nameAr: 'الواو', exampleWordAr: 'وَرْدَة', exampleEmoji: '🌹', connectsNext: false },
  { id: 'ya', symbol: 'ي', nameAr: 'الياء', exampleWordAr: 'يَد', exampleEmoji: '✋', connectsNext: true },
] as const;

export const ARABIC_VOWEL_MARKS: Record<ArabicVowel, string> = {
  fatha: 'َ',
  damma: 'ُ',
  kasra: 'ِ',
};

export const ARABIC_POSITION_LABELS: Record<ArabicLetterPosition, string> = {
  isolated: 'منفصل',
  initial: 'في أول الكلمة',
  middle: 'في وسط الكلمة',
  final: 'في آخر الكلمة',
};

export function getArabicLetterById(id: string): ArabicLetter {
  const letter = ARABIC_LETTERS.find((item) => item.id === id);
  if (!letter) throw new Error(`Unknown Arabic letter: ${id}`);
  return letter;
}

export function getLetterWithVowel(letter: ArabicLetter, vowel: ArabicVowel): string {
  return `${letter.symbol}${ARABIC_VOWEL_MARKS[vowel]}`;
}

/** Uses Unicode joiners so the browser applies real Arabic contextual shaping. */
export function getArabicLetterForm(
  letter: ArabicLetter,
  position: ArabicLetterPosition
): string {
  const joiner = '\u200D';
  if (position === 'initial') return `${letter.symbol}${joiner}`;
  if (position === 'middle') return `${joiner}${letter.symbol}${joiner}`;
  if (position === 'final') return `${joiner}${letter.symbol}`;
  return letter.symbol;
}

export interface ArabicFormChallenge {
  id: string;
  letterId: string;
  position: Exclude<ArabicLetterPosition, 'isolated'>;
  wordAr: string;
}

export const ARABIC_FORM_CHALLENGES: readonly ArabicFormChallenge[] = [
  { id: 'ba-initial-bab', letterId: 'ba', position: 'initial', wordAr: 'بَاب' },
  { id: 'jim-initial-jamal', letterId: 'jim', position: 'initial', wordAr: 'جَمَل' },
  { id: 'fa-initial-fil', letterId: 'fa', position: 'initial', wordAr: 'فِيل' },
  { id: 'ba-middle-nabta', letterId: 'ba', position: 'middle', wordAr: 'نَبْتَة' },
  { id: 'sin-middle-masjid', letterId: 'sin', position: 'middle', wordAr: 'مَسْجِد' },
  { id: 'mim-middle-qamar', letterId: 'mim', position: 'middle', wordAr: 'قَمَر' },
  { id: 'ba-final-kitab', letterId: 'ba', position: 'final', wordAr: 'كِتَاب' },
  { id: 'mim-final-alam', letterId: 'mim', position: 'final', wordAr: 'عَلَم' },
  { id: 'lam-final-hilal', letterId: 'lam', position: 'final', wordAr: 'هِلَال' },
] as const;

export const ARABIC_WORD_BUILDER_WORDS: readonly ArabicWord[] = [
  { id: 'bab', displayAr: 'بَاب', answerAr: 'باب', emoji: '🚪', letters: ['ب', 'ا', 'ب'], hintAr: 'نفتحه لندخل إلى الغرفة', minimumDifficulty: DifficultyLevel.Beginner },
  { id: 'noor', displayAr: 'نُور', answerAr: 'نور', emoji: '💡', letters: ['ن', 'و', 'ر'], hintAr: 'يساعدنا على الرؤية في الظلام', minimumDifficulty: DifficultyLevel.Beginner },
  { id: 'mawz', displayAr: 'مَوْز', answerAr: 'موز', emoji: '🍌', letters: ['م', 'و', 'ز'], hintAr: 'فاكهة صفراء يحبها كثير من الأطفال', minimumDifficulty: DifficultyLevel.Beginner },
  { id: 'qamar', displayAr: 'قَمَر', answerAr: 'قمر', emoji: '🌙', letters: ['ق', 'م', 'ر'], hintAr: 'يضيء في السماء ليلًا', minimumDifficulty: DifficultyLevel.Beginner },
  { id: 'feel', displayAr: 'فِيل', answerAr: 'فيل', emoji: '🐘', letters: ['ف', 'ي', 'ل'], hintAr: 'حيوان كبير له خرطوم', minimumDifficulty: DifficultyLevel.Beginner },
  { id: 'kitab', displayAr: 'كِتَاب', answerAr: 'كتاب', emoji: '📚', letters: ['ك', 'ت', 'ا', 'ب'], hintAr: 'نقرأ فيه القصص ونتعلم منه', minimumDifficulty: DifficultyLevel.Intermediate },
  { id: 'hisan', displayAr: 'حِصَان', answerAr: 'حصان', emoji: '🐴', letters: ['ح', 'ص', 'ا', 'ن'], hintAr: 'حيوان سريع يمكن ركوبه', minimumDifficulty: DifficultyLevel.Intermediate },
  { id: 'samaka', displayAr: 'سَمَكَة', answerAr: 'سمكة', emoji: '🐟', letters: ['س', 'م', 'ك', 'ة'], hintAr: 'تعيش في الماء وتسبح', minimumDifficulty: DifficultyLevel.Intermediate },
  { id: 'maktab', displayAr: 'مَكْتَب', answerAr: 'مكتب', emoji: '🪑', letters: ['م', 'ك', 'ت', 'ب'], hintAr: 'نجلس إليه لنكتب ونذاكر', minimumDifficulty: DifficultyLevel.Intermediate },
  { id: 'hadeeqa', displayAr: 'حَدِيقَة', answerAr: 'حديقة', emoji: '🌳', letters: ['ح', 'د', 'ي', 'ق', 'ة'], hintAr: 'مكان واسع فيه الأشجار والزهور', minimumDifficulty: DifficultyLevel.Advanced },
  { id: 'sayyara', displayAr: 'سَيَّارَة', answerAr: 'سيارة', emoji: '🚗', letters: ['س', 'ي', 'ا', 'ر', 'ة'], hintAr: 'وسيلة نقل تسير على الطريق', minimumDifficulty: DifficultyLevel.Advanced },
  { id: 'madrasa', displayAr: 'مَدْرَسَة', answerAr: 'مدرسة', emoji: '🏫', letters: ['م', 'د', 'ر', 'س', 'ة'], hintAr: 'نذهب إليها لنتعلم مع المعلم والأصدقاء', minimumDifficulty: DifficultyLevel.Advanced },
] as const;

export interface ArabicPhonicsChallenge {
  id: string;
  letterId: string;
  syllableAr: string;
  options: ReadonlyArray<{ id: string; labelAr: string; isCorrect: boolean }>;
}

export const ARABIC_PHONICS_CHALLENGES: readonly ArabicPhonicsChallenge[] = [
  { id: 'ba-fatha', letterId: 'ba', syllableAr: 'بَ', options: [
    { id: 'batta', labelAr: 'بَطَّة', isCorrect: true },
    { id: 'burtuqal', labelAr: 'بُرْتُقَال', isCorrect: false },
    { id: 'bidaya', labelAr: 'بِدَايَة', isCorrect: false },
  ] },
  { id: 'mim-fatha', letterId: 'mim', syllableAr: 'مَ', options: [
    { id: 'mawz', labelAr: 'مَوْز', isCorrect: true },
    { id: 'muallim', labelAr: 'مُعَلِّم', isCorrect: false },
    { id: 'miftah', labelAr: 'مِفْتَاح', isCorrect: false },
  ] },
  { id: 'sin-fatha', letterId: 'sin', syllableAr: 'سَ', options: [
    { id: 'samaka', labelAr: 'سَمَكَة', isCorrect: true },
    { id: 'sullam', labelAr: 'سُلَّم', isCorrect: false },
    { id: 'siraj', labelAr: 'سِرَاج', isCorrect: false },
  ] },
  { id: 'qaf-fatha', letterId: 'qaf', syllableAr: 'قَ', options: [
    { id: 'qamar', labelAr: 'قَمَر', isCorrect: true },
    { id: 'qubbaa', labelAr: 'قُبَّعَة', isCorrect: false },
    { id: 'qitta', labelAr: 'قِطَّة', isCorrect: false },
  ] },
  { id: 'fa-kasra', letterId: 'fa', syllableAr: 'فِ', options: [
    { id: 'feel', labelAr: 'فِيل', isCorrect: true },
    { id: 'fawda', labelAr: 'فَوْضَى', isCorrect: false },
    { id: 'fustan', labelAr: 'فُسْتَان', isCorrect: false },
  ] },
  { id: 'lam-damma', letterId: 'lam', syllableAr: 'لُ', options: [
    { id: 'lubaa', labelAr: 'لُعْبَة', isCorrect: true },
    { id: 'laymoun', labelAr: 'لَيْمُون', isCorrect: false },
    { id: 'lisan', labelAr: 'لِسَان', isCorrect: false },
  ] },
] as const;

export const ARABIC_TRACE_LETTERS: readonly TraceLetterDefinition[] = [
  { id: 'trace-alif', letterId: 'alif', symbol: 'ا', nameAr: 'الألف', points: [
    { x: 0.5, y: 0.18 }, { x: 0.5, y: 0.3 }, { x: 0.5, y: 0.43 },
    { x: 0.5, y: 0.56 }, { x: 0.5, y: 0.69 }, { x: 0.5, y: 0.81 },
  ] },
  { id: 'trace-lam', letterId: 'lam', symbol: 'ل', nameAr: 'اللام', points: [
    { x: 0.62, y: 0.17 }, { x: 0.61, y: 0.3 }, { x: 0.6, y: 0.44 },
    { x: 0.59, y: 0.58 }, { x: 0.56, y: 0.72 }, { x: 0.47, y: 0.79 },
    { x: 0.34, y: 0.8 }, { x: 0.23, y: 0.74 },
  ] },
  { id: 'trace-mim', letterId: 'mim', symbol: 'م', nameAr: 'الميم', points: [
    { x: 0.56, y: 0.38 }, { x: 0.44, y: 0.34 }, { x: 0.33, y: 0.41 },
    { x: 0.32, y: 0.53 }, { x: 0.42, y: 0.61 }, { x: 0.54, y: 0.56 },
    { x: 0.56, y: 0.38 }, { x: 0.54, y: 0.58 }, { x: 0.51, y: 0.8 },
  ] },
  { id: 'trace-sin', letterId: 'sin', symbol: 'س', nameAr: 'السين', points: [
    { x: 0.76, y: 0.42 }, { x: 0.66, y: 0.55 }, { x: 0.59, y: 0.4 },
    { x: 0.51, y: 0.55 }, { x: 0.43, y: 0.4 }, { x: 0.35, y: 0.55 },
    { x: 0.26, y: 0.46 }, { x: 0.31, y: 0.64 }, { x: 0.5, y: 0.7 },
    { x: 0.7, y: 0.62 },
  ] },
  { id: 'trace-haa', letterId: 'haa', symbol: 'ه', nameAr: 'الهاء', points: [
    { x: 0.51, y: 0.28 }, { x: 0.39, y: 0.33 }, { x: 0.36, y: 0.47 },
    { x: 0.43, y: 0.58 }, { x: 0.56, y: 0.57 }, { x: 0.64, y: 0.46 },
    { x: 0.61, y: 0.34 }, { x: 0.51, y: 0.28 }, { x: 0.5, y: 0.48 },
    { x: 0.48, y: 0.68 }, { x: 0.46, y: 0.8 },
  ] },
] as const;
