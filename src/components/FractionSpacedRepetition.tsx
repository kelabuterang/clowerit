import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  RotateCcw,
  Check,
  X,
  Sparkles,
  Volume2,
  VolumeX,
  ArrowLeft,
  ArrowRight,
  Eye,
  CheckCircle2,
  Grid,
  Smartphone,
  Layers,
  ChevronRight,
  Table2,
} from 'lucide-react';
import { useHabit } from '../context/HabitContext';
import {
  FractionCard,
  FractionCardItem,
  FractionCardProgress,
  FractionCategory,
  FractionReviewRating,
  FractionSessionStats,
} from '../types';
import {
  BENCHMARK_CONVERSION_ROWS,
  FRACTION_CATEGORIES,
  FRACTION_SR_ITEMS,
  NUMBER_OPS_1_TO_100_CARDS,
  PERCENT_1_TO_100_CARDS,
} from '../data/fractionSpacedRepetitionData';
import {
  FRACTION_STORAGE_KEY,
  NumberRange100,
  buildFractionCard,
  calculateFractionMasteryStats,
  checkFractionAnswer,
  generateFractionQueue,
  loadSavedFractionCards,
  rateFractionCard,
  saveFractionCards,
} from '../utils/fractionSpacedRepetition';
import { logHabitActivity } from '../utils/activityHistory';

interface Props {
  onBack?: () => void;
}

type PracticeMode = 'numpad' | 'flashcard' | 'matrix';
type MatrixTab = FractionCategory;

export const FractionSpacedRepetition: React.FC<Props> = ({ onBack }) => {
  const { theme, playSuccessSound, triggerCelebration } = useHabit();
  const isCoastal = theme === 'coastal';

  // Persistent storage state
  const [savedCards, setSavedCards] = useState<Record<string, Partial<FractionCardProgress>>>(() =>
    loadSavedFractionCards()
  );

  // Filters & Mode
  const [selectedCategory, setSelectedCategory] = useState<'all' | FractionCategory>('all');
  const [selectedRange100, setSelectedRange100] = useState<NumberRange100>('all');
  const [mode, setMode] = useState<PracticeMode>('numpad');
  const [matrixTab, setMatrixTab] = useState<MatrixTab>('konversi');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);

  // Queue & Current Card
  const [queue, setQueue] = useState<FractionCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Numpad Active Recall States
  const [inputVal, setInputVal] = useState<string>('');
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Flashcard Mode State
  const [isFlipped, setIsFlipped] = useState(false);

  // Session Statistics
  const [sessionStats, setSessionStats] = useState<FractionSessionStats>({
    reviewedCount: 0,
    correctCount: 0,
    wrongCount: 0,
  });

  // Refresh queue whenever category or 1-100 range changes
  const initQueue = useCallback(
    (categoryOverride?: 'all' | FractionCategory, rangeOverride?: NumberRange100) => {
      const cat = categoryOverride ?? selectedCategory;
      const rng = rangeOverride ?? selectedRange100;
      const newQueue = generateFractionQueue(cat, savedCards, 15, rng);
      setQueue(newQueue);
      setCurrentIndex(0);
      setInputVal('');
      setIsAnswerChecked(false);
      setIsCorrect(null);
      setIsFlipped(false);
    },
    [selectedCategory, selectedRange100, savedCards]
  );

  useEffect(() => {
    initQueue();
  }, [selectedCategory, selectedRange100]);

  const currentCard = queue[currentIndex] || null;

  // Global progress stats
  const globalStats = useMemo(() => {
    return calculateFractionMasteryStats(savedCards, 'all');
  }, [savedCards]);

  // Item lookup map for fast matrix rendering
  const itemById = useMemo(() => {
    const map: Record<string, FractionCardItem> = {};
    for (const item of FRACTION_SR_ITEMS) {
      map[item.id] = item;
    }
    return map;
  }, []);

  // Gentle Web Audio error tone
  const playErrorSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(130, audioCtx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch {
      // ignore audio context errors
    }
  }, [soundEnabled]);

  // Handle Leitner rating
  const handleRate = useCallback(
    (rating: FractionReviewRating) => {
      if (!currentCard) return;

      const updatedCard = rateFractionCard(currentCard, rating);
      const updatedMap: Record<string, Partial<FractionCardProgress>> = {
        ...savedCards,
        [updatedCard.id]: {
          box: updatedCard.box,
          repetitions: updatedCard.repetitions,
          intervalDays: updatedCard.intervalDays,
          easeFactor: updatedCard.easeFactor,
          nextReviewDate: updatedCard.nextReviewDate,
          lastReviewedDate: updatedCard.lastReviewedDate,
          correctStreak: updatedCard.correctStreak,
          wrongCount: updatedCard.wrongCount,
        },
      };

      setSavedCards(updatedMap);
      saveFractionCards(updatedMap);

      logHabitActivity({
        habitKey: 'pecahan',
        habitLabel: 'Pecahan, Desimal & %',
        category: 'matematika',
        itemTitle: `${updatedCard.subTopic}: ${updatedCard.questionDisplay}`,
        detailText: `${updatedCard.categoryLabel} · Box ${updatedCard.box}`,
        rating,
        isCorrect: rating === 'good' || rating === 'easy',
        quizCountDelta: 1,
      });

      setSessionStats((prev) => {
        const isSuccess = rating === 'good' || rating === 'easy';
        return {
          reviewedCount: prev.reviewedCount + 1,
          correctCount: prev.correctCount + (isSuccess ? 1 : 0),
          wrongCount: prev.wrongCount + (isSuccess ? 0 : 1),
        };
      });

      if (rating === 'again') {
        setQueue((prev) => [...prev, updatedCard]);
      }

      if (currentIndex + 1 < queue.length) {
        setCurrentIndex((prev) => prev + 1);
        setInputVal('');
        setIsAnswerChecked(false);
        setIsCorrect(null);
        setIsFlipped(false);
      } else {
        setCurrentIndex(queue.length);
        if (sessionStats.correctCount >= 5) {
          triggerCelebration();
        }
      }
    },
    [currentCard, savedCards, currentIndex, queue.length, sessionStats.correctCount, triggerCelebration]
  );

  // Check answer in Numpad mode
  const handleCheckAnswer = useCallback(() => {
    if (!currentCard || !inputVal.trim()) return;

    const correct = checkFractionAnswer(inputVal, currentCard);
    setIsAnswerChecked(true);
    setIsCorrect(correct);

    if (correct) {
      if (soundEnabled) playSuccessSound();
    } else {
      if (soundEnabled) playErrorSound();
    }
  }, [currentCard, inputVal, soundEnabled, playSuccessSound, playErrorSound]);

  // Proceed after checking answer
  const handleProceedAfterCheck = useCallback(() => {
    if (isCorrect) {
      handleRate('good');
    } else {
      handleRate('again');
    }
  }, [isCorrect, handleRate]);

  // Keypad press handler
  const handleKeyPress = useCallback(
    (key: string) => {
      if (isAnswerChecked) return;

      if (key === 'C') {
        setInputVal('');
      } else if (key === 'DEL') {
        setInputVal((prev) => prev.slice(0, -1));
      } else {
        setInputVal((prev) => (prev.length < 10 ? prev + key : prev));
      }
    },
    [isAnswerChecked]
  );

  // Hardware keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (mode === 'matrix') return;

      if (mode === 'numpad' && !isAnswerChecked) {
        if (/^[0-9/.%]$/.test(e.key)) {
          setInputVal((prev) => (prev.length < 10 ? prev + e.key : prev));
          return;
        }
        if (e.key === ',') {
          setInputVal((prev) => (prev.length < 10 ? prev + '.' : prev));
          return;
        }
        if (e.key === 'Backspace') {
          setInputVal((prev) => prev.slice(0, -1));
          return;
        }
      }

      if (e.key === 'Enter') {
        if (mode === 'numpad') {
          if (!isAnswerChecked && inputVal.trim()) {
            handleCheckAnswer();
          } else if (isAnswerChecked) {
            handleProceedAfterCheck();
          }
        } else if (mode === 'flashcard' && !isFlipped) {
          setIsFlipped(true);
        }
      } else if (e.key === ' ' && mode === 'flashcard') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (mode === 'flashcard' && isFlipped) {
        if (e.key === '1') handleRate('again');
        if (e.key === '2') handleRate('hard');
        if (e.key === '3') handleRate('good');
        if (e.key === '4') handleRate('easy');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    mode,
    isAnswerChecked,
    inputVal,
    isFlipped,
    handleCheckAnswer,
    handleProceedAfterCheck,
    handleRate,
  ]);

  // Inline 2-step reset handler (no window.confirm)
  const handleConfirmReset = () => {
    localStorage.removeItem(FRACTION_STORAGE_KEY);
    setSavedCards({});
    setConfirmReset(false);
    setSessionStats({ reviewedCount: 0, correctCount: 0, wrongCount: 0 });
    const freshQueue = generateFractionQueue(selectedCategory, {}, 15, selectedRange100);
    setQueue(freshQueue);
    setCurrentIndex(0);
    setInputVal('');
    setIsAnswerChecked(false);
    setIsCorrect(null);
    setIsFlipped(false);
  };

  // Jump directly to practicing a specific card from the Mastery Matrix
  const handleSelectCardFromMatrix = (item: FractionCardItem) => {
    const card = buildFractionCard(item, savedCards);
    setQueue([card]);
    setCurrentIndex(0);
    setInputVal('');
    setIsAnswerChecked(false);
    setIsCorrect(null);
    setIsFlipped(false);
    setMode('numpad');
  };

  // Practice whole category from matrix
  const handlePracticeCategoryFromMatrix = (category: FractionCategory) => {
    setSelectedCategory(category);
    setSelectedRange100('all');
    initQueue(category, 'all');
    setMode('numpad');
  };

  const getBoxBadge = (box: number) => {
    switch (box) {
      case 5:
        return { label: 'Mastered (Box 5)', color: 'bg-emerald-100 text-emerald-900 border-emerald-400' };
      case 4:
        return { label: 'Mahir (Box 4)', color: 'bg-teal-100 text-teal-900 border-teal-400' };
      case 3:
        return { label: 'Mantap (Box 3)', color: 'bg-blue-100 text-blue-900 border-blue-400' };
      case 2:
        return { label: 'Mulai Hafal (Box 2)', color: 'bg-amber-100 text-amber-900 border-amber-400' };
      case 1:
        return { label: 'Perlu Latihan (Box 1)', color: 'bg-orange-100 text-orange-900 border-orange-400' };
      default:
        return { label: 'Baru (Box 0)', color: 'bg-slate-100 text-slate-700 border-slate-300' };
    }
  };

  const getMatrixCellStyle = (box: number) => {
    if (box >= 4) {
      return 'bg-emerald-200 border-emerald-500 text-emerald-950 font-black hover:bg-emerald-300';
    }
    if (box === 3) {
      return 'bg-blue-100 border-blue-400 text-blue-950 font-bold hover:bg-blue-200';
    }
    if (box === 1 || box === 2) {
      return 'bg-amber-100 border-amber-400 text-amber-950 font-bold hover:bg-amber-200';
    }
    return 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200';
  };

  const getAnswerFormatHint = (card: FractionCard) => {
    switch (card.answerFormat) {
      case 'fraction':
        return 'Ketik pecahan sederhana (misal: 3/8)';
      case 'decimal':
        return 'Ketik angka desimal (misal: 0.375)';
      case 'percent':
        return 'Ketik angka persen (misal: 37.5% atau 37.5)';
      default:
        return 'Ketik bilangan hasil hitungan';
    }
  };

  // Group benchmark rows by group name
  const groupedBenchmarkRows = useMemo(() => {
    const groups: Record<string, typeof BENCHMARK_CONVERSION_ROWS> = {};
    for (const row of BENCHMARK_CONVERSION_ROWS) {
      if (!groups[row.group]) groups[row.group] = [];
      groups[row.group].push(row);
    }
    return Object.entries(groups);
  }, []);

  // Group operation items for Matrix Operation tabs
  const operationGroupsForTab = useMemo(() => {
    if (
      matrixTab === 'konversi' ||
      matrixTab === 'persen-100' ||
      matrixTab === 'bilangan-100'
    ) {
      return [];
    }
    const items = FRACTION_SR_ITEMS.filter((item) => item.category === matrixTab);
    const groups: Record<string, FractionCardItem[]> = {};
    for (const item of items) {
      const groupName = item.matrixGroup || item.subTopic;
      if (!groups[groupName]) groups[groupName] = [];
      groups[groupName].push(item);
    }
    return Object.entries(groups);
  }, [matrixTab]);

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className={`p-2 rounded-xl border-2 cursor-pointer transition-all active:translate-y-0.5 shrink-0 ${
                isCoastal
                  ? 'bg-white border-[#1E293B] text-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
                  : 'bg-white border-[#2D2319] text-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
              }`}
              title="Kembali ke Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <h1
              className={`text-lg sm:text-xl font-black uppercase tracking-tight truncate ${
                isCoastal ? 'text-[#1E293B]' : 'text-[#2D2319]'
              }`}
            >
              Spaced Repetition Pecahan & %
            </h1>
            <p
              className={`text-xs font-semibold truncate ${
                isCoastal ? 'text-[#475569]' : 'text-[#78350F]'
              }`}
            >
              Kelancaran Pecahan, Desimal, Persen & Konversi Cepat
            </p>
          </div>
        </div>

        {/* Audio Toggle */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setSoundEnabled((prev) => !prev)}
            className={`p-2 rounded-xl border-2 transition-all cursor-pointer ${
              soundEnabled
                ? isCoastal
                  ? 'bg-[#D6E2EC] border-[#1E293B] text-[#1E3A5F]'
                  : 'bg-[#CCD5AE] border-[#2D2319] text-[#283618]'
                : 'bg-white border-slate-300 text-slate-400'
            }`}
            title={soundEnabled ? 'Suara Aktif' : 'Suara Mati'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Stats Strip */}
      <div
        className={`grid grid-cols-3 gap-1.5 sm:gap-2 p-2 sm:p-2.5 rounded-2xl border-2 bg-white ${
          isCoastal
            ? 'border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
            : 'border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
        }`}
      >
        <div className="text-center">
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
            Due
          </div>
          <div className="text-sm sm:text-base font-mono tabular-nums font-black text-rose-600">
            {globalStats.dueCount}
          </div>
        </div>
        <div className="text-center border-l border-slate-200">
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
            Belajar
          </div>
          <div className="text-sm sm:text-base font-mono tabular-nums font-black text-amber-600">
            {globalStats.learning}
          </div>
        </div>
        <div className="text-center border-l border-slate-200">
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
            Hafal
          </div>
          <div className="text-sm sm:text-base font-mono tabular-nums font-black text-emerald-700">
            {globalStats.mastered}{' '}
            <span className="text-[10px] text-slate-400">/{globalStats.total}</span>
          </div>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div
        className={`flex items-center p-1 rounded-xl border-2 bg-white ${
          isCoastal ? 'border-[#1E293B]' : 'border-[#2D2319]'
        }`}
      >
        <button
          onClick={() => setMode('numpad')}
          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-black uppercase tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            mode === 'numpad'
              ? isCoastal
                ? 'bg-[#3B6D8C] text-white'
                : 'bg-[#709752] text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
          <span>Ketik Numpad</span>
        </button>

        <button
          onClick={() => setMode('flashcard')}
          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-black uppercase tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            mode === 'flashcard'
              ? isCoastal
                ? 'bg-[#3B6D8C] text-white'
                : 'bg-[#709752] text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" />
          <span>Flashcard</span>
        </button>

        <button
          onClick={() => setMode('matrix')}
          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-black uppercase tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            mode === 'matrix'
              ? isCoastal
                ? 'bg-[#3B6D8C] text-white'
                : 'bg-[#709752] text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Grid className="w-3.5 h-3.5 shrink-0" />
          <span>Matriks Pemahaman</span>
        </button>
      </div>

      {/* Category Filter Strip (Practice Modes Only) */}
      {mode !== 'matrix' && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-black">
            <span className="text-[11px] font-bold text-slate-500 uppercase shrink-0 mr-1">Topik:</span>
            {FRACTION_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-xl border-2 shrink-0 whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? isCoastal
                      ? 'bg-[#D6E2EC] border-[#1E293B] text-[#1E3A5F] shadow-[1px_1px_0px_0px_#1E293B]'
                      : 'bg-[#FAEDCD] border-[#2D2319] text-[#78350F] shadow-[1px_1px_0px_0px_#2D2319]'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat.shortLabel}
              </button>
            ))}
          </div>

          {/* 1-100 Range Filter (Visible when 1%-100% or Bilangan 1-100 is selected) */}
          {(selectedCategory === 'persen-100' || selectedCategory === 'bilangan-100') && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-black">
              <span className="text-[11px] font-bold text-slate-500 uppercase shrink-0 mr-1">Rentang:</span>
              {(
                [
                  { id: '1-10', label: '1–10 (Dasar)' },
                  { id: '11-20', label: '11–20 (Belasan)' },
                  { id: '21-50', label: '21–50 (Menengah)' },
                  { id: '51-100', label: '51–100 (Mahir)' },
                  { id: 'all', label: '1–100 (Semua)' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedRange100(item.id)}
                  className={`px-2.5 py-1 rounded-xl border-2 shrink-0 whitespace-nowrap text-[11px] transition-all cursor-pointer ${
                    selectedRange100 === item.id
                      ? isCoastal
                        ? 'bg-[#3B6D8C] border-[#1E293B] text-white shadow-[1px_1px_0px_0px_#1E293B]'
                        : 'bg-[#709752] border-[#2D2319] text-white shadow-[1px_1px_0px_0px_#2D2319]'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 1 & 2: ACTIVE RECALL (NUMPAD OR FLASHCARD) */}
      {/* ========================================================================= */}
      {mode !== 'matrix' && (
        <div className="space-y-4">
          {currentIndex >= queue.length ? (
            <div
              className={`p-6 sm:p-8 rounded-3xl border-2 bg-white text-center space-y-4 ${
                isCoastal
                  ? 'border-[#1E293B] shadow-[4px_4px_0px_0px_#1E293B]'
                  : 'border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'
              }`}
            >
              <div className="text-4xl">🎯</div>
              <h2
                className={`text-xl sm:text-2xl font-black uppercase ${
                  isCoastal ? 'text-[#1E293B]' : 'text-[#2D2319]'
                }`}
              >
                Sesi Latihan Selesai!
              </h2>
              <p className="text-sm font-semibold text-slate-600 max-w-md mx-auto">
                Seluruh kartu dalam antrean telah ditinjau. Konversi pecahan, desimal, dan persenmu semakin otomatis.
              </p>

              <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto py-2">
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl">
                  <div className="text-xs font-bold text-emerald-800 uppercase">Benar</div>
                  <div className="text-2xl font-mono tabular-nums font-black text-emerald-700">
                    {sessionStats.correctCount}
                  </div>
                </div>
                <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl">
                  <div className="text-xs font-bold text-rose-800 uppercase">Diulang</div>
                  <div className="text-2xl font-mono tabular-nums font-black text-rose-700">
                    {sessionStats.wrongCount}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
                <button
                  onClick={() => initQueue()}
                  className={`w-full sm:w-auto px-5 py-2.5 rounded-xl border-2 font-black text-xs uppercase cursor-pointer transition-all active:translate-y-0.5 ${
                    isCoastal
                      ? 'bg-[#3B6D8C] text-white border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
                      : 'bg-[#709752] text-white border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
                  }`}
                >
                  Lanjut 15 Kartu Baru
                </button>
                <button
                  onClick={() => setMode('matrix')}
                  className={`w-full sm:w-auto px-5 py-2.5 rounded-xl border-2 font-black text-xs uppercase cursor-pointer transition-all active:translate-y-0.5 bg-white ${
                    isCoastal
                      ? 'border-[#1E293B] text-[#1E293B]'
                      : 'border-[#2D2319] text-[#2D2319]'
                  }`}
                >
                  Lihat Matriks Pemahaman
                </button>
              </div>
            </div>
          ) : currentCard ? (
            <div className="space-y-3">
              {/* Progress counter & Box Indicator */}
              <div className="flex items-center justify-between text-xs font-bold px-1 gap-2">
                <span className="text-slate-600 font-mono tabular-nums">
                  Kartu {currentIndex + 1} dari {queue.length} ·{' '}
                  <span className="font-sans text-slate-500">{currentCard.subTopic}</span>
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-bold shrink-0 ${
                    getBoxBadge(currentCard.box).color
                  }`}
                >
                  {getBoxBadge(currentCard.box).label}
                </span>
              </div>

              {/* Central Math Card */}
              <div
                className={`relative p-5 sm:p-8 rounded-3xl border-2 bg-white text-center transition-all ${
                  isCoastal
                    ? 'border-[#1E293B] shadow-[4px_4px_0px_0px_#1E293B]'
                    : 'border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'
                }`}
              >
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                  {currentCard.categoryLabel}
                </div>

                {/* Big Math Expression */}
                <div className="text-3xl sm:text-5xl font-black font-mono tabular-nums tracking-tight text-slate-900 select-none py-2 break-words">
                  {currentCard.questionDisplay}
                </div>

                {/* MODE 1: NUMPAD ACTIVE RECALL */}
                {mode === 'numpad' && (
                  <div className="mt-3 space-y-3">
                    {!isAnswerChecked ? (
                      <>
                        <p className="text-xs font-semibold text-slate-500">
                          {getAnswerFormatHint(currentCard)}
                        </p>
                        <div className="min-h-[56px] flex items-center justify-center">
                          <div
                            className={`w-56 py-1 border-b-4 text-3xl sm:text-4xl font-mono tabular-nums font-black tracking-wider text-center transition-all ${
                              inputVal
                                ? 'border-slate-800 text-slate-900'
                                : 'border-slate-300 text-slate-300'
                            }`}
                          >
                            {inputVal || '?'}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-3">
                        <div
                          className={`p-3 rounded-2xl border-2 flex items-center justify-center gap-2 ${
                            isCorrect
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                              : 'bg-rose-50 border-rose-500 text-rose-900'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                              <span className="text-lg font-black font-mono tabular-nums">
                                BENAR! = {currentCard.targetAnswer}
                              </span>
                            </>
                          ) : (
                            <>
                              <X className="w-6 h-6 text-rose-600 shrink-0" />
                              <span className="text-lg font-black font-mono tabular-nums">
                                JAWABAN: {currentCard.targetAnswer}{' '}
                                <span className="text-xs font-sans text-rose-700">
                                  (kamu ketik: {inputVal})
                                </span>
                              </span>
                            </>
                          )}
                        </div>

                        {/* Mental trick explanation */}
                        <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3 text-left">
                          <div className="flex items-center gap-1.5 text-xs font-black uppercase text-amber-900 mb-1">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>Trik Hitung Cepat:</span>
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-amber-950 leading-relaxed font-mono">
                            {currentCard.trickExplanation}
                          </p>
                        </div>

                        <button
                          onClick={handleProceedAfterCheck}
                          className={`w-full py-3 px-4 rounded-2xl font-black text-sm uppercase tracking-wide border-2 cursor-pointer transition-all active:translate-y-0.5 flex items-center justify-center gap-2 ${
                            isCorrect
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-800 shadow-[2px_2px_0px_0px_#065F46]'
                              : 'bg-slate-800 hover:bg-slate-900 text-white border-slate-950 shadow-[2px_2px_0px_0px_#020617]'
                          }`}
                        >
                          <span>Lanjut Kartu Berikutnya (Enter)</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* MODE 2: FLASHCARD SRS */}
                {mode === 'flashcard' && (
                  <div className="mt-4 space-y-4">
                    {!isFlipped ? (
                      <button
                        onClick={() => setIsFlipped(true)}
                        className={`w-full py-3.5 px-4 rounded-2xl font-black text-sm uppercase tracking-wide border-2 cursor-pointer transition-all active:translate-y-0.5 flex items-center justify-center gap-2 ${
                          isCoastal
                            ? 'bg-[#3B6D8C] text-white border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
                            : 'bg-[#709752] text-white border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
                        }`}
                      >
                        <Eye className="w-4 h-4" />
                        <span>Lihat Jawaban (Spasi)</span>
                      </button>
                    ) : (
                      <div className="space-y-3">
                        <div className="text-3xl sm:text-4xl font-mono tabular-nums font-black text-emerald-700">
                          = {currentCard.targetAnswer}
                        </div>

                        <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3 text-left">
                          <div className="flex items-center gap-1.5 text-xs font-black uppercase text-amber-900 mb-1">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>Trik Hitung Cepat:</span>
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-amber-950 leading-relaxed font-mono">
                            {currentCard.trickExplanation}
                          </p>
                        </div>

                        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                          Seberapa cepat kamu menghitungnya?
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <button
                            onClick={() => handleRate('again')}
                            className="p-2.5 rounded-xl border-2 bg-rose-50 border-rose-400 text-rose-800 hover:bg-rose-100 font-black text-xs uppercase cursor-pointer active:translate-y-0.5 transition-all flex flex-col items-center gap-0.5"
                          >
                            <span>[1] Lupa</span>
                            <span className="text-[10px] text-rose-700 font-mono font-normal">
                              &lt; 10 menit
                            </span>
                          </button>

                          <button
                            onClick={() => handleRate('hard')}
                            className="p-2.5 rounded-xl border-2 bg-orange-50 border-orange-400 text-orange-800 hover:bg-orange-100 font-black text-xs uppercase cursor-pointer active:translate-y-0.5 transition-all flex flex-col items-center gap-0.5"
                          >
                            <span>[2] Sulit</span>
                            <span className="text-[10px] text-orange-700 font-mono font-normal">
                              1 hari
                            </span>
                          </button>

                          <button
                            onClick={() => handleRate('good')}
                            className="p-2.5 rounded-xl border-2 bg-blue-50 border-blue-400 text-blue-800 hover:bg-blue-100 font-black text-xs uppercase cursor-pointer active:translate-y-0.5 transition-all flex flex-col items-center gap-0.5"
                          >
                            <span>[3] Bagus</span>
                            <span className="text-[10px] text-blue-700 font-mono font-normal">
                              3–7 hari
                            </span>
                          </button>

                          <button
                            onClick={() => handleRate('easy')}
                            className="p-2.5 rounded-xl border-2 bg-emerald-50 border-emerald-400 text-emerald-800 hover:bg-emerald-100 font-black text-xs uppercase cursor-pointer active:translate-y-0.5 transition-all flex flex-col items-center gap-0.5"
                          >
                            <span>[4] Mudah</span>
                            <span className="text-[10px] text-emerald-700 font-mono font-normal">
                              14+ hari
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Ergonomic On-Screen Math Keypad (Digits + / + . + %) */}
              {mode === 'numpad' && !isAnswerChecked && (
                <div className="space-y-2 pt-1 max-w-sm mx-auto">
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3].map((num) => (
                      <button
                        key={num}
                        onClick={() => handleKeyPress(num.toString())}
                        className={`h-12 sm:h-14 rounded-2xl border-2 text-2xl font-mono font-bold transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center ${
                          isCoastal
                            ? 'bg-white border-[#1E293B] text-[#1E293B] hover:bg-slate-50 shadow-[2px_2px_0px_0px_#1E293B]'
                            : 'bg-white border-[#2D2319] text-[#2D2319] hover:bg-amber-50 shadow-[2px_2px_0px_0px_#2D2319]'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                    <button
                      onClick={() => handleKeyPress('/')}
                      className={`h-12 sm:h-14 rounded-2xl border-2 text-2xl font-mono font-black transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center ${
                        isCoastal
                          ? 'bg-[#D6E2EC] border-[#1E293B] text-[#1E3A5F] shadow-[2px_2px_0px_0px_#1E293B]'
                          : 'bg-[#FAEDCD] border-[#2D2319] text-[#78350F] shadow-[2px_2px_0px_0px_#2D2319]'
                      }`}
                      title="Garis pecahan (/)"
                    >
                      /
                    </button>

                    {[4, 5, 6].map((num) => (
                      <button
                        key={num}
                        onClick={() => handleKeyPress(num.toString())}
                        className={`h-12 sm:h-14 rounded-2xl border-2 text-2xl font-mono font-bold transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center ${
                          isCoastal
                            ? 'bg-white border-[#1E293B] text-[#1E293B] hover:bg-slate-50 shadow-[2px_2px_0px_0px_#1E293B]'
                            : 'bg-white border-[#2D2319] text-[#2D2319] hover:bg-amber-50 shadow-[2px_2px_0px_0px_#2D2319]'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                    <button
                      onClick={() => handleKeyPress('.')}
                      className={`h-12 sm:h-14 rounded-2xl border-2 text-2xl font-mono font-black transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center ${
                        isCoastal
                          ? 'bg-[#D6E2EC] border-[#1E293B] text-[#1E3A5F] shadow-[2px_2px_0px_0px_#1E293B]'
                          : 'bg-[#FAEDCD] border-[#2D2319] text-[#78350F] shadow-[2px_2px_0px_0px_#2D2319]'
                      }`}
                      title="Titik desimal (.)"
                    >
                      .
                    </button>

                    {[7, 8, 9].map((num) => (
                      <button
                        key={num}
                        onClick={() => handleKeyPress(num.toString())}
                        className={`h-12 sm:h-14 rounded-2xl border-2 text-2xl font-mono font-bold transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center ${
                          isCoastal
                            ? 'bg-white border-[#1E293B] text-[#1E293B] hover:bg-slate-50 shadow-[2px_2px_0px_0px_#1E293B]'
                            : 'bg-white border-[#2D2319] text-[#2D2319] hover:bg-amber-50 shadow-[2px_2px_0px_0px_#2D2319]'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                    <button
                      onClick={() => handleKeyPress('%')}
                      className={`h-12 sm:h-14 rounded-2xl border-2 text-xl font-mono font-black transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center ${
                        isCoastal
                          ? 'bg-[#D6E2EC] border-[#1E293B] text-[#1E3A5F] shadow-[2px_2px_0px_0px_#1E293B]'
                          : 'bg-[#FAEDCD] border-[#2D2319] text-[#78350F] shadow-[2px_2px_0px_0px_#2D2319]'
                      }`}
                      title="Simbol persen (%)"
                    >
                      %
                    </button>

                    <button
                      onClick={() => handleKeyPress('C')}
                      className="h-12 sm:h-14 rounded-2xl border-2 text-base font-mono font-bold bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center shadow-[2px_2px_0px_0px_#CBD5E1]"
                    >
                      C
                    </button>

                    <button
                      onClick={() => handleKeyPress('0')}
                      className={`col-span-2 h-12 sm:h-14 rounded-2xl border-2 text-2xl font-mono font-bold transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center ${
                        isCoastal
                          ? 'bg-white border-[#1E293B] text-[#1E293B] hover:bg-slate-50 shadow-[2px_2px_0px_0px_#1E293B]'
                          : 'bg-white border-[#2D2319] text-[#2D2319] hover:bg-amber-50 shadow-[2px_2px_0px_0px_#2D2319]'
                      }`}
                    >
                      0
                    </button>

                    <button
                      onClick={() => handleKeyPress('DEL')}
                      className="h-12 sm:h-14 rounded-2xl border-2 text-lg font-mono font-bold bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center shadow-[2px_2px_0px_0px_#CBD5E1]"
                      title="Hapus satu karakter"
                    >
                      ⌫
                    </button>
                  </div>

                  {/* Check Button */}
                  <button
                    onClick={handleCheckAnswer}
                    disabled={!inputVal.trim()}
                    className={`w-full h-12 rounded-2xl font-black text-sm uppercase tracking-wide border-2 cursor-pointer transition-all active:translate-y-0.5 flex items-center justify-center gap-2 ${
                      inputVal.trim()
                        ? isCoastal
                          ? 'bg-[#3B6D8C] hover:bg-[#2F5770] text-white border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
                          : 'bg-[#709752] hover:bg-[#5E8044] text-white border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
                        : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                    }`}
                  >
                    <span>Periksa Jawaban</span>
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 3: MATRIKS PEMAHAMAN (CONVERSION MATRIX + OPERATION GRIDS) */}
      {/* ========================================================================= */}
      {mode === 'matrix' && (
        <div
          className={`p-4 sm:p-6 rounded-3xl border-2 bg-white space-y-4 ${
            isCoastal
              ? 'border-[#1E293B] shadow-[4px_4px_0px_0px_#1E293B]'
              : 'border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-slate-900 uppercase flex items-center gap-1.5">
                <Table2 className="w-4 h-4 shrink-0" />
                <span>Matriks Pemahaman Bilangan</span>
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                Pantau penguasaan konversi Pecahan–Desimal–Persen & operasi cepat. Klik sel untuk langsung berlatih.
              </p>
            </div>

            {/* Matrix Sub-tabs */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {(
                [
                  { id: 'konversi', label: 'Patokan' },
                  { id: 'persen-100', label: '1%–100%' },
                  { id: 'bilangan-100', label: 'Bilangan 1–100' },
                  { id: 'operasi-pecahan', label: 'Pecahan' },
                  { id: 'operasi-desimal', label: 'Desimal' },
                  { id: 'operasi-persen', label: 'Persen' },
                ] as const
              ).map((tab) => {
                const stats = calculateFractionMasteryStats(savedCards, tab.id);
                return (
                  <button
                    key={tab.id}
                    onClick={() => setMatrixTab(tab.id)}
                    className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-black uppercase whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      matrixTab === tab.id
                        ? isCoastal
                          ? 'bg-[#3B6D8C] text-white border-[#1E293B]'
                          : 'bg-[#709752] text-white border-[#2D2319]'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}{' '}
                    <span className="font-mono tabular-nums opacity-80">
                      ({stats.mastered}/{stats.total})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Box 0-5 Mastery Legend */}
          <div className="flex items-center gap-3 text-[11px] font-bold text-slate-700 flex-wrap pt-1 pb-1 border-b border-slate-100">
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-slate-100 border border-slate-300 inline-block" />
              Belum (Box 0)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-amber-100 border border-amber-400 inline-block" />
              Mulai (Box 1–2)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-blue-100 border border-blue-400 inline-block" />
              Mantap (Box 3)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-emerald-200 border border-emerald-500 inline-block" />
              Hafal (Box 4–5)
            </span>
          </div>

          {/* MATRIX VIEW A: CONVERSION MATRIX TABLE (FRACTION <-> DECIMAL <-> PERCENT) */}
          {matrixTab === 'konversi' && (
            <div className="space-y-5">
              {groupedBenchmarkRows.map(([groupTitle, rows]) => (
                <div key={groupTitle} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                      {groupTitle}
                    </h3>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500">
                      {rows.length} pecahan patokan
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-200">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
                          <th className="py-2 px-3">Patokan</th>
                          <th className="py-2 px-2 text-center">Pecahan → Desimal</th>
                          <th className="py-2 px-2 text-center">Pecahan → Persen</th>
                          <th className="py-2 px-2 text-center">Balik ke Pecahan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {rows.map((row) => {
                          const decItem = itemById[row.toDecimalId];
                          const pctItem = itemById[row.toPercentId];
                          const fracItem = itemById[row.toFractionId];

                          const decBox = savedCards[row.toDecimalId]?.box ?? 0;
                          const pctBox = savedCards[row.toPercentId]?.box ?? 0;
                          const fracBox = savedCards[row.toFractionId]?.box ?? 0;

                          return (
                            <tr key={row.key} className="hover:bg-slate-50/70">
                              <td className="py-2 px-3 font-mono tabular-nums font-black text-slate-900 whitespace-nowrap">
                                {row.fractionLabel}
                              </td>
                              <td className="py-1.5 px-1.5 text-center">
                                {decItem && (
                                  <button
                                    onClick={() => handleSelectCardFromMatrix(decItem)}
                                    title={`${decItem.questionDisplay} → ${decItem.targetAnswer} (Box ${decBox})`}
                                    className={`w-full py-1.5 px-2 rounded-lg border text-xs font-mono tabular-nums transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 ${getMatrixCellStyle(
                                      decBox
                                    )}`}
                                  >
                                    <span>{row.decimalLabel}</span>
                                    <span className="text-[10px] opacity-75">B{decBox}</span>
                                  </button>
                                )}
                              </td>
                              <td className="py-1.5 px-1.5 text-center">
                                {pctItem && (
                                  <button
                                    onClick={() => handleSelectCardFromMatrix(pctItem)}
                                    title={`${pctItem.questionDisplay} → ${pctItem.targetAnswer} (Box ${pctBox})`}
                                    className={`w-full py-1.5 px-2 rounded-lg border text-xs font-mono tabular-nums transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 ${getMatrixCellStyle(
                                      pctBox
                                    )}`}
                                  >
                                    <span>{row.percentLabel}</span>
                                    <span className="text-[10px] opacity-75">B{pctBox}</span>
                                  </button>
                                )}
                              </td>
                              <td className="py-1.5 px-1.5 text-center">
                                {fracItem && (
                                  <button
                                    onClick={() => handleSelectCardFromMatrix(fracItem)}
                                    title={`${fracItem.questionDisplay} → ${fracItem.targetAnswer} (Box ${fracBox})`}
                                    className={`w-full py-1.5 px-2 rounded-lg border text-xs font-mono tabular-nums transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 ${getMatrixCellStyle(
                                      fracBox
                                    )}`}
                                  >
                                    <span>{row.fractionLabel}</span>
                                    <span className="text-[10px] opacity-75">B{fracBox}</span>
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}

              <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs font-semibold text-slate-600">
                <span>Total {BENCHMARK_CONVERSION_ROWS.length * 3} kartu konversi</span>
                <button
                  onClick={() => handlePracticeCategoryFromMatrix('konversi')}
                  className="text-xs font-black text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Latih Semua Konversi
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* MATRIX VIEW A2: 10x10 MATRIX FOR 1%-100% AND BILANGAN 1-100 */}
          {(matrixTab === 'persen-100' || matrixTab === 'bilangan-100') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-800">
                    {matrixTab === 'persen-100'
                      ? 'Matriks 100 Persen (1% – 100% → Pecahan Sederhana)'
                      : 'Matriks 100 Bilangan (Operasi Hitung Cepat 1 – 100)'}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {matrixTab === 'persen-100'
                      ? 'Klik angka 1–100 untuk melatih konversi persen ke pecahan paling sederhana.'
                      : 'Klik angka 1–100 untuk melatih komplemen 100, kali 0.5/1.5/0.2, serta 15% & 25% dari bilangan.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-10 gap-1 sm:gap-1.5 pt-1">
                {(matrixTab === 'persen-100'
                  ? PERCENT_1_TO_100_CARDS
                  : NUMBER_OPS_1_TO_100_CARDS
                ).map((item) => {
                  const box = savedCards[item.id]?.box ?? 0;
                  const n = item.numberIndex ?? 0;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectCardFromMatrix(item)}
                      title={`${item.questionDisplay} → ${item.targetAnswer} (Box ${box})`}
                      className={`h-8 sm:h-9 rounded-lg border text-xs font-mono tabular-nums transition-all flex items-center justify-center cursor-pointer select-none active:scale-95 ${getMatrixCellStyle(
                        box
                      )}`}
                    >
                      <span className="text-[11px] sm:text-xs leading-none">
                        {matrixTab === 'persen-100' ? `${n}%` : n}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 text-xs font-semibold text-slate-600 flex items-center justify-between border-t border-slate-100">
                <span>
                  {matrixTab === 'persen-100' ? 'Konversi 1%–100%' : 'Operasi Bilangan 1–100'}
                </span>
                <button
                  onClick={() => handlePracticeCategoryFromMatrix(matrixTab)}
                  className="text-xs font-black text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Latih Seluruh 1–100
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* MATRIX VIEW B: OPERATIONS GRID (FRACTION / DECIMAL / PERCENT) */}
          {matrixTab !== 'konversi' &&
            matrixTab !== 'persen-100' &&
            matrixTab !== 'bilangan-100' && (
            <div className="space-y-5">
              {operationGroupsForTab.map(([groupName, items]) => (
                <div key={groupName} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                      {groupName}
                    </h3>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500">
                      {items.length} soal
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {items.map((item) => {
                      const box = savedCards[item.id]?.box ?? 0;
                      const shortExpr = item.questionDisplay.replace(/\s*=\s*\.\.\..*$/, '');

                      return (
                        <button
                          key={item.id}
                          onClick={() => handleSelectCardFromMatrix(item)}
                          title={`${item.questionDisplay} → ${item.targetAnswer} (Box ${box})`}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer active:scale-95 flex flex-col justify-between gap-1 ${getMatrixCellStyle(
                            box
                          )}`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-sans font-bold uppercase opacity-75 truncate">
                              {item.subTopic}
                            </span>
                            <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded bg-white/70 border border-black/10 shrink-0">
                              B{box}
                            </span>
                          </div>
                          <div className="text-sm font-mono tabular-nums font-black">
                            {shortExpr}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs font-semibold text-slate-600">
                <span>Klik kartu mana saja untuk latihan fokus</span>
                <button
                  onClick={() => handlePracticeCategoryFromMatrix(matrixTab)}
                  className="text-xs font-black text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Latih Kategori Ini
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Two-step Inline Reset Progress (no window.confirm) */}
      <div className="text-center pt-2">
        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="text-[11px] font-bold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Progres Pecahan & %</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 bg-rose-50 border border-rose-300 px-3 py-1.5 rounded-xl text-xs font-bold">
            <span className="text-rose-900">Yakin reset semua progres?</span>
            <button
              onClick={handleConfirmReset}
              className="px-2.5 py-0.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
            >
              Ya, Reset
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="px-2.5 py-0.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Batal
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
