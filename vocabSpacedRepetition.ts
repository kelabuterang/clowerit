import { DictionaryEntry, VocabCard, VocabReviewRating } from '../types';

export const VOCAB_STORAGE_KEY = 'cloverait_vocab_sr_v1';
export const VOCAB_STATS_KEY = 'cloverait_vocab_stats_v1';

export type VocabSourceFilter = 'all' | 'my-vocab' | 'due' | 'box-0' | 'box-1-2' | 'box-3' | 'box-4-5';
export type VocabLevelFilter = 'all' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

/**
 * Load stored vocab progress map from localStorage.
 */
export function loadSavedVocabCards(): Record<string, Partial<VocabCard>> {
  try {
    const raw = localStorage.getItem(VOCAB_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load vocab cards from storage', err);
    return {};
  }
}

/**
 * Save vocab progress map to localStorage.
 */
export function saveVocabCards(cardsMap: Record<string, Partial<VocabCard>>): void {
  try {
    localStorage.setItem(VOCAB_STORAGE_KEY, JSON.stringify(cardsMap));
  } catch (err) {
    console.error('Failed to save vocab cards to storage', err);
  }
}

/**
 * Build a full VocabCard from DictionaryEntry and saved progress.
 */
export function buildVocabCard(
  entry: DictionaryEntry,
  savedMap: Record<string, Partial<VocabCard>>
): VocabCard {
  const saved = savedMap[entry.id] || {};
  return {
    id: entry.id,
    word: entry.word,
    partOfSpeech: entry.partOfSpeech,
    level: entry.level,
    phonetic: entry.phonetic,
    indonesianTranslation: entry.indonesianTranslation,
    box: saved.box ?? 0,
    repetitions: saved.repetitions ?? 0,
    intervalDays: saved.intervalDays ?? 0,
    easeFactor: saved.easeFactor ?? 2.5,
    nextReviewDate: saved.nextReviewDate ?? 0,
    lastReviewedDate: saved.lastReviewedDate,
    correctStreak: saved.correctStreak ?? 0,
    wrongCount: saved.wrongCount ?? 0,
  };
}

/**
 * Menghasilkan poin-poin padat memory trick / vocab hack berbahasa Indonesia
 * untuk komponen visual kartu kuning yang muat di layar HP.
 */
export function getVocabMemoryTrick(entry: DictionaryEntry): string[] {
  const tricks: string[] = [];

  // Poin 1: Kunci Arti & Sinonim Cepat
  const cleanTrans = entry.indonesianTranslation.split('/')[0].trim();
  const topSyn = entry.synonyms && entry.synonyms.length > 0 ? entry.synonyms[0] : '';
  if (topSyn) {
    tricks.push(`🔑 Inti: "${cleanTrans}" (Sinonim: ${topSyn})`);
  } else {
    tricks.push(`🔑 Inti: "${cleanTrans}"`);
  }

  // Poin 2: Grammar & Part of Speech Hack
  const pos = entry.partOfSpeech.toLowerCase();
  if (pos.includes('verb')) {
    tricks.push(`⚡ Hack Kata Kerja: Dipakai untuk tindakan aktif; bisa disambung objek langsung.`);
  } else if (pos.includes('adj')) {
    tricks.push(`⚡ Hack Kata Sifat: Menjelaskan benda ("a ${entry.word.toLowerCase()} + noun") atau setelah to-be.`);
  } else if (pos.includes('noun')) {
    tricks.push(`⚡ Hack Kata Benda: Berfungsi sebagai subjek atau objek utama dalam kalimat.`);
  } else if (pos.includes('adv')) {
    tricks.push(`⚡ Hack Keterangan: Menerangkan bagaimana suatu tindakan/keadaan terjadi.`);
  } else {
    tricks.push(`⚡ Pola Tata Bahasa: Berfungsi sebagai ${entry.partOfSpeech}.`);
  }

  // Poin 3: Asosiasi / Similar Words
  if (entry.similarWords && entry.similarWords.length > 0) {
    tricks.push(`💡 Asosiasi Bunyi & Bentuk: Ingat pola "${entry.similarWords.slice(0, 2).join(' / ')}".`);
  }

  // Poin 4: Lawan Kata / Anti-Kecoh
  if (entry.antonyms && entry.antonyms.length > 0) {
    tricks.push(`⚠️ Awas Kebalikan: Bukan "${entry.antonyms.slice(0, 2).join(' / ')}".`);
  }

  return tricks;
}

/**
 * Apply spaced repetition rating to a vocab card (Leitner Box 0-5 system).
 */
export function rateVocabCard(card: VocabCard, rating: VocabReviewRating): VocabCard {
  const now = Date.now();
  let { box, repetitions, intervalDays, easeFactor, correctStreak, wrongCount } = card;

  repetitions += 1;

  if (rating === 'again') {
    // Reset ke Box 1 (Mulai Belajar), review lagi hari ini (< 10 menit)
    box = 1;
    correctStreak = 0;
    wrongCount += 1;
    intervalDays = 0;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    const nextReviewDate = now + 10 * 60 * 1000; // review lagi dalam 10 menit
    return {
      ...card,
      box,
      repetitions,
      intervalDays,
      easeFactor,
      correctStreak,
      wrongCount,
      lastReviewedDate: now,
      nextReviewDate,
    };
  }

  if (rating === 'hard') {
    // Pertahankan di box saat ini (minimal 1), interval pendek
    box = Math.max(1, box);
    correctStreak += 1;
    easeFactor = Math.max(1.3, easeFactor - 0.15);
    intervalDays = Math.max(1, Math.round(intervalDays * 1.15));
    const nextReviewDate = now + intervalDays * 24 * 60 * 60 * 1000;
    return {
      ...card,
      box,
      repetitions,
      intervalDays,
      easeFactor,
      correctStreak,
      wrongCount,
      lastReviewedDate: now,
      nextReviewDate,
    };
  }

  if (rating === 'good') {
    // Naik 1 Box (Leitner standard progression)
    correctStreak += 1;
    if (box === 0) {
      box = 1;
      intervalDays = 1;
    } else if (box === 1) {
      box = 2;
      intervalDays = 2;
    } else if (box === 2) {
      box = 3;
      intervalDays = 4;
    } else if (box === 3) {
      box = 4;
      intervalDays = 7;
    } else {
      box = 5;
      intervalDays = Math.max(14, Math.round(intervalDays * easeFactor));
    }
    const nextReviewDate = now + intervalDays * 24 * 60 * 60 * 1000;
    return {
      ...card,
      box,
      repetitions,
      intervalDays,
      easeFactor,
      correctStreak,
      wrongCount,
      lastReviewedDate: now,
      nextReviewDate,
    };
  }

  // 'easy' - Loncat 2 Box atau percepat interval
  correctStreak += 1;
  easeFactor = Math.min(3.0, easeFactor + 0.15);
  if (box === 0) {
    box = 2;
    intervalDays = 3;
  } else if (box === 1) {
    box = 3;
    intervalDays = 5;
  } else if (box === 2) {
    box = 4;
    intervalDays = 8;
  } else {
    box = 5;
    intervalDays = Math.max(21, Math.round(intervalDays * easeFactor * 1.3));
  }
  const nextReviewDate = now + intervalDays * 24 * 60 * 60 * 1000;
  return {
    ...card,
    box,
    repetitions,
    intervalDays,
    easeFactor,
    correctStreak,
    wrongCount,
    lastReviewedDate: now,
    nextReviewDate,
  };
}

/**
 * Generate prioritized review queue for vocabulary.
 */
export function generateVocabQueue(
  entries: DictionaryEntry[],
  savedMap: Record<string, Partial<VocabCard>>,
  options: {
    sourceFilter?: VocabSourceFilter;
    levelFilter?: VocabLevelFilter;
    myVocabSet?: Set<string>;
    queueSize?: number;
  } = {}
): VocabCard[] {
  const {
    sourceFilter = 'all',
    levelFilter = 'all',
    myVocabSet = new Set(),
    queueSize = 20,
  } = options;

  const now = Date.now();
  let candidateEntries = entries;

  // Filter Level
  if (levelFilter !== 'all') {
    candidateEntries = candidateEntries.filter(
      (e) => e.level.toUpperCase() === levelFilter.toUpperCase()
    );
  }

  // Filter My Vocab
  if (sourceFilter === 'my-vocab') {
    candidateEntries = candidateEntries.filter((e) => myVocabSet.has(e.id));
  }

  const allCards = candidateEntries.map((e) => buildVocabCard(e, savedMap));

  // Partition cards:
  const dueCards: VocabCard[] = [];
  const learningCards: VocabCard[] = [];
  const unlearnedCards: VocabCard[] = [];
  const masteredCards: VocabCard[] = [];

  for (const card of allCards) {
    // Specific Box filter
    if (sourceFilter === 'box-0' && card.box !== 0) continue;
    if (sourceFilter === 'box-1-2' && (card.box < 1 || card.box > 2)) continue;
    if (sourceFilter === 'box-3' && card.box !== 3) continue;
    if (sourceFilter === 'box-4-5' && card.box < 4) continue;
    if (sourceFilter === 'due' && (card.box === 0 || card.nextReviewDate > now)) continue;

    if (card.box > 0 && card.nextReviewDate <= now) {
      dueCards.push(card);
    } else if (card.box >= 1 && card.box <= 3) {
      learningCards.push(card);
    } else if (card.box === 0) {
      unlearnedCards.push(card);
    } else {
      masteredCards.push(card);
    }
  }

  const shuffle = <T>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

  const result: VocabCard[] = [];

  // Prioritas 1: Kartu yang sudah jatuh tempo review hari ini
  result.push(...shuffle(dueCards));

  // Prioritas 2: Lengkapi dengan kartu sedang dipelajari (Box 1-3) & kartu baru (Box 0)
  if (result.length < queueSize) {
    const needed = queueSize - result.length;
    const mix = [...shuffle(learningCards), ...shuffle(unlearnedCards)];
    result.push(...mix.slice(0, needed));
  }

  // Prioritas 3: Jika masih kurang, ambil dari mastered
  if (result.length < queueSize) {
    const needed = queueSize - result.length;
    result.push(...shuffle(masteredCards).slice(0, needed));
  }

  return result.slice(0, queueSize);
}

/**
 * Hitung statistik penguasaan Spaced Repetition (Box 0-5) untuk kosakata.
 */
export function calculateVocabMasteryStats(
  entries: DictionaryEntry[],
  savedMap: Record<string, Partial<VocabCard>>
) {
  const total = entries.length;
  let box0 = 0; // Belum Belajar
  let box1 = 0; // Mulai Belajar 1
  let box2 = 0; // Mulai Belajar 2
  let box3 = 0; // Mantap
  let box4 = 0; // Mahir
  let box5 = 0; // Hafal Penuh
  let dueCount = 0;
  const now = Date.now();

  for (const entry of entries) {
    const saved = savedMap[entry.id];
    const box = saved?.box ?? 0;
    const nextReview = saved?.nextReviewDate ?? 0;

    switch (box) {
      case 0:
        box0++;
        break;
      case 1:
        box1++;
        if (nextReview <= now) dueCount++;
        break;
      case 2:
        box2++;
        if (nextReview <= now) dueCount++;
        break;
      case 3:
        box3++;
        if (nextReview <= now) dueCount++;
        break;
      case 4:
        box4++;
        if (nextReview <= now) dueCount++;
        break;
      case 5:
        box5++;
        if (nextReview <= now) dueCount++;
        break;
      default:
        box0++;
    }
  }

  const unlearned = box0;
  const learning = box1 + box2;
  const solid = box3;
  const mastered = box4 + box5;
  const percentage = total > 0 ? Math.round((mastered / total) * 100) : 0;

  return {
    total,
    box0,
    box1,
    box2,
    box3,
    box4,
    box5,
    unlearned,
    learning,
    solid,
    mastered,
    dueCount,
    percentage,
  };
}
