import {
  CombinedHistoryTimelineItem,
  HabitActivityLogEntry,
  HabitHistorySummary,
  HistoryCategoryGroup,
  HistoryHabitKey,
  SessionResult,
  UserHabitProgress,
} from '../types';
import { INDONESIAN_ARTICLES } from '../data/indonesianArticles';
import { ENGLISH_ARTICLES } from '../data/englishArticles';
import { MENTAL_MATH_QUESTION_SETS } from '../data/mentalMathData';
import { CERPEN_COLLECTION } from '../data/cerpenData';
import { KATA_BAKU_LIST } from '../data/kataBakuData';
import { SINONIM_ANTONIM_LIST } from '../data/sinonimAntonimData';
import { DICTIONARY_ENTRIES } from '../data/dictionaryData';
import { SENTENCE_DRILL_LIST } from '../data/sentenceDrillData';
import { GRAMMAR_SR_DATA } from '../data/grammarSpacedRepetitionData';
import { FRACTION_SR_ITEMS } from '../data/fractionSpacedRepetitionData';
import { GEOMETRY_SR_ITEMS } from '../data/geometrySpacedRepetitionData';
import { KATA_BAKU_STORAGE_KEY } from './kataBakuSpacedRepetition';
import { SINONIM_STORAGE_KEY } from './sinonimAntonimSpacedRepetition';
import { VOCAB_STORAGE_KEY } from './vocabSpacedRepetition';
import { GRAMMAR_STORAGE_KEY } from './grammarSpacedRepetition';
import { STORAGE_KEY as MULTIPLICATION_STORAGE_KEY } from './multiplicationSpacedRepetition';
import { FRACTION_STORAGE_KEY } from './fractionSpacedRepetition';
import { GEOMETRY_STORAGE_KEY } from './geometrySpacedRepetition';

export const ACTIVITY_LOG_STORAGE_KEY = 'cloverait_activity_log_v1';
export const SENTENCE_DRILL_STORAGE_KEY = 'cloverait_sentence_drill_v1';
const MAX_ACTIVITY_LOG_ITEMS = 400;

export interface PersistedSentenceDrillProgress {
  passed: boolean;
  matchRatio: number;
  attempts: number;
  lastPracticedAt: number;
}

export function getLocalDateStr(ts: number = Date.now()): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSentenceDrillProgress(): Record<string, PersistedSentenceDrillProgress> {
  return safeReadJson<Record<string, PersistedSentenceDrillProgress>>(SENTENCE_DRILL_STORAGE_KEY, {});
}

export function saveSentenceDrillProgress(
  map: Record<string, PersistedSentenceDrillProgress>
): void {
  try {
    localStorage.setItem(SENTENCE_DRILL_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function loadActivityLog(): HabitActivityLogEntry[] {
  const list = safeReadJson<HabitActivityLogEntry[]>(ACTIVITY_LOG_STORAGE_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function clearActivityLog(): void {
  try {
    localStorage.removeItem(ACTIVITY_LOG_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function logHabitActivity(
  entry: Omit<HabitActivityLogEntry, 'id' | 'timestamp' | 'date'> & { timestamp?: number }
): void {
  try {
    const now = entry.timestamp ?? Date.now();
    const newItem: HabitActivityLogEntry = {
      ...entry,
      id: `act-${now}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: now,
      date: getLocalDateStr(now),
    };
    const existing = loadActivityLog();
    const updated = [newItem, ...existing].slice(0, MAX_ACTIVITY_LOG_ITEMS);
    localStorage.setItem(ACTIVITY_LOG_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
}

function parseSessionTimestamp(s: SessionResult): number {
  if (typeof s.timestamp === 'number' && Number.isFinite(s.timestamp)) return s.timestamp;
  if (typeof s.timestamp === 'string') {
    const parsed = Date.parse(s.timestamp);
    if (!Number.isNaN(parsed)) return parsed;
  }
  if (s.date) {
    const parsed = Date.parse(`${s.date}T12:00:00`);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return Date.now();
}

function classifySessionHabit(s: SessionResult): {
  habitKey: HistoryHabitKey;
  habitLabel: string;
  category: HistoryCategoryGroup;
} {
  const hId = s.habitId as string;
  if (hId === 'cerpen' || s.title.startsWith('Cerpen:')) {
    return { habitKey: 'cerpen', habitLabel: 'Cerpen & Pemahaman', category: 'literasi' };
  }
  if (s.title.startsWith('Pembersih Artikel:')) {
    return { habitKey: 'custom-reader', habitLabel: 'Bacaan Impor / Pembersih Teks', category: 'literasi' };
  }
  if (hId === 'getah-sanubari' || hId === 'obat-fokus') {
    return { habitKey: 'getah-sanubari', habitLabel: 'Getah Sanubari (Literasi ID)', category: 'literasi' };
  }
  if (hId === 'ranting-kata' || hId === 'balon-helium') {
    return { habitKey: 'ranting-kata', habitLabel: 'Ranting Kata (English & Vocab)', category: 'literasi' };
  }
  if (hId === 'lingkar-tahun' || hId === 'anak-tangga') {
    return { habitKey: 'lingkar-tahun', habitLabel: 'Lingkar Tahun (Mental Math)', category: 'matematika' };
  }
  return { habitKey: 'getah-sanubari', habitLabel: 'Habit Membaca', category: 'literasi' };
}

interface GenericSRCardStored {
  box?: number;
  repetitions?: number;
  lastReviewedDate?: number;
  correctStreak?: number;
  correctCount?: number;
  wrongCount?: number;
}

function summarizeSRMap<T extends GenericSRCardStored>(
  rawMap: Record<string, T>,
  habitKey: HistoryHabitKey,
  activityLogs: HabitActivityLogEntry[],
  usesCorrectCount = false
) {
  const entries = Object.entries(rawMap || {});
  const touched = entries.filter(([, card]) => {
    if (!card) return false;
    return (
      (card.repetitions ?? 0) > 0 ||
      Boolean(card.lastReviewedDate) ||
      (card.wrongCount ?? 0) > 0 ||
      (card.box ?? 0) > 0
    );
  });

  let masteredCount = 0;
  let totalSuccess = 0;
  let totalWrong = 0;
  let totalRepsAndWrong = 0;
  let latestReviewTs: number | undefined;

  for (const [, card] of touched) {
    if ((card.box ?? 0) >= 4) masteredCount++;
    const succ = usesCorrectCount ? card.correctCount ?? 0 : card.correctStreak ?? 0;
    const wrong = card.wrongCount ?? 0;
    const reps = card.repetitions ?? 0;
    totalSuccess += succ;
    totalWrong += wrong;
    totalRepsAndWrong += Math.max(reps + wrong, card.lastReviewedDate ? 1 : 0);
    if (card.lastReviewedDate && (!latestReviewTs || card.lastReviewedDate > latestReviewTs)) {
      latestReviewTs = card.lastReviewedDate;
    }
  }

  const matchingLogs = activityLogs.filter((l) => l.habitKey === habitKey);
  for (const l of matchingLogs) {
    if (!latestReviewTs || l.timestamp > latestReviewTs) {
      latestReviewTs = l.timestamp;
    }
  }

  const logReviewCount = matchingLogs.reduce((sum, l) => sum + (l.quizCountDelta ?? 1), 0);
  const totalQuizOrReviewCount = Math.max(totalRepsAndWrong, logReviewCount);

  const attemptSum = totalSuccess + totalWrong;
  const accuracyOrMasteryPct =
    attemptSum > 0
      ? Math.round((totalSuccess / attemptSum) * 100)
      : touched.length > 0
      ? Math.round((masteredCount / touched.length) * 100)
      : 0;

  return {
    uniquePracticed: touched.length,
    masteredCount,
    totalQuizOrReviewCount,
    accuracyOrMasteryPct,
    latestReviewTs,
    touchedEntries: touched,
  };
}

export function getHabitSummaries(progress: UserHabitProgress): HabitHistorySummary[] {
  const history = progress.history || [];
  const activityLogs = loadActivityLog();

  // Group SessionResult records by classified habitKey
  const sessionBuckets: Record<
    'getah-sanubari' | 'ranting-kata' | 'lingkar-tahun' | 'cerpen' | 'custom-reader',
    SessionResult[]
  > = {
    'getah-sanubari': [],
    'ranting-kata': [],
    'lingkar-tahun': [],
    cerpen: [],
    'custom-reader': [],
  };

  for (const s of history) {
    const { habitKey } = classifySessionHabit(s);
    if (habitKey in sessionBuckets) {
      sessionBuckets[habitKey as keyof typeof sessionBuckets].push(s);
    }
  }

  const summarizeSessionBucket = (
    sessions: SessionResult[]
  ): {
    uniqueItems: number;
    sessionCount: number;
    totalQuestions: number;
    avgAccuracy: number;
    avgWpm: number;
    lastTs?: number;
  } => {
    if (sessions.length === 0) {
      return { uniqueItems: 0, sessionCount: 0, totalQuestions: 0, avgAccuracy: 0, avgWpm: 0 };
    }
    const uniqueSet = new Set<string>();
    let totalQ = 0;
    let accSum = 0;
    let wpmSum = 0;
    let lastTs = 0;
    for (const s of sessions) {
      uniqueSet.add(s.articleId || s.title);
      totalQ += s.totalQuestions || 0;
      accSum += s.accuracyPercentage || 0;
      wpmSum += s.wpm || 0;
      const ts = parseSessionTimestamp(s);
      if (ts > lastTs) lastTs = ts;
    }
    return {
      uniqueItems: uniqueSet.size,
      sessionCount: sessions.length,
      totalQuestions: totalQ,
      avgAccuracy: Math.round(accSum / sessions.length),
      avgWpm: Math.round(wpmSum / sessions.length),
      lastTs: lastTs || undefined,
    };
  };

  // Map English articles to approximate vocabulary items learned per completed article
  const englishVocabCountByArticle = new Map<string, number>();
  for (const art of ENGLISH_ARTICLES) {
    const count = art.vocabList?.length || art.vocabulary?.length || 10;
    englishVocabCountByArticle.set(art.id, count);
    englishVocabCountByArticle.set(art.title, count);
  }

  const idSummary = summarizeSessionBucket(sessionBuckets['getah-sanubari']);
  const enSummary = summarizeSessionBucket(sessionBuckets['ranting-kata']);
  const mmSummary = summarizeSessionBucket(sessionBuckets['lingkar-tahun']);
  const cerpenSummary = summarizeSessionBucket(sessionBuckets.cerpen);
  const customSummary = summarizeSessionBucket(sessionBuckets['custom-reader']);

  // Compute unique English article kosakata touched
  const uniqueEnArticleKeys = new Set<string>();
  let enVocabLearnedCount = 0;
  for (const s of sessionBuckets['ranting-kata']) {
    const key = s.articleId || s.title;
    if (!uniqueEnArticleKeys.has(key)) {
      uniqueEnArticleKeys.add(key);
      enVocabLearnedCount += englishVocabCountByArticle.get(key) ?? 10;
    }
  }

  // Spaced Repetition stores
  const kataBakuMap = safeReadJson<Record<string, GenericSRCardStored>>(KATA_BAKU_STORAGE_KEY, {});
  const sinonimMap = safeReadJson<Record<string, GenericSRCardStored>>(SINONIM_STORAGE_KEY, {});
  const vocabMap = safeReadJson<Record<string, GenericSRCardStored>>(VOCAB_STORAGE_KEY, {});
  const grammarMap = safeReadJson<Record<string, GenericSRCardStored>>(GRAMMAR_STORAGE_KEY, {});
  const multMap = safeReadJson<Record<string, GenericSRCardStored>>(MULTIPLICATION_STORAGE_KEY, {});
  const fracMap = safeReadJson<Record<string, GenericSRCardStored>>(FRACTION_STORAGE_KEY, {});
  const geomMap = safeReadJson<Record<string, GenericSRCardStored>>(GEOMETRY_STORAGE_KEY, {});
  const sentenceMap = loadSentenceDrillProgress();

  const kbSR = summarizeSRMap(kataBakuMap, 'kata-baku', activityLogs);
  const saSR = summarizeSRMap(sinonimMap, 'sinonim-antonim', activityLogs);
  const vocSR = summarizeSRMap(vocabMap, 'vocab-sr', activityLogs);
  const gramSR = summarizeSRMap(grammarMap, 'grammar-sr', activityLogs, true);
  const multSR = summarizeSRMap(multMap, 'perkalian', activityLogs);
  const fracSR = summarizeSRMap(fracMap, 'pecahan', activityLogs);
  const geomSR = summarizeSRMap(geomMap, 'geometri', activityLogs);

  // Sentence Drill metrics
  const sentenceEntries = Object.values(sentenceMap);
  const sentenceUnique = sentenceEntries.length;
  const sentencePassed = sentenceEntries.filter((x) => x.passed).length;
  const sentenceLogs = activityLogs.filter((l) => l.habitKey === 'sentence-drill');
  const sentenceAttemptsFromMap = sentenceEntries.reduce((s, x) => s + (x.attempts || 1), 0);
  const sentenceTotalQuizzes = Math.max(sentenceAttemptsFromMap, sentenceLogs.length);
  let sentenceLastTs: number | undefined;
  for (const x of sentenceEntries) {
    if (x.lastPracticedAt && (!sentenceLastTs || x.lastPracticedAt > sentenceLastTs)) {
      sentenceLastTs = x.lastPracticedAt;
    }
  }
  for (const l of sentenceLogs) {
    if (!sentenceLastTs || l.timestamp > sentenceLastTs) sentenceLastTs = l.timestamp;
  }

  return [
    {
      habitKey: 'getah-sanubari',
      name: 'Getah Sanubari',
      subtitle: 'Baca cepat & kuis pemahaman artikel Bahasa Indonesia',
      category: 'literasi',
      categoryLabel: 'Literasi & Bacaan',
      primaryMetricLabel: 'Artikel Selesai',
      secondaryMetricLabel: 'Total Soal Kuis',
      uniquePracticed: idSummary.uniqueItems,
      totalAvailable: INDONESIAN_ARTICLES.length,
      totalQuizOrReviewCount: idSummary.totalQuestions,
      masteredOrPassedCount: idSummary.sessionCount,
      accuracyOrMasteryPct: idSummary.avgAccuracy,
      extraMetricText: idSummary.avgWpm > 0 ? `Rata-rata ${idSummary.avgWpm} WPM` : undefined,
      lastActivityAt: idSummary.lastTs,
      targetNavTab: 'habit',
      targetHabitTrack: 'getah-sanubari',
    },
    {
      habitKey: 'ranting-kata',
      name: 'Ranting Kata',
      subtitle: 'Bacaan Bahasa Inggris, bank kosakata & kuis pemahaman',
      category: 'literasi',
      categoryLabel: 'Literasi & Bacaan',
      primaryMetricLabel: 'Artikel Selesai',
      secondaryMetricLabel: 'Total Soal Kuis',
      uniquePracticed: enSummary.uniqueItems,
      totalAvailable: ENGLISH_ARTICLES.length,
      totalQuizOrReviewCount: enSummary.totalQuestions,
      masteredOrPassedCount: enVocabLearnedCount,
      accuracyOrMasteryPct: enSummary.avgAccuracy,
      extraMetricText: enVocabLearnedCount > 0 ? `${enVocabLearnedCount} kosakata artikel` : undefined,
      lastActivityAt: enSummary.lastTs,
      targetNavTab: 'habit',
      targetHabitTrack: 'ranting-kata',
    },
    {
      habitKey: 'lingkar-tahun',
      name: 'Lingkar Tahun',
      subtitle: 'Latihan logika & mental math cepat harian',
      category: 'matematika',
      categoryLabel: 'Matematika & Logika',
      primaryMetricLabel: 'Sesi Kuis Selesai',
      secondaryMetricLabel: 'Total Soal Dijawab',
      uniquePracticed: mmSummary.sessionCount,
      totalAvailable: MENTAL_MATH_QUESTION_SETS.length,
      totalQuizOrReviewCount: mmSummary.totalQuestions,
      masteredOrPassedCount: mmSummary.sessionCount,
      accuracyOrMasteryPct: mmSummary.avgAccuracy,
      lastActivityAt: mmSummary.lastTs,
      targetNavTab: 'habit',
      targetHabitTrack: 'lingkar-tahun',
    },
    {
      habitKey: 'kata-baku',
      name: 'Kata Baku KBBI',
      subtitle: 'Spaced repetition ejaan baku vs tidak baku',
      category: 'bahasa',
      categoryLabel: 'Kosakata & Bahasa',
      primaryMetricLabel: 'Kosakata Dipelajari',
      secondaryMetricLabel: 'Total Kuis / Review',
      uniquePracticed: kbSR.uniquePracticed,
      totalAvailable: KATA_BAKU_LIST.length,
      totalQuizOrReviewCount: kbSR.totalQuizOrReviewCount,
      masteredOrPassedCount: kbSR.masteredCount,
      accuracyOrMasteryPct: kbSR.accuracyOrMasteryPct,
      extraMetricText: kbSR.masteredCount > 0 ? `${kbSR.masteredCount} kata hafal` : undefined,
      lastActivityAt: kbSR.latestReviewTs,
      targetNavTab: 'kata-baku',
    },
    {
      habitKey: 'sinonim-antonim',
      name: 'Sinonim & Antonim',
      subtitle: 'Spaced repetition padanan & lawan kata Bahasa Indonesia',
      category: 'bahasa',
      categoryLabel: 'Kosakata & Bahasa',
      primaryMetricLabel: 'Kosakata Dipelajari',
      secondaryMetricLabel: 'Total Kuis / Review',
      uniquePracticed: saSR.uniquePracticed,
      totalAvailable: SINONIM_ANTONIM_LIST.length,
      totalQuizOrReviewCount: saSR.totalQuizOrReviewCount,
      masteredOrPassedCount: saSR.masteredCount,
      accuracyOrMasteryPct: saSR.accuracyOrMasteryPct,
      extraMetricText: saSR.masteredCount > 0 ? `${saSR.masteredCount} kata hafal` : undefined,
      lastActivityAt: saSR.latestReviewTs,
      targetNavTab: 'sinonim-antonim',
    },
    {
      habitKey: 'vocab-sr',
      name: 'Kamus & Vocab Inggris SR',
      subtitle: 'Spaced repetition 3.000+ kosakata Oxford English-ID',
      category: 'bahasa',
      categoryLabel: 'Kosakata & Bahasa',
      primaryMetricLabel: 'Kosakata Dipelajari',
      secondaryMetricLabel: 'Total Kuis / Review',
      uniquePracticed: vocSR.uniquePracticed,
      totalAvailable: DICTIONARY_ENTRIES.length,
      totalQuizOrReviewCount: vocSR.totalQuizOrReviewCount,
      masteredOrPassedCount: vocSR.masteredCount,
      accuracyOrMasteryPct: vocSR.accuracyOrMasteryPct,
      extraMetricText: vocSR.masteredCount > 0 ? `${vocSR.masteredCount} kosakata hafal` : undefined,
      lastActivityAt: vocSR.latestReviewTs,
      targetNavTab: 'dictionary',
    },
    {
      habitKey: 'grammar-sr',
      name: 'Grammar Spaced Repetition',
      subtitle: 'Tenses, irregular verbs, preposisi & conditionals',
      category: 'bahasa',
      categoryLabel: 'Kosakata & Bahasa',
      primaryMetricLabel: 'Kartu Grammar Dipelajari',
      secondaryMetricLabel: 'Total Kuis / Review',
      uniquePracticed: gramSR.uniquePracticed,
      totalAvailable: GRAMMAR_SR_DATA.length,
      totalQuizOrReviewCount: gramSR.totalQuizOrReviewCount,
      masteredOrPassedCount: gramSR.masteredCount,
      accuracyOrMasteryPct: gramSR.accuracyOrMasteryPct,
      extraMetricText: gramSR.masteredCount > 0 ? `${gramSR.masteredCount} pola hafal` : undefined,
      lastActivityAt: gramSR.latestReviewTs,
      targetNavTab: 'grammar-sr',
    },
    {
      habitKey: 'sentence-drill',
      name: 'Latihan Kalimat Inggris',
      subtitle: 'Menyusun terjemahan kalimat Indonesia → Inggris',
      category: 'bahasa',
      categoryLabel: 'Kosakata & Bahasa',
      primaryMetricLabel: 'Kalimat Dikerjakan',
      secondaryMetricLabel: 'Total Percobaan Kuis',
      uniquePracticed: sentenceUnique,
      totalAvailable: SENTENCE_DRILL_LIST.length,
      totalQuizOrReviewCount: sentenceTotalQuizzes,
      masteredOrPassedCount: sentencePassed,
      accuracyOrMasteryPct:
        sentenceUnique > 0 ? Math.round((sentencePassed / sentenceUnique) * 100) : 0,
      extraMetricText: sentencePassed > 0 ? `${sentencePassed} kalimat lolos` : undefined,
      lastActivityAt: sentenceLastTs,
      targetNavTab: 'sentence-drill',
    },
    {
      habitKey: 'perkalian',
      name: 'Perkalian 2–9 × 1–100',
      subtitle: 'Hafal perkalian cepat sistem Leitner & dekomposisi',
      category: 'matematika',
      categoryLabel: 'Matematika & Logika',
      primaryMetricLabel: 'Kartu Dipelajari',
      secondaryMetricLabel: 'Total Kuis / Review',
      uniquePracticed: multSR.uniquePracticed,
      totalAvailable: 800,
      totalQuizOrReviewCount: multSR.totalQuizOrReviewCount,
      masteredOrPassedCount: multSR.masteredCount,
      accuracyOrMasteryPct: multSR.accuracyOrMasteryPct,
      extraMetricText: multSR.masteredCount > 0 ? `${multSR.masteredCount} kartu hafal` : undefined,
      lastActivityAt: multSR.latestReviewTs,
      targetNavTab: 'perkalian',
    },
    {
      habitKey: 'pecahan',
      name: 'Pecahan, Desimal & %',
      subtitle: 'Konversi & operasi hitung bilangan 1–100',
      category: 'matematika',
      categoryLabel: 'Matematika & Logika',
      primaryMetricLabel: 'Kartu Dipelajari',
      secondaryMetricLabel: 'Total Kuis / Review',
      uniquePracticed: fracSR.uniquePracticed,
      totalAvailable: FRACTION_SR_ITEMS.length,
      totalQuizOrReviewCount: fracSR.totalQuizOrReviewCount,
      masteredOrPassedCount: fracSR.masteredCount,
      accuracyOrMasteryPct: fracSR.accuracyOrMasteryPct,
      extraMetricText: fracSR.masteredCount > 0 ? `${fracSR.masteredCount} kartu hafal` : undefined,
      lastActivityAt: fracSR.latestReviewTs,
      targetNavTab: 'pecahan',
    },
    {
      habitKey: 'geometri',
      name: 'Geometri, Pythagoras & Sudut',
      subtitle: 'Hafal luas, keliling, volume, tripel Pythagoras & sifat sudut',
      category: 'matematika',
      categoryLabel: 'Matematika & Logika',
      primaryMetricLabel: 'Rumus Dipelajari',
      secondaryMetricLabel: 'Total Kuis / Review',
      uniquePracticed: geomSR.uniquePracticed,
      totalAvailable: GEOMETRY_SR_ITEMS.length,
      totalQuizOrReviewCount: geomSR.totalQuizOrReviewCount,
      masteredOrPassedCount: geomSR.masteredCount,
      accuracyOrMasteryPct: geomSR.accuracyOrMasteryPct,
      extraMetricText: geomSR.masteredCount > 0 ? `${geomSR.masteredCount} rumus hafal` : undefined,
      lastActivityAt: geomSR.latestReviewTs,
      targetNavTab: 'geometri',
    },
    {
      habitKey: 'cerpen',
      name: 'Cerpen & Pemahaman',
      subtitle: 'Membaca cerpen Indonesia & Inggris + kuis analisis teks',
      category: 'literasi',
      categoryLabel: 'Literasi & Bacaan',
      primaryMetricLabel: 'Cerpen Selesai',
      secondaryMetricLabel: 'Total Soal Kuis',
      uniquePracticed: cerpenSummary.uniqueItems,
      totalAvailable: CERPEN_COLLECTION.length,
      totalQuizOrReviewCount: cerpenSummary.totalQuestions,
      masteredOrPassedCount: cerpenSummary.sessionCount,
      accuracyOrMasteryPct: cerpenSummary.avgAccuracy,
      lastActivityAt: cerpenSummary.lastTs,
      targetNavTab: 'minigames',
    },
    {
      habitKey: 'custom-reader',
      name: 'Bacaan Impor / Pembersih Teks',
      subtitle: 'Latihan membaca cepat teks pilihan sendiri',
      category: 'literasi',
      categoryLabel: 'Literasi & Bacaan',
      primaryMetricLabel: 'Sesi Baca Selesai',
      secondaryMetricLabel: 'Sesi Tercatat',
      uniquePracticed: customSummary.uniqueItems,
      totalAvailable: Math.max(customSummary.uniqueItems, 1),
      totalQuizOrReviewCount: customSummary.sessionCount,
      masteredOrPassedCount: customSummary.sessionCount,
      accuracyOrMasteryPct: customSummary.avgWpm > 0 ? 100 : 0,
      extraMetricText: customSummary.avgWpm > 0 ? `Rata-rata ${customSummary.avgWpm} WPM` : undefined,
      lastActivityAt: customSummary.lastTs,
      targetNavTab: 'cleaner',
    },
  ];
}

export function getCombinedRecentActivities(progress: UserHabitProgress): CombinedHistoryTimelineItem[] {
  const items: CombinedHistoryTimelineItem[] = [];
  const history = progress.history || [];
  const activityLogs = loadActivityLog();

  // 1. Add HabitContext session history entries
  for (const s of history) {
    const ts = parseSessionTimestamp(s);
    const { habitKey, habitLabel, category } = classifySessionHabit(s);
    const englishVocabCount =
      habitKey === 'ranting-kata'
        ? (ENGLISH_ARTICLES.find((a) => a.id === s.articleId || a.title === s.title)?.vocabList?.length ?? 10)
        : 0;

    items.push({
      id: `sess-${s.id}`,
      habitKey,
      habitLabel,
      category,
      title: s.title,
      subtitle:
        s.totalQuestions > 0
          ? `${s.correctAnswersCount}/${s.totalQuestions} benar · ${s.accuracyPercentage}% akurasi${s.wpm > 0 ? ` · ${s.wpm} WPM` : ''}`
          : `${s.wordCount} kata · ${s.wpm} WPM`,
      timestamp: ts,
      date: getLocalDateStr(ts),
      quizCount: s.totalQuestions > 0 ? s.totalQuestions : 1,
      vocabCount: englishVocabCount,
      accuracyPct: s.accuracyPercentage,
    });
  }

  // Track log timestamps by habitKey + title for deduplicating fallback SR snapshots
  const loggedSignatureSet = new Set<string>();
  for (const log of activityLogs) {
    loggedSignatureSet.add(`${log.habitKey}::${log.date}::${log.itemTitle}`);
    const ratingMap: Record<string, string> = {
      again: 'Ulangi',
      hard: 'Susah',
      good: 'Ingat',
      easy: 'Mudah',
    };
    const ratingDesc = log.rating ? `Penilaian: ${ratingMap[log.rating] || log.rating}` : undefined;
    const parts = [log.detailText, ratingDesc, log.scoreText].filter(Boolean);
    items.push({
      id: log.id,
      habitKey: log.habitKey,
      habitLabel: log.habitLabel,
      category: log.category,
      title: log.itemTitle,
      subtitle: parts.join(' · ') || 'Latihan kartu selesai',
      timestamp: log.timestamp,
      date: log.date,
      quizCount: log.quizCountDelta ?? 1,
      vocabCount: log.vocabCountDelta ?? 0,
      rating: log.rating,
      accuracyPct: log.isCorrect === true ? 100 : log.isCorrect === false ? 0 : undefined,
    });
  }

  // 2. Fallback synthesis from existing SR card lastReviewedDate (for historical reviews before activity log existed)
  const addFallbackSR = (
    storageKey: string,
    habitKey: HistoryHabitKey,
    habitLabel: string,
    category: HistoryCategoryGroup,
    resolveMeta: (id: string) => { title: string; vocabCount?: number }
  ) => {
    const map = safeReadJson<Record<string, GenericSRCardStored>>(storageKey, {});
    for (const [id, card] of Object.entries(map)) {
      if (!card || !card.lastReviewedDate) continue;
      const dateStr = getLocalDateStr(card.lastReviewedDate);
      const meta = resolveMeta(id);
      const sig = `${habitKey}::${dateStr}::${meta.title}`;
      if (loggedSignatureSet.has(sig)) continue;
      items.push({
        id: `sr-snap-${habitKey}-${id}-${card.lastReviewedDate}`,
        habitKey,
        habitLabel,
        category,
        title: meta.title,
        subtitle: `Box ${card.box ?? 0} · ${card.repetitions ?? 1}x ulang`,
        timestamp: card.lastReviewedDate,
        date: dateStr,
        quizCount: Math.max(card.repetitions ?? 1, 1),
        vocabCount: meta.vocabCount ?? 0,
        isSyntheticFromStorage: true,
      });
    }
  };

  const kataBakuTitleMap = new Map(KATA_BAKU_LIST.map((x) => [x.id, `${x.baku} (vs ${x.tidakBaku})`]));
  addFallbackSR(KATA_BAKU_STORAGE_KEY, 'kata-baku', 'Kata Baku KBBI', 'bahasa', (id) => ({
    title: kataBakuTitleMap.get(id) || id,
    vocabCount: 1,
  }));

  const sinonimTitleMap = new Map(SINONIM_ANTONIM_LIST.map((x) => [x.id, x.word]));
  addFallbackSR(SINONIM_STORAGE_KEY, 'sinonim-antonim', 'Sinonim & Antonim', 'bahasa', (id) => ({
    title: sinonimTitleMap.get(id) || id,
    vocabCount: 1,
  }));

  const vocabTitleMap = new Map(
    DICTIONARY_ENTRIES.map((x) => [x.id, `${x.word} (${x.indonesianTranslation.split('/')[0].trim()})`])
  );
  addFallbackSR(VOCAB_STORAGE_KEY, 'vocab-sr', 'Kamus & Vocab Inggris SR', 'bahasa', (id) => ({
    title: vocabTitleMap.get(id) || id,
    vocabCount: 1,
  }));

  const grammarTitleMap = new Map(GRAMMAR_SR_DATA.map((x) => [x.id, x.topic]));
  addFallbackSR(GRAMMAR_STORAGE_KEY, 'grammar-sr', 'Grammar Spaced Repetition', 'bahasa', (id) => ({
    title: grammarTitleMap.get(id) || id,
  }));

  addFallbackSR(MULTIPLICATION_STORAGE_KEY, 'perkalian', 'Perkalian 2–9 × 1–100', 'matematika', (id) => {
    const parts = id.replace('mult-', '').split('-');
    return { title: parts.length === 2 ? `${parts[0]} × ${parts[1]}` : id };
  });

  const fracTitleMap = new Map(FRACTION_SR_ITEMS.map((x) => [x.id, `${x.subTopic}: ${x.questionDisplay}`]));
  addFallbackSR(FRACTION_STORAGE_KEY, 'pecahan', 'Pecahan, Desimal & %', 'matematika', (id) => ({
    title: fracTitleMap.get(id) || id,
  }));

  const geomTitleMap = new Map(GEOMETRY_SR_ITEMS.map((x) => [x.id, `${x.shapeOrTopic}: ${x.subTopic}`]));
  addFallbackSR(GEOMETRY_STORAGE_KEY, 'geometri', 'Geometri, Pythagoras & Sudut', 'matematika', (id) => ({
    title: geomTitleMap.get(id) || id,
  }));

  items.sort((a, b) => b.timestamp - a.timestamp);
  return items;
}
