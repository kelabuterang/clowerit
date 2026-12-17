import {
  SinonimAntonimItem,
  SinonimCardProgress,
  SinonimMacroCategory,
  SinonimReviewRating,
  SinonimSRCard,
} from '../types';
import { SINONIM_ANTONIM_LIST } from '../data/sinonimAntonimData';

export const SINONIM_STORAGE_KEY = 'cloverait_sinonim_sr_v1';

export const SINONIM_MACRO_CATEGORIES: {
  id: 'all' | SinonimMacroCategory;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'all', label: 'Semua Bidang Makna', shortLabel: 'Semua' },
  { id: 'karakter-moral', label: 'Karakter, Moral & Sikap', shortLabel: 'Karakter & Moral' },
  { id: 'sifat-kondisi', label: 'Sifat, Fisik & Keadaan', shortLabel: 'Sifat & Kondisi' },
  { id: 'sosial-hukum', label: 'Sosial, Hukum & Politik', shortLabel: 'Sosial & Hukum' },
  { id: 'sains-alam', label: 'Sains, Alam & Teknologi', shortLabel: 'Sains & Alam' },
  { id: 'ekonomi-kerja', label: 'Ekonomi, Bisnis & Kinerja', shortLabel: 'Ekonomi & Kerja' },
  { id: 'bahasa-logika', label: 'Bahasa, Sastra & Filsafat', shortLabel: 'Bahasa & Logika' },
];

export function classifySinonimMacroCategory(category?: string): {
  id: SinonimMacroCategory;
  label: string;
} {
  const c = (category || '').toLowerCase();
  if (
    c.includes('moral') ||
    c.includes('karakter') ||
    c.includes('sikap') ||
    c.includes('emosi') ||
    c.includes('pola pikir') ||
    c.includes('perilaku') ||
    c.includes('motivasi')
  ) {
    return { id: 'karakter-moral', label: 'Karakter, Moral & Sikap' };
  }
  if (
    c.includes('sosial') ||
    c.includes('hukum') ||
    c.includes('politik') ||
    c.includes('pemerintahan') ||
    c.includes('hubungan') ||
    c.includes('komunitas') ||
    c.includes('pendidikan') ||
    c.includes('budaya') ||
    c.includes('kebiasaan')
  ) {
    return { id: 'sosial-hukum', label: 'Sosial, Hukum & Politik' };
  }
  if (
    c.includes('sains') ||
    c.includes('alam') ||
    c.includes('teknologi') ||
    c.includes('biologi') ||
    c.includes('lingkungan') ||
    c.includes('fisika') ||
    c.includes('kesehatan') ||
    c.includes('raga') ||
    c.includes('pertanian') ||
    c.includes('geografi')
  ) {
    return { id: 'sains-alam', label: 'Sains, Alam & Teknologi' };
  }
  if (
    c.includes('ekonomi') ||
    c.includes('finansial') ||
    c.includes('bisnis') ||
    c.includes('kerja') ||
    c.includes('pasar') ||
    c.includes('manajemen') ||
    c.includes('kreativitas') ||
    c.includes('prestasi') ||
    c.includes('kompetisi') ||
    c.includes('keahlian') ||
    c.includes('kualitas') ||
    c.includes('status')
  ) {
    return { id: 'ekonomi-kerja', label: 'Ekonomi, Bisnis & Kinerja' };
  }
  if (
    c.includes('bahasa') ||
    c.includes('sastra') ||
    c.includes('logika') ||
    c.includes('filsafat') ||
    c.includes('wacana') ||
    c.includes('komunikasi') ||
    c.includes('metafora') ||
    c.includes('spiritual') ||
    c.includes('sejarah')
  ) {
    return { id: 'bahasa-logika', label: 'Bahasa, Sastra & Filsafat' };
  }
  return { id: 'sifat-kondisi', label: 'Sifat, Fisik & Keadaan' };
}

export function loadSavedSinonimCards(): Record<string, Partial<SinonimCardProgress>> {
  try {
    const raw = localStorage.getItem(SINONIM_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load Sinonim SR cards from storage', err);
    return {};
  }
}

export function saveSinonimCards(
  cardsMap: Record<string, Partial<SinonimCardProgress>>
): void {
  try {
    localStorage.setItem(SINONIM_STORAGE_KEY, JSON.stringify(cardsMap));
  } catch (err) {
    console.error('Failed to save Sinonim SR cards to storage', err);
  }
}

export function buildSinonimCard(
  item: SinonimAntonimItem,
  savedMap: Record<string, Partial<SinonimCardProgress>>
): SinonimSRCard {
  const saved = savedMap[item.id] || {};
  const macro = classifySinonimMacroCategory(item.category);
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

export function rateSinonimCard(
  card: SinonimSRCard,
  rating: SinonimReviewRating
): SinonimSRCard {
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

export function generateSinonimQueue(
  selectedMacroCategory: 'all' | SinonimMacroCategory,
  savedMap: Record<string, Partial<SinonimCardProgress>>,
  limit: number = 20
): SinonimSRCard[] {
  const now = Date.now();
  const dueCards: SinonimSRCard[] = [];
  const newCards: SinonimSRCard[] = [];
  const futureCards: SinonimSRCard[] = [];

  for (const item of SINONIM_ANTONIM_LIST) {
    const card = buildSinonimCard(item, savedMap);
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
  const queue: SinonimSRCard[] = [...dueCards, ...shuffledNew].slice(0, limit);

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

export function calculateSinonimMasteryStats(
  savedMap: Record<string, Partial<SinonimCardProgress>>,
  macroCategoryFilter: 'all' | SinonimMacroCategory = 'all'
) {
  const now = Date.now();
  let mastered = 0; // box >= 4
  let learning = 0; // box 1..3
  let newCount = 0; // box 0
  let dueCount = 0;
  let total = 0;

  for (const item of SINONIM_ANTONIM_LIST) {
    const macro = classifySinonimMacroCategory(item.category);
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

export function buildSinonimQuestionForCard(
  targetItem: SinonimAntonimItem,
  quizMode: 'mix' | 'sinonim' | 'antonim',
  cardIndex: number
): {
  questionType: 'sinonim' | 'antonim';
  prompt: string;
  correctAnswer: string;
  options: string[];
} {
  let questionType: 'sinonim' | 'antonim' = 'sinonim';
  if (quizMode === 'sinonim') {
    questionType = 'sinonim';
  } else if (quizMode === 'antonim') {
    questionType = 'antonim';
  } else {
    questionType = cardIndex % 2 === 0 ? 'sinonim' : 'antonim';
  }

  const isSinonim = questionType === 'sinonim';
  const correctAnswerPool = isSinonim ? targetItem.sinonim : targetItem.antonim;
  const correctAnswer =
    correctAnswerPool[Math.floor(Math.random() * correctAnswerPool.length)] ||
    (isSinonim ? targetItem.sinonim[0] : targetItem.antonim[0]);

  const distractorCandidates: string[] = [];
  for (const other of SINONIM_ANTONIM_LIST) {
    if (other.id !== targetItem.id) {
      if (isSinonim) {
        distractorCandidates.push(...other.antonim, ...other.sinonim);
      } else {
        distractorCandidates.push(...other.sinonim, ...other.antonim);
      }
    }
  }

  const uniqueDistractors: string[] = [];
  const shuffledDistractors = [...distractorCandidates].sort(() => Math.random() - 0.5);
  for (const d of shuffledDistractors) {
    if (
      d !== correctAnswer &&
      d.toLowerCase() !== targetItem.word.toLowerCase() &&
      !correctAnswerPool.some((c) => c.toLowerCase() === d.toLowerCase()) &&
      !uniqueDistractors.some((u) => u.toLowerCase() === d.toLowerCase())
    ) {
      uniqueDistractors.push(d);
      if (uniqueDistractors.length === 3) break;
    }
  }

  const fallbacks = ['Langgeng', 'Statis', 'Pribadi', 'Tersurat', 'Nyata'];
  while (uniqueDistractors.length < 3) {
    const fb = fallbacks[uniqueDistractors.length % fallbacks.length];
    if (fb !== correctAnswer && !uniqueDistractors.includes(fb)) {
      uniqueDistractors.push(fb);
    }
  }

  const options = [correctAnswer, ...uniqueDistractors].sort(() => Math.random() - 0.5);
  const prompt = isSinonim
    ? `Manakah SINONIM (persamaan kata) dari "${targetItem.word}"?`
    : `Manakah ANTONIM (lawan kata) dari "${targetItem.word}"?`;

  return {
    questionType,
    prompt,
    correctAnswer,
    options,
  };
}
