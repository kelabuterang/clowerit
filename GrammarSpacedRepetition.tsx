import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BookOpen,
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
  Bookmark,
  Layers,
  Search,
  Filter,
  Lightbulb,
  AlertTriangle,
  GraduationCap,
  Sparkle,
} from 'lucide-react';
import { useHabit } from '../context/HabitContext';
import {
  GrammarSRCard,
  GrammarReviewRating,
  GrammarSessionStats,
  GrammarCardProgress,
} from '../types';
import {
  GRAMMAR_SR_DATA,
  GRAMMAR_CATEGORIES_META,
} from '../data/grammarSpacedRepetitionData';
import {
  loadSavedGrammarCards,
  saveSavedGrammarCards,
  buildGrammarCard,
  rateGrammarCard,
  generateGrammarQueue,
  computeGrammarGlobalStats,
  speakEnglishSentence,
} from '../utils/grammarSpacedRepetition';
import { logHabitActivity } from '../utils/activityHistory';
import confetti from 'canvas-confetti';

interface GrammarSpacedRepetitionProps {
  onBack?: () => void;
}

export const GrammarSpacedRepetition: React.FC<GrammarSpacedRepetitionProps> = ({ onBack }) => {
  const { theme } = useHabit();
  const isCoastal = theme === 'coastal';

  // Filters & Modes
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [mode, setMode] = useState<'flashcard' | 'drill' | 'catalog'>('flashcard');

  // Persistence state
  const [savedCards, setSavedCards] = useState<Record<string, GrammarCardProgress>>(() =>
    loadSavedGrammarCards()
  );

  // Queue state
  const [queue, setQueue] = useState<GrammarSRCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  // Flashcard flipped state
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  // Drill mode states
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState<boolean>(false);
  const [isDrillCorrect, setIsDrillCorrect] = useState<boolean | null>(null);

  // Audio mute state
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Catalog search & filter
  const [catalogSearch, setCatalogSearch] = useState<string>('');

  // Session stats
  const [sessionStats, setSessionStats] = useState<GrammarSessionStats>({
    reviewedCount: 0,
    correctCount: 0,
    wrongCount: 0,
  });

  // Session size limit (e.g. 25, 50, 100, or all)
  const [sessionLimit, setSessionLimit] = useState<number>(30);

  // Reinitialize queue when category filter changes, sessionLimit changes or on mount
  const initQueue = useCallback(() => {
    const newQueue = generateGrammarQueue(selectedCategory, savedCards, sessionLimit);
    setQueue(newQueue);
    setCurrentIndex(0);
    setIsFlipped(false);
    setSelectedOption(null);
    setIsAnswerChecked(false);
    setIsDrillCorrect(null);
  }, [selectedCategory, savedCards, sessionLimit]);

  useEffect(() => {
    initQueue();
  }, [selectedCategory]);

  const currentCard: GrammarSRCard | undefined = queue[currentIndex];

  // Global progress stats
  const globalStats = useMemo(() => {
    return computeGrammarGlobalStats(savedCards, selectedCategory);
  }, [savedCards, selectedCategory]);

  // Handle Review Rating (Spaced Repetition algorithm)
  const handleRateCard = (rating: GrammarReviewRating) => {
    if (!currentCard) return;

    const updatedCard = rateGrammarCard(currentCard, rating);

    const updatedMap: Record<string, GrammarCardProgress> = {
      ...savedCards,
      [updatedCard.id]: {
        id: updatedCard.id,
        box: updatedCard.box,
        repetitions: updatedCard.repetitions,
        intervalDays: updatedCard.intervalDays,
        easeFactor: updatedCard.easeFactor,
        nextReviewDate: updatedCard.nextReviewDate,
        lastReviewedDate: updatedCard.lastReviewedDate,
        wrongCount: updatedCard.wrongCount,
        correctCount: updatedCard.correctCount,
      },
    };

    setSavedCards(updatedMap);
    saveSavedGrammarCards(updatedMap);

    const isSuccess = rating === 'good' || rating === 'easy';
    logHabitActivity({
      habitKey: 'grammar-sr',
      habitLabel: 'Grammar Spaced Repetition',
      category: 'bahasa',
      itemTitle: updatedCard.topic,
      detailText: `${updatedCard.categoryLabel} · Box ${updatedCard.box}`,
      rating,
      isCorrect: isSuccess,
      quizCountDelta: 1,
    });
    setSessionStats((prev) => ({
      reviewedCount: prev.reviewedCount + 1,
      correctCount: prev.correctCount + (isSuccess ? 1 : 0),
      wrongCount: prev.wrongCount + (isSuccess ? 0 : 1),
    }));

    // If rating is 'again', re-append to current study session queue
    if (rating === 'again') {
      setQueue((prev) => [...prev, updatedCard]);
    }

    // Advance to next card
    if (currentIndex + 1 < queue.length) {
      setCurrentIndex((prev) => prev + 1);
      setIsFlipped(false);
      setSelectedOption(null);
      setIsAnswerChecked(false);
      setIsDrillCorrect(null);
    } else {
      // Session finished celebration
      confetti({
        particleCount: 75,
        spread: 70,
        origin: { y: 0.6 },
        colors: isCoastal ? ['#3B6D8C', '#60A5FA', '#93C5FD'] : ['#709752', '#DDA15E', '#BC6C25'],
      });
      initQueue();
    }
  };

  // Handle drill option click
  const handleSelectOption = (option: string) => {
    if (isAnswerChecked || !currentCard) return;

    setSelectedOption(option);
    setIsAnswerChecked(true);

    const correct = option.trim().toLowerCase() === currentCard.targetAnswer.trim().toLowerCase();
    setIsDrillCorrect(correct);

    if (soundEnabled) {
      speakEnglishSentence(currentCard.exampleSentence || option);
    }

    if (correct) {
      handleRateCard('good');
    } else {
      handleRateCard('again');
    }
  };

  const handleNextDrillCard = () => {
    if (currentIndex + 1 < queue.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerChecked(false);
      setIsDrillCorrect(null);
    } else {
      initQueue();
    }
  };

  // Play audio
  const handlePlayAudio = (text: string) => {
    if (!soundEnabled) return;
    speakEnglishSentence(text);
  };

  // Filtered catalog list
  const catalogList = useMemo(() => {
    return GRAMMAR_SR_DATA.filter((item) => {
      const matchCat = selectedCategory === 'all' || item.category === selectedCategory;
      const q = catalogSearch.toLowerCase().trim();
      const matchSearch =
        !q ||
        item.topic.toLowerCase().includes(q) ||
        item.ruleFormula.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.targetAnswer.toLowerCase().includes(q) ||
        item.exampleSentence.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [selectedCategory, catalogSearch]);

  const getBoxBadge = (box: number) => {
    switch (box) {
      case 5:
        return { label: 'Box 5 (Hafal)', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 4:
        return { label: 'Box 4 (Mahir)', color: 'bg-teal-100 text-teal-800 border-teal-300' };
      case 3:
        return { label: 'Box 3 (Mantap)', color: 'bg-blue-100 text-blue-800 border-blue-300' };
      case 2:
        return { label: 'Box 2 (Cukup)', color: 'bg-amber-100 text-amber-800 border-amber-300' };
      case 1:
        return { label: 'Box 1 (Mulai)', color: 'bg-orange-100 text-orange-800 border-orange-300' };
      default:
        return { label: 'Box 0 (Baru)', color: 'bg-slate-100 text-slate-700 border-slate-300' };
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Top Navigation & Title Bento Header */}
      <div
        className={`p-4 sm:p-6 rounded-2xl border-2 transition-all ${
          isCoastal
            ? 'bg-[#EBF1F5] border-[#1E293B] shadow-[3px_3px_0px_0px_#1E293B]'
            : 'bg-[#FEFAE0] border-[#2D2319] shadow-[3px_3px_0px_0px_#2D2319]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {onBack && (
              <button
                onClick={onBack}
                className={`p-2 rounded-xl border-2 bg-white text-slate-800 font-bold hover:scale-105 active:scale-95 transition-all cursor-pointer ${
                  isCoastal ? 'border-[#1E293B]' : 'border-[#2D2319]'
                }`}
                title="Kembali ke Dashboard"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl">🇬🇧</span>
                <h1
                  className={`text-lg sm:text-2xl font-black tracking-tight ${
                    isCoastal ? 'text-[#1E293B]' : 'text-[#2D2319]'
                  }`}
                >
                  Grammar Spaced Repetition
                </h1>
              </div>
              <p
                className={`text-xs sm:text-sm mt-0.5 font-medium ${
                  isCoastal ? 'text-slate-600' : 'text-[#606C38]'
                }`}
              >
                Kuasai Tenses, Perubahan Kata (Irregular), Preposisi & Kondisional dengan kurva pengulangan berkala.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-xl border-2 bg-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                isCoastal ? 'border-[#1E293B] text-slate-700' : 'border-[#2D2319] text-[#2D2319]'
              }`}
              title={soundEnabled ? 'Suara aktif' : 'Suara dimatikan'}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
              <span className="hidden sm:inline">{soundEnabled ? 'Audio Aktif' : 'Bisu'}</span>
            </button>

            <button
              onClick={initQueue}
              className={`p-2 rounded-xl border-2 bg-white text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-slate-50 active:scale-95 transition-all ${
                isCoastal ? 'border-[#1E293B] text-slate-700' : 'border-[#2D2319] text-[#2D2319]'
              }`}
              title="Acak & Muat Ulang Antrean"
            >
              <RotateCcw className="w-4 h-4 text-sky-600" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Minimalist Mobile-First Stats Strip */}
      <div
        className={`grid grid-cols-4 gap-1.5 sm:gap-3 p-2 sm:p-3 rounded-2xl border-2 bg-white ${
          isCoastal
            ? 'border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
            : 'border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
        }`}
      >
        <div className="text-center">
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
            Perlu Review
          </div>
          <div className="text-sm sm:text-lg font-mono font-black text-rose-600">
            {globalStats.dueCount}
          </div>
        </div>
        <div className="text-center border-l border-slate-200">
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
            Belajar
          </div>
          <div className="text-sm sm:text-lg font-mono font-black text-amber-600">
            {globalStats.learning}
          </div>
        </div>
        <div className="text-center border-l border-slate-200">
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
            Hafal (Box 5)
          </div>
          <div className="text-sm sm:text-lg font-mono font-black text-emerald-600">
            {globalStats.mastered}{' '}
            <span className="text-[10px] sm:text-xs font-medium text-slate-400">
              /{globalStats.total}
            </span>
          </div>
        </div>
        <div className="text-center border-l border-slate-200">
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
            Akurasi
          </div>
          <div className="text-sm sm:text-lg font-mono font-black text-[#2D2319]">
            {globalStats.accuracy}%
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
          onClick={() => setMode('flashcard')}
          className={`flex-1 py-2 px-2 rounded-lg text-xs sm:text-sm font-black uppercase tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mode === 'flashcard'
              ? isCoastal
                ? 'bg-[#3B6D8C] text-white'
                : 'bg-[#709752] text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Flashcard (Leitner)</span>
        </button>

        <button
          onClick={() => setMode('drill')}
          className={`flex-1 py-2 px-2 rounded-lg text-xs sm:text-sm font-black uppercase tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mode === 'drill'
              ? isCoastal
                ? 'bg-[#3B6D8C] text-white'
                : 'bg-[#709752] text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Active Drill</span>
        </button>

        <button
          onClick={() => setMode('catalog')}
          className={`flex-1 py-2 px-2 rounded-lg text-xs sm:text-sm font-black uppercase tracking-tight flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mode === 'catalog'
              ? isCoastal
                ? 'bg-[#3B6D8C] text-white'
                : 'bg-[#709752] text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Bank Rumus</span>
        </button>
      </div>

      {/* Category Filter Chips & Session Size Controls */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none">
          {GRAMMAR_CATEGORIES_META.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? isCoastal
                      ? 'bg-[#3B6D8C] text-white border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
                      : 'bg-[#2D2319] text-white border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-slate-500'
                }`}
              >
                {cat.badge}
              </button>
            );
          })}
        </div>

        {/* Session card count picker */}
        {(mode === 'flashcard' || mode === 'drill') && (
          <div className="flex items-center justify-between gap-2 px-1 text-xs">
            <span className="font-bold text-slate-500">
              Antrean Kartu: <strong className="text-slate-900">{queue.length} kartu</strong>
            </span>
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-medium text-slate-400 mr-1">Ukuran Sesi:</span>
              {[15, 30, 50, 100].map((size) => (
                <button
                  key={size}
                  onClick={() => setSessionLimit(size)}
                  className={`px-2 py-0.5 rounded-lg border font-mono font-bold text-[11px] cursor-pointer transition-all ${
                    sessionLimit === size
                      ? isCoastal
                        ? 'bg-[#3B6D8C] text-white border-[#1E293B]'
                        : 'bg-[#709752] text-white border-[#2D2319]'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* MODE 1: FLASHCARD REVIEW (LEITNER SYSTEM)                          */}
      {/* =================================================================== */}
      {mode === 'flashcard' && (
        <div className="space-y-4">
          {currentCard ? (
            <div
              className={`p-5 sm:p-8 rounded-3xl border-2 bg-white transition-all ${
                isCoastal
                  ? 'border-[#1E293B] shadow-[4px_4px_0px_0px_#1E293B]'
                  : 'border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'
              }`}
            >
              {/* Card Meta Header */}
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-black uppercase tracking-wider ${
                      getBoxBadge(currentCard.box).color
                    }`}
                  >
                    {getBoxBadge(currentCard.box).label}
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    Kartu {currentIndex + 1} / {queue.length}
                  </span>
                </div>

                <span className="text-xs font-extrabold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-700">
                  {currentCard.categoryLabel}
                </span>
              </div>

              {/* Card Front Side */}
              <div className="py-6 sm:py-8 space-y-4 text-center">
                <div className="inline-block px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-xs font-black text-amber-800">
                  {currentCard.topic}
                </div>

                <div className="text-xl sm:text-2xl font-black text-slate-900 px-2 sm:px-6 leading-snug">
                  {currentCard.promptQuestion}
                </div>

                {soundEnabled && (
                  <button
                    onClick={() => handlePlayAudio(currentCard.promptQuestion.replace(/_+/g, 'blank'))}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-all cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-slate-700" />
                    Dengarkan Soal
                  </button>
                )}
              </div>

              {/* Card Back Side (Revealed when isFlipped = true) */}
              {isFlipped ? (
                <div className="space-y-4 pt-4 border-t-2 border-dashed border-slate-200 animate-fadeIn">
                  {/* Target Answer Highlight */}
                  <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-400 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                        Kunci Jawaban Tepat
                      </div>
                      <div className="text-lg sm:text-xl font-black font-mono text-emerald-950 mt-0.5">
                        {currentCard.targetAnswer}
                      </div>
                    </div>
                    {soundEnabled && (
                      <button
                        onClick={() => handlePlayAudio(currentCard.targetAnswer)}
                        className="p-2 rounded-xl bg-white border border-emerald-300 text-emerald-800 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                        title="Dengarkan pengucapan kata"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Rule Formula Box */}
                  <div
                    className={`p-4 rounded-2xl border-2 ${
                      isCoastal
                        ? 'bg-[#F0F7FA] border-[#3B6D8C]/30 text-[#1E293B]'
                        : 'bg-[#FEFAE0]/70 border-[#606C38]/30 text-[#2D2319]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-600 mb-1">
                      <GraduationCap className="w-4 h-4 text-indigo-600" />
                      Pola Rumus / Aturan Baku
                    </div>
                    <div className="text-sm sm:text-base font-mono font-black text-slate-900 bg-white p-2.5 rounded-xl border border-slate-200">
                      {currentCard.ruleFormula}
                    </div>
                    <p className="text-xs sm:text-sm mt-2 text-slate-700 leading-relaxed">
                      {currentCard.explanation}
                    </p>
                  </div>

                  {/* Example & Translation */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                        Contoh Kalimat Utuh
                      </span>
                      {soundEnabled && (
                        <button
                          onClick={() => handlePlayAudio(currentCard.exampleSentence)}
                          className="flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:underline cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Putar Kalimat
                        </button>
                      )}
                    </div>
                    <div className="text-sm sm:text-base font-semibold text-slate-900 italic">
                      "{currentCard.exampleSentence}"
                    </div>
                    <div className="text-xs sm:text-sm text-slate-600">
                      Terjemahan: {currentCard.exampleTranslation}
                    </div>
                  </div>

                  {/* Common Mistake Trap & Tip */}
                  {(currentCard.commonMistake || currentCard.mnemonicOrTip) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentCard.commonMistake && (
                        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
                          <div className="flex items-center gap-1 font-black text-rose-800">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                            Jebakan Umum (Sering Salah)
                          </div>
                          <div>{currentCard.commonMistake}</div>
                        </div>
                      )}

                      {currentCard.mnemonicOrTip && (
                        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                          <div className="flex items-center gap-1 font-black text-amber-800">
                            <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                            Trik Cepat Ingat
                          </div>
                          <div>{currentCard.mnemonicOrTip}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Leitner Self-Rating Buttons */}
                  <div className="pt-3">
                    <div className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2 text-center">
                      Bagaimana Tingkat Kemudahan Kartu Ini?
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <button
                        onClick={() => handleRateCard('again')}
                        className="py-2.5 px-3 rounded-xl border-2 border-rose-500 bg-rose-50 hover:bg-rose-100 text-rose-900 font-black text-xs flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all cursor-pointer shadow-[2px_2px_0px_0px_#E11D48]"
                      >
                        <span>❌ Lupa / Salah</span>
                        <span className="text-[10px] font-normal text-rose-700">Ulangi sesi ini</span>
                      </button>

                      <button
                        onClick={() => handleRateCard('hard')}
                        className="py-2.5 px-3 rounded-xl border-2 border-amber-500 bg-amber-50 hover:bg-amber-100 text-amber-900 font-black text-xs flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all cursor-pointer shadow-[2px_2px_0px_0px_#D97706]"
                      >
                        <span>⚠️ Masih Sulit</span>
                        <span className="text-[10px] font-normal text-amber-700">Review 1-2 hr</span>
                      </button>

                      <button
                        onClick={() => handleRateCard('good')}
                        className="py-2.5 px-3 rounded-xl border-2 border-blue-500 bg-blue-50 hover:bg-blue-100 text-blue-900 font-black text-xs flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all cursor-pointer shadow-[2px_2px_0px_0px_#2563EB]"
                      >
                        <span>👍 Paham / Bagus</span>
                        <span className="text-[10px] font-normal text-blue-700">Review 3-6 hr</span>
                      </button>

                      <button
                        onClick={() => handleRateCard('easy')}
                        className="py-2.5 px-3 rounded-xl border-2 border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-black text-xs flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all cursor-pointer shadow-[2px_2px_0px_0px_#059669]"
                      >
                        <span>⚡ Sangat Mudah</span>
                        <span className="text-[10px] font-normal text-emerald-700">Review 10+ hr</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="pt-2 text-center">
                  <button
                    onClick={() => setIsFlipped(true)}
                    className={`w-full py-3.5 px-6 rounded-2xl border-2 font-black text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer active:translate-y-0.5 transition-all ${
                      isCoastal
                        ? 'bg-[#3B6D8C] text-white border-[#1E293B] shadow-[3px_3px_0px_0px_#1E293B] hover:bg-[#2D5670]'
                        : 'bg-[#709752] text-white border-[#2D2319] shadow-[3px_3px_0px_0px_#2D2319] hover:bg-[#58793F]'
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                    Buka Jawaban & Pola Rumus
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 p-6 bg-white rounded-3xl border-2 border-slate-200">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-lg font-black text-slate-900">Semua Kartu Telah Direview!</h3>
              <p className="text-sm text-slate-600 mt-1 max-w-sm mx-auto">
                Hebat! Tidak ada kartu yang jatuh tempo saat ini untuk kategori ini.
              </p>
              <button
                onClick={initQueue}
                className="mt-4 px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Muat Ulang Latihan
              </button>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* MODE 2: ACTIVE RECALL DRILL (PILIHAN GANDA CEPAT)                    */}
      {/* =================================================================== */}
      {mode === 'drill' && (
        <div className="space-y-4">
          {currentCard ? (
            <div
              className={`p-5 sm:p-8 rounded-3xl border-2 bg-white transition-all ${
                isCoastal
                  ? 'border-[#1E293B] shadow-[4px_4px_0px_0px_#1E293B]'
                  : 'border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'
              }`}
            >
              {/* Question Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-black uppercase text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                  {currentCard.categoryLabel}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  Soal {currentIndex + 1} / {queue.length}
                </span>
              </div>

              {/* Question Prompt */}
              <div className="py-6 space-y-2">
                <div className="text-xs font-bold text-slate-500">{currentCard.topic}</div>
                <div className="text-lg sm:text-2xl font-black text-slate-900 leading-snug">
                  {currentCard.promptQuestion}
                </div>
              </div>

              {/* Multiple Choice Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentCard.options.map((option, idx) => {
                  const isChosen = selectedOption === option;
                  const isCorrect =
                    option.trim().toLowerCase() === currentCard.targetAnswer.trim().toLowerCase();

                  let btnStyle = 'bg-white border-slate-300 text-slate-800 hover:border-slate-800';

                  if (isAnswerChecked) {
                    if (isCorrect) {
                      btnStyle = 'bg-emerald-100 border-emerald-600 text-emerald-950 font-black';
                    } else if (isChosen && !isCorrect) {
                      btnStyle = 'bg-rose-100 border-rose-600 text-rose-950 font-black';
                    } else {
                      btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(option)}
                      disabled={isAnswerChecked}
                      className={`p-3.5 rounded-2xl border-2 text-left font-bold text-sm sm:text-base flex items-center justify-between transition-all cursor-pointer active:scale-98 ${btnStyle}`}
                    >
                      <span>{option}</span>
                      {isAnswerChecked && isCorrect && (
                        <Check className="w-5 h-5 text-emerald-600 shrink-0 ml-2" />
                      )}
                      {isAnswerChecked && isChosen && !isCorrect && (
                        <X className="w-5 h-5 text-rose-600 shrink-0 ml-2" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Next Drill Button */}
              {isAnswerChecked && (
                <div className="mt-5 pt-4 border-t border-slate-200 space-y-3 animate-fadeIn">
                  <div
                    className={`p-3.5 rounded-2xl border-2 text-xs sm:text-sm ${
                      isDrillCorrect
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                        : 'bg-rose-50 border-rose-300 text-rose-950'
                    }`}
                  >
                    <div className="font-black text-sm flex items-center gap-1.5 mb-1">
                      {isDrillCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Tepat Sekali!
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-4 h-4 text-rose-600" /> Kurang Tepat!
                        </>
                      )}
                    </div>
                    <div>{currentCard.ruleFormula}</div>
                    <div className="text-slate-600 mt-1">{currentCard.explanation}</div>
                  </div>

                  <button
                    onClick={handleNextDrillCard}
                    className={`w-full py-3 px-6 rounded-xl border-2 font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      isCoastal
                        ? 'bg-[#3B6D8C] text-white border-[#1E293B] hover:bg-[#2D5670]'
                        : 'bg-[#2D2319] text-white border-[#2D2319] hover:bg-[#433527]'
                    }`}
                  >
                    <span>Lanjut Soal Berikutnya</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 p-6 bg-white rounded-3xl border-2 border-slate-200">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-lg font-black text-slate-900">Sesi Drill Selesai!</h3>
              <button
                onClick={initQueue}
                className="mt-4 px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Mulai Sesi Baru
              </button>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* MODE 3: BANK RUMUS & KATALOG MATERI (CHEATSHEET LENGKAP)            */}
      {/* =================================================================== */}
      {mode === 'catalog' && (
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={catalogSearch}
              onChange={(e) => setCatalogSearch(e.target.value)}
              placeholder="Cari pola, tenses, kata irregular, atau preposisi..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-slate-300 bg-white text-sm font-medium focus:border-slate-800 outline-none"
            />
          </div>

          <div className="text-xs font-bold text-slate-500">
            Menampilkan {catalogList.length} materi
          </div>

          {/* Cards List */}
          <div className="grid grid-cols-1 gap-3">
            {catalogList.map((item) => {
              const saved = savedCards[item.id] || { box: 0, repetitions: 0 };
              const badge = getBoxBadge(saved.box);

              return (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 rounded-2xl border-2 bg-white space-y-2.5 transition-all ${
                    isCoastal
                      ? 'border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
                      : 'border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-slate-900">{item.topic}</span>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${badge.color}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    <span className="text-[11px] font-bold text-slate-500">
                      {item.categoryLabel}
                    </span>
                  </div>

                  {/* Formula */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs sm:text-sm font-black text-slate-900">
                    {item.ruleFormula}
                  </div>

                  {/* Explanation */}
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {item.explanation}
                  </p>

                  {/* Example & Audio */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="text-xs text-slate-600 italic">
                      Contoh: "{item.exampleSentence}"
                    </div>
                    {soundEnabled && (
                      <button
                        onClick={() => handlePlayAudio(item.exampleSentence)}
                        className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer shrink-0"
                        title="Dengarkan pengucapan"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
