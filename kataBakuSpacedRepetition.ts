import {
  KataBakuCardProgress,
  KataBakuItem,
  KataBakuMacroCategory,
  KataBakuReviewRating,
  KataBakuSRCard,
} from '../types';
import { KATA_BAKU_LIST } from '../data/kataBakuData';

export const KATA_BAKU_STORAGE_KEY = 'cloverait_katabaku_sr_v1';

export const KATA_BAKU_MACRO_CATEGORIES: {
  id: 'all' | KataBakuMacroCategory;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'all', label: 'Semua Kaidah Kebakuan', shortLabel: 'Semua' },
  { id: 'arab', label: 'Serapan Bahasa Arab', shortLabel: 'Serapan Arab' },
  { id: 'asing', label: 'Serapan Asing (Belanda/Inggris)', shortLabel: 'Serapan Asing' },
  { id: 'vokal-diftong', label: 'Vokal, Pepet & Diftong', shortLabel: 'Vokal & Diftong' },
  { id: 'konsonan-ejaan', label: 'Konsonan, Grafem & Ejaan', shortLabel: 'Konsonan & Ejaan' },
  { id: 'morfologi-gabungan', label: 'Morfologi, Imbuhan & Gabungan', shortLabel: 'Morfologi & Imbuhan' },
];

export function classifyKataBakuMacroCategory(category: string): {
  id: KataBakuMacroCategory;
  label: string;
} {
  const c = category.toLowerCase();
  if (c.includes('arab')) {
    return { id: 'arab', label: 'Serapan Bahasa Arab' };
  }
  if (
    c.includes('morfologi') ||
    c.includes('prefiks') ||
    c.includes('imbuhan') ||
    c.includes('peluluhan') ||
    c.includes('gabungan') ||
    c.includes('kata dasar') ||
    c.includes('terikat') ||
    c.includes('homonim') ||
    c.includes('satuan')
  ) {
    return { id: 'morfologi-gabungan', label: 'Morfologi, Imbuhan & Gabungan' };
  }
  if (
    c.includes('belanda') ||
    c.includes('inggris') ||
    c.includes('yunani') ||
    c.includes('latin') ||
    c.includes('prancis') ||
    c.includes('sanskerta') ||
    c.includes('asing') ||
    c.includes('akhiran') ||
    c.includes('sufiks')
  ) {
    return { id: 'asing', label: 'Serapan Asing (Belanda/Inggris)' };
  }
  if (
    c.includes('vokal') ||
    c.includes('diftong') ||
    c.includes('svarabhakti') ||
    c.includes('semivokal') ||
    c.includes('fonologi')
  ) {
    return { id: 'vokal-diftong', label: 'Vokal, Pepet & Diftong' };
  }
  return { id: 'konsonan-ejaan', label: 'Konsonan, Grafem & Ejaan' };
}

export function loadSavedKataBakuCards(): Record<string, Partial<KataBakuCardProgress>> {
  try {
    const raw = localStorage.getItem(KATA_BAKU_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load Kata Baku SR cards from storage', err);
    return {};
  }
}

export function saveKataBakuCards(
  cardsMap: Record<string, Partial<KataBakuCardProgress>>
): void {
  try {
    localStorage.setItem(KATA_BAKU_STORAGE_KEY, JSON.stringify(cardsMap));
  } catch (err) {
    console.error('Failed to save Kata Baku SR cards to storage', err);
  }
}

export function buildKataBakuCard(
  item: KataBakuItem,
  savedMap: Record<string, Partial<KataBakuCardProgress>>
): KataBakuSRCard {
  const saved = savedMap[item.id] || {};
  const macro = classifyKataBakuMacroCategory(item.category);
  return {
    ...item,
    macroCategory: macro.id,
    macroLabel: macro.label,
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

export function checkKataBakuTypingAnswer(
  userInput: string,
  item: KataBakuItem
): boolean {
  const cleanInput = userInput.trim().toLowerCase().replace(/\s+/g, ' ');
  const cleanTarget = item.baku.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!cleanInput) return false;
  return cleanInput === cleanTarget;
}

export function rateKataBakuCard(
  card: KataBakuSRCard,
  rating: KataBakuReviewRating
): KataBakuSRCard {
  const now = Date.now();
  let { box, repetitions, intervalDays, easeFactor, correctStreak, wrongCount } = card;

  repetitions += 1;

  if (rating === 'again') {
    box = 1;
    correctStreak = 0;
    wrongCount += 1;
    intervalDays = 0;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    const nextReviewDate = now + 10 * 60 * 1000;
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

  // 'easy'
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

export function generateKataBakuQueue(
  selectedMacroCategory: 'all' | KataBakuMacroCategory,
  savedMap: Record<string, Partial<KataBakuCardProgress>>,
  limit: number = 20
): KataBakuSRCard[] {
  const now = Date.now();
  const dueCards: KataBakuSRCard[] = [];
  const newCards: KataBakuSRCard[] = [];
  const futureCards: KataBakuSRCard[] = [];

  for (const item of KATA_BAKU_LIST) {
    const card = buildKataBakuCard(item, savedMap);
    if (selectedMacroCategory !== 'all' && card.macroCategory !== selectedMacroCategory) {
      continue;
    }

    if (card.repetitions > 0 && card.nextReviewDate <= now) {
      dueCards.push(card);
    } else if (card.repetitions === 0 || card.box === 0) {
      newCards.push(card);
    } else {
      futureCards.push(card);
    }
  }

  dueCards.sort((a, b) => {
    if (a.box !== b.box) return a.box - b.box;
    return a.nextReviewDate - b.nextReviewDate;
  });

  const shuffledNew = [...newCards].sort(() => Math.random() - 0.5);
  const queue: KataBakuSRCard[] = [...dueCards, ...shuffledNew].slice(0, limit);

  if (queue.length < limit && futureCards.length > 0) {
    const sortedFuture = [...futureCards].sort((a, b) => {
      if (a.box !== b.box) return a.box - b.box;
      return a.nextReviewDate - b.nextReviewDate;
    });
    for (const c of sortedFuture) {
      if (queue.length >= limit) break;
      queue.push(c);
    }
  }

  return queue;
}

export function calculateKataBakuMasteryStats(
  savedMap: Record<string, Partial<KataBakuCardProgress>>,
  macroCategoryFilter: 'all' | KataBakuMacroCategory = 'all'
) {
  const now = Date.now();
  let mastered = 0; // box >= 4
  let learning = 0; // box 1..3
  let newCount = 0; // box 0
  let dueCount = 0;
  let total = 0;

  for (const item of KATA_BAKU_LIST) {
    const macro = classifyKataBakuMacroCategory(item.category);
    if (macroCategoryFilter !== 'all' && macro.id !== macroCategoryFilter) {
      continue;
    }
    total += 1;
    const saved = savedMap[item.id];
    const box = saved?.box ?? 0;
    const reps = saved?.repetitions ?? 0;
    const nextReview = saved?.nextReviewDate ?? 0;

    if (box >= 4) mastered += 1;
    else if (box >= 1) learning += 1;
    else newCount += 1;

    if (reps > 0 && nextReview <= now) {
      dueCount += 1;
    }
  }

  return {
    total,
    mastered,
    learning,
    newCount,
    dueCount,
    percentage: total > 0 ? Math.round((mastered / total) * 100) : 0,
  };
}
