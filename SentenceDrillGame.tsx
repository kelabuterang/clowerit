import React, { useState, useMemo } from 'react';
import { Sparkles, CheckCircle2, XCircle, ArrowRight, ArrowLeft, BookOpen, Lightbulb, RotateCcw, Award, Check, Shuffle, FileText, Bookmark, List, Search, PlayCircle } from 'lucide-react';
import { SENTENCE_DRILL_LIST } from '../data/sentenceDrillData';
import { CloverMascot } from './CloverMascot';
import { SentenceDrillItem } from '../types';
import { useHabit } from '../context/HabitContext';
import confetti from 'canvas-confetti';
import {
  PersistedSentenceDrillProgress,
  loadSentenceDrillProgress,
  saveSentenceDrillProgress,
  logHabitActivity,
} from '../utils/activityHistory';

interface SentenceDrillProps {
  onBack?: () => void;
}

export const SentenceDrillGame: React.FC<SentenceDrillProps> = () => {
  const { theme } = useHabit();
  const isCoastal = theme === 'coastal';

  const [viewMode, setViewMode] = useState<'list' | 'drill'>('list');
  const [selectedDrillId, setSelectedDrillId] = useState<string>(SENTENCE_DRILL_LIST[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  
  const [userInput, setUserInput] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showVocabHints, setShowVocabHints] = useState(false);
  const [showGrammarModal, setShowGrammarModal] = useState(false);
  const [score, setScore] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [completedDrills, setCompletedDrills] = useState<Record<string, PersistedSentenceDrillProgress>>(() =>
    loadSentenceDrillProgress()
  );

  // Filtered list based on level and search query
  const filteredList = useMemo(() => {
    return SENTENCE_DRILL_LIST.filter(item => {
      const matchLevel = selectedLevel === 'All' || item.level === selectedLevel;
      if (!matchLevel) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.indonesian.toLowerCase().includes(q) ||
        item.targetEnglish.toLowerCase().includes(q) ||
        item.grammarTopic.toLowerCase().includes(q) ||
        (item.sourceArticleTitle && item.sourceArticleTitle.toLowerCase().includes(q))
      );
    });
  }, [selectedLevel, searchQuery]);

  // The active item being drilled
  const currentItem = useMemo(() => {
    const found = SENTENCE_DRILL_LIST.find(item => item.id === selectedDrillId);
    return found || filteredList[0] || SENTENCE_DRILL_LIST[0];
  }, [selectedDrillId, filteredList]);

  // Current item's index in the filtered list
  const currentFilteredIndex = useMemo(() => {
    return filteredList.findIndex(item => item.id === currentItem.id);
  }, [filteredList, currentItem]);

  // Smart Evaluation function
  const evaluationResult = useMemo(() => {
    if (!isSubmitted) return null;

    const normalize = (str: string) =>
      str
        .toLowerCase()
        .replace(/[^\w\s]/g, '')
        .trim()
        .replace(/\s+/g, ' ');

    const cleanUser = normalize(userInput);
    const targetNorms = [currentItem.targetEnglish, ...currentItem.acceptedVariations].map(normalize);

    const isExactMatch = targetNorms.includes(cleanUser);

    // Partial word overlap metric
    const targetWords = normalize(currentItem.targetEnglish).split(' ');
    const userWords = cleanUser.split(' ');
    let matchedWordsCount = 0;

    userWords.forEach(w => {
      if (targetWords.includes(w)) matchedWordsCount++;
    });

    const matchRatio = targetWords.length > 0 ? matchedWordsCount / targetWords.length : 0;
    const isPassing = isExactMatch || matchRatio >= 0.75;

    return {
      isExactMatch,
      isPassing,
      matchRatio: Math.round(matchRatio * 100),
      missingKeyWords: targetWords.filter(w => !userWords.includes(w) && w.length > 3)
    };
  }, [isSubmitted, userInput, currentItem]);

  const selectDrill = (item: SentenceDrillItem) => {
    setSelectedDrillId(item.id);
    setUserInput('');
    setIsSubmitted(false);
    setShowVocabHints(false);
    setViewMode('drill');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isSubmitted) return;

    setIsSubmitted(true);
    setTotalAnswered(prev => prev + 1);

    const normalize = (str: string) =>
      str.toLowerCase().replace(/[^\w\s]/g, '').trim().replace(/\s+/g, ' ');
    const cleanUser = normalize(userInput);
    const targetNorms = [currentItem.targetEnglish, ...currentItem.acceptedVariations].map(normalize);
    const isExact = targetNorms.includes(cleanUser);

    const targetWords = normalize(currentItem.targetEnglish).split(' ');
    const userWords = cleanUser.split(' ');
    let matchCount = 0;
    userWords.forEach(w => {
      if (targetWords.includes(w)) matchCount++;
    });
    const ratio = targetWords.length > 0 ? matchCount / targetWords.length : 0;
    const passed = isExact || ratio >= 0.75;

    const matchPct = Math.round(ratio * 100);
    setCompletedDrills((prev) => {
      const existing = prev[currentItem.id];
      const next: Record<string, PersistedSentenceDrillProgress> = {
        ...prev,
        [currentItem.id]: {
          passed: passed || Boolean(existing?.passed),
          matchRatio: Math.max(matchPct, existing?.matchRatio ?? 0),
          attempts: (existing?.attempts ?? 0) + 1,
          lastPracticedAt: Date.now(),
        },
      };
      saveSentenceDrillProgress(next);
      return next;
    });

    logHabitActivity({
      habitKey: 'sentence-drill',
      habitLabel: 'Latihan Kalimat Inggris',
      category: 'bahasa',
      itemTitle: currentItem.indonesian,
      detailText: `${currentItem.grammarTopic} (${currentItem.level})`,
      scoreText: `Kecocokan ${matchPct}%`,
      isCorrect: passed,
      quizCountDelta: 1,
    });

    if (passed) {
      setScore(prev => prev + 1);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: isCoastal ? ['#3A6B88', '#F59E0B', '#60A5FA'] : ['#10B981', '#F59E0B', '#3B82F6']
      });
    }
  };

  const handleNext = () => {
    setUserInput('');
    setIsSubmitted(false);
    setShowVocabHints(false);
    if (filteredList.length > 0) {
      const nextIdx = (currentFilteredIndex + 1) % filteredList.length;
      setSelectedDrillId(filteredList[nextIdx].id);
    }
  };

  const handlePrev = () => {
    setUserInput('');
    setIsSubmitted(false);
    setShowVocabHints(false);
    if (filteredList.length > 0) {
      const prevIdx = (currentFilteredIndex - 1 + filteredList.length) % filteredList.length;
      setSelectedDrillId(filteredList[prevIdx].id);
    }
  };

  const handleReset = () => {
    setUserInput('');
    setIsSubmitted(false);
    setShowVocabHints(false);
    setScore(0);
    setTotalAnswered(0);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Header Bento Card */}
      <div className={`${isCoastal ? 'bg-[#EBF1F5] border-[#334155] shadow-[4px_4px_0px_0px_#334155]' : 'bg-[#ECFDF5] border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'} border-2 rounded-2xl sm:rounded-3xl p-4 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6`}>
        <div className="space-y-2 text-left w-full flex-1 min-w-0">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 ${isCoastal ? 'border-[#334155] shadow-[2px_2px_0px_0px_#334155] text-[#3A6B88]' : 'border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319] text-[#047857]'} text-[10px] sm:text-xs font-black tracking-wider uppercase`}>
            <Sparkles className={`w-3.5 h-3.5 ${isCoastal ? 'fill-[#4A7C9B] text-[#4A7C9B]' : 'fill-[#10B981] text-[#10B981]'} shrink-0`} />
            <span>LATIHAN PENULISAN KALIMAT BAHASA INGGRIS</span>
          </div>
          <h1 className={`text-xl sm:text-2xl md:text-3xl font-black ${isCoastal ? 'text-[#334155]' : 'text-[#2D2319]'} tracking-tight break-words`}>
            Latihan Buat Kalimat Bahasa Inggris
          </h1>
          <p className={`text-xs sm:text-sm ${isCoastal ? 'text-[#475569]' : 'text-[#574332]'} font-semibold max-w-xl leading-relaxed break-words`}>
            Pilih kalimat dari daftar untuk melatih kemampuan menyusun kalimat bahasa Inggris. Dilengkapi bank kosakata, evaluasi akurasi instan, dan modul grammar SMA.
          </p>

          {/* View Mode Switcher & Stats */}
          <div className="flex items-center gap-2 pt-2 flex-wrap">
            {/* View Mode Toggle */}
            <div className={`flex items-center bg-white p-1 rounded-xl border-2 ${isCoastal ? 'border-[#334155] shadow-[2px_2px_0px_0px_#334155]' : 'border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'} text-xs font-black`}>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === 'list'
                    ? isCoastal ? 'bg-[#3A6B88] text-white shadow-xs' : 'bg-[#10B981] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Daftar Kalimat ({SENTENCE_DRILL_LIST.length})</span>
              </button>

              <button
                onClick={() => setViewMode('drill')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === 'drill'
                    ? isCoastal ? 'bg-[#3A6B88] text-white shadow-xs' : 'bg-[#10B981] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Mode Latihan</span>
              </button>
            </div>

            <div className={`bg-white px-3 py-1.5 border-2 ${isCoastal ? 'border-[#334155] shadow-[2px_2px_0px_0px_#334155] text-[#334155]' : 'border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319] text-[#2D2319]'} rounded-xl flex items-center gap-1.5 text-xs font-black`}>
              <Award className={`w-4 h-4 ${isCoastal ? 'text-[#4A7C9B]' : 'text-amber-600'}`} />
              <span>Skor: {score} / {totalAnswered}</span>
            </div>

            <button
              onClick={() => setShowGrammarModal(true)}
              className={`px-3 py-1.5 ${isCoastal ? 'bg-[#FDFBF7] hover:bg-[#F3EFE6] border-[#334155] shadow-[2px_2px_0px_0px_#334155] text-[#334155]' : 'bg-[#FEF3C7] hover:bg-[#FDE68A] border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319] text-[#2D2319]'} rounded-xl border-2 text-xs font-black cursor-pointer flex items-center gap-1.5`}
            >
              <FileText className={`w-3.5 h-3.5 ${isCoastal ? 'text-[#4A7C9B]' : 'text-amber-700'}`} /> Modul Grammar SMA
            </button>
          </div>
        </div>

        <div className="shrink-0 self-center">
          <div className={`relative p-2 bg-white rounded-2xl border-2 ${isCoastal ? 'border-[#334155] shadow-[3px_3px_0px_0px_#334155]' : 'border-[#2D2319] shadow-[3px_3px_0px_0px_#2D2319]'}`}>
            <CloverMascot type="sentence" size={90} />
          </div>
        </div>
      </div>

      {/* VIEW 1: DAFTAR KALIMAT (LIST VIEW) */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {/* Filter Bar & Search Controls */}
          <div className={`bg-white border-2 ${isCoastal ? 'border-[#334155] shadow-[3px_3px_0px_0px_#334155]' : 'border-[#2D2319] shadow-[3px_3px_0px_0px_#2D2319]'} rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3`}>
            {/* Level Filter Pills */}
            <div className="flex items-center gap-1 flex-wrap w-full sm:w-auto">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map(lvl => (
                <button
                  key={lvl}
                  onClick={() => setSelectedLevel(lvl)}
                  className={`px-3 py-1 rounded-lg text-xs font-black uppercase transition-all cursor-pointer ${
                    selectedLevel === lvl
                      ? isCoastal ? 'bg-[#3A6B88] text-white shadow-xs' : 'bg-[#10B981] text-white shadow-xs'
                      : isCoastal ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {lvl === 'All' ? 'Semua Tingkat' : lvl}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Cari kalimat atau grammar..."
                className={`w-full pl-9 pr-3 py-1.5 text-xs font-semibold rounded-xl border-2 ${isCoastal ? 'border-[#334155] focus:ring-[#3A6B88]' : 'border-[#2D2319] focus:ring-[#10B981]'} focus:outline-none bg-[#FFFDF9]`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* List Counter and Information */}
          <div className="flex items-center justify-between px-1 text-xs font-bold text-slate-600">
            <span>Menampilkan <strong>{filteredList.length}</strong> kalimat yang dapat dilatih:</span>
            {Object.keys(completedDrills).length > 0 && (
              <span className={`${isCoastal ? 'text-[#3A6B88]' : 'text-emerald-700'}`}>
                {Object.values(completedDrills).filter((d): d is { passed: boolean; matchRatio: number } => Boolean(d && (d as any).passed)).length} dari {SENTENCE_DRILL_LIST.length} diselesaikan
              </span>
            )}
          </div>

          {/* Sentence Items List */}
          <div className="space-y-3">
            {filteredList.length === 0 ? (
              <div className={`bg-white border-2 ${isCoastal ? 'border-[#334155]' : 'border-[#2D2319]'} rounded-2xl p-8 text-center space-y-2`}>
                <p className="text-sm font-bold text-slate-600">Tidak ada kalimat yang cocok dengan pencarian.</p>
                <button
                  onClick={() => { setSelectedLevel('All'); setSearchQuery(''); }}
                  className={`text-xs font-black uppercase underline ${isCoastal ? 'text-[#3A6B88]' : 'text-[#047857]'}`}
                >
                  Reset Filter & Pencarian
                </button>
              </div>
            ) : (
              filteredList.map((item, idx) => {
                const isCurrentActive = item.id === currentItem.id;
                const drillStatus = completedDrills[item.id];

                return (
                  <div
                    key={item.id}
                    onClick={() => selectDrill(item)}
                    className={`group bg-white border-2 ${
                      isCurrentActive
                        ? isCoastal ? 'border-[#3A6B88] shadow-[4px_4px_0px_0px_#3A6B88]' : 'border-[#10B981] shadow-[4px_4px_0px_0px_#10B981]'
                        : isCoastal ? 'border-[#334155] shadow-[3px_3px_0px_0px_#334155] hover:border-[#3A6B88]' : 'border-[#2D2319] shadow-[3px_3px_0px_0px_#2D2319] hover:border-[#10B981]'
                    } rounded-2xl p-4 sm:p-5 transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}
                  >
                    <div className="space-y-2 flex-1 min-w-0">
                      {/* Badges Row */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md border ${
                          isCoastal ? 'bg-[#EBF1F5] text-[#3A6B88] border-[#4A7C9B]/30' : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        }`}>
                          #{idx + 1} • {item.level}
                        </span>

                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                          {item.grammarTopic}
                        </span>

                        {drillStatus?.passed && (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Sudah Selesai
                          </span>
                        )}
                      </div>

                      {/* Indonesian Sentence Text */}
                      <p className={`text-sm sm:text-base font-bold ${isCoastal ? 'text-[#334155]' : 'text-[#2D2319]'} leading-relaxed group-hover:text-amber-900 transition-colors`}>
                        "{item.indonesian}"
                      </p>

                      {/* Source Citation */}
                      {item.sourceArticleTitle && (
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                          <Bookmark className="w-3 h-3 shrink-0" />
                          <span className="truncate">Sumber: {item.sourceArticleTitle}</span>
                        </div>
                      )}
                    </div>

                    {/* Action Button */}
                    <div className="shrink-0 w-full sm:w-auto flex justify-end">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          selectDrill(item);
                        }}
                        className={`w-full sm:w-auto px-4 py-2 rounded-xl border-2 text-xs font-black uppercase flex items-center justify-center gap-1.5 transition-all ${
                          isCoastal
                            ? 'bg-[#3A6B88] hover:bg-[#2C526A] text-white border-[#334155] shadow-[2px_2px_0px_0px_#334155]'
                            : 'bg-[#10B981] hover:bg-[#059669] text-white border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
                        }`}
                      >
                        <span>{drillStatus ? 'Latih Ulang' : 'Latih Kalimat Ini'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: DRILL / PRACTICE VIEW */}
      {viewMode === 'drill' && (
        <div className="space-y-4">
          {/* Back & Navigation Bar */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 rounded-xl border-2 ${isCoastal ? 'bg-white hover:bg-slate-50 text-[#334155] border-[#334155] shadow-[2px_2px_0px_0px_#334155]' : 'bg-white hover:bg-stone-50 text-[#2D2319] border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'} text-xs font-black uppercase flex items-center gap-1.5 cursor-pointer transition-all`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>← Kembali ke Daftar Kalimat</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrev}
                disabled={filteredList.length <= 1}
                className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black bg-white ${isCoastal ? 'border-[#334155] text-[#334155] shadow-[2px_2px_0px_0px_#334155]' : 'border-[#2D2319] text-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'} disabled:opacity-40 cursor-pointer`}
              >
                ‹ Sebelumnya
              </button>

              <span className={`text-xs font-black px-3 py-1.5 bg-white rounded-xl border-2 ${isCoastal ? 'border-[#334155] text-[#334155]' : 'border-[#2D2319] text-[#2D2319]'}`}>
                {currentFilteredIndex >= 0 ? currentFilteredIndex + 1 : 1} / {filteredList.length}
              </span>

              <button
                onClick={handleNext}
                disabled={filteredList.length <= 1}
                className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black bg-white ${isCoastal ? 'border-[#334155] text-[#334155] shadow-[2px_2px_0px_0px_#334155]' : 'border-[#2D2319] text-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'} disabled:opacity-40 cursor-pointer`}
              >
                Selanjutnya ›
              </button>
            </div>
          </div>

          {/* Main Sentence Drill Box */}
          <div className={`w-full bg-white border-2 ${isCoastal ? 'border-[#334155] shadow-[4px_4px_0px_0px_#334155]' : 'border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'} rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 space-y-5 sm:space-y-6`}>
            {/* Top Info Bar */}
            <div className="flex items-center justify-between border-b-2 border-slate-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <span className={`text-[11px] sm:text-xs font-black uppercase ${isCoastal ? 'text-[#3A6B88] bg-[#EBF1F5] border-[#4A7C9B]/40' : 'text-[#047857] bg-[#ECFDF5] border-[#10B981]/40'} px-2.5 py-1 rounded-lg border shrink-0`}>
                  Kalimat #{currentFilteredIndex >= 0 ? currentFilteredIndex + 1 : 1} • {currentItem.level}
                </span>
                <span className={`text-[11px] sm:text-xs font-bold ${isCoastal ? 'text-[#475569]' : 'text-slate-600'} truncate`}>
                  Topik: {currentItem.grammarTopic}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setShowVocabHints(!showVocabHints)}
                  className={`flex items-center gap-1.5 px-3 py-1 ${isCoastal ? 'bg-[#FDFBF7] hover:bg-[#F3EFE6] text-[#334155] border-[#334155]/30' : 'bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#78350F] border-[#B45309]/30'} text-xs font-black rounded-lg border transition-all cursor-pointer shadow-xs`}
                >
                  <Lightbulb className={`w-3.5 h-3.5 ${isCoastal ? 'text-[#4A7C9B]' : 'text-amber-600'}`} />
                  {showVocabHints ? 'Sembunyikan Vocab' : 'Bantuan Vocab'}
                </button>
              </div>
            </div>

            {/* Source Citation Badge */}
            {currentItem.sourceArticleTitle && (
              <div className={`flex items-center gap-1.5 text-[11px] font-bold ${isCoastal ? 'text-[#3A6B88] bg-[#EBF1F5] border-[#93C5FD]' : 'text-[#047857] bg-emerald-50/80 border-emerald-200'} px-3 py-2 rounded-xl w-full min-w-0 break-words border`}>
                <Bookmark className={`w-3.5 h-3.5 ${isCoastal ? 'text-[#4A7C9B]' : 'text-emerald-600'} shrink-0`} />
                <span className="break-words">Dikutip dari: <strong>{currentItem.sourceArticleTitle}</strong></span>
              </div>
            )}

            {/* Indonesian Prompt Sentence */}
            <div className={`w-full ${isCoastal ? 'bg-[#FDFBF7] border-[#334155] shadow-[3px_3px_0px_0px_#334155]' : 'bg-[#FAF6EE] border-[#2D2319] shadow-[3px_3px_0px_0px_#2D2319]'} p-4 sm:p-6 md:p-7 rounded-2xl border-2 space-y-2 min-w-0`}>
              <div className="flex items-center justify-between">
                <span className={`text-[10px] sm:text-xs font-black uppercase ${isCoastal ? 'text-[#475569]' : 'text-[#8C6B4F]'} tracking-wider block`}>
                  🇮🇩 Kalimat Bahasa Indonesia:
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 bg-white/80 rounded-md border ${isCoastal ? 'border-[#334155]/20 text-[#334155]' : 'border-[#2D2319]/20 text-[#574332]'}`}>
                  Tingkat: {currentItem.level}
                </span>
              </div>
              <p className={`text-base sm:text-lg md:text-xl font-black ${isCoastal ? 'text-[#334155]' : 'text-[#2D2319]'} leading-relaxed break-words [overflow-wrap:anywhere]`}>
                "{currentItem.indonesian}"
              </p>
            </div>

            {/* Vocab Hints Box (Collapsible / Toggleable) */}
            {showVocabHints && (
              <div className={`w-full ${isCoastal ? 'bg-[#F8FAFC] border-[#4A7C9B]/40' : 'bg-[#FFFBEB] border-[#D97706]/40'} p-4 sm:p-5 rounded-2xl border-2 space-y-2.5 animate-fadeIn min-w-0`}>
                <div className={`flex items-center gap-2 text-xs font-black ${isCoastal ? 'text-[#334155]' : 'text-[#92400E]'} uppercase`}>
                  <Lightbulb className={`w-4 h-4 ${isCoastal ? 'text-[#4A7C9B]' : 'text-amber-600'} shrink-0`} />
                  <span>Daftar Kosakata & Frasa Kunci untuk Membantu:</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {currentItem.vocabHints.map((vh, i) => (
                    <div key={i} className={`bg-white p-2.5 sm:p-3 rounded-xl border ${isCoastal ? 'border-[#4A7C9B]/30' : 'border-[#D97706]/30'} text-xs flex justify-between items-center gap-2 min-w-0`}>
                      <span className={`font-bold ${isCoastal ? 'text-[#334155]' : 'text-slate-700'} truncate`}>{vh.indonesian}</span>
                      <span className={`font-mono font-black ${isCoastal ? 'text-[#3A6B88] bg-[#EBF1F5]' : 'text-[#047857] bg-emerald-50'} px-2 py-0.5 rounded shrink-0`}>
                        {vh.english}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* User Input Form */}
            <form onSubmit={handleSubmit} className="space-y-4 w-full min-w-0">
              <div>
                <label className={`block text-xs font-black uppercase ${isCoastal ? 'text-[#334155]' : 'text-[#2D2319]'} mb-1.5`}>
                  🇬🇧 Ketik Kalimat dalam Bahasa Inggris:
                </label>
                <textarea
                  rows={3}
                  value={userInput}
                  onChange={e => setUserInput(e.target.value)}
                  disabled={isSubmitted}
                  placeholder="Type your English translation here..."
                  className={`w-full p-3.5 sm:p-4 rounded-2xl border-2 ${isCoastal ? 'border-[#334155] focus:ring-[#3A6B88] text-[#334155]' : 'border-[#2D2319] focus:ring-[#10B981] text-[#2D2319]'} focus:outline-none focus:ring-2 font-sans text-sm sm:text-base bg-[#FFFDF9] resize-none shadow-[inset_2px_2px_0px_0px_rgba(0,0,0,0.05)] leading-relaxed break-words`}
                />
              </div>

              {!isSubmitted ? (
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!userInput.trim()}
                    className={`w-full sm:w-auto py-3 px-8 ${isCoastal ? 'bg-[#3A6B88] hover:bg-[#2C526A] border-[#334155] shadow-[3px_3px_0px_0px_#334155]' : 'bg-[#10B981] hover:bg-[#059669] border-[#2D2319] shadow-[3px_3px_0px_0px_#2D2319]'} disabled:bg-slate-300 disabled:text-slate-500 text-white font-black uppercase text-xs sm:text-sm rounded-xl border-2 active:translate-y-0.5 active:shadow-none flex items-center justify-center gap-2 cursor-pointer transition-all`}
                  >
                    <span>Periksa & Koreksi Kalimat</span>
                    <Check className="w-4 h-4 stroke-[3]" />
                  </button>
                </div>
              ) : null}
            </form>

            {/* Feedback & Correction Section */}
            {isSubmitted && evaluationResult && (
              <div className="w-full space-y-4 pt-4 border-t-2 border-slate-100 animate-fadeIn min-w-0">
                <div
                  className={`p-4 sm:p-6 rounded-2xl border-2 ${isCoastal ? 'border-[#1E293B] shadow-[4px_4px_0px_0px_#1E293B]' : 'border-[#2D2319] shadow-[4px_4px_0px_0px_#2D2319]'} space-y-4 w-full min-w-0 ${
                    evaluationResult.isPassing
                      ? isCoastal ? 'bg-[#D6E2EC]' : 'bg-[#E9EDC9]'
                      : isCoastal ? 'bg-[#E8EEF3]' : 'bg-[#FDE8E4]'
                  }`}
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className={`text-sm sm:text-base font-black flex items-center gap-2 break-words ${
                      evaluationResult.isPassing
                        ? isCoastal ? 'text-[#1E3A5F]' : 'text-[#283618]'
                        : isCoastal ? 'text-[#1E3A5F]' : 'text-[#8B3A2B]'
                    }`}>
                      {evaluationResult.isExactMatch ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 shrink-0" /> LUAR BIASA! TERJEMAHAN PERSIS TEPAT 🎉
                        </>
                      ) : evaluationResult.isPassing ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 shrink-0" /> BAGUS! STRUKTUR SUDAH BENAR ({evaluationResult.matchRatio}%)
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 shrink-0" /> PERLU PENYESUAIAN STRUKTUR GRAMMAR
                        </>
                      )}
                    </span>
                  </div>

                  {/* Target Correct Sentence Reference */}
                  <div className={`space-y-2.5 bg-white/90 p-4 rounded-xl border ${isCoastal ? 'border-[#334155]/20' : 'border-[#2D2319]/20'} text-xs sm:text-sm w-full min-w-0`}>
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-500 block">
                        Target Kalimat Bahasa Inggris:
                      </span>
                      <p className={`text-sm sm:text-base font-black ${isCoastal ? 'text-[#3A6B88]' : 'text-[#047857]'} break-words [overflow-wrap:anywhere] leading-relaxed`}>
                        {currentItem.targetEnglish}
                      </p>
                    </div>

                    {currentItem.acceptedVariations.length > 0 && (
                      <div className="pt-2 border-t border-slate-200 space-y-1">
                        <span className="text-[10px] font-black uppercase text-slate-500 block">
                          Variasi Lain yang Juga Diterima:
                        </span>
                        <ul className="list-disc list-inside text-xs font-semibold text-slate-700 space-y-1 mt-0.5">
                          {currentItem.acceptedVariations.map((v, idx) => (
                            <li key={idx} className="break-words [overflow-wrap:anywhere]">
                              "{v}"
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Grammar Rule & Pedagogical Feedback */}
                  <div className={`${isCoastal ? 'bg-[#FDFBF7] border-[#334155]/20' : 'bg-[#FAF6EE] border-[#2D2319]/20'} p-4 rounded-xl border space-y-1.5 text-xs w-full min-w-0`}>
                    <div className={`flex items-center gap-1.5 font-black uppercase ${isCoastal ? 'text-[#334155]' : 'text-[#92400E]'}`}>
                      <BookOpen className={`w-4 h-4 ${isCoastal ? 'text-[#4A7C9B]' : 'text-amber-700'} shrink-0`} />
                      <span>Kaidah Grammar: {currentItem.grammarTopic}</span>
                    </div>
                    <p className={`font-medium ${isCoastal ? 'text-[#475569]' : 'text-[#4A3B2C]'} leading-relaxed break-words`}>
                      {currentItem.grammarExplanation}
                    </p>
                  </div>
                </div>

                {/* Actions Row */}
                <div className="flex justify-between items-center pt-2 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleReset}
                      className={`py-2.5 px-4 bg-white hover:bg-stone-50 ${isCoastal ? 'text-[#334155] border-[#334155] shadow-[2px_2px_0px_0px_#334155]' : 'text-[#574332] border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'} font-black uppercase text-xs rounded-xl border-2 cursor-pointer flex items-center gap-1.5`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Ulangi Kalimat Ini
                    </button>

                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      className={`py-2.5 px-4 bg-white hover:bg-stone-50 ${isCoastal ? 'text-[#334155] border-[#334155] shadow-[2px_2px_0px_0px_#334155]' : 'text-[#574332] border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'} font-black uppercase text-xs rounded-xl border-2 cursor-pointer flex items-center gap-1.5`}
                    >
                      <List className="w-3.5 h-3.5" /> Pilih Kalimat Lain
                    </button>
                  </div>

                  <button
                    onClick={handleNext}
                    className={`py-3 px-7 ${isCoastal ? 'bg-[#4A7C9B] hover:bg-[#3A6B88] text-white border-[#334155] shadow-[3px_3px_0px_0px_#334155]' : 'bg-[#F59E0B] hover:bg-[#D97706] text-[#2D2319] border-[#2D2319] shadow-[3px_3px_0px_0px_#2D2319]'} font-black uppercase text-sm rounded-xl border-2 active:translate-y-0.5 active:shadow-none flex items-center gap-2 cursor-pointer transition-all`}
                  >
                    <span>Kalimat Selanjutnya</span>
                    <ArrowRight className="w-4 h-4 stroke-[3]" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SMA Grammar Module Reference Modal */}
      {showGrammarModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className={`bg-white border-2 ${isCoastal ? 'border-[#334155] shadow-[6px_6px_0px_0px_#334155]' : 'border-[#2D2319] shadow-[6px_6px_0px_0px_#2D2319]'} rounded-2xl max-w-2xl w-full p-6 max-h-[85vh] overflow-y-auto space-y-4`}>
            <div className="flex items-center justify-between border-b-2 border-slate-100 pb-3">
              <h3 className={`text-lg font-black ${isCoastal ? 'text-[#334155]' : 'text-[#2D2319]'} flex items-center gap-2`}>
                <BookOpen className={`w-5 h-5 ${isCoastal ? 'text-[#3A6B88]' : 'text-[#047857]'}`} /> Panduan Ringkas Modul Grammar SMA
              </h3>
              <button
                onClick={() => setShowGrammarModal(false)}
                className="p-1 text-slate-400 hover:text-slate-900 font-black cursor-pointer text-lg"
              >
                ✕
              </button>
            </div>

            <div className={`space-y-4 text-xs ${isCoastal ? 'text-[#334155]' : 'text-[#2D2319]'}`}>
              <div className={`${isCoastal ? 'bg-[#FDFBF7] border-[#334155]/20' : 'bg-[#FAF6EE] border-[#2D2319]/20'} p-3.5 rounded-xl border space-y-1`}>
                <h4 className={`font-black ${isCoastal ? 'text-[#3A6B88]' : 'text-[#047857]'}`}>1. Tenses Dasar (Present, Past, Perfect)</h4>
                <p className="font-medium text-slate-700">
                  • <strong>Simple Present:</strong> S + V1/V-s (untuk fakta umum, temuan riset, kebiasaan).<br />
                  • <strong>Present Perfect:</strong> S + have/has + V3 (kejadian masa lalu yang hasilnya masih relevan: "Scientists have discovered...").
                </p>
              </div>

              <div className={`${isCoastal ? 'bg-[#FDFBF7] border-[#334155]/20' : 'bg-[#FAF6EE] border-[#2D2319]/20'} p-3.5 rounded-xl border space-y-1`}>
                <h4 className={`font-black ${isCoastal ? 'text-[#3A6B88]' : 'text-[#047857]'}`}>2. Conditional Sentences (Pengandaian)</h4>
                <p className="font-medium text-slate-700">
                  • <strong>Type 1:</strong> If + S + V1, S + will + V1 (kemungkinan nyata di masa depan: "If temperatures rise, heatwaves will become...").<br />
                  • <strong>Type 2:</strong> If + S + V2, S + would + V1 (pengandaian tidak nyata di masa sekarang).
                </p>
              </div>

              <div className={`${isCoastal ? 'bg-[#FDFBF7] border-[#334155]/20' : 'bg-[#FAF6EE] border-[#2D2319]/20'} p-3.5 rounded-xl border space-y-1`}>
                <h4 className={`font-black ${isCoastal ? 'text-[#3A6B88]' : 'text-[#047857]'}`}>3. Passive Voice & Gerunds</h4>
                <p className="font-medium text-slate-700">
                  • <strong>Passive:</strong> S + be (is/are/was/were) + V3 (fokus pada objek/korban/hasil buatan: "The sponge was made from...").<br />
                  • <strong>Gerund Subject:</strong> V-ing sebagai subjek tunggal ("Breathing through the nose lowers blood pressure").
                </p>
              </div>

              <div className={`${isCoastal ? 'bg-[#FDFBF7] border-[#334155]/20' : 'bg-[#FAF6EE] border-[#2D2319]/20'} p-3.5 rounded-xl border space-y-1`}>
                <h4 className={`font-black ${isCoastal ? 'text-[#3A6B88]' : 'text-[#047857]'}`}>4. Relative Clauses & Conjunctions</h4>
                <p className="font-medium text-slate-700">
                  • <strong>Who / Which / That:</strong> Klausa penjelas subjek ("Teens who limit social media...").<br />
                  • <strong>Although / Even though:</strong> Menyatakan kontras ("Although plastics decompose slowly...").<br />
                  • <strong>So that / In order that:</strong> Menyatakan tujuan ("...so that the brain can clear toxins").
                </p>
              </div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t-2 border-slate-100">
              <a
                href="https://aguswuryanto.wordpress.com/wp-content/uploads/2010/09/english-modul-for-sma.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className={`text-xs font-black ${isCoastal ? 'text-[#3A6B88]' : 'text-[#047857]'} hover:underline`}
              >
                Unduh PDF Modul Lengkap SMA ↗
              </a>
              <button
                onClick={() => setShowGrammarModal(false)}
                className={`py-2.5 px-6 ${isCoastal ? 'bg-[#3A6B88] hover:bg-[#2C526A] border-[#334155] shadow-[2px_2px_0px_0px_#334155]' : 'bg-[#10B981] hover:bg-[#059669] border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'} text-white font-black uppercase text-xs rounded-xl border-2 cursor-pointer`}
              >
                Tutup Panduan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
