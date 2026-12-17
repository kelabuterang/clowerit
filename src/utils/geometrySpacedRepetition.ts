import {
  GeometryCard,
  GeometryCardItem,
  GeometryCardProgress,
  GeometryCategory,
  GeometryReviewRating,
} from '../types';
import { GEOMETRY_SR_ITEMS } from '../data/geometrySpacedRepetitionData';

export const GEOMETRY_STORAGE_KEY = 'cloverait_geometry_sr_v1';

export function loadSavedGeometryCards(): Record<string, Partial<GeometryCardProgress>> {
  try {
    const raw = localStorage.getItem(GEOMETRY_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load geometry cards from storage', err);
    return {};
  }
}

export function saveGeometryCards(
  cardsMap: Record<string, Partial<GeometryCardProgress>>
): void {
  try {
    localStorage.setItem(GEOMETRY_STORAGE_KEY, JSON.stringify(cardsMap));
  } catch (err) {
    console.error('Failed to save geometry cards to storage', err);
  }
}

export function buildGeometryCard(
  item: GeometryCardItem,
  savedMap: Record<string, Partial<GeometryCardProgress>>
): GeometryCard {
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

export function checkGeometryNumericAnswer(
  userInput: string,
  item: GeometryCardItem
): boolean {
  const clean = userInput.trim().replace(/[°\s]/g, '').toLowerCase();
  if (!clean) return false;

  const accepted = item.acceptedAnswers ?? [item.targetAnswer];
  return accepted.some(
    (acc) => acc.trim().replace(/[°\s]/g, '').toLowerCase() === clean
  );
}

export function rateGeometryCard(
  card: GeometryCard,
  rating: GeometryReviewRating
): GeometryCard {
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

export function generateGeometryQueue(
  selectedCategory: 'all' | GeometryCategory,
  savedMap: Record<string, Partial<GeometryCardProgress>>,
  queueSize: number = 15
): GeometryCard[] {
  const filteredItems =
    selectedCategory === 'all'
      ? GEOMETRY_SR_ITEMS
      : GEOMETRY_SR_ITEMS.filter((item) => item.category === selectedCategory);

  const now = Date.now();
  const allCards = filteredItems.map((item) => buildGeometryCard(item, savedMap));

  const dueCards: GeometryCard[] = [];
  const learningCards: GeometryCard[] = [];
  const unlearnedCards: GeometryCard[] = [];
  const otherCards: GeometryCard[] = [];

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

  const result: GeometryCard[] = [];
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

export function calculateGeometryMasteryStats(
  savedMap: Record<string, Partial<GeometryCardProgress>>,
  category: 'all' | GeometryCategory = 'all'
) {
  const items =
    category === 'all'
      ? GEOMETRY_SR_ITEMS
      : GEOMETRY_SR_ITEMS.filter((i) => i.category === category);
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
