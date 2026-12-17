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
  Zap,
  Layers,
  ChevronRight,
  Table2,
  AlertTriangle,
} from 'lucide-react';
import { useHabit } from '../context/HabitContext';
import {
  GeometryCard,
  GeometryCardItem,
  GeometryCardProgress,
  GeometryCategory,
  GeometryReviewRating,
  GeometrySessionStats,
} from '../types';
import {
  FLAT_SHAPE_MATRIX_ROWS,
  GEOMETRY_CATEGORIES,
  GEOMETRY_SR_ITEMS,
  SOLID_SHAPE_MATRIX_ROWS,
} from '../data/geometrySpacedRepetitionData';
import {
  GEOMETRY_STORAGE_KEY,
  buildGeometryCard,
  calculateGeometryMasteryStats,
  checkGeometryNumericAnswer,
  generateGeometryQueue,
  loadSavedGeometryCards,
  rateGeometryCard,
  saveGeometryCards,
} from '../utils/geometrySpacedRepetition';
import { logHabitActivity } from '../utils/activityHistory';
import { GeometryDiagram } from './GeometryDiagram';

interface Props {
  onBack?: () => void;
}

type PracticeMode = 'drill' | 'flashcard' | 'matrix';
type MatrixTab = GeometryCategory;

export const GeometrySpacedRepetition: React.FC<Props> = ({ onBack }) => {
  const { theme, playSuccessSound, triggerCelebration } = useHabit();
  const isCoastal = theme === 'coastal';

  // Persistent storage
  const [savedCards, setSavedCards] = useState<Record<string, Partial<GeometryCardProgress>>>(() =>
    loadSavedGeometryCards()
  );

  // Filters & Mode
  const [selectedCategory, setSelectedCategory] = useState<'all' | GeometryCategory>('all');
  const [mode, setMode] = useState<PracticeMode>('drill');
  const [matrixTab, setMatrixTab] = useState<MatrixTab>('bangun-datar');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);

  // Queue & Current Card
  const [queue, setQueue] = useState<GeometryCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Active Recall States (Choice or Numpad)
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [inputVal, setInputVal] = useState<string>('');
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Flashcard Mode State
  const [isFlipped, setIsFlipped] = useState(false);

  // Session Statistics
  const [sessionStats, setSessionStats] = useState<GeometrySessionStats>({
    reviewedCount: 0,
    correctCount: 0,
    wrongCount: 0,
  });

  // Init Queue
  const initQueue = useCallback(
    (categoryOverride?: 'all' | GeometryCategory) => {
      const cat = categoryOverride ?? selectedCategory;
      const newQueue = generateGeometryQueue(cat, savedCards, 15);
      setQueue(newQueue);
      setCurrentIndex(0);
      setSelectedChoice(null);
      setInputVal('');
      setIsAnswerChecked(false);
      setIsCorrect(null);
      setIsFlipped(false);
    },
    [selectedCategory, savedCards]
  );

  useEffect(() => {
    initQueue();
  }, [selectedCategory]);

  const currentCard = queue[currentIndex] || null;

  // Deterministic per-card shuffled choices when card changes
  const shuffledChoices = useMemo(() => {
    if (!currentCard || !currentCard.choices) return [];
    const arr = [...currentCard.choices];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [currentCard?.id, currentIndex]);

  // Global stats
  const globalStats = useMemo(() => {
    return calculateGeometryMasteryStats(savedCards, 'all');
  }, [savedCards]);

  // Card lookup map
  const itemById = useMemo(() => {
    const map: Record<string, GeometryCardItem> = {};
    for (const item of GEOMETRY_SR_ITEMS) {
      map[item.id] = item;
    }
    return map;
  }, []);

  // Gentle error sound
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
      // ignore
    }
  }, [soundEnabled]);

  // Handle Leitner rating
  const handleRate = useCallback(
    (rating: GeometryReviewRating) => {
      if (!currentCard) return;

      const updatedCard = rateGeometryCard(currentCard, rating);
      const updatedMap: Record<string, Partial<GeometryCardProgress>> = {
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
      saveGeometryCards(updatedMap);

      logHabitActivity({
        habitKey: 'geometri',
        habitLabel: 'Geometri, Pythagoras & Sudut',
        category: 'matematika',
        itemTitle: `${updatedCard.shapeOrTopic}: ${updatedCard.subTopic}`,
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
        setSelectedChoice(null);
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
    [
      currentCard,
      savedCards,
      currentIndex,
      queue.length,
      sessionStats.correctCount,
      triggerCelebration,
    ]
  );

  // Check choice answer
  const handleSelectChoice = useCallback(
    (choice: string) => {
      if (!currentCard || isAnswerChecked) return;
      const correct = choice === currentCard.targetAnswer;
      setSelectedChoice(choice);
      setIsAnswerChecked(true);
      setIsCorrect(correct);

      if (correct) {
        if (soundEnabled) playSuccessSound();
      } else {
        if (soundEnabled) playErrorSound();
      }
    },
    [currentCard, isAnswerChecked, soundEnabled, playSuccessSound, playErrorSound]
  );

  // Check numpad answer
  const handleCheckNumericAnswer = useCallback(() => {
    if (!currentCard || !inputVal.trim() || isAnswerChecked) return;
    const correct = checkGeometryNumericAnswer(inputVal, currentCard);
    setIsAnswerChecked(true);
    setIsCorrect(correct);

    if (correct) {
      if (soundEnabled) playSuccessSound();
    } else {
      if (soundEnabled) playErrorSound();
    }
  }, [currentCard, inputVal, isAnswerChecked, soundEnabled, playSuccessSound, playErrorSound]);

  // Proceed after answer check
  const handleProceedAfterCheck = useCallback(() => {
    if (isCorrect) {
      handleRate('good');
    } else {
      handleRate('again');
    }
  }, [isCorrect, handleRate]);

  // Numpad keypad handler
  const handleNumKeyPress = useCallback(
    (key: string) => {
      if (isAnswerChecked) return;
      if (key === 'C') {
        setInputVal('');
      } else if (key === 'DEL') {
        setInputVal((prev) => prev.slice(0, -1));
      } else {
        setInputVal((prev) => (prev.length < 6 ? prev + key : prev));
      }
    },
    [isAnswerChecked]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (mode === 'matrix' || !currentCard) return;

      if (mode === 'drill') {
        if (currentCard.inputMode === 'numpad' && !isAnswerChecked) {
          if (/^[0-9]$/.test(e.key)) {
            setInputVal((prev) => (prev.length < 6 ? prev + e.key : prev));
            return;
          }
          if (e.key === 'Backspace') {
            setInputVal((prev) => prev.slice(0, -1));
            return;
          }
        }

        if (currentCard.inputMode === 'choice' && !isAnswerChecked) {
          const idx = ['1', '2', '3', '4'].indexOf(e.key);
          if (idx !== -1 && shuffledChoices[idx]) {
            handleSelectChoice(shuffledChoices[idx]);
            return;
          }
        }

        if (e.key === 'Enter') {
          if (currentCard.inputMode === 'numpad' && !isAnswerChecked && inputVal.trim()) {
            handleCheckNumericAnswer();
          } else if (isAnswerChecked) {
            handleProceedAfterCheck();
          }
        }
      } else if (mode === 'flashcard') {
        if ((e.key === ' ' || e.key === 'Enter') && !isFlipped) {
          e.preventDefault();
          setIsFlipped(true);
        } else if (e.key === ' ') {
          e.preventDefault();
          setIsFlipped((prev) => !prev);
        } else if (isFlipped) {
          if (e.key === '1') handleRate('again');
          if (e.key === '2') handleRate('hard');
          if (e.key === '3') handleRate('good');
          if (e.key === '4') handleRate('easy');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    mode,
    currentCard,
    isAnswerChecked,
    inputVal,
    isFlipped,
    shuffledChoices,
    handleSelectChoice,
    handleCheckNumericAnswer,
    handleProceedAfterCheck,
    handleRate,
  ]);

  // Inline 2-step reset handler
  const handleConfirmReset = () => {
    localStorage.removeItem(GEOMETRY_STORAGE_KEY);
    setSavedCards({});
    setConfirmReset(false);
    setSessionStats({ reviewedCount: 0, correctCount: 0, wrongCount: 0 });
    const freshQueue = generateGeometryQueue(selectedCategory, {}, 15);
    setQueue(freshQueue);
    setCurrentIndex(0);
    setSelectedChoice(null);
    setInputVal('');
    setIsAnswerChecked(false);
    setIsCorrect(null);
    setIsFlipped(false);
  };

  // Jump directly to practicing a card from the Matrix
  const handleSelectCardFromMatrix = (item: GeometryCardItem) => {
    const card = buildGeometryCard(item, savedCards);
    setQueue([card]);
    setCurrentIndex(0);
    setSelectedChoice(null);
    setInputVal('');
    setIsAnswerChecked(false);
    setIsCorrect(null);
    setIsFlipped(false);
    setMode('drill');
  };

  // Practice whole category from Matrix
  const handlePracticeCategoryFromMatrix = (category: GeometryCategory) => {
    setSelectedCategory(category);
    initQueue(category);
    setMode('drill');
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

  // Grouped cards for Pythagoras & Sifat Sudut matrix tabs
  const groupedMatrixCards = useMemo(() => {
    if (matrixTab === 'bangun-datar' || matrixTab === 'bangun-ruang') return [];
    const items = GEOMETRY_SR_ITEMS.filter((item) => item.category === matrixTab);
    const groups: Record<string, GeometryCardItem[]> = {};
    for (const item of items) {
      const groupName = item.matrixGroup || item.categoryLabel;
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
              Spaced Repetition Geometri & Sudut
            </h1>
            <p
              className={`text-xs font-semibold truncate ${
                isCoastal ? 'text-[#475569]' : 'text-[#78350F]'
              }`}
            >
              Hafal Rumus Luas, Keliling, Volume, Pythagoras & Sifat Sudut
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
          onClick={() => setMode('drill')}
          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-black uppercase tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            mode === 'drill'
              ? isCoastal
                ? 'bg-[#3B6D8C] text-white'
                : 'bg-[#709752] text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Zap className="w-3.5 h-3.5 shrink-0" />
          <span>Uji Cepat</span>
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
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-black">
          <span className="text-[11px] font-bold text-slate-500 uppercase shrink-0 mr-1">
            Topik:
          </span>
          {GEOMETRY_CATEGORIES.map((cat) => (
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
      )}

      {/* ========================================================================= */}
      {/* MODE 1 & 2: ACTIVE RECALL (UJI CEPAT OR FLASHCARD) */}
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
              <div className="text-4xl">📐</div>
              <h2
                className={`text-xl sm:text-2xl font-black uppercase ${
                  isCoastal ? 'text-[#1E293B]' : 'text-[#2D2319]'
                }`}
              >
                Sesi Latihan Selesai!
              </h2>
              <p className="text-sm font-semibold text-slate-600 max-w-md mx-auto">
                Seluruh rumus geometri, tripel Pythagoras, dan sifat sudut pada antrean ini telah selesai ditinjau.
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
              {/* Progress Counter & Box Level */}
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

              {/* Central Geometry Card */}
              <div
                className={`relative p-5 sm:p-7 rounded-3xl border-2 bg-white text-center transition-all ${
                  isCoastal
                    ? 'border-[#1E293B] shadow-[4px_4px_0px_0px_#1E293B]'
                    : 'border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'
                }`}
              >
                <div className="text-[11px] font-bold text-slate-500 mb-2">
                  {currentCard.categoryLabel} · {currentCard.shapeOrTopic}
                </div>

                {/* Crisp Inline SVG Blueprint Diagram */}
                <div className="py-1">
                  <GeometryDiagram
                    type={currentCard.diagramType}
                    isCoastal={isCoastal}
                    revealed={mode === 'drill' ? isAnswerChecked : isFlipped}
                  />
                </div>

                {/* Question Prompt */}
                <h2 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 py-2 max-w-xl mx-auto leading-snug">
                  {currentCard.promptQuestion}
                </h2>

                {/* ======================================================= */}
                {/* MODE 1: UJI CEPAT (CHOICE FOR FORMULAS / NUMPAD FOR NUM) */}
                {/* ======================================================= */}
                {mode === 'drill' && (
                  <div className="mt-3 space-y-3">
                    {currentCard.inputMode === 'choice' ? (
                      /* 4-Choice Precision Recall */
                      !isAnswerChecked ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-left">
                          {shuffledChoices.map((choice, idx) => (
                            <button
                              key={choice}
                              onClick={() => handleSelectChoice(choice)}
                              className={`p-3.5 rounded-2xl border-2 text-sm sm:text-base font-mono font-bold transition-all cursor-pointer active:scale-[0.98] flex items-center gap-2.5 ${
                                isCoastal
                                  ? 'bg-white border-slate-300 hover:border-[#1E293B] hover:bg-[#F2F6FA] text-slate-900'
                                  : 'bg-white border-slate-300 hover:border-[#2D2319] hover:bg-[#FFFDF5] text-slate-900'
                              }`}
                            >
                              <span
                                className={`w-6 h-6 rounded-lg border text-xs font-mono font-black flex items-center justify-center shrink-0 ${
                                  isCoastal
                                    ? 'bg-[#E8EFF4] border-[#1E293B] text-[#1E3A5F]'
                                    : 'bg-[#FEFAE0] border-[#2D2319] text-[#78350F]'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <span className="break-words">{choice}</span>
                            </button>
                          ))}
                        </div>
                      ) : null
                    ) : (
                      /* Numpad Input Display for Numeric Questions */
                      !isAnswerChecked ? (
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-slate-500">
                            Ketik angka jawabannya (tanpa satuan derajat)
                          </p>
                          <div className="min-h-[56px] flex items-center justify-center">
                            <div
                              className={`w-48 py-1 border-b-4 text-4xl font-mono tabular-nums font-black tracking-widest text-center transition-all ${
                                inputVal
                                  ? 'border-slate-800 text-slate-900'
                                  : 'border-slate-300 text-slate-300'
                              }`}
                            >
                              {inputVal || '?'}
                            </div>
                          </div>
                        </div>
                      ) : null
                    )}

                    {/* Checked Feedback Block */}
                    {isAnswerChecked && (
                      <div className="space-y-3 animate-fadeIn">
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
                              <span className="text-base sm:text-lg font-black font-mono">
                                BENAR! {currentCard.targetAnswer}
                              </span>
                            </>
                          ) : (
                            <>
                              <X className="w-6 h-6 text-rose-600 shrink-0" />
                              <span className="text-sm sm:text-base font-black font-mono">
                                JAWABAN: {currentCard.targetAnswer}
                                {selectedChoice ? '' : ` (ketik: ${inputVal})`}
                              </span>
                            </>
                          )}
                        </div>

                        {/* Formula & Memory Trick */}
                        <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3.5 text-left space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-black uppercase text-amber-900">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>Rumus & Trik Hafal:</span>
                          </div>
                          <div className="text-sm font-mono font-black text-slate-900 bg-white/90 px-2.5 py-1.5 rounded-lg border border-amber-200">
                            {currentCard.formulaDisplay}
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-amber-950 leading-relaxed">
                            {currentCard.trickExplanation}
                          </p>
                          {currentCard.commonMistake && (
                            <div className="flex items-start gap-1.5 text-xs font-semibold text-rose-800 pt-1">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600" />
                              <span>{currentCard.commonMistake}</span>
                            </div>
                          )}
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

                {/* ======================================================= */}
                {/* MODE 2: FLASHCARD SRS */}
                {/* ======================================================= */}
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
                        <span>Lihat Rumus & Jawaban (Spasi)</span>
                      </button>
                    ) : (
                      <div className="space-y-3 animate-fadeIn">
                        <div className="text-xl sm:text-2xl font-mono font-black text-emerald-700 bg-emerald-50 border border-emerald-300 rounded-2xl py-2.5 px-4">
                          {currentCard.formulaDisplay}
                        </div>

                        <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3.5 text-left space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-black uppercase text-amber-900">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>Logika & Trik Hafal:</span>
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-amber-950 leading-relaxed">
                            {currentCard.trickExplanation}
                          </p>
                          {currentCard.commonMistake && (
                            <div className="flex items-start gap-1.5 text-xs font-semibold text-rose-800 pt-1">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600" />
                              <span>{currentCard.commonMistake}</span>
                            </div>
                          )}
                        </div>

                        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                          Seberapa hafal rumus ini di luar kepala?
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

              {/* Ergonomic On-Screen Numpad when currentCard.inputMode === 'numpad' */}
              {mode === 'drill' && currentCard.inputMode === 'numpad' && !isAnswerChecked && (
                <div className="space-y-2 pt-1 max-w-sm mx-auto">
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                      <button
                        key={num}
                        onClick={() => handleNumKeyPress(num.toString())}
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
                      onClick={() => handleNumKeyPress('C')}
                      className="h-12 sm:h-14 rounded-2xl border-2 text-lg font-mono font-bold bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center shadow-[2px_2px_0px_0px_#CBD5E1]"
                    >
                      C
                    </button>

                    <button
                      onClick={() => handleNumKeyPress('0')}
                      className={`h-12 sm:h-14 rounded-2xl border-2 text-2xl font-mono font-bold transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center ${
                        isCoastal
                          ? 'bg-white border-[#1E293B] text-[#1E293B] hover:bg-slate-50 shadow-[2px_2px_0px_0px_#1E293B]'
                          : 'bg-white border-[#2D2319] text-[#2D2319] hover:bg-amber-50 shadow-[2px_2px_0px_0px_#2D2319]'
                      }`}
                    >
                      0
                    </button>

                    <button
                      onClick={() => handleNumKeyPress('DEL')}
                      className="h-12 sm:h-14 rounded-2xl border-2 text-lg font-mono font-bold bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center shadow-[2px_2px_0px_0px_#CBD5E1]"
                    >
                      ⌫
                    </button>
                  </div>

                  <button
                    onClick={handleCheckNumericAnswer}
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
      {/* MODE 3: MATRIKS PEMAHAMAN GEOMETRI, PYTHAGORAS & SUDUT */}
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
                <span>Matriks Pemahaman Geometri</span>
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                Pantau penguasaan rumus luas, keliling, volume, Pythagoras & sifat sudut. Klik sel untuk langsung berlatih.
              </p>
            </div>

            {/* Matrix Sub-tabs */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {(
                [
                  { id: 'bangun-datar', label: 'Bangun Datar' },
                  { id: 'bangun-ruang', label: 'Bangun Ruang' },
                  { id: 'pythagoras', label: 'Pythagoras' },
                  { id: 'sifat-sudut', label: 'Sifat Sudut' },
                ] as const
              ).map((tab) => {
                const stats = calculateGeometryMasteryStats(savedCards, tab.id);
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

          {/* MATRIX VIEW 1: BANGUN DATAR TABLE (Bangun × [Luas | Keliling | Khusus]) */}
          {matrixTab === 'bangun-datar' && (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 px-3">Bangun Datar</th>
                      <th className="py-2.5 px-2 text-center">Luas (L)</th>
                      <th className="py-2.5 px-2 text-center">Keliling (K)</th>
                      <th className="py-2.5 px-2 text-center">Khusus / Diagonal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {FLAT_SHAPE_MATRIX_ROWS.map((row) => {
                      const luasItem = itemById[row.luasId];
                      const kelItem = itemById[row.kelilingId];
                      const khususItem = row.khususId ? itemById[row.khususId] : undefined;

                      const luasBox = savedCards[row.luasId]?.box ?? 0;
                      const kelBox = savedCards[row.kelilingId]?.box ?? 0;
                      const khususBox = row.khususId ? savedCards[row.khususId]?.box ?? 0 : 0;

                      return (
                        <tr key={row.shapeName} className="hover:bg-slate-50/70">
                          <td className="py-2 px-3 whitespace-nowrap">
                            <div className="font-black text-slate-900">{row.shapeName}</div>
                            <div className="text-[10px] font-mono text-slate-500">
                              {row.variablesLabel}
                            </div>
                          </td>
                          <td className="py-1.5 px-1.5 text-center">
                            {luasItem && (
                              <button
                                onClick={() => handleSelectCardFromMatrix(luasItem)}
                                title={`${luasItem.subTopic}: ${luasItem.formulaDisplay} (Box ${luasBox})`}
                                className={`w-full py-1.5 px-2 rounded-lg border text-xs font-mono tabular-nums transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 ${getMatrixCellStyle(
                                  luasBox
                                )}`}
                              >
                                <span className="truncate">{row.luasShort}</span>
                                <span className="text-[10px] opacity-75 shrink-0">B{luasBox}</span>
                              </button>
                            )}
                          </td>
                          <td className="py-1.5 px-1.5 text-center">
                            {kelItem && (
                              <button
                                onClick={() => handleSelectCardFromMatrix(kelItem)}
                                title={`${kelItem.subTopic}: ${kelItem.formulaDisplay} (Box ${kelBox})`}
                                className={`w-full py-1.5 px-2 rounded-lg border text-xs font-mono tabular-nums transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 ${getMatrixCellStyle(
                                  kelBox
                                )}`}
                              >
                                <span className="truncate">{row.kelilingShort}</span>
                                <span className="text-[10px] opacity-75 shrink-0">B{kelBox}</span>
                              </button>
                            )}
                          </td>
                          <td className="py-1.5 px-1.5 text-center">
                            {khususItem ? (
                              <button
                                onClick={() => handleSelectCardFromMatrix(khususItem)}
                                title={`${khususItem.subTopic}: ${khususItem.formulaDisplay} (Box ${khususBox})`}
                                className={`w-full py-1.5 px-2 rounded-lg border text-xs font-mono tabular-nums transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 ${getMatrixCellStyle(
                                  khususBox
                                )}`}
                              >
                                <span className="truncate">{row.khususShort}</span>
                                <span className="text-[10px] opacity-75 shrink-0">B{khususBox}</span>
                              </button>
                            ) : (
                              <span className="text-slate-300 font-mono">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs font-semibold text-slate-600">
                <span>8 Bangun Datar · Luas, Keliling & Properti</span>
                <button
                  onClick={() => handlePracticeCategoryFromMatrix('bangun-datar')}
                  className="text-xs font-black text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Latih Semua Bangun Datar
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* MATRIX VIEW 2: BANGUN RUANG TABLE (Bangun × [Volume | Luas Permukaan | Khusus]) */}
          {matrixTab === 'bangun-ruang' && (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 px-3">Bangun Ruang</th>
                      <th className="py-2.5 px-2 text-center">Volume (V)</th>
                      <th className="py-2.5 px-2 text-center">Luas Permukaan</th>
                      <th className="py-2.5 px-2 text-center">Selimut / Khusus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {SOLID_SHAPE_MATRIX_ROWS.map((row) => {
                      const volItem = itemById[row.volumeId];
                      const surfItem = itemById[row.surfaceId];
                      const khususItem = row.khususId ? itemById[row.khususId] : undefined;

                      const volBox = savedCards[row.volumeId]?.box ?? 0;
                      const surfBox = savedCards[row.surfaceId]?.box ?? 0;
                      const khususBox = row.khususId ? savedCards[row.khususId]?.box ?? 0 : 0;

                      return (
                        <tr key={row.shapeName} className="hover:bg-slate-50/70">
                          <td className="py-2 px-3 whitespace-nowrap">
                            <div className="font-black text-slate-900">{row.shapeName}</div>
                            <div className="text-[10px] font-mono text-slate-500">
                              {row.variablesLabel}
                            </div>
                          </td>
                          <td className="py-1.5 px-1.5 text-center">
                            {volItem && (
                              <button
                                onClick={() => handleSelectCardFromMatrix(volItem)}
                                title={`${volItem.subTopic}: ${volItem.formulaDisplay} (Box ${volBox})`}
                                className={`w-full py-1.5 px-2 rounded-lg border text-xs font-mono tabular-nums transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 ${getMatrixCellStyle(
                                  volBox
                                )}`}
                              >
                                <span className="truncate">{row.volumeShort}</span>
                                <span className="text-[10px] opacity-75 shrink-0">B{volBox}</span>
                              </button>
                            )}
                          </td>
                          <td className="py-1.5 px-1.5 text-center">
                            {surfItem && (
                              <button
                                onClick={() => handleSelectCardFromMatrix(surfItem)}
                                title={`${surfItem.subTopic}: ${surfItem.formulaDisplay} (Box ${surfBox})`}
                                className={`w-full py-1.5 px-2 rounded-lg border text-xs font-mono tabular-nums transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 ${getMatrixCellStyle(
                                  surfBox
                                )}`}
                              >
                                <span className="truncate">{row.surfaceShort}</span>
                                <span className="text-[10px] opacity-75 shrink-0">B{surfBox}</span>
                              </button>
                            )}
                          </td>
                          <td className="py-1.5 px-1.5 text-center">
                            {khususItem ? (
                              <button
                                onClick={() => handleSelectCardFromMatrix(khususItem)}
                                title={`${khususItem.subTopic}: ${khususItem.formulaDisplay} (Box ${khususBox})`}
                                className={`w-full py-1.5 px-2 rounded-lg border text-xs font-mono tabular-nums transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 ${getMatrixCellStyle(
                                  khususBox
                                )}`}
                              >
                                <span className="truncate">{row.khususShort}</span>
                                <span className="text-[10px] opacity-75 shrink-0">B{khususBox}</span>
                              </button>
                            ) : (
                              <span className="text-slate-300 font-mono">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs font-semibold text-slate-600">
                <span>7 Bangun Ruang · Volume, Permukaan & Selimut</span>
                <button
                  onClick={() => handlePracticeCategoryFromMatrix('bangun-ruang')}
                  className="text-xs font-black text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Latih Semua Bangun Ruang
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* MATRIX VIEW 3 & 4: PYTHAGORAS & SIFAT SUDUT GRIDS */}
          {(matrixTab === 'pythagoras' || matrixTab === 'sifat-sudut') && (
            <div className="space-y-5">
              {groupedMatrixCards.map(([groupName, items]) => (
                <div key={groupName} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                      {groupName}
                    </h3>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500">
                      {items.length} kartu
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {items.map((item) => {
                      const box = savedCards[item.id]?.box ?? 0;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleSelectCardFromMatrix(item)}
                          title={`${item.shapeOrTopic}: ${item.formulaDisplay} (Box ${box})`}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer active:scale-[0.98] flex flex-col justify-between gap-1.5 ${getMatrixCellStyle(
                            box
                          )}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-sans font-black truncate">
                              {item.shapeOrTopic}
                            </span>
                            <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded bg-white/80 border border-black/10 shrink-0">
                              B{box}
                            </span>
                          </div>
                          <div className="text-xs font-mono tabular-nums font-bold opacity-90 truncate">
                            {item.targetAnswer}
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

      {/* Two-step Inline Reset Progress */}
      <div className="text-center pt-2">
        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="text-[11px] font-bold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Progres Geometri & Sudut</span>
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
