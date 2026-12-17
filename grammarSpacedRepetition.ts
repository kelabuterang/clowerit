import {
  GrammarSRItem,
  GrammarSRCard,
  GrammarCardProgress,
  GrammarReviewRating,
  GrammarCategory,
} from '../types';
import { GRAMMAR_SR_DATA } from '../data/grammarSpacedRepetitionData';

export const GRAMMAR_STORAGE_KEY = 'cloverait_grammar_sr_v1';

/**
 * Load saved progress map from localStorage
 */
export function loadSavedGrammarCards(): Record<string, GrammarCardProgress> {
  try {
    const raw = localStorage.getItem(GRAMMAR_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load grammar SR progress:', err);
    return {};
  }
}

/**
 * Save progress map to localStorage
 */
export function saveSavedGrammarCards(data: Record<string, GrammarCardProgress>): void {
  try {
    localStorage.setItem(GRAMMAR_STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save grammar SR progress:', err);
  }
}

/**
 * Build a full GrammarSRCard object from item and saved progress
 */
export function buildGrammarCard(
  item: GrammarSRItem,
  savedMap: Record<string, GrammarCardProgress>
): GrammarSRCard {
  const saved = savedMap[item.id] || {
    id: item.id,
    box: 0,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    nextReviewDate: 0,
    wrongCount: 0,
    correctCount: 0,
  };

  return {
    ...item,
    box: saved.box ?? 0,
    repetitions: saved.repetitions ?? 0,
    intervalDays: saved.intervalDays ?? 0,
    easeFactor: saved.easeFactor ?? 2.5,
    nextReviewDate: saved.nextReviewDate ?? 0,
    lastReviewedDate: saved.lastReviewedDate,
    wrongCount: saved.wrongCount ?? 0,
    correctCount: saved.correctCount ?? 0,
  };
}

/**
 * Rate a card using modified Leitner Spaced Repetition
 */
export function rateGrammarCard(
  card: GrammarSRCard,
  rating: GrammarReviewRating
): GrammarSRCard {
  const now = Date.now();
  let { box, repetitions, intervalDays, easeFactor, wrongCount, correctCount } = card;

  repetitions += 1;

  if (rating === 'again') {
    box = 0;
    wrongCount += 1;
    intervalDays = 0;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    // review again in 10 minutes or in next round
    const nextReviewDate = now + 10 * 60 * 1000;
    return {
      ...card,
      box,
      repetitions,
      intervalDays,
      easeFactor,
      wrongCount,
      correctCount,
      lastReviewedDate: now,
      nextReviewDate,
    };
  }

  if (rating === 'hard') {
    box = Math.max(1, box);
    correctCount += 1;
    easeFactor = Math.max(1.3, easeFactor - 0.15);
    intervalDays = Math.max(1, Math.round(intervalDays * 1.2) || 1);
    const nextReviewDate = now + intervalDays * 24 * 60 * 60 * 1000;
    return {
      ...card,
      box,
      repetitions,
      intervalDays,
      easeFactor,
      wrongCount,
      correctCount,
      lastReviewedDate: now,
      nextReviewDate,
    };
  }

  if (rating === 'good') {
    correctCount += 1;
    if (box === 0) {
      box = 1;
      intervalDays = 1;
    } else if (box === 1) {
      box = 2;
      intervalDays = 3;
    } else if (box === 2) {
      box = 3;
      intervalDays = 6;
    } else if (box === 3) {
      box = 4;
      intervalDays = 10;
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
      wrongCount,
      correctCount,
      lastReviewedDate: now,
      nextReviewDate,
    };
  }

  // rating === 'easy'
  correctCount += 1;
  box = Math.min(5, Math.max(box + 2, 2));
  easeFactor = Math.min(2.8, easeFactor + 0.15);
  intervalDays = Math.max(4, Math.round((intervalDays || 1) * 2.2));
  const nextReviewDate = now + intervalDays * 24 * 60 * 60 * 1000;
  return {
    ...card,
    box,
    repetitions,
    intervalDays,
    easeFactor,
    wrongCount,
    correctCount,
    lastReviewedDate: now,
    nextReviewDate,
  };
}

/**
 * Generate queue for spaced repetition study session
 */
export function generateGrammarQueue(
  selectedCategory: string,
  savedMap: Record<string, GrammarCardProgress>,
  limit: number = 20
): GrammarSRCard[] {
  const now = Date.now();

  let filtered = GRAMMAR_SR_DATA;
  if (selectedCategory && selectedCategory !== 'all') {
    filtered = filtered.filter((item) => item.category === selectedCategory);
  }

  const allCards = filtered.map((item) => buildGrammarCard(item, savedMap));

  // 1. Due cards: already scheduled and due right now
  const dueCards = allCards.filter(
    (c) => c.repetitions > 0 && c.nextReviewDate <= now && c.box < 5
  );

  // 2. New / Box 0 cards: never reviewed
  const newCards = allCards.filter((c) => c.repetitions === 0);

  // 3. Learning cards (Box 1 - 4) not yet strictly due but can be reinforced
  const learningCards = allCards.filter(
    (c) => c.repetitions > 0 && c.box > 0 && c.box < 5 && c.nextReviewDate > now
  );

  // 4. Mastered cards (Box 5)
  const masteredCards = allCards.filter((c) => c.box === 5);

  // Shuffle helper
  const shuffle = <T>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const queue: GrammarSRCard[] = [
    ...shuffle(dueCards),
    ...shuffle(newCards),
    ...shuffle(learningCards),
    ...shuffle(masteredCards),
  ];

  return queue.slice(0, limit);
}

/**
 * Global stats calculation for grammar
 */
export function computeGrammarGlobalStats(
  savedMap: Record<string, GrammarCardProgress>,
  selectedCategory?: string
) {
  const now = Date.now();
  let items = GRAMMAR_SR_DATA;
  if (selectedCategory && selectedCategory !== 'all') {
    items = items.filter((i) => i.category === selectedCategory);
  }

  const total = items.length;
  let dueCount = 0;
  let newCount = 0;
  let learning = 0;
  let mastered = 0;
  let totalReviews = 0;
  let totalCorrect = 0;

  for (const item of items) {
    const saved = savedMap[item.id];
    if (!saved || saved.repetitions === 0) {
      newCount += 1;
    } else {
      totalReviews += saved.repetitions;
      totalCorrect += saved.correctCount;
      if (saved.box === 5) {
        mastered += 1;
      } else if (saved.nextReviewDate <= now) {
        dueCount += 1;
      } else {
        learning += 1;
      }
    }
  }

  const accuracy = totalReviews > 0 ? Math.round((totalCorrect / totalReviews) * 100) : 100;

  return {
    total,
    dueCount,
    newCount,
    learning,
    mastered,
    accuracy,
  };
}

/**
 * Text-to-speech pronunciation for English examples
 */
export function speakEnglishSentence(text: string): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;

  try {
    window.speechSynthesis.cancel(); // Stop any previous speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.95; // Slightly slower for clear pedagogical clarity
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.error('Speech synthesis error:', err);
  }
}
