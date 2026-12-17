import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Brain,
  RotateCcw,
  Check,
  X,
  Sparkles,
  HelpCircle,
  Volume2,
  ArrowLeft,
  ArrowRight,
  Eye,
  CheckCircle2,
  Grid,
  Layers,
  ChevronRight,
  Bookmark,
  BookmarkCheck,
  Search,
  BookOpen,
  Filter,
} from 'lucide-react';
import { useHabit } from '../context/HabitContext';
import { DictionaryEntry, VocabCard, VocabReviewRating, VocabSessionStats } from '../types';
import { DICTIONARY_ENTRIES } from '../data/dictionaryData';
import {
  loadSavedVocabCards,
  saveVocabCards,
  rateVocabCard,
  generateVocabQueue,
  calculateVocabMasteryStats,
  getVocabMemoryTrick,
  buildVocabCard,
  VocabSourceFilter,
  VocabLevelFilter,
} from '../utils/vocabSpacedRepetition';
import { logHabitActivity } from '../utils/activityHistory';
import confetti from 'canvas-confetti';

interface Props {
  onBack?: () => void;
  myVocabMap?: Record<string, any>;
  onToggleMyVocab?: (entry: DictionaryEntry) => void;
}

type PracticeMode = 'flashcard' | 'quiz' | 'grid';

const BOX_NAMES: Record<number, { title: string; desc: string; color: string; bg: string; border: string }> = {
  0: { title: 'Box 0: Belum Belajar', desc: 'Kosakata baru yang belum disentuh', color: 'text-slate-600', bg: 'bg-slate-100', border: 'border-slate-300' },
  1: { title: 'Box 1: Mulai Belajar', desc: 'Baru dipelajari / sering lupa (review harian)', color: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-300' },
  2: { title: 'Box 2: Mulai Hafal', desc: 'Mulai mengenali arti (review 2-3 hari)', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-300' },
  3: { title: 'Box 3: Mantap', desc: 'Sudah cukup mantap (review 4-7 hari)', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-300' },
  4: { title: 'Box 4: Mahir', desc: 'Hampir otomatis di ingatan (review 1-2 minggu)', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-300' },
  5: { title: 'Box 5: Hafal Permanen', desc: 'Hafal kuat di luar kepala (review 1 bulan+)', color: 'text-emerald-800', bg: 'bg-emerald-100', border: 'border-emerald-500' },
};

export const VocabSpacedRepetition: React.FC<Props> = ({
  onBack,
  myVocabMap = {},
  onToggleMyVocab,
}) => {
  const { theme, playSuccessSound, triggerCelebration } = useHabit();
  const isCoastal = theme === 'coastal';

  // Persistent storage state
  const [savedCards, setSavedCards] = useState<Record<string, Partial<VocabCard>>>(() => loadSavedVocabCards());

  // Filter & Mode state
  const [mode, setMode] = useState<PracticeMode>('flashcard');
  const [sourceFilter, setSourceFilter] = useState<VocabSourceFilter>('all');
  const [levelFilter, setLevelFilter] = useState<VocabLevelFilter>('all');
  const [queueSize, setQueueSize] = useState<number>(20);

  // Queue state
  const [queue, setQueue] = useState<VocabCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Quiz Mode state
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState<string | null>(null);
  const [isQuizAnswerSubmitted, setIsQuizAnswerSubmitted] = useState<boolean>(false);

  // Grid inspection state
  const [activeGridBox, setActiveGridBox] = useState<number>(0);
  const [gridSearch, setGridSearch] = useState<string>('');

  // Session Stats
  const [sessionStats, setSessionStats] = useState<VocabSessionStats>({
    reviewedCount: 0,
    correctCount: 0,
    wrongCount: 0,
    currentStreak: 0,
    bestStreak: 0,
  });

  // Lookup map from dictionary entries
  const entryMap = useMemo(() => {
    const map = new Map<string, DictionaryEntry>();
    for (const e of DICTIONARY_ENTRIES) {
      map.set(e.id, e);
    }
    return map;
  }, []);

  const myVocabSet = useMemo(() => new Set(Object.keys(myVocabMap)), [myVocabMap]);

  // Overall Mastery Stats
  const stats = useMemo(() => {
    return calculateVocabMasteryStats(DICTIONARY_ENTRIES, savedCards);
  }, [savedCards]);

  // Generate Review Queue
  const initQueue = useCallback(() => {
    const newQueue = generateVocabQueue(DICTIONARY_ENTRIES, savedCards, {
      sourceFilter,
      levelFilter,
      myVocabSet,
      queueSize,
    });
    setQueue(newQueue);
    setCurrentIndex(0);
    setIsFlipped(false);
    setSelectedQuizAnswer(null);
    setIsQuizAnswerSubmitted(false);
  }, [savedCards, sourceFilter, levelFilter, myVocabSet, queueSize]);

  // Initialize or re-generate queue when filters change
  useEffect(() => {
    initQueue();
  }, [sourceFilter, levelFilter, queueSize]);

  const currentCard = queue[currentIndex] || null;
  const currentEntry = currentCard ? entryMap.get(currentCard.id) || null : null;

  // Text-To-Speech
  const speakCurrentWord = useCallback((wordToSpeak?: string) => {
    if (!soundEnabled || !('speechSynthesis' in window)) return;
    const word = wordToSpeak || currentCard?.word;
    if (!word) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  }, [soundEnabled, currentCard]);

  // Auto-speak word on new card if sound enabled
  useEffect(() => {
    if (currentCard && mode !== 'grid') {
      speakCurrentWord(currentCard.word);
    }
  }, [currentIndex, mode]);

  // Rating handler
  const handleRate = useCallback(
    (rating: VocabReviewRating) => {
      if (!currentCard) return;

      const updatedCard = rateVocabCard(currentCard, rating);

      // Save to state & localStorage
      setSavedCards((prev) => {
        const next = { ...prev, [updatedCard.id]: updatedCard };
        saveVocabCards(next);
        return next;
      });

      const isSuccess = rating === 'good' || rating === 'easy';
      logHabitActivity({
        habitKey: 'vocab-sr',
        habitLabel: 'Kamus & Vocab Inggris SR',
        category: 'bahasa',
        itemTitle: `${updatedCard.word} (${updatedCard.indonesianTranslation.split('/')[0].trim()})`,
        detailText: `Level ${updatedCard.level} · Box ${updatedCard.box}`,
        rating,
        isCorrect: isSuccess,
        quizCountDelta: 1,
        vocabCountDelta: 1,
      });
      if (isSuccess && soundEnabled) {
        playSuccessSound();
      }

      setSessionStats((prev) => {
        const newStreak = isSuccess ? (prev.currentStreak || 0) + 1 : 0;
        return {
          reviewedCount: prev.reviewedCount + 1,
          correctCount: prev.correctCount + (isSuccess ? 1 : 0),
          wrongCount: prev.wrongCount + (isSuccess ? 0 : 1),
          currentStreak: newStreak,
          bestStreak: Math.max(prev.bestStreak || 0, newStreak),
        };
      });

      // If 'again', push to end of current queue for instant reinforcement
      if (rating === 'again') {
        setQueue((prev) => [...prev, updatedCard]);
      }

      // Next card
      if (currentIndex + 1 < queue.length) {
        setCurrentIndex((prev) => prev + 1);
        setIsFlipped(false);
        setSelectedQuizAnswer(null);
        setIsQuizAnswerSubmitted(false);
      } else {
        // Queue finished!
        setCurrentIndex(queue.length);
        if (sessionStats.correctCount >= 5) {
          triggerCelebration();
          confetti({
            particleCount: 60,
            spread: 70,
            origin: { y: 0.6 },
            colors: isCoastal ? ['#3B6D8C', '#93C5FD', '#60A5FA', '#1E3A5F'] : ['#709752', '#CCD5AE', '#DDA15E'],
          });
        }
      }
    },
    [currentCard, currentIndex, queue.length, soundEnabled, sessionStats.correctCount, playSuccessSound, triggerCelebration, isCoastal]
  );

  // Generate 4 Quiz options for Multiple Choice mode
  const quizOptions = useMemo(() => {
    if (!currentCard || !currentEntry) return [];
    const correct = currentCard.indonesianTranslation.split('/')[0].trim();

    // Get 3 random distinct distractors
    const otherEntries = DICTIONARY_ENTRIES.filter((e) => e.id !== currentCard.id);
    const shuffled = [...otherEntries].sort(() => Math.random() - 0.5);
    const distractors: string[] = [];
    for (const other of shuffled) {
      const trans = other.indonesianTranslation.split('/')[0].trim();
      if (trans && trans !== correct && !distractors.includes(trans)) {
        distractors.push(trans);
        if (distractors.length >= 3) break;
      }
    }

    return [correct, ...distractors].sort(() => Math.random() - 0.5);
  }, [currentCard, currentEntry]);

  // Quiz answer submission
  const handleSelectQuizOption = (option: string) => {
    if (isQuizAnswerSubmitted || !currentCard) return;
    setSelectedQuizAnswer(option);
    setIsQuizAnswerSubmitted(true);

    const correct = currentCard.indonesianTranslation.split('/')[0].trim();
    const isCorrect = option === correct;

    if (isCorrect) {
      if (soundEnabled) playSuccessSound();
      // Auto-rate 'good' after short glance
      setTimeout(() => {
        handleRate('good');
      }, 1000);
    } else {
      // Auto-rate 'again' after showing correct answer
      setTimeout(() => {
        handleRate('again');
      }, 1600);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (mode === 'grid') return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === ' ' || e.key === 'Enter') {
        if (mode === 'flashcard') {
          e.preventDefault();
          setIsFlipped((prev) => !prev);
        }
      } else if (mode === 'flashcard' && isFlipped) {
        if (e.key === '1') handleRate('again');
        if (e.key === '2') handleRate('hard');
        if (e.key === '3') handleRate('good');
        if (e.key === '4') handleRate('easy');
      } else if (mode === 'quiz' && !isQuizAnswerSubmitted) {
        if (e.key === '1' && quizOptions[0]) handleSelectQuizOption(quizOptions[0]);
        if (e.key === '2' && quizOptions[1]) handleSelectQuizOption(quizOptions[1]);
        if (e.key === '3' && quizOptions[2]) handleSelectQuizOption(quizOptions[2]);
        if (e.key === '4' && quizOptions[3]) handleSelectQuizOption(quizOptions[3]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, isFlipped, isQuizAnswerSubmitted, quizOptions, handleRate]);

  // Memory trick bullet points
  const memoryTricks = useMemo(() => {
    if (!currentEntry) return [];
    return getVocabMemoryTrick(currentEntry);
  }, [currentEntry]);

  // Grid view items for selected box
  const gridBoxCards = useMemo(() => {
    return DICTIONARY_ENTRIES.filter((entry) => {
      const card = buildVocabCard(entry, savedCards);
      if (card.box !== activeGridBox) return false;
      if (gridSearch.trim()) {
        const q = gridSearch.toLowerCase();
        return (
          card.word.toLowerCase().includes(q) ||
          card.indonesianTranslation.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [savedCards, activeGridBox, gridSearch]);

  const isCompleted = currentIndex >= queue.length && queue.length > 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-4 space-y-6">
      {/* Top Breadcrumb & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              onClick={onBack}
              className={`p-2 rounded-xl border-2 font-black transition-all cursor-pointer ${
                isCoastal
                  ? 'bg-white border-[#1E293B] text-[#1E3A5F] hover:bg-[#E8EEF3]'
                  : 'bg-white border-[#283618] text-[#283618] hover:bg-[#FAEDCD]'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl">🧠</span>
              <h2 className={`text-xl sm:text-2xl font-black uppercase tracking-tight ${
                isCoastal ? 'text-[#1E3A5F]' : 'text-[#283618]'
              }`}>
                Spaced Repetition Vocab
              </h2>
            </div>
            <p className={`text-xs font-bold ${isCoastal ? 'text-slate-600' : 'text-[#574332]'}`}>
              Sistem Kotak Leitner (Box 0–5) untuk menghafal 3.040 kosakata Oxford secara permanen
            </p>
          </div>
        </div>

        {/* Practice Mode Switcher */}
        <div className={`p-1 rounded-xl border-2 flex items-center gap-1 ${
          isCoastal ? 'bg-white border-[#1E293B]' : 'bg-white border-[#283618]'
        }`}>
          <button
            onClick={() => setMode('flashcard')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase transition-all cursor-pointer flex items-center gap-1 ${
              mode === 'flashcard'
                ? isCoastal
                  ? 'bg-[#3B6D8C] text-white shadow-[1px_1px_0px_0px_#1E293B]'
                  : 'bg-[#709752] text-white shadow-[1px_1px_0px_0px_#283618]'
                : isCoastal ? 'text-slate-600 hover:text-[#1E3A5F]' : 'text-[#574332] hover:text-[#283618]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Flashcard SRS</span>
          </button>
          <button
            onClick={() => setMode('quiz')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase transition-all cursor-pointer flex items-center gap-1 ${
              mode === 'quiz'
                ? isCoastal
                  ? 'bg-[#3B6D8C] text-white shadow-[1px_1px_0px_0px_#1E293B]'
                  : 'bg-[#709752] text-white shadow-[1px_1px_0px_0px_#283618]'
                : isCoastal ? 'text-slate-600 hover:text-[#1E3A5F]' : 'text-[#574332] hover:text-[#283618]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Kuis Cepat</span>
          </button>
          <button
            onClick={() => setMode('grid')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase transition-all cursor-pointer flex items-center gap-1 ${
              mode === 'grid'
                ? isCoastal
                  ? 'bg-[#3B6D8C] text-white shadow-[1px_1px_0px_0px_#1E293B]'
                  : 'bg-[#709752] text-white shadow-[1px_1px_0px_0px_#283618]'
                : isCoastal ? 'text-slate-600 hover:text-[#1E3A5F]' : 'text-[#574332] hover:text-[#283618]'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Kotak Leitner</span>
          </button>
        </div>
      </div>

      {/* Leitner Box Progress Bar & Status Dashboard */}
      <div className={`p-4 rounded-2xl border-2 bg-white space-y-3 ${
        isCoastal ? 'border-[#1E293B] shadow-[3px_3px_0px_0px_#1E293B]' : 'border-[#283618] shadow-[3px_3px_0px_0px_#283618]'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-slate-500">
              Progres Hafalan Permanen (Box 4 & 5):
            </span>
            <span className={`text-base font-black ${isCoastal ? 'text-[#3B6D8C]' : 'text-[#588157]'}`}>
              {stats.percentage}% ({stats.mastered} / {stats.total} kata)
            </span>
          </div>

          {stats.dueCount > 0 && (
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black animate-pulse">
              <span>🔔 {stats.dueCount} kata siap direview hari ini!</span>
            </div>
          )}
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full h-3 rounded-full bg-slate-100 border border-slate-300 overflow-hidden flex">
          <div
            style={{ width: `${(stats.box5 / stats.total) * 100}%` }}
            className="bg-emerald-600 h-full transition-all duration-500"
            title={`Box 5 (Hafal Permanen): ${stats.box5}`}
          />
          <div
            style={{ width: `${(stats.box4 / stats.total) * 100}%` }}
            className="bg-emerald-400 h-full transition-all duration-500"
            title={`Box 4 (Mahir): ${stats.box4}`}
          />
          <div
            style={{ width: `${(stats.box3 / stats.total) * 100}%` }}
            className="bg-blue-400 h-full transition-all duration-500"
            title={`Box 3 (Mantap): ${stats.box3}`}
          />
          <div
            style={{ width: `${(stats.box2 / stats.total) * 100}%` }}
            className="bg-amber-400 h-full transition-all duration-500"
            title={`Box 2 (Mulai Hafal): ${stats.box2}`}
          />
          <div
            style={{ width: `${(stats.box1 / stats.total) * 100}%` }}
            className="bg-rose-400 h-full transition-all duration-500"
            title={`Box 1 (Mulai Belajar): ${stats.box1}`}
          />
        </div>

        {/* Leitner Box Counter Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs font-bold pt-1">
          <div className="p-2 rounded-xl bg-slate-100 border border-slate-300">
            <span className="block text-[10px] text-slate-500 uppercase font-black">Box 0: Belum</span>
            <span className="text-base font-black text-slate-700">{stats.box0}</span>
          </div>
          <div className="p-2 rounded-xl bg-rose-50 border border-rose-300">
            <span className="block text-[10px] text-rose-600 uppercase font-black">Box 1: Belajar</span>
            <span className="text-base font-black text-rose-700">{stats.box1}</span>
          </div>
          <div className="p-2 rounded-xl bg-amber-50 border border-amber-300">
            <span className="block text-[10px] text-amber-600 uppercase font-black">Box 2: Hafal</span>
            <span className="text-base font-black text-amber-700">{stats.box2}</span>
          </div>
          <div className="p-2 rounded-xl bg-blue-50 border border-blue-300">
            <span className="block text-[10px] text-blue-600 uppercase font-black">Box 3: Mantap</span>
            <span className="text-base font-black text-blue-700">{stats.box3}</span>
          </div>
          <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-300">
            <span className="block text-[10px] text-emerald-600 uppercase font-black">Box 4: Mahir</span>
            <span className="text-base font-black text-emerald-700">{stats.box4}</span>
          </div>
          <div className="p-2 rounded-xl bg-emerald-100 border border-emerald-500">
            <span className="block text-[10px] text-emerald-800 uppercase font-black">Box 5: Hafal</span>
            <span className="text-base font-black text-emerald-900">{stats.box5}</span>
          </div>
        </div>
      </div>

      {/* Filter & Queue Controls (Shown for Flashcard & Quiz mode) */}
      {mode !== 'grid' && (
        <div className={`p-3 rounded-2xl border-2 bg-white flex flex-wrap items-center justify-between gap-3 text-xs ${
          isCoastal ? 'border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]' : 'border-[#283618] shadow-[2px_2px_0px_0px_#283618]'
        }`}>
          {/* Source Filter */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-black text-slate-500 uppercase text-[11px]">Sumber:</span>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as VocabSourceFilter)}
              className="px-2.5 py-1.5 rounded-lg border-2 border-slate-300 bg-slate-50 font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="all">Semua Kosakata (3.040)</option>
              <option value="due">Siap Direview Hari Ini ({stats.dueCount})</option>
              <option value="my-vocab">Koleksi My Vocab ({myVocabSet.size})</option>
              <option value="box-0">Box 0: Belum Belajar ({stats.box0})</option>
              <option value="box-1-2">Box 1-2: Mulai Belajar ({stats.learning})</option>
              <option value="box-3">Box 3: Mantap ({stats.solid})</option>
              <option value="box-4-5">Box 4-5: Hafal ({stats.mastered})</option>
            </select>
          </div>

          {/* CEFR Level Filter */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-black text-slate-500 uppercase text-[11px]">Level CEFR:</span>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as VocabLevelFilter)}
              className="px-2.5 py-1.5 rounded-lg border-2 border-slate-300 bg-slate-50 font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="all">Semua Level</option>
              <option value="A1">A1 (Beginner)</option>
              <option value="A2">A2 (Elementary)</option>
              <option value="B1">B1 (Intermediate)</option>
              <option value="B2">B2 (Upper-Int)</option>
              <option value="C1">C1 (Advanced)</option>
              <option value="C2">C2 (Proficient)</option>
            </select>
          </div>

          {/* Batch Size & Reset */}
          <div className="flex items-center gap-2">
            <span className="font-black text-slate-500 uppercase text-[11px]">Sesi:</span>
            <select
              value={queueSize}
              onChange={(e) => setQueueSize(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg border-2 border-slate-300 bg-slate-50 font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value={10}>10 Kata</option>
              <option value={20}>20 Kata</option>
              <option value={30}>30 Kata</option>
              <option value={50}>50 Kata</option>
            </select>

            <button
              onClick={initQueue}
              className={`p-1.5 rounded-lg border-2 font-black transition-all cursor-pointer ${
                isCoastal ? 'border-[#1E293B] bg-[#E8EEF3] hover:bg-[#D6E2EC]' : 'border-[#283618] bg-[#FAEDCD] hover:bg-[#CCD5AE]'
              }`}
              title="Acak / Muat Ulang Antrean"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 1: FLASHCARD SPACED REPETITION (LEITNER 4-RATING)                     */}
      {/* ========================================================================= */}
      {mode === 'flashcard' && !isCompleted && currentCard && currentEntry && (
        <div className="space-y-4">
          {/* Card Header Info */}
          <div className="flex items-center justify-between text-xs font-black text-slate-500">
            <span>
              Kartu ke-{currentIndex + 1} dari {queue.length}
            </span>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded-md border font-black text-[11px] ${
                BOX_NAMES[currentCard.box]?.bg || 'bg-slate-100'
              } ${BOX_NAMES[currentCard.box]?.color || 'text-slate-700'} ${BOX_NAMES[currentCard.box]?.border || 'border-slate-300'}`}>
                {BOX_NAMES[currentCard.box]?.title || `Box ${currentCard.box}`}
              </span>
              {currentCard.repetitions > 0 && (
                <span className="text-[10px] text-slate-400">
                  • Dilatih {currentCard.repetitions}x
                </span>
              )}
            </div>
          </div>

          {/* The Flashcard Body */}
          <div
            onClick={() => !isFlipped && setIsFlipped(true)}
            className={`min-h-[300px] rounded-3xl p-6 sm:p-8 border-2 transition-all flex flex-col justify-between cursor-pointer select-none ${
              isFlipped
                ? 'bg-white border-[#1E293B] shadow-[6px_6px_0px_0px_#1E293B]'
                : isCoastal
                ? 'bg-gradient-to-b from-[#F0F5FA] to-[#E2EDF5] border-[#1E293B] shadow-[6px_6px_0px_0px_#1E293B] hover:translate-y-[-2px]'
                : 'bg-gradient-to-b from-[#FEFAE0] to-[#FAEDCD] border-[#283618] shadow-[6px_6px_0px_0px_#283618] hover:translate-y-[-2px]'
            }`}
          >
            {/* Top Badges & Audio */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black uppercase">
                  {currentEntry.level}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-white border border-slate-300 text-slate-700 text-xs font-black uppercase">
                  {currentEntry.partOfSpeech}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {onToggleMyVocab && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleMyVocab(currentEntry);
                    }}
                    className={`p-2 rounded-xl border-2 transition-all cursor-pointer ${
                      myVocabSet.has(currentEntry.id)
                        ? 'bg-amber-100 border-amber-500 text-amber-700'
                        : 'bg-white border-slate-300 text-slate-500 hover:text-slate-800'
                    }`}
                    title={myVocabSet.has(currentEntry.id) ? 'Tersimpan di My Vocab' : 'Simpan ke My Vocab'}
                  >
                    {myVocabSet.has(currentEntry.id) ? (
                      <BookmarkCheck className="w-4 h-4 fill-current" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    speakCurrentWord(currentCard.word);
                  }}
                  className={`p-2 rounded-xl border-2 transition-all cursor-pointer ${
                    isCoastal
                      ? 'bg-white border-[#1E293B] text-[#1E3A5F] hover:bg-[#D6E2EC]'
                      : 'bg-white border-[#283618] text-[#283618] hover:bg-[#CCD5AE]'
                  }`}
                  title="Dengarkan Lafal Audio TTS"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Word Center */}
            <div className="text-center my-6 space-y-2">
              <h3 className={`text-4xl sm:text-5xl font-black tracking-tight ${
                isCoastal ? 'text-[#1E3A5F]' : 'text-[#283618]'
              }`}>
                {currentCard.word}
              </h3>
              {currentEntry.phonetic && (
                <p className="text-sm sm:text-base font-mono text-slate-500">
                  {currentEntry.phonetic}
                </p>
              )}
            </div>

            {/* FRONT PROMPT OR REVEALED CONTENT */}
            {!isFlipped ? (
              <div className="text-center space-y-2 py-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Tebak arti & makna kata ini di kepala Anda
                </p>
                <div className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black uppercase border-2 ${
                  isCoastal
                    ? 'bg-[#3B6D8C] text-white border-[#1E293B]'
                    : 'bg-[#709752] text-white border-[#283618]'
                }`}>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Klik Kartu atau Tekan Spasi untuk Buka</span>
                </div>
              </div>
            ) : (
              <div className="space-y-4 pt-3 border-t-2 border-slate-200">
                {/* Indonesian Translation */}
                <div className="bg-emerald-50 border-2 border-emerald-300 p-4 rounded-2xl text-center space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700">
                    Arti Bahasa Indonesia
                  </span>
                  <p className="text-xl sm:text-2xl font-black text-emerald-900 leading-snug">
                    {currentCard.indonesianTranslation}
                  </p>
                </div>

                {/* Definitions & Examples */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="font-black text-slate-500 uppercase text-[10px]">Definisi Indonesia:</span>
                    <p className="font-bold text-slate-800">{currentEntry.detailedDefinition.indonesian}</p>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="font-black text-slate-500 uppercase text-[10px]">English Definition:</span>
                    <p className="font-medium text-slate-700 italic">{currentEntry.detailedDefinition.english}</p>
                  </div>
                </div>

                {/* Sentence Example */}
                {currentEntry.sentenceExample && (
                  <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-xs">
                    <span className="font-black text-blue-800 uppercase text-[10px] block mb-1">Contoh Kalimat:</span>
                    <p className="font-semibold text-blue-950 italic">
                      "{currentEntry.sentenceExample}"
                    </p>
                  </div>
                )}

                {/* Memory Trick / Vocab Hack - KARTU KUNING COMPACT KHAS CLOVERAIT */}
                {memoryTricks.length > 0 && (
                  <div className="bg-[#FEF08A] text-[#713F12] border-2 border-[#EAB308] p-3.5 rounded-2xl shadow-[2px_2px_0px_0px_#CA8A04] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#854D0E]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Memory Trick & Vocab Hack</span>
                    </div>
                    <ul className="space-y-1 text-xs font-bold leading-snug">
                      {memoryTricks.map((trick, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span>{trick}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* THE 4 SPACED REPETITION RATING BUTTONS (LEITNER 0-5) */}
          {isFlipped && (
            <div className="space-y-2 pt-2">
              <span className="text-xs font-black uppercase text-slate-500 text-center block">
                Berapa mudah Anda mengingat kosakata ini?
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {/* 1. Ulangi (Again) */}
                <button
                  onClick={() => handleRate('again')}
                  className="p-3 rounded-2xl border-2 border-rose-600 bg-rose-50 text-rose-800 hover:bg-rose-100 transition-all font-black text-left shadow-[2px_2px_0px_0px_#E11D48] cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-black uppercase">[1] Ulangi</span>
                    <X className="w-3.5 h-3.5 text-rose-600" />
                  </div>
                  <span className="text-xs font-bold mt-1 text-rose-950">Lupa / Salah</span>
                  <span className="text-[10px] text-rose-600 font-semibold mt-0.5">Ke Box 1 (hari ini)</span>
                </button>

                {/* 2. Sulit (Hard) */}
                <button
                  onClick={() => handleRate('hard')}
                  className="p-3 rounded-2xl border-2 border-amber-600 bg-amber-50 text-amber-900 hover:bg-amber-100 transition-all font-black text-left shadow-[2px_2px_0px_0px_#D97706] cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-black uppercase">[2] Sulit</span>
                    <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                  </div>
                  <span className="text-xs font-bold mt-1 text-amber-950">Ingat Sedikit</span>
                  <span className="text-[10px] text-amber-700 font-semibold mt-0.5">Tetap di Box ({currentCard.box || 1})</span>
                </button>

                {/* 3. Bagus (Good) */}
                <button
                  onClick={() => handleRate('good')}
                  className="p-3 rounded-2xl border-2 border-blue-600 bg-blue-50 text-blue-900 hover:bg-blue-100 transition-all font-black text-left shadow-[2px_2px_0px_0px_#2563EB] cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-black uppercase">[3] Bagus</span>
                    <Check className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <span className="text-xs font-bold mt-1 text-blue-950">Ingat Lancar</span>
                  <span className="text-[10px] text-blue-700 font-semibold mt-0.5">Naik Box ({Math.min(5, (currentCard.box || 0) + 1)})</span>
                </button>

                {/* 4. Mudah (Easy) */}
                <button
                  onClick={() => handleRate('easy')}
                  className="p-3 rounded-2xl border-2 border-emerald-600 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 transition-all font-black text-left shadow-[2px_2px_0px_0px_#059669] cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-black uppercase">[4] Mudah</span>
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <span className="text-xs font-bold mt-1 text-emerald-950">Sangat Hafal</span>
                  <span className="text-[10px] text-emerald-700 font-semibold mt-0.5">Loncat 2 Box ({Math.min(5, (currentCard.box || 0) + 2)})</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: KUIS PILIHAN GANDA SPACED REPETITION                             */}
      {/* ========================================================================= */}
      {mode === 'quiz' && !isCompleted && currentCard && currentEntry && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-black text-slate-500">
            <span>Kuis {currentIndex + 1} dari {queue.length}</span>
            <span className={`px-2 py-0.5 rounded-md border font-black text-[11px] ${
              BOX_NAMES[currentCard.box]?.bg || 'bg-slate-100'
            } ${BOX_NAMES[currentCard.box]?.color || 'text-slate-700'} ${BOX_NAMES[currentCard.box]?.border || 'border-slate-300'}`}>
              {BOX_NAMES[currentCard.box]?.title || `Box ${currentCard.box}`}
            </span>
          </div>

          <div className={`p-6 sm:p-8 rounded-3xl border-2 bg-white space-y-6 text-center ${
            isCoastal ? 'border-[#1E293B] shadow-[5px_5px_0px_0px_#1E293B]' : 'border-[#283618] shadow-[5px_5px_0px_0px_#283618]'
          }`}>
            <div className="space-y-2">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                Pilih arti yang paling tepat untuk:
              </span>
              <h3 className={`text-4xl sm:text-5xl font-black ${isCoastal ? 'text-[#1E3A5F]' : 'text-[#283618]'}`}>
                {currentCard.word}
              </h3>
              {currentEntry.phonetic && (
                <div className="flex items-center justify-center gap-2">
                  <span className="text-sm font-mono text-slate-500">{currentEntry.phonetic}</span>
                  <button
                    onClick={() => speakCurrentWord(currentCard.word)}
                    className="p-1 rounded-md hover:bg-slate-100 text-slate-600"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* 4 Multiple Choice Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {quizOptions.map((option, idx) => {
                const correct = currentCard.indonesianTranslation.split('/')[0].trim();
                const isSelected = selectedQuizAnswer === option;
                const isCorrectOption = option === correct;

                let btnStyle = 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50';
                if (isQuizAnswerSubmitted) {
                  if (isCorrectOption) {
                    btnStyle = 'bg-emerald-100 border-emerald-500 text-emerald-950 font-black';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-100 border-rose-500 text-rose-950 font-black';
                  } else {
                    btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectQuizOption(option)}
                    disabled={isQuizAnswerSubmitted}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between text-sm sm:text-base font-bold ${btnStyle}`}
                  >
                    <span>
                      <strong className="mr-2 text-xs text-slate-400">[{idx + 1}]</strong>
                      {option}
                    </span>
                    {isQuizAnswerSubmitted && isCorrectOption && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    )}
                    {isQuizAnswerSubmitted && isSelected && !isCorrectOption && (
                      <X className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SESSION SUMMARY / FINISHED STATE                                          */}
      {/* ========================================================================= */}
      {isCompleted && (
        <div className={`p-8 rounded-3xl border-2 bg-white text-center space-y-6 max-w-xl mx-auto ${
          isCoastal ? 'border-[#1E293B] shadow-[6px_6px_0px_0px_#1E293B]' : 'border-[#283618] shadow-[6px_6px_0px_0px_#283618]'
        }`}>
          <div className="text-5xl">🎉</div>
          <div className="space-y-2">
            <h3 className={`text-2xl sm:text-3xl font-black uppercase ${
              isCoastal ? 'text-[#1E3A5F]' : 'text-[#283618]'
            }`}>
              Sesi Review Selesai!
            </h3>
            <p className="text-xs sm:text-sm font-bold text-slate-600">
              Hebat! Otak Anda baru saja memperkuat jalur ingatan jangka panjang melalui algoritma Spaced Repetition Leitner.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <div>
              <span className="block text-[10px] font-black uppercase text-slate-500">Direview</span>
              <span className="text-2xl font-black text-slate-800">{sessionStats.reviewedCount}</span>
            </div>
            <div>
              <span className="block text-[10px] font-black uppercase text-emerald-600">Ingat Lancar</span>
              <span className="text-2xl font-black text-emerald-700">{sessionStats.correctCount}</span>
            </div>
            <div>
              <span className="block text-[10px] font-black uppercase text-rose-600">Perlu Latihan</span>
              <span className="text-2xl font-black text-rose-700">{sessionStats.wrongCount}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={initQueue}
              className={`px-6 py-3 rounded-2xl font-black text-xs uppercase transition-all cursor-pointer border-2 text-white ${
                isCoastal
                  ? 'bg-[#3B6D8C] border-[#1E293B] shadow-[3px_3px_0px_0px_#1E293B] hover:bg-[#2C536B]'
                  : 'bg-[#709752] border-[#283618] shadow-[3px_3px_0px_0px_#283618] hover:bg-[#588157]'
              }`}
            >
              Lanjut Sesi Berikutnya ({queueSize} Kata)
            </button>
            <button
              onClick={() => setMode('grid')}
              className="px-4 py-3 rounded-2xl font-black text-xs uppercase transition-all cursor-pointer border-2 bg-white text-slate-800 border-slate-400 hover:bg-slate-50"
            >
              Buka Kotak Leitner
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 3: GRID / MATRIKS KOTAK LEITNER (BOX 0 - 5)                          */}
      {/* ========================================================================= */}
      {mode === 'grid' && (
        <div className="space-y-4">
          {/* Box Tabs */}
          <div className="flex p-1.5 rounded-2xl border-2 bg-white gap-1 flex-wrap overflow-x-auto">
            {[0, 1, 2, 3, 4, 5].map((boxNum) => {
              const b = BOX_NAMES[boxNum];
              const isActive = activeGridBox === boxNum;
              const count = boxNum === 0 ? stats.box0 : boxNum === 1 ? stats.box1 : boxNum === 2 ? stats.box2 : boxNum === 3 ? stats.box3 : boxNum === 4 ? stats.box4 : stats.box5;

              return (
                <button
                  key={boxNum}
                  onClick={() => setActiveGridBox(boxNum)}
                  className={`px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? isCoastal
                        ? 'bg-[#3B6D8C] text-white shadow-[2px_2px_0px_0px_#1E293B]'
                        : 'bg-[#709752] text-white shadow-[2px_2px_0px_0px_#283618]'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span>{b.title.split(':')[0]}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-800'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Box Explanation */}
          <div className={`p-4 rounded-2xl border-2 bg-white flex flex-wrap items-center justify-between gap-3 ${
            BOX_NAMES[activeGridBox]?.border || 'border-slate-300'
          }`}>
            <div className="space-y-1">
              <h4 className={`text-base font-black ${BOX_NAMES[activeGridBox]?.color || 'text-slate-800'}`}>
                {BOX_NAMES[activeGridBox]?.title}
              </h4>
              <p className="text-xs font-bold text-slate-600">
                {BOX_NAMES[activeGridBox]?.desc}
              </p>
            </div>

            {/* Search Input within Box */}
            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={gridSearch}
                onChange={(e) => setGridSearch(e.target.value)}
                placeholder="Cari kata dalam box ini..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold focus:outline-none bg-slate-50"
              />
            </div>
          </div>

          {/* Word List Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[500px] overflow-y-auto pr-1">
            {gridBoxCards.slice(0, 150).map((entry) => {
              const card = buildVocabCard(entry, savedCards);
              return (
                <div
                  key={entry.id}
                  className={`p-3 rounded-xl border-2 bg-white flex items-center justify-between gap-2 transition-all hover:shadow-[2px_2px_0px_0px_#1E293B] ${
                    isCoastal ? 'border-slate-300' : 'border-[#283618]/30'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-sm text-slate-900 truncate">{entry.word}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 font-bold text-slate-600">
                        {entry.level}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 truncate font-medium">
                      {entry.indonesianTranslation.split('/')[0]}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => speakCurrentWord(entry.word)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                      title="Dengar Lafal"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setQueue([card]);
                        setCurrentIndex(0);
                        setIsFlipped(false);
                        setMode('flashcard');
                      }}
                      className="px-2 py-1 rounded-lg text-[10px] font-black uppercase bg-slate-100 hover:bg-slate-200 text-slate-800"
                      title="Tes Kata Ini Langsung"
                    >
                      Tes
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {gridBoxCards.length > 150 && (
            <p className="text-xs text-center font-bold text-slate-400">
              Menampilkan 150 dari total {gridBoxCards.length} kata di kotak ini. Gunakan pencarian untuk menemukan kata spesifik.
            </p>
          )}

          {gridBoxCards.length === 0 && (
            <div className="p-8 text-center bg-white rounded-2xl border-2 border-dashed border-slate-300 text-slate-500 font-bold text-xs">
              Belum ada kosakata di kotak ini. Selesaikan sesi review untuk memindahkan kata ke kotak yang lebih tinggi!
            </div>
          )}
        </div>
      )}
    </div>
  );
};
