import {
  FractionCard,
  FractionCardItem,
  FractionCardProgress,
  FractionCategory,
  FractionReviewRating,
} from '../types';
import { FRACTION_SR_ITEMS } from '../data/fractionSpacedRepetitionData';

export const FRACTION_STORAGE_KEY = 'cloverait_fraction_sr_v1';

/**
 * Load all stored progress map from localStorage.
 */
export function loadSavedFractionCards(): Record<string, Partial<FractionCardProgress>> {
  try {
    const raw = localStorage.getItem(FRACTION_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load fraction cards from storage', err);
    return {};
  }
}

/**
 * Save progress map to localStorage.
 */
export function saveFractionCards(
  cardsMap: Record<string, Partial<FractionCardProgress>>
): void {
  try {
    localStorage.setItem(FRACTION_STORAGE_KEY, JSON.stringify(cardsMap));
  } catch (err) {
    console.error('Failed to save fraction cards to storage', err);
  }
}

/**
 * Build a full FractionCard by combining static curriculum item + saved Leitner progress.
 */
export function buildFractionCard(
  item: FractionCardItem,
  savedMap: Record<string, Partial<FractionCardProgress>>
): FractionCard {
  const saved = savedMap[item.id] || {};
  return {
    ...item,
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
 * Normalize user input and check against accepted answers.
 * Handles comma vs dot decimal, spaces, optional leading zero (.5 -> 0.5),
 * trailing decimal zeroes (0.50 -> 0.5), and optional % sign on percent questions.
 */
export function normalizeMathToken(raw: string, stripPercent: boolean = false): string {
  let s = raw.trim().replace(/,/g, '.').replace(/\s+/g, '');
  if (!s) return '';

  if (stripPercent && s.endsWith('%')) {
    s = s.slice(0, -1);
  }

  // Handle leading dot like ".25" -> "0.25"
  if (s.startsWith('.')) {
    s = `0${s}`;
  }

  // Normalize plain decimals (not fractions) by stripping trailing decimal zeroes
  if (!s.includes('/') && !s.includes('%')) {
    const num = Number(s);
    if (!Number.isNaN(num) && Number.isFinite(num)) {
      return String(num);
    }
  }

  return s.toLowerCase();
}

export function checkFractionAnswer(userInput: string, item: FractionCardItem): boolean {
  const stripPct = item.answerFormat === 'percent';
  const normalizedUser = normalizeMathToken(userInput, stripPct);
  if (!normalizedUser) return false;

  for (const acc of item.acceptedAnswers) {
    if (normalizeMathToken(acc, stripPct) === normalizedUser) {
      return true;
    }
  }

  // Also check exact numeric equivalence for fraction vs fraction (e.g. 2/4 vs 1/2 if user didn't simplify? Better require simplified form for conversion-to-fraction, or allow decimal only if listed in acceptedAnswers. Let's check exact normalized match above.)
  return false;
}

/**
 * Apply Leitner + SM-2 inspired spaced repetition rating to a card.
 */
export function rateFractionCard(
  card: FractionCard,
  rating: FractionReviewRating
): FractionCard {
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

export type NumberRange100 = 'all' | '1-10' | '11-20' | '21-50' | '51-100';

function matchesRange100(n: number | undefined, range: NumberRange100): boolean {
  if (range === 'all' || n === undefined) return true;
  if (range === '1-10') return n >= 1 && n <= 10;
  if (range === '11-20') return n >= 11 && n <= 20;
  if (range === '21-50') return n >= 21 && n <= 50;
  if (range === '51-100') return n >= 51 && n <= 100;
  return true;
}

/**
 * Generate a prioritized review queue based on selected category and optional 1-100 range.
 */
export function generateFractionQueue(
  selectedCategory: 'all' | FractionCategory,
  savedMap: Record<string, Partial<FractionCardProgress>>,
  queueSize: number = 15,
  range100: NumberRange100 = 'all'
): FractionCard[] {
  const is100Category =
    selectedCategory === 'persen-100' || selectedCategory === 'bilangan-100';

  const filteredItems =
    selectedCategory === 'all'
      ? FRACTION_SR_ITEMS
      : FRACTION_SR_ITEMS.filter((item) => {
          if (item.category !== selectedCategory) return false;
          if (is100Category) return matchesRange100(item.numberIndex, range100);
          return true;
        });

  const now = Date.now();
  const allCards = filteredItems.map((item) => buildFractionCard(item, savedMap));

  const dueCards: FractionCard[] = [];
  const learningCards: FractionCard[] = [];
  const unlearnedCards: FractionCard[] = [];
  const otherCards: FractionCard[] = [];

  for (const card of allCards) {
    if (card.box > 0 && card.nextReviewDate <= now) {
      dueCards.push(card);
    } else if (card.box > 0 && card.box < 4) {
      learningCards.push(card);
    } else if (card.box === 0) {
      unlearnedCards.push(card);
    } else {
      otherCards.push(card);
    }
  }

  const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

  const result: FractionCard[] = [];
  result.push(...shuffle(dueCards));

  if (result.length < queueSize) {
    const needed = queueSize - result.length;
    const mix = [...shuffle(learningCards), ...shuffle(unlearnedCards)];
    result.push(...mix.slice(0, needed));
  }

  if (result.length === 0) {
    result.push(...shuffle(otherCards.length > 0 ? otherCards : allCards).slice(0, queueSize));
  }

  return result.slice(0, queueSize);
}

/**
 * Calculate overall progress statistics across all fraction & number operations cards.
 */
export function calculateFractionMasteryStats(
  savedMap: Record<string, Partial<FractionCardProgress>>,
  category: 'all' | FractionCategory = 'all'
) {
  const items =
    category === 'all'
      ? FRACTION_SR_ITEMS
      : FRACTION_SR_ITEMS.filter((i) => i.category === category);
  const total = items.length;
  let unlearned = 0;
  let learning = 0; // box 1-3
  let mastered = 0; // box 4-5
  let dueCount = 0;
  const now = Date.now();

  for (const item of items) {
    const saved = savedMap[item.id];
    const box = saved?.box ?? 0;
    const nextReview = saved?.nextReviewDate ?? 0;

    if (box === 0) {
      unlearned++;
    } else if (box < 4) {
      learning++;
      if (nextReview <= now) dueCount++;
    } else {
      mastered++;
      if (nextReview <= now) dueCount++;
    }
  }

  const percentage = total > 0 ? Math.round((mastered / total) * 100) : 0;

  return {
    total,
    unlearned,
    learning,
    mastered,
    dueCount,
    percentage,
  };
}
