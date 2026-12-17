export type HabitId =
  | 'getah-sanubari'
  | 'ranting-kata'
  | 'lingkar-tahun'
  | 'obat-fokus'
  | 'balon-helium'
  | 'anak-tangga';

export interface IsianQuestion {
  id: string;
  question: string;
  correctAnswers: string[]; // Variations of acceptable answers
  explanation: string;
  hint?: string;
}

export interface TrueFalseQuestion {
  id: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export interface MultipleChoiceQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  type?: 'main_idea' | 'synonym' | 'vocab' | 'inference' | 'theme' | string;
}

export interface VocabItem {
  id?: string;
  word: string;
  phonetic?: string;
  pronunciation?: string;
  partOfSpeech?: string;
  definitionId?: string; // Meaning in Indonesian
  definitionEn?: string; // Meaning in English
  definition?: string;
  indonesianMeaning?: string;
  definitionIndonesian?: string;
  exampleSentence?: string;
}

export interface IndonesianArticle {
  id: string;
  title: string;
  category: 'Lingkungan & Isu Global' | 'Kesehatan & Kedokteran' | 'Sains & Teknologi' | 'Sosial Humaniora' | string;
  subTopic?: string;
  topic?: string;
  source: string;
  sourceUrl?: string;
  wordCount: number;
  estimatedMinutes: number;
  content: string[]; // Paragraphs
  fillInQuestions: IsianQuestion[]; // 5 questions
  trueFalseQuestions: TrueFalseQuestion[]; // 5 questions
  vocabulary?: VocabItem[];
  vocabList?: VocabItem[];
  readingQuiz?: MultipleChoiceQuestion[];
  vocabQuiz?: TrueFalseQuestion[];
}

export interface EnglishArticle {
  id: string;
  title: string;
  titleTranslation?: string;
  category?: string;
  level?: string;
  topic?: string;
  source: string;
  sourceUrl?: string;
  wordCount: number;
  estimatedMinutes: number;
  content: string[]; // Paragraphs
  contentTranslations?: string[]; // Indonesian translations for each paragraph
  phraseTranslations?: Record<string, { translation: string; partOfSpeech?: string }>;
  vocabList?: VocabItem[]; // 10 vocabulary items
  vocabulary?: VocabItem[];
  vocabQuiz: TrueFalseQuestion[]; // 10 true/false questions for vocab meanings
  readingQuiz: MultipleChoiceQuestion[]; // 5 multiple choice questions
}

export interface CerpenItem {
  id: string;
  title: string;
  author: string;
  language: 'id' | 'en';
  source: string;
  sourceUrl?: string;
  wordCount: number;
  synopsis: string;
  content: string[];
  quiz: MultipleChoiceQuestion[]; // 5 questions (main idea, synonym, vocab, inference, theme)
}

export interface MentalMathQuestion {
  id: string;
  prompt: string;
  question: string;
  options: number[];
  correctAnswer: number;
  trickExplanation: string;
  category: string;
  trickName?: string;
  hint?: string;
}

export interface MentalMathGuideTopic {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  steps: {
    title: string;
    explanation: string;
    example: string;
    exampleSteps: string[];
  }[];
  practiceQuestions: {
    question: string;
    answer: number;
    tip: string;
  }[];
}

export interface KataBakuItem {
  id: string;
  baku: string;
  tidakBaku: string;
  explanation: string;
  category: string;
  exampleSentence?: string;
}

export interface SinonimAntonimItem {
  id: string;
  word: string;
  partOfSpeech: string;
  definition: string;
  sinonim: string[];
  antonim: string[];
  exampleSentence: string;
  category?: string;
}

export interface DictionaryEntry {
  id: string;
  word: string;
  partOfSpeech: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | string;
  phonetic?: string;
  indonesianTranslation: string;
  detailedDefinition: {
    indonesian: string;
    english: string;
  };
  similarWords: string[];
  synonyms: string[];
  antonyms: string[];
  sentenceExample: string;
  paragraphExample?: string;
}

export interface MyVocabItem {
  wordId: string;
  word: string;
  addedAt: string;
  notes?: string;
  mastered?: boolean;
}

// ==========================================
// VOCABULARY SPACED REPETITION (LEITNER SYSTEM)
// ==========================================
export type VocabReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface VocabCard {
  id: string; // matches DictionaryEntry.id
  word: string;
  partOfSpeech: string;
  level: string;
  phonetic?: string;
  indonesianTranslation: string;
  box: number; // 0: Belum Belajar, 1-2: Mulai Belajar, 3: Mantap, 4-5: Hafal
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: number; // ms timestamp
  lastReviewedDate?: number; // ms timestamp
  correctStreak: number;
  wrongCount: number;
}

export interface VocabSessionStats {
  reviewedCount: number;
  correctCount: number;
  wrongCount: number;
  currentStreak?: number;
  bestStreak?: number;
}

export interface SentenceDrillItem {
  id: string;
  indonesian: string;
  targetEnglish: string;
  acceptedVariations: string[];
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  grammarTopic: string;
  grammarExplanation: string;
  sourceArticleTitle?: string;
  vocabHints: {
    indonesian: string;
    english: string;
    type?: string;
  }[];
}

export interface UserHabitProgress {
  streak: number;
  lastActiveDate: string;
  completedHabitsToday: HabitId[];
  dailyIndonesianCompletedIds?: string[];
  dailyEnglishCompletedIds?: string[];
  dailyMentalMathCompletedCount?: number;
  dailyMentalMathCount?: number;
  completedDates?: string[];
  history?: SessionResult[];
  dailyProgressMap?: {
    [dateStr: string]: {
      indonesianCompletedIds: string[];
      englishCompletedIds: string[];
      mentalMathCount: number;
    };
  };
}

export interface SessionResult {
  id: string;
  habitId: HabitId;
  title: string;
  articleId?: string;
  date: string;
  timestamp?: number | string;
  readingDurationSeconds: number;
  quizDurationSeconds: number;
  totalDurationSeconds: number;
  wordCount: number;
  wpm: number;
  accuracyPercentage: number;
  kem: number;
  totalQuestions: number;
  correctAnswersCount: number;
}

export type MultiplicationReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface MultiplicationCard {
  id: string; // e.g. "mult-7-84"
  a: number; // 2..9
  b: number; // 1..100
  answer: number; // a * b
  box: number; // 0..5 (0: Baru/Belum, 1: Mulai, 2: Cukup, 3: Mantap, 4: Mahir, 5: Mastered)
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: number; // ms
  lastReviewedDate?: number; // ms
  correctStreak: number;
  wrongCount: number;
}

export interface MultiplicationSessionStats {
  reviewedCount: number;
  correctCount: number;
  wrongCount: number;
  currentStreak?: number;
  bestStreak?: number;
}

// ==========================================
// GRAMMAR SPACED REPETITION (LEITNER SYSTEM)
// ==========================================
export type GrammarCategory =
  | 'tenses'
  | 'irregular-verbs'
  | 'irregular-plurals'
  | 'prepositional-phrases'
  | 'conditionals'
  | 'gerund-infinitive';

export type GrammarReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface GrammarSRItem {
  id: string;
  category: GrammarCategory;
  categoryLabel: string;
  topic: string;
  ruleFormula: string;
  explanation: string;
  promptQuestion: string;
  targetAnswer: string;
  options: string[];
  exampleSentence: string;
  exampleTranslation: string;
  commonMistake?: string;
  mnemonicOrTip?: string;
}

export interface GrammarCardProgress {
  id: string;
  box: number; // 0..5 (0: Baru/Lupa, 1: Mulai, 2: Cukup, 3: Mantap, 4: Mahir, 5: Mastered)
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: number; // timestamp ms
  lastReviewedDate?: number; // timestamp ms
  wrongCount: number;
  correctCount: number;
}

export interface GrammarSRCard extends GrammarSRItem {
  box: number;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: number;
  lastReviewedDate?: number;
  wrongCount: number;
  correctCount: number;
}

export interface GrammarSessionStats {
  reviewedCount: number;
  correctCount: number;
  wrongCount: number;
}

// ==========================================
// OPERASI BILANGAN, PECAHAN, DESIMAL & PERSEN (SPACED REPETITION)
// ==========================================
export type FractionCategory =
  | 'konversi'
  | 'persen-100'
  | 'bilangan-100'
  | 'operasi-pecahan'
  | 'operasi-desimal'
  | 'operasi-persen';

export type FractionAnswerFormat = 'fraction' | 'decimal' | 'percent' | 'number';

export type FractionReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface FractionCardItem {
  id: string;
  category: FractionCategory;
  categoryLabel: string;
  subTopic: string;
  questionDisplay: string;
  answerFormat: FractionAnswerFormat;
  targetAnswer: string;
  acceptedAnswers: string[];
  trickExplanation: string;
  /** Optional 1..100 index for 10x10 matrix & range filtering */
  numberIndex?: number;
  /** Optional metadata to map this card neatly inside the Matriks Pemahaman */
  matrixGroup?: string;
  matrixKey?: string;
  matrixColumn?: 'pecahan' | 'desimal' | 'persen' | 'operasi';
}

export interface FractionCardProgress {
  id: string;
  box: number; // 0..5 (0: Baru/Belum, 1: Mulai, 2: Cukup, 3: Mantap, 4: Mahir, 5: Mastered)
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: number;
  lastReviewedDate?: number;
  correctStreak: number;
  wrongCount: number;
}

export interface FractionCard extends FractionCardItem {
  box: number;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: number;
  lastReviewedDate?: number;
  correctStreak: number;
  wrongCount: number;
}

export interface FractionSessionStats {
  reviewedCount: number;
  correctCount: number;
  wrongCount: number;
}

// ==========================================
// GEOMETRI, PYTHAGORAS & SIFAT SUDUT (SPACED REPETITION)
// ==========================================
export type GeometryCategory =
  | 'bangun-datar'
  | 'bangun-ruang'
  | 'pythagoras'
  | 'sifat-sudut';

export type GeometryReviewRating = 'again' | 'hard' | 'good' | 'easy';

export type GeometryInputMode = 'choice' | 'numpad';

export type GeometryDiagramType =
  | 'persegi'
  | 'persegi-panjang'
  | 'segitiga'
  | 'segitiga-sama-sisi'
  | 'jajar-genjang'
  | 'belah-ketupat'
  | 'layang-layang'
  | 'trapesium'
  | 'lingkaran'
  | 'juring-busur'
  | 'kubus'
  | 'balok'
  | 'prisma'
  | 'tabung'
  | 'limas'
  | 'kerucut'
  | 'bola'
  | 'setengah-bola'
  | 'pythagoras-umum'
  | 'pythagoras-jenis'
  | 'segitiga-45'
  | 'segitiga-30-60'
  | 'sudut-dasar'
  | 'sudut-berpenyiku'
  | 'sudut-berpelurus'
  | 'sudut-bertolak-belakang'
  | 'garis-sejajar'
  | 'sudut-segitiga'
  | 'sudut-poligon'
  | 'sudut-lingkaran';

export interface GeometryCardItem {
  id: string;
  category: GeometryCategory;
  categoryLabel: string;
  shapeOrTopic: string;
  subTopic: string;
  promptQuestion: string;
  inputMode: GeometryInputMode;
  targetAnswer: string;
  acceptedAnswers?: string[];
  choices?: string[];
  formulaDisplay: string;
  trickExplanation: string;
  commonMistake?: string;
  diagramType: GeometryDiagramType;
  matrixGroup?: string;
  matrixColumn?: 'luas' | 'keliling' | 'khusus' | 'volume' | 'luas-permukaan';
}

export interface GeometryCardProgress {
  id: string;
  box: number; // 0..5
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: number;
  lastReviewedDate?: number;
  correctStreak: number;
  wrongCount: number;
}

export interface GeometryCard extends GeometryCardItem {
  box: number;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: number;
  lastReviewedDate?: number;
  correctStreak: number;
  wrongCount: number;
}

export interface GeometrySessionStats {
  reviewedCount: number;
  correctCount: number;
  wrongCount: number;
}

// ==========================================
// KATA BAKU & TIDAK BAKU (SPACED REPETITION)
// ==========================================
export type KataBakuMacroCategory =
  | 'arab'
  | 'asing'
  | 'vokal-diftong'
  | 'konsonan-ejaan'
  | 'morfologi-gabungan';

export type KataBakuReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface KataBakuCardProgress {
  id: string;
  box: number; // 0..5
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: number;
  lastReviewedDate?: number;
  correctStreak: number;
  wrongCount: number;
}

export interface KataBakuSRCard extends KataBakuItem {
  macroCategory: KataBakuMacroCategory;
  macroLabel: string;
  box: number;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: number;
  lastReviewedDate?: number;
  correctStreak: number;
  wrongCount: number;
}

export interface KataBakuSessionStats {
  reviewedCount: number;
  correctCount: number;
  wrongCount: number;
}

// ==========================================
// SINONIM & ANTONIM (SPACED REPETITION)
// ==========================================
export type SinonimMacroCategory =
  | 'karakter-moral'
  | 'sifat-kondisi'
  | 'sosial-hukum'
  | 'sains-alam'
  | 'ekonomi-kerja'
  | 'bahasa-logika';

export type SinonimReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface SinonimCardProgress {
  id: string;
  box: number; // 0..5
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: number;
  lastReviewedDate?: number;
  correctStreak: number;
  wrongCount: number;
}

export interface SinonimSRCard extends SinonimAntonimItem {
  macroCategory: SinonimMacroCategory;
  macroLabel: string;
  box: number;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: number;
  lastReviewedDate?: number;
  correctStreak: number;
  wrongCount: number;
}

export interface SinonimSessionStats {
  reviewedCount: number;
  correctCount: number;
  wrongCount: number;
}

// ==========================================
// UNIFIED HABIT HISTORY & ACTIVITY LOG
// ==========================================
export type HistoryHabitKey =
  | 'getah-sanubari'
  | 'ranting-kata'
  | 'lingkar-tahun'
  | 'kata-baku'
  | 'sinonim-antonim'
  | 'vocab-sr'
  | 'sentence-drill'
  | 'grammar-sr'
  | 'perkalian'
  | 'pecahan'
  | 'geometri'
  | 'cerpen'
  | 'custom-reader';

export type HistoryCategoryGroup = 'literasi' | 'bahasa' | 'matematika';

export interface HabitActivityLogEntry {
  id: string;
  habitKey: HistoryHabitKey;
  habitLabel: string;
  category: HistoryCategoryGroup;
  itemTitle: string;
  detailText?: string;
  rating?: 'again' | 'hard' | 'good' | 'easy';
  isCorrect?: boolean;
  quizCountDelta?: number;
  vocabCountDelta?: number;
  scoreText?: string;
  timestamp: number;
  date: string;
}

export interface HabitHistorySummary {
  habitKey: HistoryHabitKey;
  name: string;
  subtitle: string;
  category: HistoryCategoryGroup;
  categoryLabel: string;
  primaryMetricLabel: string;
  secondaryMetricLabel: string;
  uniquePracticed: number;
  totalAvailable: number;
  totalQuizOrReviewCount: number;
  masteredOrPassedCount: number;
  accuracyOrMasteryPct: number;
  extraMetricText?: string;
  lastActivityAt?: number;
  targetNavTab:
    | 'habit'
    | 'kata-baku'
    | 'sinonim-antonim'
    | 'dictionary'
    | 'sentence-drill'
    | 'grammar-sr'
    | 'minigames'
    | 'perkalian'
    | 'pecahan'
    | 'geometri'
    | 'cleaner';
  targetHabitTrack?: HabitId;
}

export interface CombinedHistoryTimelineItem {
  id: string;
  habitKey: HistoryHabitKey;
  habitLabel: string;
  category: HistoryCategoryGroup;
  title: string;
  subtitle: string;
  timestamp: number;
  date: string;
  quizCount: number;
  vocabCount: number;
  accuracyPct?: number;
  rating?: 'again' | 'hard' | 'good' | 'easy';
  isSyntheticFromStorage?: boolean;
}



