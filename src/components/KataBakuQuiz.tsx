import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  RotateCcw,
  Check,
  X,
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
  Search,
  BookOpen,
  ExternalLink,
  Keyboard,
  MousePointerClick,
} from 'lucide-react';
import { useHabit } from '../context/HabitContext';
import {
  KataBakuCardProgress,
  KataBakuItem,
  KataBakuMacroCategory,
  KataBakuReviewRating,
  KataBakuSRCard,
  KataBakuSessionStats,
} from '../types';
import { KATA_BAKU_LIST } from '../data/kataBakuData';
import {
  KATA_BAKU_MACRO_CATEGORIES,
  KATA_BAKU_STORAGE_KEY,
  buildKataBakuCard,
  calculateKataBakuMasteryStats,
  checkKataBakuTypingAnswer,
  classifyKataBakuMacroCategory,
  generateKataBakuQueue,
  loadSavedKataBakuCards,
  rateKataBakuCard,
  saveKataBakuCards,
} from '../utils/kataBakuSpacedRepetition';
import { logHabitActivity } from '../utils/activityHistory';

interface Props {
  onBack?: () => void;
}

type PracticeMode = 'drill' | 'flashcard' | 'matrix';
type DrillInputMode = 'choice' | 'type';

export const KataBakuQuiz: React.FC<Props> = ({ onBack }) => {
  const { theme, playSuccessSound, triggerCelebration } = useHabit();
  const isCoastal = theme === 'coastal';

  // Persistent storage
  const [savedCards, setSavedCards] = useState<Record<string, Partial<KataBakuCardProgress>>>(() =>
    loadSavedKataBakuCards()
  );

  // Filters & Mode
  const [selectedCategory, setSelectedCategory] = useState<'all' | KataBakuMacroCategory>('all');
  const [mode, setMode] = useState<PracticeMode>('drill');
  const [drillInputMode, setDrillInputMode] = useState<DrillInputMode>('choice');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);

  // Matrix Filters
  const [matrixCategory, setMatrixCategory] = useState<'all' | KataBakuMacroCategory>('all');
  const [matrixSearch, setMatrixSearch] = useState('');

  // Queue & Current Card
  const [queue, setQueue] = useState<KataBakuSRCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Active Recall States
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedInput, setTypedInput] = useState('');
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Flashcard Mode State
  const [isFlipped, setIsFlipped] = useState(false);

  // Session Statistics
  const [sessionStats, setSessionStats] = useState<KataBakuSessionStats>({
    reviewedCount: 0,
    correctCount: 0,
    wrongCount: 0,
  });

  // Init Queue
  const initQueue = useCallback(
    (categoryOverride?: 'all' | KataBakuMacroCategory) => {
      const cat = categoryOverride ?? selectedCategory;
      const newQueue = generateKataBakuQueue(cat, savedCards, 20);
      setQueue(newQueue);
      setCurrentIndex(0);
      setSelectedOption(null);
      setTypedInput('');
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

  // Deterministic per-card A/B placement for Choice Drill
  const choiceOptions = useMemo(() => {
    if (!currentCard) return [];
    const isBakuFirst = Math.random() > 0.5;
    return isBakuFirst
      ? [currentCard.baku, currentCard.tidakBaku]
      : [currentCard.tidakBaku, currentCard.baku];
  }, [currentCard?.id, currentIndex]);

  // Global stats
  const globalStats = useMemo(() => {
    return calculateKataBakuMasteryStats(savedCards, 'all');
  }, [savedCards]);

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
      // ignore audio context failures
    }
  }, [soundEnabled]);

  // Handle Leitner rating
  const handleRate = useCallback(
    (rating: KataBakuReviewRating) => {
      if (!currentCard) return;

      const updatedCard = rateKataBakuCard(currentCard, rating);
      const updatedMap: Record<string, Partial<KataBakuCardProgress>> = {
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
      saveKataBakuCards(updatedMap);

      const isSuccessRating = rating === 'good' || rating === 'easy';
      logHabitActivity({
        habitKey: 'kata-baku',
        habitLabel: 'Kata Baku KBBI',
        category: 'bahasa',
        itemTitle: `${updatedCard.baku} (vs ${updatedCard.tidakBaku})`,
        detailText: `${updatedCard.category} · Box ${updatedCard.box}`,
        rating,
        isCorrect: isSuccessRating,
        quizCountDelta: 1,
        vocabCountDelta: 1,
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
        setSelectedOption(null);
        setTypedInput('');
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
      const correct = choice === currentCard.baku;
      setSelectedOption(choice);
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

  // Check typed answer
  const handleCheckTypedAnswer = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!currentCard || !typedInput.trim() || isAnswerChecked) return;
      const correct = checkKataBakuTypingAnswer(typedInput, currentCard);
      setIsAnswerChecked(true);
      setIsCorrect(correct);

      if (correct) {
        if (soundEnabled) playSuccessSound();
      } else {
        if (soundEnabled) playErrorSound();
      }
    },
    [currentCard, typedInput, isAnswerChecked, soundEnabled, playSuccessSound, playErrorSound]
  );

  // Proceed after answer check
  const handleProceedAfterCheck = useCallback(() => {
    if (isCorrect) {
      handleRate('good');
    } else {
      handleRate('again');
    }
  }, [isCorrect, handleRate]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (mode === 'matrix' || !currentCard) return;

      const targetTag = (e.target as HTMLElement)?.tagName;
      const isTypingInInput = targetTag === 'INPUT' || targetTag === 'TEXTAREA';

      if (mode === 'drill') {
        if (drillInputMode === 'choice' && !isAnswerChecked && !isTypingInInput) {
          if ((e.key === '1' || e.key.toLowerCase() === 'a') && choiceOptions[0]) {
            e.preventDefault();
            handleSelectChoice(choiceOptions[0]);
            return;
          }
          if ((e.key === '2' || e.key.toLowerCase() === 'b') && choiceOptions[1]) {
            e.preventDefault();
            handleSelectChoice(choiceOptions[1]);
            return;
          }
        }

        if (e.key === 'Enter' && isAnswerChecked) {
          e.preventDefault();
          handleProceedAfterCheck();
        }
      } else if (mode === 'flashcard' && !isTypingInInput) {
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
    drillInputMode,
    currentCard,
    isAnswerChecked,
    isFlipped,
    choiceOptions,
    handleSelectChoice,
    handleProceedAfterCheck,
    handleRate,
  ]);

  // Inline 2-step reset handler
  const handleConfirmReset = () => {
    localStorage.removeItem(KATA_BAKU_STORAGE_KEY);
    setSavedCards({});
    setConfirmReset(false);
    setSessionStats({ reviewedCount: 0, correctCount: 0, wrongCount: 0 });
    const freshQueue = generateKataBakuQueue(selectedCategory, {}, 20);
    setQueue(freshQueue);
    setCurrentIndex(0);
    setSelectedOption(null);
    setTypedInput('');
    setIsAnswerChecked(false);
    setIsCorrect(null);
    setIsFlipped(false);
  };

  // Jump directly to practicing a card from the Matrix
  const handleSelectCardFromMatrix = (item: KataBakuItem) => {
    const card = buildKataBakuCard(item, savedCards);
    setQueue([card]);
    setCurrentIndex(0);
    setSelectedOption(null);
    setTypedInput('');
    setIsAnswerChecked(false);
    setIsCorrect(null);
    setIsFlipped(false);
    setMode('drill');
  };

  // Practice whole macro-category from Matrix
  const handlePracticeCategoryFromMatrix = (category: 'all' | KataBakuMacroCategory) => {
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

  // Filtered matrix items
  const matrixItems = useMemo(() => {
    const q = matrixSearch.trim().toLowerCase();
    return KATA_BAKU_LIST.filter((item) => {
      const macro = classifyKataBakuMacroCategory(item.category);
      if (matrixCategory !== 'all' && macro.id !== matrixCategory) return false;
      if (q) {
        return (
          item.baku.toLowerCase().includes(q) ||
          item.tidakBaku.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [matrixCategory, matrixSearch]);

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
              Spaced Repetition Kata Baku
            </h1>
            <p
              className={`text-xs font-semibold truncate ${
                isCoastal ? 'text-[#475569]' : 'text-[#78350F]'
              }`}
            >
              Hafal Di Luar Kepala {KATA_BAKU_LIST.length} Ejaan Baku KBBI &amp; PUEBI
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

      {/* Category Filter Strip & Drill Input Mode Toggle (Practice Modes Only) */}
      {mode !== 'matrix' && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-black">
            <span className="text-[11px] font-bold text-slate-500 uppercase shrink-0 mr-1">
              Kaidah:
            </span>
            {KATA_BAKU_MACRO_CATEGORIES.map((cat) => (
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

          {mode === 'drill' && (
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase">
                Gaya Uji Cepat:
              </span>
              <div className="flex items-center gap-1 bg-white p-0.5 rounded-xl border border-slate-300">
                <button
                  onClick={() => {
                    setDrillInputMode('choice');
                    setSelectedOption(null);
                    setTypedInput('');
                    setIsAnswerChecked(false);
                    setIsCorrect(null);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
                    drillInputMode === 'choice'
                      ? isCoastal
                        ? 'bg-[#3B6D8C] text-white'
                        : 'bg-[#709752] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <MousePointerClick className="w-3 h-3" />
                  <span>Pilih (A / B)</span>
                </button>
                <button
                  onClick={() => {
                    setDrillInputMode('type');
                    setSelectedOption(null);
                    setTypedInput('');
                    setIsAnswerChecked(false);
                    setIsCorrect(null);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
                    drillInputMode === 'type'
                      ? isCoastal
                        ? 'bg-[#3B6D8C] text-white'
                        : 'bg-[#709752] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Keyboard className="w-3 h-3" />
                  <span>Ketik Ejaan</span>
                </button>
              </div>
            </div>
          )}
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
              <div className="text-4xl">✍️</div>
              <h2
                className={`text-xl sm:text-2xl font-black uppercase ${
                  isCoastal ? 'text-[#1E293B]' : 'text-[#2D2319]'
                }`}
              >
                Sesi Latihan Selesai!
              </h2>
              <p className="text-sm font-semibold text-slate-600 max-w-md mx-auto">
                Seluruh kosakata baku KBBI pada antrean ini telah selesai ditinjau dan dijadwalkan ulang.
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
                  Lanjut 20 Kartu Baru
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
                  <span className="font-sans text-slate-500">{currentCard.macroLabel}</span>
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-bold shrink-0 ${
                    getBoxBadge(currentCard.box).color
                  }`}
                >
                  {getBoxBadge(currentCard.box).label}
                </span>
              </div>

              {/* Central Kata Baku Card */}
              <div
                className={`relative p-5 sm:p-7 rounded-3xl border-2 bg-white text-center transition-all ${
                  isCoastal
                    ? 'border-[#1E293B] shadow-[4px_4px_0px_0px_#1E293B]'
                    : 'border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'
                }`}
              >
                <div className="text-[11px] font-bold text-slate-500 mb-2">
                  {currentCard.category}
                </div>

                {/* ======================================================= */}
                {/* MODE 1: UJI CEPAT (CHOICE OR TYPING)                    */}
                {/* ======================================================= */}
                {mode === 'drill' && (
                  <div className="space-y-4">
                    {drillInputMode === 'choice' ? (
                      <>
                        <div className="py-2 space-y-1">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            Pilih Bentuk Baku KBBI
                          </p>
                          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                            Mana penulisan yang baku?
                          </h2>
                        </div>

                        {!isAnswerChecked && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto pt-1">
                            {choiceOptions.map((option, idx) => (
                              <button
                                key={`${currentCard.id}-${option}`}
                                onClick={() => handleSelectChoice(option)}
                                className={`p-4 sm:p-5 rounded-2xl border-2 text-lg sm:text-xl font-black tracking-tight transition-all cursor-pointer active:scale-[0.98] flex items-center gap-3 text-left ${
                                  isCoastal
                                    ? 'bg-white border-slate-300 hover:border-[#1E293B] hover:bg-[#F2F6FA] text-slate-900'
                                    : 'bg-white border-slate-300 hover:border-[#2D2319] hover:bg-[#FFFDF5] text-slate-900'
                                }`}
                              >
                                <span
                                  className={`w-7 h-7 rounded-lg border text-xs font-mono font-black flex items-center justify-center shrink-0 ${
                                    isCoastal
                                      ? 'bg-[#E8EFF4] border-[#1E293B] text-[#1E3A5F]'
                                      : 'bg-[#FEFAE0] border-[#2D2319] text-[#78350F]'
                                  }`}
                                >
                                  {idx === 0 ? 'A' : 'B'}
                                </span>
                                <span className="break-words">{option}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="py-2 space-y-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
                            Bentuk Tidak Baku (Perbaiki Ejaannya)
                          </p>
                          <div className="inline-block px-5 py-2.5 rounded-2xl bg-rose-50 border-2 border-rose-200">
                            <span className="text-2xl sm:text-3xl font-black text-rose-700 line-through decoration-2">
                              {currentCard.tidakBaku}
                            </span>
                          </div>
                        </div>

                        {!isAnswerChecked && (
                          <form
                            onSubmit={handleCheckTypedAnswer}
                            className="max-w-md mx-auto space-y-3 pt-1"
                          >
                            <input
                              type="text"
                              autoFocus
                              value={typedInput}
                              onChange={(e) => setTypedInput(e.target.value)}
                              placeholder="Ketik bentuk baku yang benar..."
                              className={`w-full px-4 py-3 rounded-2xl border-2 text-center text-lg sm:text-xl font-black focus:outline-none ${
                                isCoastal
                                  ? 'border-[#1E293B] bg-[#F8FAFC] text-slate-900 focus:bg-white'
                                  : 'border-[#2D2319] bg-[#FAF6EE] text-[#2D2319] focus:bg-white'
                              }`}
                            />
                            <button
                              type="submit"
                              disabled={!typedInput.trim()}
                              className={`w-full py-3 rounded-2xl border-2 font-black text-xs sm:text-sm uppercase transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                                isCoastal
                                  ? 'bg-[#3B6D8C] text-white border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
                                  : 'bg-[#709752] text-white border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
                              }`}
                            >
                              Cek Ejaan (Enter)
                            </button>
                          </form>
                        )}
                      </>
                    )}

                    {/* Checked Feedback Block */}
                    {isAnswerChecked && (
                      <div className="space-y-3 animate-fadeIn text-left">
                        <div
                          className={`p-3 rounded-2xl border-2 flex items-center justify-center gap-2 ${
                            isCorrect
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                              : 'bg-rose-50 border-rose-500 text-rose-900'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                          ) : (
                            <X className="w-5 h-5 text-rose-600 shrink-0" />
                          )}
                          <span className="font-black text-sm">
                            {isCorrect
                              ? 'Tepat! Bentuk bakunya benar.'
                              : `Kurang tepat${
                                  drillInputMode === 'choice' && selectedOption
                                    ? ` (kamu memilih "${selectedOption}")`
                                    : drillInputMode === 'type' && typedInput
                                      ? ` (ketikanmu: "${typedInput}")`
                                      : ''
                                }.`}
                          </span>
                        </div>

                        <div
                          className={`p-4 rounded-2xl border text-left space-y-2 ${
                            isCoastal
                              ? 'bg-[#F8FAFC] border-slate-300'
                              : 'bg-[#FEFAE0]/60 border-[#E2D9C8]'
                          }`}
                        >
                          <div className="flex items-baseline justify-between flex-wrap gap-2">
                            <div>
                              <span className="text-[11px] font-bold uppercase text-emerald-700 block">
                                Bentuk Baku Resmi
                              </span>
                              <span className="text-xl sm:text-2xl font-black text-emerald-800">
                                {currentCard.baku}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-[11px] font-bold uppercase text-rose-600 block">
                                Tidak Baku
                              </span>
                              <span className="text-base font-bold text-rose-600 line-through">
                                {currentCard.tidakBaku}
                              </span>
                            </div>
                          </div>

                          <p className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed bg-white/80 p-3 rounded-xl border border-slate-200">
                            {currentCard.explanation}
                          </p>

                          {currentCard.exampleSentence && (
                            <p className="text-xs italic text-slate-600">
                              Contoh: &ldquo;{currentCard.exampleSentence}&rdquo;
                            </p>
                          )}
                        </div>

                        <button
                          onClick={handleProceedAfterCheck}
                          className={`w-full py-3 rounded-2xl border-2 font-black text-xs sm:text-sm uppercase flex items-center justify-center gap-2 cursor-pointer transition-all active:translate-y-0.5 ${
                            isCoastal
                              ? 'bg-[#3B6D8C] text-white border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
                              : 'bg-[#709752] text-white border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
                          }`}
                        >
                          <span>Lanjut</span>
                          <ArrowRight className="w-4 h-4" />
                          <span className="text-[10px] opacity-80 font-mono">(Enter)</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* ======================================================= */}
                {/* MODE 2: FLASHCARD (LEITNER 4-RATING)                    */}
                {/* ======================================================= */}
                {mode === 'flashcard' && (
                  <div className="mt-2 space-y-4">
                    {!isFlipped ? (
                      <div className="space-y-4 py-3">
                        <div className="space-y-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            Ingat Bentuk Bakunya dari Bentuk Keliru Ini:
                          </p>
                          <div className="inline-block px-6 py-3 rounded-2xl bg-rose-50 border-2 border-rose-200">
                            <span className="text-3xl sm:text-4xl font-black text-rose-700">
                              {currentCard.tidakBaku}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-400">
                            Kaidah: {currentCard.category}
                          </p>
                        </div>

                        <button
                          onClick={() => setIsFlipped(true)}
                          className={`w-full max-w-sm mx-auto py-3 px-6 rounded-2xl border-2 font-black text-xs sm:text-sm uppercase flex items-center justify-center gap-2 cursor-pointer transition-all active:translate-y-0.5 ${
                            isCoastal
                              ? 'bg-[#E8EFF4] text-[#1E3A5F] border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
                              : 'bg-[#FAEDCD] text-[#78350F] border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
                          }`}
                        >
                          <Eye className="w-4 h-4" />
                          <span>Lihat Bentuk Baku (Spasi)</span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4 animate-fadeIn">
                        <div
                          className={`p-4 sm:p-5 rounded-2xl border text-left space-y-2.5 ${
                            isCoastal
                              ? 'bg-[#F8FAFC] border-slate-300'
                              : 'bg-[#FEFAE0]/60 border-[#E2D9C8]'
                          }`}
                        >
                          <div className="flex items-baseline justify-between flex-wrap gap-2">
                            <div>
                              <span className="text-[11px] font-bold uppercase text-emerald-700 block">
                                Bentuk Baku KBBI
                              </span>
                              <span className="text-2xl sm:text-3xl font-black text-emerald-900">
                                {currentCard.baku}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-[11px] font-bold uppercase text-rose-600 block">
                                Bentuk Tidak Baku
                              </span>
                              <span className="text-base font-bold text-rose-600 line-through">
                                {currentCard.tidakBaku}
                              </span>
                            </div>
                          </div>

                          <p className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed bg-white/80 p-3 rounded-xl border border-slate-200">
                            {currentCard.explanation}
                          </p>

                          {currentCard.exampleSentence && (
                            <p className="text-xs italic text-slate-600">
                              Contoh: &ldquo;{currentCard.exampleSentence}&rdquo;
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold text-slate-500 uppercase">
                            Seberapa yakin kamu mengingatnya?
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <button
                              onClick={() => handleRate('again')}
                              className="py-2.5 px-2 rounded-xl border-2 border-rose-500 bg-rose-50 hover:bg-rose-100 text-rose-900 font-black text-xs cursor-pointer transition-all active:scale-95"
                            >
                              <div>[1] Lupa</div>
                              <div className="text-[10px] font-semibold opacity-75">Ulangi &lt;10m</div>
                            </button>
                            <button
                              onClick={() => handleRate('hard')}
                              className="py-2.5 px-2 rounded-xl border-2 border-amber-500 bg-amber-50 hover:bg-amber-100 text-amber-900 font-black text-xs cursor-pointer transition-all active:scale-95"
                            >
                              <div>[2] Sulit</div>
                              <div className="text-[10px] font-semibold opacity-75">1 Hari</div>
                            </button>
                            <button
                              onClick={() => handleRate('good')}
                              className="py-2.5 px-2 rounded-xl border-2 border-blue-500 bg-blue-50 hover:bg-blue-100 text-blue-900 font-black text-xs cursor-pointer transition-all active:scale-95"
                            >
                              <div>[3] Bagus</div>
                              <div className="text-[10px] font-semibold opacity-75">
                                {currentCard.box === 0
                                  ? '1 Hari'
                                  : currentCard.box === 1
                                    ? '2 Hari'
                                    : `${Math.max(2, currentCard.intervalDays * 2)} Hari`}
                              </div>
                            </button>
                            <button
                              onClick={() => handleRate('easy')}
                              className="py-2.5 px-2 rounded-xl border-2 border-emerald-500 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-black text-xs cursor-pointer transition-all active:scale-95"
                            >
                              <div>[4] Mudah</div>
                              <div className="text-[10px] font-semibold opacity-75">
                                {currentCard.box === 0 ? '3 Hari' : 'Loncat Box'}
                              </div>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 3: MATRIKS PEMAHAMAN KATA BAKU (180 KATA)                            */}
      {/* ========================================================================= */}
      {mode === 'matrix' && (
        <div
          className={`p-4 sm:p-5 rounded-3xl border-2 bg-white space-y-4 ${
            isCoastal
              ? 'border-[#1E293B] shadow-[4px_4px_0px_0px_#1E293B]'
              : 'border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2
                className={`text-base sm:text-lg font-black uppercase ${
                  isCoastal ? 'text-[#1E293B]' : 'text-[#2D2319]'
                }`}
              >
                Matriks Pemahaman Kata Baku ({KATA_BAKU_LIST.length} Kata)
              </h2>
              <p className="text-xs font-semibold text-slate-600">
                Klik kata mana saja untuk langsung melatihnya. Warna menunjukkan tingkat kotak Leitner.
              </p>
            </div>

            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="px-3 py-1.5 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Progress</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={handleConfirmReset}
                  className="px-3 py-1.5 rounded-xl border-2 border-rose-600 bg-rose-600 text-white text-xs font-black cursor-pointer flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Yakin Reset?</span>
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>

          {/* Macro-Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {KATA_BAKU_MACRO_CATEGORIES.map((cat) => {
              const catStats = calculateKataBakuMasteryStats(savedCards, cat.id);
              const isSelected = matrixCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setMatrixCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black shrink-0 whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? isCoastal
                        ? 'bg-[#3B6D8C] text-white border-[#1E293B]'
                        : 'bg-[#709752] text-white border-[#2D2319]'
                      : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <span>{cat.shortLabel}</span>
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded-md ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                    }`}
                  >
                    {catStats.mastered}/{catStats.total}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Legend Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={matrixSearch}
                onChange={(e) => setMatrixSearch(e.target.value)}
                placeholder="Cari kata baku / tidak baku..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:border-slate-600 bg-slate-50 focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold">
              <div className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-slate-100 border border-slate-300 inline-block" />
                <span className="text-slate-600">Baru (B0)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-amber-100 border border-amber-400 inline-block" />
                <span className="text-amber-800">Belajar (B1–B2)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-blue-100 border border-blue-400 inline-block" />
                <span className="text-blue-800">Mantap (B3)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-emerald-200 border border-emerald-500 inline-block" />
                <span className="text-emerald-900">Hafal (B4–B5)</span>
              </div>
            </div>
          </div>

          {/* Quick Practice Category CTA */}
          <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <span className="text-xs font-semibold text-slate-600 font-mono tabular-nums">
              Menampilkan {matrixItems.length} dari {KATA_BAKU_LIST.length} kata
            </span>
            <button
              onClick={() => handlePracticeCategoryFromMatrix(matrixCategory)}
              className={`px-3 py-1 rounded-xl border-2 text-xs font-black flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
                isCoastal
                  ? 'bg-[#D6E2EC] border-[#1E293B] text-[#1E3A5F]'
                  : 'bg-[#FAEDCD] border-[#2D2319] text-[#78350F]'
              }`}
            >
              <span>Latih Kumpulan Ini</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Matrix Grid of Words */}
          {matrixItems.length === 0 ? (
            <div className="text-center py-8 text-xs font-semibold text-slate-500">
              Tidak ada kata yang cocok dengan pencarian &ldquo;{matrixSearch}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[520px] overflow-y-auto pr-1">
              {matrixItems.map((item, idx) => {
                const saved = savedCards[item.id];
                const box = saved?.box ?? 0;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectCardFromMatrix(item)}
                    title={`${item.baku} (bukan ${item.tidakBaku}) — Box ${box}. Klik untuk latihan.`}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer active:scale-95 flex flex-col justify-between gap-1 ${getMatrixCellStyle(
                      box
                    )}`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-xs sm:text-sm font-black leading-tight break-words">
                        {item.baku}
                      </span>
                      <span className="text-[10px] font-mono tabular-nums px-1 py-0.5 rounded bg-white/70 border border-black/10 shrink-0">
                        B{box}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1 text-[10px] opacity-80">
                      <span className="line-through truncate">{item.tidakBaku}</span>
                      <span className="font-mono tabular-nums shrink-0">#{idx + 1}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Source Reference Footer */}
      <div
        className={`border-2 rounded-2xl p-3.5 text-xs flex items-center justify-between flex-wrap gap-2 ${
          isCoastal
            ? 'bg-[#F8FAFC] border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B] text-slate-600'
            : 'bg-[#FAF6EE] border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319] text-[#574332]'
        }`}
      >
        <div className="flex items-center gap-2 font-bold">
          <BookOpen className={`w-4 h-4 shrink-0 ${isCoastal ? 'text-[#3B6D8C]' : 'text-[#B45309]'}`} />
          <span>Sumber Rujukan: Daftar Kata Baku &amp; Tidak Baku (KBBI &amp; PUEBI)</span>
        </div>
        <a
          href="https://muhyidin.id/600-daftar-lengkap-kata-baku-dan-tidak-baku/"
          target="_blank"
          rel="noopener noreferrer"
          className={`font-black flex items-center gap-1 hover:underline ${
            isCoastal ? 'text-[#2C4A6F]' : 'text-[#047857]'
          }`}
        >
          <span>Buka Tautan Sumber</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
