import { MultiplicationCard, MultiplicationReviewRating } from '../types';

export const STORAGE_KEY = 'cloverait_multiplication_sr_v1';
export const STATS_KEY = 'cloverait_multiplication_stats_v1';

export type MultiplierRange = 'all' | '1-10' | '11-20' | '21-50' | '51-100';

export function getCardId(a: number, b: number): string {
  return `mult-${a}-${b}`;
}

export function parseCardId(id: string): { a: number; b: number } {
  const parts = id.split('-');
  return { a: parseInt(parts[1], 10), b: parseInt(parts[2], 10) };
}

/**
 * Returns an intuitive mental arithmetic breakdown tip for a * b in Indonesian.
 */
export function getMentalMathTrick(a: number, b: number): string {
  const answer = a * b;

  if (b === 1) return `Bilangan berapapun dikalikan 1 bernilai dirinya sendiri (${b}).`;
  if (b === 10) return `Kalikan 10 cukup tambahkan angka 0 di belakang: ${a} × 10 = ${answer}.`;
  if (b === 100) return `Kalikan 100 cukup tambahkan dua angka 0: ${a} × 100 = ${answer}.`;

  const tens = Math.floor(b / 10) * 10;
  const ones = b % 10;

  switch (a) {
    case 2:
      if (b <= 20) {
        return `Lipat dua kali: ${b} + ${b} = ${answer}`;
      }
      return `Pecah puluhan: (2 × ${tens}) + (2 × ${ones}) = ${2 * tens} + ${2 * ones} = ${answer}`;

    case 3:
      if (ones === 0) {
        return `3 × ${tens} = ${answer}`;
      }
      return `Pecah: (3 × ${tens}) + (3 × ${ones}) = ${3 * tens} + ${3 * ones} = ${answer}`;

    case 4:
      return `Trik Dobel 2×: (${b} × 2) × 2 = ${b * 2} × 2 = ${answer}`;

    case 5:
      return `Trik Kali 10 bagi 2: (${b} × 10) ÷ 2 = ${b * 10} ÷ 2 = ${answer}`;

    case 6:
      if (b % 2 === 0) {
        return `Trik (3 × ${b}) × 2: ${3 * b} × 2 = ${answer}`;
      }
      return `Pecah: (6 × ${tens}) + (6 × ${ones}) = ${6 * tens} + ${6 * ones} = ${answer}`;

    case 7:
      if (b === 99) return `Trik: (7 × 100) - 7 = 700 - 7 = ${answer}`;
      if (b === 49) return `Trik: (7 × 50) - 7 = 350 - 7 = ${answer}`;
      if (ones === 0) return `7 × ${tens} = ${answer}`;
      return `Pecah: (7 × ${tens}) + (7 × ${ones}) = ${7 * tens} + ${7 * ones} = ${answer}`;

    case 8:
      if (b <= 15) {
        return `Trik Dobel 3×: ${b} → ${b * 2} → ${b * 4} → ${answer}`;
      }
      if (ones === 0) return `8 × ${tens} = ${answer}`;
      return `Pecah: (8 × ${tens}) + (8 × ${ones}) = ${8 * tens} + ${8 * ones} = ${answer}`;

    case 9:
      return `Trik Kali 10 kurangi ${b}: (${b} × 10) - ${b} = ${b * 10} - ${b} = ${answer}`;

    default:
      return `Pecah: (${a} × ${tens}) + (${a} × ${ones}) = ${a * tens} + ${a * ones} = ${answer}`;
  }
}

/**
 * Load all stored cards progress map from localStorage.
 */
export function loadSavedCards(): Record<string, Partial<MultiplicationCard>> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load multiplication cards from storage', err);
    return {};
  }
}

/**
 * Save cards progress map to localStorage.
 */
export function saveCards(cardsMap: Record<string, Partial<MultiplicationCard>>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cardsMap));
  } catch (err) {
    console.error('Failed to save multiplication cards to storage', err);
  }
}

/**
 * Build a full MultiplicationCard object from a and b, overlaying any saved progress.
 */
export function buildCard(
  a: number,
  b: number,
  savedMap: Record<string, Partial<MultiplicationCard>>
): MultiplicationCard {
  const id = getCardId(a, b);
  const saved = savedMap[id] || {};

  return {
    id,
    a,
    b,
    answer: a * b,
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
 * Apply spaced repetition rating to a card and return the updated card.
 */
export function rateCard(card: MultiplicationCard, rating: MultiplicationReviewRating): MultiplicationCard {
  const now = Date.now();
  let { box, repetitions, intervalDays, easeFactor, correctStreak, wrongCount } = card;

  repetitions += 1;

  if (rating === 'again') {
    box = 1;
    correctStreak = 0;
    wrongCount += 1;
    intervalDays = 0; // immediate review queue / 10 mins
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    // review again in 10 minutes or current session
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

/**
 * Filter numbers according to the selected range.
 */
export function getRangeMultipliers(range: MultiplierRange): number[] {
  switch (range) {
    case '1-10':
      return Array.from({ length: 10 }, (_, i) => i + 1);
    case '11-20':
      return Array.from({ length: 10 }, (_, i) => i + 11);
    case '21-50':
      return Array.from({ length: 30 }, (_, i) => i + 21);
    case '51-100':
      return Array.from({ length: 50 }, (_, i) => i + 51);
    case 'all':
    default:
      return Array.from({ length: 100 }, (_, i) => i + 1);
  }
}

/**
 * Generate a prioritized review queue based on filters.
 */
export function generateQueue(
  selectedMultiplicand: 'all' | number,
  range: MultiplierRange,
  savedMap: Record<string, Partial<MultiplicationCard>>,
  queueSize: number = 20
): MultiplicationCard[] {
  const multiplicands = selectedMultiplicand === 'all'
    ? [2, 3, 4, 5, 6, 7, 8, 9]
    : [selectedMultiplicand];
  
  const multipliers = getRangeMultipliers(range);
  const now = Date.now();

  const allCards: MultiplicationCard[] = [];

  for (const a of multiplicands) {
    for (const b of multipliers) {
      allCards.push(buildCard(a, b, savedMap));
    }
  }

  // Partition cards:
  // 1. Due for review (nextReviewDate <= now && box > 0)
  // 2. Learning in progress (box 1-3)
  // 3. Unlearned cards (box === 0)
  // 4. Mastered / future review (box >= 4)
  const dueCards: MultiplicationCard[] = [];
  const learningCards: MultiplicationCard[] = [];
  const unlearnedCards: MultiplicationCard[] = [];
  const otherCards: MultiplicationCard[] = [];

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

  // Shuffle arrays to prevent predictable order
  const shuffle = <T>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

  const result: MultiplicationCard[] = [];

  // Add due cards first
  result.push(...shuffle(dueCards));

  // If we need more cards, pull fresh unlearned or learning cards
  if (result.length < queueSize) {
    const needed = queueSize - result.length;
    // Mix unlearned and learning
    const mix = [...shuffle(learningCards), ...shuffle(unlearnedCards)];
    result.push(...mix.slice(0, needed));
  }

  // If still empty (e.g. all mastered and none due), take from other cards
  if (result.length === 0) {
    result.push(...shuffle(allCards).slice(0, queueSize));
  }

  return result.slice(0, queueSize);
}

/**
 * Calculate overall progress statistics for the 800 cards.
 */
export function calculateMasteryStats(savedMap: Record<string, Partial<MultiplicationCard>>) {
  const total = 8 * 100; // 800 cards
  let unlearned = 0;
  let learning = 0; // box 1-3
  let mastered = 0; // box 4-5
  let dueCount = 0;
  const now = Date.now();

  for (let a = 2; a <= 9; a++) {
    for (let b = 1; b <= 100; b++) {
      const id = getCardId(a, b);
      const saved = savedMap[id];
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
  }

  const percentage = Math.round((mastered / total) * 100);

  return {
    total,
    unlearned,
    learning,
    mastered,
    dueCount,
    percentage,
  };
}
