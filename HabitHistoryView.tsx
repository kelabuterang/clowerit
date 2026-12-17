import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  History as HistoryIcon,
  Layers,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { useHabit } from '../context/HabitContext';
import {
  CombinedHistoryTimelineItem,
  HabitHistorySummary,
  HabitId,
  HistoryCategoryGroup,
  HistoryHabitKey,
} from '../types';
import {
  clearActivityLog,
  getCombinedRecentActivities,
  getHabitSummaries,
  getLocalDateStr,
} from '../utils/activityHistory';
import { MainTab } from './Navbar';

interface HabitHistoryViewProps {
  onNavigateHabit?: (targetTab: MainTab, habitTrack?: HabitId) => void;
  embedded?: boolean;
}

type CategoryFilter = 'all' | 'active' | HistoryCategoryGroup;
type SortMode = 'recent' | 'most-quizzes' | 'default';

function formatClockTime(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatRelativeDateTime(ts?: number): string {
  if (!ts) return 'Belum dikerjakan';
  const todayStr = getLocalDateStr(Date.now());
  const yesterdayStr = getLocalDateStr(Date.now() - 86_400_000);
  const targetStr = getLocalDateStr(ts);
  const clock = formatClockTime(ts);

  if (targetStr === todayStr) return `Hari ini · ${clock}`;
  if (targetStr === yesterdayStr) return `Kemarin · ${clock}`;

  try {
    const formatted = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ts));
    return `${formatted} · ${clock}`;
  } catch {
    return `${targetStr} · ${clock}`;
  }
}

function formatDateGroupHeader(dateStr: string): string {
  const todayStr = getLocalDateStr(Date.now());
  const yesterdayStr = getLocalDateStr(Date.now() - 86_400_000);
  if (dateStr === todayStr) return 'Hari Ini';
  if (dateStr === yesterdayStr) return 'Kemarin';
  try {
    const parsed = new Date(`${dateStr}T12:00:00`);
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return dateStr;
  }
}

export const HabitHistoryView: React.FC<HabitHistoryViewProps> = ({
  onNavigateHabit,
  embedded = false,
}) => {
  const { progress, theme } = useHabit();
  const isCoastal = theme === 'coastal';

  const [refreshTick, setRefreshTick] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [timelineHabitFilter, setTimelineHabitFilter] = useState<'all' | HistoryHabitKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleTimelineLimit, setVisibleTimelineLimit] = useState(40);
  const [confirmClearLog, setConfirmClearLog] = useState(false);

  // Sync automatically if window regains focus or storage changes
  useEffect(() => {
    const handleRefresh = () => setRefreshTick((t) => t + 1);
    window.addEventListener('focus', handleRefresh);
    window.addEventListener('storage', handleRefresh);
    return () => {
      window.removeEventListener('focus', handleRefresh);
      window.removeEventListener('storage', handleRefresh);
    };
  }, []);

  const summaries: HabitHistorySummary[] = useMemo(
    () => getHabitSummaries(progress),
    [progress, refreshTick]
  );

  const timelineItems: CombinedHistoryTimelineItem[] = useMemo(
    () => getCombinedRecentActivities(progress),
    [progress, refreshTick]
  );

  // Overall top totals
  const overallTotals = useMemo(() => {
    let activeHabitsCount = 0;
    let totalUniqueItems = 0;
    let totalQuizzesAndReviews = 0;
    let totalVocabItems = 0;

    for (const s of summaries) {
      if (s.uniquePracticed > 0 || s.totalQuizOrReviewCount > 0) {
        activeHabitsCount++;
      }
      totalUniqueItems += s.uniquePracticed;
      totalQuizzesAndReviews += s.totalQuizOrReviewCount;

      if (
        s.habitKey === 'kata-baku' ||
        s.habitKey === 'sinonim-antonim' ||
        s.habitKey === 'vocab-sr'
      ) {
        totalVocabItems += s.uniquePracticed;
      } else if (s.habitKey === 'ranting-kata') {
        totalVocabItems += s.masteredOrPassedCount;
      }
    }

    return {
      activeHabitsCount,
      totalHabitsCount: summaries.length,
      totalUniqueItems,
      totalQuizzesAndReviews,
      totalVocabItems,
    };
  }, [summaries]);

  const filteredSummaries = useMemo(() => {
    const filtered = summaries.filter((s) => {
      if (categoryFilter === 'all') return true;
      if (categoryFilter === 'active') {
        return s.uniquePracticed > 0 || s.totalQuizOrReviewCount > 0;
      }
      return s.category === categoryFilter;
    });

    if (sortMode === 'default') return filtered;

    return [...filtered].sort((a, b) => {
      if (sortMode === 'recent') {
        const tsA = a.lastActivityAt ?? 0;
        const tsB = b.lastActivityAt ?? 0;
        if (tsB !== tsA) return tsB - tsA;
        return b.totalQuizOrReviewCount - a.totalQuizOrReviewCount;
      }
      if (sortMode === 'most-quizzes') {
        if (b.totalQuizOrReviewCount !== a.totalQuizOrReviewCount) {
          return b.totalQuizOrReviewCount - a.totalQuizOrReviewCount;
        }
        return b.uniquePracticed - a.uniquePracticed;
      }
      return 0;
    });
  }, [summaries, categoryFilter, sortMode]);

  const timelineHabitOptions = useMemo(() => {
    const activeKeys = new Set(timelineItems.map((i) => i.habitKey));
    return summaries.filter((s) => activeKeys.has(s.habitKey));
  }, [summaries, timelineItems]);

  const filteredTimeline = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return timelineItems.filter((item) => {
      if (timelineHabitFilter !== 'all' && item.habitKey !== timelineHabitFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.habitLabel.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
      );
    });
  }, [timelineItems, timelineHabitFilter, searchQuery]);

  const groupedTimeline = useMemo(() => {
    const sliced = filteredTimeline.slice(0, visibleTimelineLimit);
    const groups: { date: string; label: string; items: CombinedHistoryTimelineItem[] }[] = [];
    for (const item of sliced) {
      const last = groups[groups.length - 1];
      if (last && last.date === item.date) {
        last.items.push(item);
      } else {
        groups.push({
          date: item.date,
          label: formatDateGroupHeader(item.date),
          items: [item],
        });
      }
    }
    return groups;
  }, [filteredTimeline, visibleTimelineLimit]);

  const handleOpenHabit = (summary: HabitHistorySummary) => {
    if (!onNavigateHabit) return;
    onNavigateHabit(summary.targetNavTab as MainTab, summary.targetHabitTrack);
  };

  const handleClearActivityLog = () => {
    clearActivityLog();
    setConfirmClearLog(false);
    setRefreshTick((t) => t + 1);
  };

  const borderMain = isCoastal ? 'border-[#1E293B]' : 'border-[#2D2319]';
  const shadowMain = isCoastal
    ? 'shadow-[4px_4px_0px_0px_#1E293B]'
    : 'shadow-[4px_4px_0px_0px_#2D2319]';
  const shadowSmall = isCoastal
    ? 'shadow-[2px_2px_0px_0px_#1E293B]'
    : 'shadow-[2px_2px_0px_0px_#2D2319]';

  return (
    <div
      className={`${
        embedded ? 'space-y-6' : 'max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-6'
      }`}
    >
      {/* Header Bento Card */}
      <div
        className={`${
          isCoastal ? 'bg-[#E8EFF4]' : 'bg-[#FEFAE0]'
        } border-2 ${borderMain} ${shadowMain} rounded-2xl sm:rounded-3xl p-5 sm:p-6 space-y-4`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-black tracking-wide text-slate-600">
              <HistoryIcon className="w-4 h-4 shrink-0" />
              <span>Riwayat & Rekap Latihan</span>
            </div>
            <h1
              className={`text-xl sm:text-2xl font-black tracking-tight ${
                isCoastal ? 'text-[#1E293B]' : 'text-[#2D2319]'
              }`}
            >
              History Habit & Total Kuis / Kosakata
            </h1>
            <p
              className={`text-xs sm:text-sm font-semibold max-w-2xl leading-relaxed ${
                isCoastal ? 'text-[#475569]' : 'text-[#574332]'
              }`}
            >
              Pantau habit yang baru saja kamu kerjakan serta jumlah kosakata, kartu, artikel, dan kuis yang telah diselesaikan di setiap habit.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setRefreshTick((t) => t + 1)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border-2 ${borderMain} ${shadowSmall} text-xs font-black whitespace-nowrap shrink-0 cursor-pointer hover:bg-slate-50 active:translate-y-0.5 transition-all`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Perbarui Data</span>
            </button>
          </div>
        </div>

        {/* 4-column Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className={`bg-white border-2 ${borderMain} rounded-xl p-3.5`}>
            <p className="text-[11px] font-bold text-slate-500">Habit Sudah Dikerjakan</p>
            <p
              className={`text-2xl font-black font-mono tabular-nums mt-0.5 ${
                isCoastal ? 'text-[#1E3A5F]' : 'text-[#283618]'
              }`}
            >
              {overallTotals.activeHabitsCount}
              <span className="text-sm font-bold text-slate-500">
                {' '}
                / {overallTotals.totalHabitsCount}
              </span>
            </p>
            <p className="text-[11px] font-semibold text-slate-600 mt-0.5">
              Modul habit aktif tersentuh
            </p>
          </div>

          <div className={`bg-white border-2 ${borderMain} rounded-xl p-3.5`}>
            <p className="text-[11px] font-bold text-slate-500">Total Kosakata Dipelajari</p>
            <p
              className={`text-2xl font-black font-mono tabular-nums mt-0.5 ${
                isCoastal ? 'text-[#3B6D8C]' : 'text-[#047857]'
              }`}
            >
              {overallTotals.totalVocabItems.toLocaleString('id-ID')}
            </p>
            <p className="text-[11px] font-semibold text-slate-600 mt-0.5">
              Kata Baku, Sinonim, Inggris & Bacaan
            </p>
          </div>

          <div className={`bg-white border-2 ${borderMain} rounded-xl p-3.5`}>
            <p className="text-[11px] font-bold text-slate-500">Total Item / Kartu Unik</p>
            <p
              className={`text-2xl font-black font-mono tabular-nums mt-0.5 ${
                isCoastal ? 'text-[#1E293B]' : 'text-[#2D2319]'
              }`}
            >
              {overallTotals.totalUniqueItems.toLocaleString('id-ID')}
            </p>
            <p className="text-[11px] font-semibold text-slate-600 mt-0.5">
              Artikel, kosakata, rumus & kalimat
            </p>
          </div>

          <div className={`bg-white border-2 ${borderMain} rounded-xl p-3.5`}>
            <p className="text-[11px] font-bold text-slate-500">Total Kuis & Review</p>
            <p
              className={`text-2xl font-black font-mono tabular-nums mt-0.5 ${
                isCoastal ? 'text-[#2D6A67]' : 'text-[#B45309]'
              }`}
            >
              {overallTotals.totalQuizzesAndReviews.toLocaleString('id-ID')}
            </p>
            <p className="text-[11px] font-semibold text-slate-600 mt-0.5">
              Soal & pengulangan diselesaikan
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 1: REKAP TOTAL KOSAKATA & KUIS PER HABIT */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2
              className={`text-lg sm:text-xl font-black tracking-tight ${
                isCoastal ? 'text-[#1E293B]' : 'text-[#2D2319]'
              }`}
            >
              Rekap Total per Habit
            </h2>
            <p
              className={`text-xs font-semibold ${
                isCoastal ? 'text-[#475569]' : 'text-[#574332]'
              }`}
            >
              Rincian jumlah kosakata, kartu, atau soal kuis yang sudah kamu kerjakan pada masing-masing habit
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Sort Selector */}
            <select
              aria-label="Urutkan rekap habit"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className={`px-3 py-1.5 rounded-xl bg-white border-2 ${borderMain} text-xs font-bold cursor-pointer focus:outline-none`}
            >
              <option value="recent">Urut: Baru Dikerjakan</option>
              <option value="most-quizzes">Urut: Kuis Terbanyak</option>
              <option value="default">Urut: Kategori Bawaan</option>
            </select>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'all', label: 'Semua Habit' },
              { id: 'active', label: 'Sudah Dikerjakan' },
              { id: 'bahasa', label: 'Kosakata & Bahasa' },
              { id: 'literasi', label: 'Literasi & Bacaan' },
              { id: 'matematika', label: 'Matematika & Logika' },
            ] as { id: CategoryFilter; label: string }[]
          ).map((tab) => {
            const active = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? isCoastal
                      ? 'bg-[#3B6D8C] text-white border-[#1E293B] shadow-[2px_2px_0px_0px_#1E293B]'
                      : 'bg-[#10B981] text-white border-[#2D2319] shadow-[2px_2px_0px_0px_#2D2319]'
                    : `bg-white text-slate-700 ${borderMain} hover:bg-slate-50`
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Per-Habit Summary Cards */}
        {filteredSummaries.length === 0 ? (
          <div
            className={`bg-white border-2 ${borderMain} ${shadowSmall} rounded-2xl p-8 text-center space-y-3`}
          >
            <Layers className="w-8 h-8 mx-auto text-slate-400" />
            <div className="space-y-1">
              <p className="text-sm font-black text-slate-800">
                Belum ada habit yang selesai pada filter ini
              </p>
              <p className="text-xs font-semibold text-slate-500">
                Pilih filter Semua Habit atau mulai satu latihan untuk melihat rekap totalnya di sini.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-4 py-2 rounded-xl border-2 ${borderMain} ${shadowSmall} bg-white text-xs font-black cursor-pointer hover:bg-slate-50`}
            >
              Tampilkan Semua Habit
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSummaries.map((item) => {
              const hasProgress =
                item.uniquePracticed > 0 || item.totalQuizOrReviewCount > 0;
              const coveragePct =
                item.totalAvailable > 0
                  ? Math.min(100, Math.round((item.uniquePracticed / item.totalAvailable) * 100))
                  : 0;

              return (
                <div
                  key={item.habitKey}
                  className={`bg-white border-2 ${borderMain} ${shadowMain} rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4`}
                >
                  <div className="space-y-3">
                    {/* Title + Clean Metadata */}
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          className={`text-base font-black leading-snug ${
                            isCoastal ? 'text-[#1E293B]' : 'text-[#2D2319]'
                          }`}
                        >
                          {item.name}
                        </h3>
                        {hasProgress && (
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isCoastal ? 'text-[#3B6D8C]' : 'text-[#10B981]'
                            }`}
                          />
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 flex-wrap">
                        <span>{item.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeDateTime(item.lastActivityAt)}</span>
                      </div>
                    </div>

                    <p className="text-xs font-medium text-slate-600 leading-relaxed">
                      {item.subtitle}
                    </p>

                    {/* Primary & Secondary Counts */}
                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-200">
                      <div>
                        <p className="text-[11px] font-semibold text-slate-500">
                          {item.primaryMetricLabel}
                        </p>
                        <p
                          className={`text-lg font-black font-mono tabular-nums ${
                            isCoastal ? 'text-[#1E3A5F]' : 'text-[#283618]'
                          }`}
                        >
                          {item.uniquePracticed.toLocaleString('id-ID')}
                          <span className="text-xs font-bold text-slate-400">
                            /{item.totalAvailable.toLocaleString('id-ID')}
                          </span>
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold text-slate-500">
                          {item.secondaryMetricLabel}
                        </p>
                        <p
                          className={`text-lg font-black font-mono tabular-nums ${
                            isCoastal ? 'text-[#3B6D8C]' : 'text-[#047857]'
                          }`}
                        >
                          {item.totalQuizOrReviewCount.toLocaleString('id-ID')}
                        </p>
                      </div>
                    </div>

                    {/* Coverage Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <span>
                          {item.extraMetricText
                            ? item.extraMetricText
                            : hasProgress
                            ? `Akurasi / Penguasaan ${item.accuracyOrMasteryPct}%`
                            : 'Belum ada latihan'}
                        </span>
                        <span className="font-mono tabular-nums font-bold">
                          {coveragePct}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isCoastal ? 'bg-[#3B6D8C]' : 'bg-[#10B981]'
                          }`}
                          style={{ width: `${coveragePct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action CTA */}
                  {onNavigateHabit && (
                    <button
                      type="button"
                      onClick={() => handleOpenHabit(item)}
                      className={`w-full py-2 px-4 rounded-xl border-2 ${borderMain} ${shadowSmall} text-xs font-black whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 cursor-pointer transition-all active:translate-y-0.5 ${
                        hasProgress
                          ? isCoastal
                            ? 'bg-[#D6E2EC] hover:bg-[#C6D7E5] text-[#1E3A5F]'
                            : 'bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#047857]'
                          : 'bg-white hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <span>{hasProgress ? 'Lanjut Latihan' : 'Mulai Habit'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: KRONOLOGI HABIT YANG BARU DIKERJAKAN */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2
              className={`text-lg sm:text-xl font-black tracking-tight ${
                isCoastal ? 'text-[#1E293B]' : 'text-[#2D2319]'
              }`}
            >
              Kronologi Aktivitas Terbaru
            </h2>
            <p
              className={`text-xs font-semibold ${
                isCoastal ? 'text-[#475569]' : 'text-[#574332]'
              }`}
            >
              Daftar urutan habit, bacaan, kosakata, dan kuis yang baru saja kamu kerjakan
            </p>
          </div>

          {timelineItems.length > 0 && (
            <div className="flex items-center gap-2 shrink-0">
              {!confirmClearLog ? (
                <button
                  type="button"
                  onClick={() => setConfirmClearLog(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-slate-300 hover:border-rose-500 text-xs font-bold text-slate-600 hover:text-rose-700 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Bersihkan Log Harian</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearActivityLog}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-black cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Hapus Log Aktivitas
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearLog(false)}
                    className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Search + Habit Dropdown Filter Bar */}
        <div
          className={`bg-white border-2 ${borderMain} ${shadowSmall} rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3`}
        >
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul artikel, kosakata, soal perkalian, atau nama habit..."
              className={`w-full pl-9 pr-3 py-2 text-xs font-semibold rounded-xl border-2 ${borderMain} bg-[#FFFDF9] focus:outline-none`}
            />
          </div>

          <select
            aria-label="Filter riwayat berdasarkan habit"
            value={timelineHabitFilter}
            onChange={(e) =>
              setTimelineHabitFilter(e.target.value as 'all' | HistoryHabitKey)
            }
            className={`px-3 py-2 rounded-xl bg-white border-2 ${borderMain} text-xs font-bold cursor-pointer focus:outline-none shrink-0`}
          >
            <option value="all">Semua Habit ({timelineItems.length})</option>
            {timelineHabitOptions.map((opt) => (
              <option key={opt.habitKey} value={opt.habitKey}>
                {opt.name}
              </option>
            ))}
          </select>
        </div>

        {/* Timeline Content */}
        {groupedTimeline.length === 0 ? (
          <div
            className={`bg-white border-2 ${borderMain} ${shadowMain} rounded-2xl p-8 text-center space-y-3`}
          >
            <Clock className="w-8 h-8 mx-auto text-slate-400" />
            <div className="space-y-1">
              <p className="text-sm font-black text-slate-800">
                Belum ada catatan aktivitas yang cocok
              </p>
              <p className="text-xs font-semibold text-slate-500 max-w-md mx-auto">
                Selesaikan satu artikel, kartu spaced repetition, atau kuis di habit mana saja untuk melihat daftar aktivitas terbaru di sini.
              </p>
            </div>
            {onNavigateHabit && (
              <button
                type="button"
                onClick={() => onNavigateHabit('habit')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 ${borderMain} ${shadowSmall} ${
                  isCoastal ? 'bg-[#3B6D8C] text-white' : 'bg-[#10B981] text-white'
                } text-xs font-black cursor-pointer`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Mulai Latihan Sekarang</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {groupedTimeline.map((group) => (
              <div
                key={group.date}
                className={`bg-white border-2 ${borderMain} ${shadowMain} rounded-2xl overflow-hidden`}
              >
                <div
                  className={`px-4 py-2.5 border-b-2 ${borderMain} ${
                    isCoastal ? 'bg-[#E8EFF4]' : 'bg-[#FEF3C7]'
                  } flex items-center justify-between gap-2`}
                >
                  <span
                    className={`text-xs font-black ${
                      isCoastal ? 'text-[#1E3A5F]' : 'text-[#2D2319]'
                    }`}
                  >
                    {group.label}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums font-bold text-slate-600">
                    {group.items.length} aktivitas
                  </span>
                </div>

                <div className="divide-y divide-slate-200">
                  {group.items.map((act) => (
                    <div
                      key={act.id}
                      className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 flex-wrap">
                          <span className="font-mono tabular-nums font-bold text-slate-700">
                            {formatClockTime(act.timestamp)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-bold ${
                              isCoastal ? 'text-[#3B6D8C]' : 'text-[#047857]'
                            }`}
                          >
                            {act.habitLabel}
                          </span>
                        </div>
                        <p className="text-sm font-black text-slate-900 break-words">
                          {act.title}
                        </p>
                        <p className="text-xs font-medium text-slate-600 break-words">
                          {act.subtitle}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 text-xs font-mono tabular-nums font-bold text-slate-700">
                        {act.vocabCount > 0 && (
                          <span className="text-slate-600">
                            +{act.vocabCount} kosakata
                          </span>
                        )}
                        <span
                          className={
                            isCoastal ? 'text-[#1E3A5F]' : 'text-[#283618]'
                          }
                        >
                          +{act.quizCount} kuis
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {filteredTimeline.length > visibleTimelineLimit && (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setVisibleTimelineLimit((prev) => prev + 40)}
                  className={`px-5 py-2 rounded-xl bg-white border-2 ${borderMain} ${shadowSmall} text-xs font-black cursor-pointer hover:bg-slate-50`}
                >
                  Tampilkan Lebih Banyak ({filteredTimeline.length - visibleTimelineLimit} lagi)
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
