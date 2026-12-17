import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Brain,
  RotateCcw,
  Check,
  X,
  Sparkles,
  HelpCircle,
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
} from 'lucide-react';
import { useHabit } from '../context/HabitContext';
import {
  MultiplicationCard,
  MultiplicationReviewRating,
  MultiplicationSessionStats,
} from '../types';
import {
  loadSavedCards,
  saveCards,
  rateCard,
  generateQueue,
  calculateMasteryStats,
  getMentalMathTrick,
  buildCard,
  getCardId,
  MultiplierRange,
} from '../utils/multiplicationSpacedRepetition';
import { logHabitActivity } from '../utils/activityHistory';

interface Props {
  onBack?: () => void;
}

type PracticeMode = 'numpad' | 'flashcard' | 'grid';

export const MultiplicationSpacedRepetition: React.FC<Props> = ({ onBack }) => {
  const { theme, playSuccessSound, triggerCelebration } = useHabit();
  const isCoastal = theme === 'coastal';

  // Persistent storage state
  const [savedCards, setSavedCards] = useState<Record<string, Partial<MultiplicationCard>>>(() => loadSavedCards());

  // Filters
  const [selectedMultiplicand, setSelectedMultiplicand] = useState<'all' | number>('all');
  const [selectedRange, setSelectedRange] = useState<MultiplierRange>('1-10');
  const [mode, setMode] = useState<PracticeMode>('numpad');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Queue & Current card
  const [queue, setQueue] = useState<MultiplicationCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Active recall states (Numpad mode)
  const [inputVal, setInputVal] = useState<string>('');
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Flashcard mode state
  const [isFlipped, setIsFlipped] = useState(false);

  // Session statistics
  const [sessionStats, setSessionStats] = useState<MultiplicationSessionStats>({
    reviewedCount: 0,
    correctCount: 0,
    wrongCount: 0,
  });

  // Grid / Heatmap inspection
  const [gridMultiplicand, setGridMultiplicand] = useState<number>(7);

  // Refresh queue whenever filters change or on initial load
  const initQueue = useCallback(() => {
    const newQueue = generateQueue(selectedMultiplicand, selectedRange, savedCards, 20);
    setQueue(newQueue);
    setCurrentIndex(0);
    setInputVal('');
    setIsAnswerChecked(false);
    setIsCorrect(null);
    setIsFlipped(false);
  }, [selectedMultiplicand, selectedRange, savedCards]);

  useEffect(() => {
    initQueue();
  }, [selectedMultiplicand, selectedRange]);

  const currentCard = queue[currentIndex] || null;

  // Global progress stats across all 800 cards
  const globalStats = useMemo(() => {
    return calculateMasteryStats(savedCards);
  }, [savedCards]);

  // Play gentle error tone
  const playErrorSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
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

  // Handle rating a card (used in flashcard mode or automated after numpad answer)
  const handleRate = useCallback(
    (rating: MultiplicationReviewRating) => {
      if (!currentCard) return;

      const updatedCard = rateCard(currentCard, rating);
      const updatedMap = {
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
      saveCards(updatedMap);

      logHabitActivity({
        habitKey: 'perkalian',
        habitLabel: 'Perkalian 2–9 × 1–100',
        category: 'matematika',
        itemTitle: `${updatedCard.a} × ${updatedCard.b} = ${updatedCard.answer}`,
        detailText: `Box ${updatedCard.box}`,
        rating,
        isCorrect: rating === 'good' || rating === 'easy',
        quizCountDelta: 1,
      });

      // Update session statistics
      setSessionStats((prev) => {
        const isSuccess = rating === 'good' || rating === 'easy';
        return {
          reviewedCount: prev.reviewedCount + 1,
          correctCount: prev.correctCount + (isSuccess ? 1 : 0),
          wrongCount: prev.wrongCount + (isSuccess ? 0 : 1),
        };
      });

      // If user got it wrong ('again'), re-append it to current queue so they practice it again before finishing!
      if (rating === 'again') {
        setQueue((prev) => [...prev, updatedCard]);
      }

      // Next card in queue
      if (currentIndex + 1 < queue.length) {
        setCurrentIndex((prev) => prev + 1);
        setInputVal('');
        setIsAnswerChecked(false);
        setIsCorrect(null);
        setIsFlipped(false);
      } else {
        // Finished current queue!
        setCurrentIndex(queue.length);
        if (sessionStats.correctCount > 5) {
          triggerCelebration();
        }
      }
    },
    [currentCard, savedCards, currentIndex, queue.length, sessionStats.correctCount, triggerCelebration]
  );

  // Submit Answer in Numpad mode
  const handleCheckAnswer = useCallback(() => {
    if (!currentCard || !inputVal.trim()) return;

    const numericAnswer = parseInt(inputVal, 10);
    const correct = numericAnswer === currentCard.answer;

    setIsAnswerChecked(true);
    setIsCorrect(correct);

    if (correct) {
      if (soundEnabled) playSuccessSound();
    } else {
      if (soundEnabled) playErrorSound();
    }
  }, [currentCard, inputVal, soundEnabled, playSuccessSound, playErrorSound]);

  // Proceed to next card after reviewing answer in Numpad mode
  const handleProceedAfterCheck = useCallback(() => {
    if (isCorrect) {
      handleRate('good');
    } else {
      handleRate('again');
    }
  }, [isCorrect, handleRate]);

  // Numpad key input
  const handleNumKeyPress = useCallback(
    (key: string) => {
      if (isAnswerChecked) return;

      if (key === 'C') {
        setInputVal('');
      } else if (key === 'DEL') {
        setInputVal((prev) => prev.slice(0, -1));
      } else {
        // limit digits to max 5 characters
        setInputVal((prev) => (prev.length < 5 ? prev + key : prev));
      }
    },
    [isAnswerChecked]
  );

  // Hardware keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (mode === 'grid') return;

      // Handle numbers 0-9
      if (/^[0-9]$/.test(e.key) && mode === 'numpad' && !isAnswerChecked) {
        setInputVal((prev) => (prev.length < 5 ? prev + e.key : prev));
      } else if (e.key === 'Backspace' && mode === 'numpad' && !isAnswerChecked) {
        setInputVal((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        if (mode === 'numpad') {
          if (!isAnswerChecked && inputVal) {
            handleCheckAnswer();
          } else if (isAnswerChecked) {
            handleProceedAfterCheck();
          }
        } else if (mode === 'flashcard') {
          if (!isFlipped) {
            setIsFlipped(true);
          }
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
  }, [mode, isAnswerChecked, inputVal, isFlipped, handleCheckAnswer, handleProceedAfterCheck, handleRate]);

  // Reset all progress
  const handleResetProgress = () => {
    if (window.confirm('Yakin ingin mereset seluruh progres hafalan perkalian 2-9 × 1-100? Data memori akan dikembalikan ke awal.')) {
      localStorage.removeItem('cloverait_multiplication_sr_v1');
      setSavedCards({});
      initQueue();
    }
  };

  // Jump to specific card from grid
  const handleSelectFromGrid = (a: number, b: number) => {
    const targetCard = buildCard(a, b, savedCards);
    setQueue([targetCard]);
    setCurrentIndex(0);
    setInputVal('');
    setIsAnswerChecked(false);
    setIsCorrect(null);
    setIsFlipped(false);
    setMode('numpad');
  };

  // Box color styling helper
  const getBoxBadge = (box: number) => {
    switch (box) {
      case 5:
        return { label: 'Mastered (Box 5)', color: 'bg-emerald-100 text-emerald-800 border-emerald-400' };
      case 4:
        return { label: 'Mahir (Box 4)', color: 'bg-teal-100 text-teal-800 border-teal-400' };
      case 3:
        return { label: 'Mantap (Box 3)', color: 'bg-blue-100 text-blue-800 border-blue-400' };
      case 2:
        return { label: 'Mulai Hafal (Box 2)', color: 'bg-amber-100 text-amber-800 border-amber-400' };
      case 1:
        return { label: 'Perlu Latihan (Box 1)', color: 'bg-orange-100 text-orange-800 border-orange-400' };
      default:
        return { label: 'Baru (Box 0)', color: 'bg-slate-100 text-slate-700 border-slate-300' };
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              onClick={onBack}
              className={`p-2 rounded-xl border-2 cursor-pointer transition-all active:translate-y-0.5 ${
                isCoastal
                  ? 'bg-white border-[#1E293B] text-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
                  : 'bg-white border-[#2D2319] text-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
              }`}
              title="Kembali ke Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <h1 className={`text-lg sm:text-xl font-black uppercase tracking-tight ${isCoastal ? 'text-[#1E293B]' : 'text-[#2D2319]'}`}>
              Spaced Repetition Perkalian
            </h1>
            <p className={`text-xs font-semibold ${isCoastal ? 'text-[#475569]' : 'text-[#78350F]'}`}>
              Hafal Otomatis 2–9 × 1–100 (800 Kombinasi)
            </p>
          </div>
        </div>

        {/* Audio Toggle & Reset */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSoundEnabled((prev) => !prev)}
            className={`p-2 rounded-xl border-2 transition-all cursor-pointer ${
              soundEnabled
                ? (isCoastal ? 'bg-[#D6E2EC] border-[#1E293B] text-[#1E3A5F]' : 'bg-[#CCD5AE] border-[#2D2319] text-[#283618]')
                : 'bg-white border-slate-300 text-slate-400'
            }`}
            title={soundEnabled ? 'Suara Aktif' : 'Suara Mati'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Minimalist Stats Strip (Mobile friendly high contrast) */}
      <div className={`grid grid-cols-3 gap-1.5 sm:gap-2 p-2 sm:p-2.5 rounded-2xl border-2 bg-white ${isCoastal ? 'border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]' : 'border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'}`}>
        <div className="text-center">
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Due</div>
          <div className="text-sm sm:text-base font-mono font-black text-rose-600">
            {globalStats.dueCount}
          </div>
        </div>
        <div className="text-center border-l border-slate-200">
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Belajar</div>
          <div className="text-sm sm:text-base font-mono font-black text-amber-600">
            {globalStats.learning}
          </div>
        </div>
        <div className="text-center border-l border-slate-200">
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Hafal</div>
          <div className="text-sm sm:text-base font-mono font-black text-emerald-600">
            {globalStats.mastered} <span className="text-[10px] text-slate-400">/800</span>
          </div>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className={`flex items-center p-1 rounded-xl border-2 bg-white ${isCoastal ? 'border-[#1E293B]' : 'border-[#2D2319]'}`}>
        <button
          onClick={() => setMode('numpad')}
          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-black uppercase tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mode === 'numpad'
              ? (isCoastal ? 'bg-[#3B6D8C] text-white' : 'bg-[#709752] text-white')
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Ketik Numpad</span>
        </button>

        <button
          onClick={() => setMode('flashcard')}
          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-black uppercase tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mode === 'flashcard'
              ? (isCoastal ? 'bg-[#3B6D8C] text-white' : 'bg-[#709752] text-white')
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Flashcard</span>
        </button>

        <button
          onClick={() => setMode('grid')}
          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-black uppercase tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mode === 'grid'
              ? (isCoastal ? 'bg-[#3B6D8C] text-white' : 'bg-[#709752] text-white')
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          <span>Matriks 1-100</span>
        </button>
      </div>

      {/* Multiplicand & Range Filter Selector (Hidden when in Grid mode) */}
      {mode !== 'grid' && (
        <div className="space-y-2">
          {/* Multiplicand Chips (2-9 or Semua) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-black">
            <span className="text-[11px] font-bold text-slate-500 uppercase shrink-0 mr-1">Tabel:</span>
            <button
              onClick={() => setSelectedMultiplicand('all')}
              className={`px-3 py-1 rounded-xl border-2 shrink-0 transition-all cursor-pointer ${
                selectedMultiplicand === 'all'
                  ? (isCoastal ? 'bg-[#D6E2EC] border-[#1E293B] text-[#1E3A5F] shadow-[1px_1px_0px_0px_#1E293B]' : 'bg-[#FAEDCD] border-[#2D2319] text-[#78350F] shadow-[1px_1px_0px_0px_#2D2319]')
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Semua (2–9)
            </button>
            {[2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => setSelectedMultiplicand(num)}
                className={`px-3 py-1 rounded-xl border-2 shrink-0 font-mono transition-all cursor-pointer ${
                  selectedMultiplicand === num
                    ? (isCoastal ? 'bg-[#D6E2EC] border-[#1E293B] text-[#1E3A5F] shadow-[1px_1px_0px_0px_#1E293B]' : 'bg-[#FAEDCD] border-[#2D2319] text-[#78350F] shadow-[1px_1px_0px_0px_#2D2319]')
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                × {num}
              </button>
            ))}
          </div>

          {/* Range Selector Chips */}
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
                onClick={() => setSelectedRange(item.id)}
                className={`px-2.5 py-1 rounded-xl border-2 shrink-0 text-[11px] transition-all cursor-pointer ${
                  selectedRange === item.id
                    ? (isCoastal ? 'bg-[#3B6D8C] border-[#1E293B] text-white shadow-[1px_1px_0px_0px_#1E293B]' : 'bg-[#709752] border-[#2D2319] text-white shadow-[1px_1px_0px_0px_#2D2319]')
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 1 & 2: ACTIVE RECALL (NUMPAD OR FLASHCARD) */}
      {/* ========================================================================= */}
      {mode !== 'grid' && (
        <div className="space-y-4">
          {/* Card Finished State */}
          {currentIndex >= queue.length ? (
            <div className={`p-6 sm:p-8 rounded-3xl border-2 bg-white text-center space-y-4 ${isCoastal ? 'border-[#1E293B] shadow-[4px_4px_0px_0px_#1E293B]' : 'border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'}`}>
              <div className="text-4xl">🎉</div>
              <h2 className={`text-xl sm:text-2xl font-black uppercase ${isCoastal ? 'text-[#1E293B]' : 'text-[#2D2319]'}`}>
                Sesi Latihan Selesai!
              </h2>
              <p className="text-sm font-semibold text-slate-600 max-w-md mx-auto">
                Kamu telah menyelesaikan seluruh kartu dalam antrean ini. Otakmu semakin cepat mengenali pola perkalian!
              </p>

              <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto py-2">
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl">
                  <div className="text-xs font-bold text-emerald-800 uppercase">Benar</div>
                  <div className="text-2xl font-mono font-black text-emerald-700">{sessionStats.correctCount}</div>
                </div>
                <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl">
                  <div className="text-xs font-bold text-rose-800 uppercase">Diulang</div>
                  <div className="text-2xl font-mono font-black text-rose-700">{sessionStats.wrongCount}</div>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
                <button
                  onClick={initQueue}
                  className={`w-full sm:w-auto px-5 py-2.5 rounded-xl border-2 font-black text-xs uppercase cursor-pointer transition-all active:translate-y-0.5 ${
                    isCoastal
                      ? 'bg-[#3B6D8C] text-white border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
                      : 'bg-[#709752] text-white border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
                  }`}
                >
                  Lanjut 20 Soal Baru
                </button>
                <button
                  onClick={() => setMode('grid')}
                  className={`w-full sm:w-auto px-5 py-2.5 rounded-xl border-2 font-black text-xs uppercase cursor-pointer transition-all active:translate-y-0.5 bg-white ${
                    isCoastal ? 'border-[#1E293B] text-[#1E293B]' : 'border-[#2D2319] text-[#2D2319]'
                  }`}
                >
                  Lihat Matriks Progres
                </button>
              </div>
            </div>
          ) : currentCard ? (
            <div className="space-y-3">
              {/* Progress counter & Box Indicator */}
              <div className="flex items-center justify-between text-xs font-bold px-1">
                <span className="text-slate-500 font-mono">
                  Soal {currentIndex + 1} dari {queue.length}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${getBoxBadge(currentCard.box).color}`}>
                  {getBoxBadge(currentCard.box).label}
                </span>
              </div>

              {/* Central Math Problem Card */}
              <div
                className={`relative p-6 sm:p-8 rounded-3xl border-2 bg-white text-center transition-all ${
                  isCoastal ? 'border-[#1E293B] shadow-[4px_4px_0px_0px_#1E293B]' : 'border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'
                }`}
              >
                {/* Big Math Expression (Mobile readable high-visibility font) */}
                <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-slate-900 select-none py-2">
                  <span className={isCoastal ? 'text-[#1E3A5F]' : 'text-[#709752]'}>{currentCard.a}</span>
                  <span className="text-slate-400 mx-2">×</span>
                  <span className="text-slate-900">{currentCard.b}</span>
                </div>

                {/* MODE 1: NUMPAD ACTIVE RECALL DISPLAY */}
                {mode === 'numpad' && (
                  <div className="mt-4 space-y-3">
                    {/* User typed answer display */}
                    {!isAnswerChecked ? (
                      <div className="min-h-[56px] flex items-center justify-center">
                        <div
                          className={`w-44 py-1 border-b-4 text-4xl sm:text-5xl font-mono font-black tracking-widest text-center transition-all ${
                            inputVal ? 'border-slate-800 text-slate-900' : 'border-slate-300 text-slate-300'
                          }`}
                        >
                          {inputVal || '?'}
                        </div>
                      </div>
                    ) : (
                      /* Checked Answer Feedback */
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
                              <span className="text-lg font-black font-mono">
                                BENAR! = {currentCard.answer}
                              </span>
                            </>
                          ) : (
                            <>
                              <X className="w-6 h-6 text-rose-600 shrink-0" />
                              <span className="text-lg font-black font-mono">
                                JAWABAN: {currentCard.answer} <span className="text-xs font-sans text-rose-700">(kamu ketik: {inputVal})</span>
                              </span>
                            </>
                          )}
                        </div>

                        {/* Mental math decomposition trick */}
                        <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3 text-left">
                          <div className="flex items-center gap-1.5 text-xs font-black uppercase text-amber-900 mb-1">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                            <span>Trik Ingatan Cepat:</span>
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-amber-950 leading-relaxed font-mono">
                            {getMentalMathTrick(currentCard.a, currentCard.b)}
                          </p>
                        </div>

                        {/* Button to proceed */}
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

                {/* MODE 2: FLASHCARD FLIP DISPLAY */}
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
                      <div className="space-y-3 animate-fadeIn">
                        {/* Revealed Answer */}
                        <div className="text-4xl sm:text-5xl font-mono font-black text-emerald-600">
                          = {currentCard.answer}
                        </div>

                        {/* Mental math decomposition trick */}
                        <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3 text-left">
                          <div className="flex items-center gap-1.5 text-xs font-black uppercase text-amber-900 mb-1">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                            <span>Trik Ingatan Cepat:</span>
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-amber-950 leading-relaxed font-mono">
                            {getMentalMathTrick(currentCard.a, currentCard.b)}
                          </p>
                        </div>

                        {/* 4 Spaced Repetition Buttons for Flashcard */}
                        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                          Bagaimana ingatanmu?
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <button
                            onClick={() => handleRate('again')}
                            className="p-2.5 rounded-xl border-2 bg-rose-50 border-rose-400 text-rose-800 hover:bg-rose-100 font-black text-xs uppercase cursor-pointer active:translate-y-0.5 transition-all flex flex-col items-center gap-0.5"
                          >
                            <span>Lupa</span>
                            <span className="text-[10px] text-rose-600 font-mono font-normal">&lt; 10 menit</span>
                          </button>

                          <button
                            onClick={() => handleRate('hard')}
                            className="p-2.5 rounded-xl border-2 bg-orange-50 border-orange-400 text-orange-800 hover:bg-orange-100 font-black text-xs uppercase cursor-pointer active:translate-y-0.5 transition-all flex flex-col items-center gap-0.5"
                          >
                            <span>Sulit</span>
                            <span className="text-[10px] text-orange-600 font-mono font-normal">1 hari</span>
                          </button>

                          <button
                            onClick={() => handleRate('good')}
                            className="p-2.5 rounded-xl border-2 bg-blue-50 border-blue-400 text-blue-800 hover:bg-blue-100 font-black text-xs uppercase cursor-pointer active:translate-y-0.5 transition-all flex flex-col items-center gap-0.5"
                          >
                            <span>Bagus</span>
                            <span className="text-[10px] text-blue-600 font-mono font-normal">3-7 hari</span>
                          </button>

                          <button
                            onClick={() => handleRate('easy')}
                            className="p-2.5 rounded-xl border-2 bg-emerald-50 border-emerald-400 text-emerald-800 hover:bg-emerald-100 font-black text-xs uppercase cursor-pointer active:translate-y-0.5 transition-all flex flex-col items-center gap-0.5"
                          >
                            <span>Mudah</span>
                            <span className="text-[10px] text-emerald-600 font-mono font-normal">14+ hari</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Ergonomic On-Screen Numpad for Mobile Thumb Typing */}
              {mode === 'numpad' && !isAnswerChecked && (
                <div className="space-y-2 pt-1 max-w-sm mx-auto">
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                      <button
                        key={num}
                        onClick={() => handleNumKeyPress(num.toString())}
                        className={`h-13 sm:h-14 rounded-2xl border-2 text-2xl font-mono font-bold transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center ${
                          isCoastal
                            ? 'bg-white border-[#1E293B] text-[#1E293B] hover:bg-slate-50 shadow-[2px_2px_0px_0px_#1E293B]'
                            : 'bg-white border-[#2D2319] text-[#2D2319] hover:bg-amber-50 shadow-[2px_2px_0px_0px_#2D2319]'
                        }`}
                      >
                        {num}
                      </button>
                    ))}

                    {/* Clear Button */}
                    <button
                      onClick={() => handleNumKeyPress('C')}
                      className="h-13 sm:h-14 rounded-2xl border-2 text-lg font-mono font-bold bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center shadow-[2px_2px_0px_0px_#CBD5E1]"
                    >
                      C
                    </button>

                    {/* Zero */}
                    <button
                      onClick={() => handleNumKeyPress('0')}
                      className={`h-13 sm:h-14 rounded-2xl border-2 text-2xl font-mono font-bold transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center ${
                        isCoastal
                          ? 'bg-white border-[#1E293B] text-[#1E293B] hover:bg-slate-50 shadow-[2px_2px_0px_0px_#1E293B]'
                          : 'bg-white border-[#2D2319] text-[#2D2319] hover:bg-amber-50 shadow-[2px_2px_0px_0px_#2D2319]'
                      }`}
                    >
                      0
                    </button>

                    {/* Backspace Delete */}
                    <button
                      onClick={() => handleNumKeyPress('DEL')}
                      className="h-13 sm:h-14 rounded-2xl border-2 text-lg font-mono font-bold bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center shadow-[2px_2px_0px_0px_#CBD5E1]"
                    >
                      ⌫
                    </button>
                  </div>

                  {/* Submit / Periksa Button */}
                  <button
                    onClick={handleCheckAnswer}
                    disabled={!inputVal}
                    className={`w-full h-12 rounded-2xl font-black text-sm uppercase tracking-wide border-2 cursor-pointer transition-all active:translate-y-0.5 flex items-center justify-center gap-2 ${
                      inputVal
                        ? (isCoastal
                            ? 'bg-[#3B6D8C] hover:bg-[#2F5770] text-white border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
                            : 'bg-[#709752] hover:bg-[#5E8044] text-white border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]')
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
      {/* MODE 3: INTERACTIVE MASTERY HEATMAP GRID (2-9 × 1-100) */}
      {/* ========================================================================= */}
      {mode === 'grid' && (
        <div className={`p-4 sm:p-6 rounded-3xl border-2 bg-white space-y-4 ${isCoastal ? 'border-[#1E293B] shadow-[4px_4px_0px_0px_#1E293B]' : 'border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'}`}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-base font-black text-slate-900 uppercase">
                Matriks Penguasaan 100 Angka
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Pilih angka perkalian untuk melihat 1–100. Klik kotak untuk latihan langsung.
              </p>
            </div>

            {/* Multiplicand selector for Grid */}
            <div className="flex items-center gap-1">
              {[2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  onClick={() => setGridMultiplicand(num)}
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg border text-xs font-mono font-bold transition-all cursor-pointer ${
                    gridMultiplicand === num
                      ? (isCoastal ? 'bg-[#3B6D8C] text-white border-[#1E293B]' : 'bg-[#709752] text-white border-[#2D2319]')
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  ×{num}
                </button>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-3 text-[11px] font-bold text-slate-600 flex-wrap pt-1">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-sm bg-slate-100 border border-slate-300 inline-block" />
              Belum (Box 0)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-sm bg-amber-200 border border-amber-400 inline-block" />
              Mulai (Box 1-2)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-sm bg-blue-200 border border-blue-400 inline-block" />
              Mantap (Box 3)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-sm bg-emerald-300 border border-emerald-500 inline-block" />
              Hafal (Box 4-5)
            </span>
          </div>

          {/* 100 Cell Matrix Grid */}
          <div className="grid grid-cols-10 gap-1 sm:gap-1.5 pt-2">
            {Array.from({ length: 100 }, (_, i) => i + 1).map((multiplier) => {
              const cardId = getCardId(gridMultiplicand, multiplier);
              const saved = savedCards[cardId];
              const box = saved?.box ?? 0;

              let cellStyle = 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200';
              if (box === 1 || box === 2) {
                cellStyle = 'bg-amber-100 border-amber-300 text-amber-900 font-bold hover:bg-amber-200';
              } else if (box === 3) {
                cellStyle = 'bg-blue-100 border-blue-300 text-blue-900 font-bold hover:bg-blue-200';
              } else if (box >= 4) {
                cellStyle = 'bg-emerald-200 border-emerald-400 text-emerald-950 font-black hover:bg-emerald-300';
              }

              return (
                <button
                  key={multiplier}
                  onClick={() => handleSelectFromGrid(gridMultiplicand, multiplier)}
                  title={`${gridMultiplicand} × ${multiplier} = ${gridMultiplicand * multiplier} (Box ${box})`}
                  className={`h-8 sm:h-9 rounded-lg border text-xs font-mono transition-all flex flex-col items-center justify-center cursor-pointer select-none active:scale-95 ${cellStyle}`}
                >
                  <span className="text-[11px] sm:text-xs leading-none">{multiplier}</span>
                </button>
              );
            })}
          </div>

          {/* Quick stats for current table */}
          <div className="pt-2 text-xs font-semibold text-slate-500 flex items-center justify-between border-t border-slate-100">
            <span>Perkalian × {gridMultiplicand}</span>
            <button
              onClick={() => {
                setSelectedMultiplicand(gridMultiplicand);
                setSelectedRange('all');
                setMode('numpad');
              }}
              className="text-xs font-black text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
            >
              Latih Seluruh × {gridMultiplicand}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Reset Progress Footer Link */}
      <div className="text-center pt-2">
        <button
          onClick={handleResetProgress}
          className="text-[11px] font-bold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer inline-flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset Semua Progres Perkalian</span>
        </button>
      </div>
    </div>
  );
};
