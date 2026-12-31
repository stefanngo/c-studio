import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lightbulb,
  Search,
  Shuffle,
  Sparkles,
  Target,
} from 'lucide-react';
import { CodeWorkspace } from '../components/ide/CodeWorkspace';
import { SectionGuide } from '../components/layout/SectionGuide';
import { RichText } from '../components/ui/RichText';
import { getExerciseContextVi } from '../i18n/exercisesVi';
import { getUiText } from '../i18n/ui';
import {
  ALL_EXERCISES,
  filterExercises,
  isExerciseSolved,
  pickNextRecommended,
  pickShuffleBlind,
  type ExerciseSortMode,
  type ExerciseStatusFilter,
} from '../data/exercises';
import { useAppStore } from '../store/useAppStore';
import {
  ALL_SYLLABUS_TOPICS,
  type BankExercise,
  type DifficultyTier,
  type SyllabusTopic,
} from '../types';
import { computeEstimatedElo } from '../utils/planner';

interface ExerciseBankPageProps {
  initialEloFilter?: string; // e.g. "1200-1400"
  onOpenManDrawer: () => void;
}

function tierColor(tier: DifficultyTier): string {
  if (tier === 'easy') return 'bg-[var(--pass-soft)] text-[var(--pass)] border-[var(--pass)]/40';
  if (tier === 'moderate') return 'bg-[var(--warn-soft)] text-[var(--warn)] border-[var(--warn)]/40';
  return 'bg-[var(--fail-soft)] text-[var(--fail)] border-[var(--fail)]/40';
}

export const ExerciseBankPage: React.FC<ExerciseBankPageProps> = ({
  initialEloFilter,
  onOpenManDrawer,
}) => {
  const { state, toggleBlindMode, recordExerciseResult } = useAppStore();
  const t = getUiText(state.language);
  const isVi = state.language === 'vi';

  const [search, setSearch] = useState('');
  const [tier, setTier] = useState<'all' | DifficultyTier>('all');
  const [selectedTopics, setSelectedTopics] = useState<SyllabusTopic[]>([]);
  const [topicMatchMode, setTopicMatchMode] = useState<'any' | 'all'>('any');
  const [minElo, setMinElo] = useState(800);
  const [maxElo, setMaxElo] = useState(2000);
  const [statusFilter, setStatusFilter] = useState<ExerciseStatusFilter>('all');
  const [sortBy, setSortBy] = useState<ExerciseSortMode>('elo-asc');

  const [activeExercise, setActiveExercise] = useState<BankExercise | null>(null);
  const [pickBanner, setPickBanner] = useState<string | null>(null);
  const [revealCatch, setRevealCatch] = useState(false);

  useEffect(() => {
    if (initialEloFilter && initialEloFilter.includes('-')) {
      const [lo, hi] = initialEloFilter.split('-').map(Number);
      if (!Number.isNaN(lo) && !Number.isNaN(hi)) {
        setMinElo(lo);
        setMaxElo(hi);
        setTier('all');
        setActiveExercise(null);
      }
    }
  }, [initialEloFilter]);

  useEffect(() => {
    setRevealCatch(false);
  }, [activeExercise?.id]);

  const eloSummary = useMemo(() => computeEstimatedElo(state, ALL_EXERCISES), [state]);

  const filtered = useMemo(
    () =>
      filterExercises(
        ALL_EXERCISES,
        {
          search,
          tier,
          selectedTopics,
          topicMatchMode,
          minElo,
          maxElo,
          statusFilter,
          sortBy,
          blindMode: state.blindMode,
        },
        state.exerciseProgress
      ),
    [
      search,
      tier,
      selectedTopics,
      topicMatchMode,
      minElo,
      maxElo,
      statusFilter,
      sortBy,
      state.blindMode,
      state.exerciseProgress,
    ]
  );

  const toggleTopic = (t: SyllabusTopic) => {
    setSelectedTopics((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const handleShufflePick = () => {
    const picked = pickShuffleBlind(filtered, state.exerciseProgress, activeExercise?.id);
    if (!picked) {
      setPickBanner('No exercises match the current filter — broaden your filters to shuffle.');
      return;
    }
    const scopeDesc =
      selectedTopics.length > 0
        ? `${selectedTopics.length} selected topic(s)`
        : tier !== 'all'
          ? `${tier} tier`
          : `${minElo}–${maxElo} Elo pool`;
    setPickBanner(
      `Shuffled from ${filtered.length} matching exercise${filtered.length === 1 ? '' : 's'} (${scopeDesc})${
        state.blindMode ? ' · Blind Mode ON (topic tags concealed)' : ''
      }`
    );
    setActiveExercise(picked);
  };

  const handleNextRecommended = () => {
    const rec = pickNextRecommended(ALL_EXERCISES, state.exerciseProgress, eloSummary.nextTargetRange);
    if (rec) {
      setPickBanner(
        `Recommended ladder step for your ${eloSummary.rating} Elo (target ${eloSummary.nextTargetRange[0]}–${eloSummary.nextTargetRange[1]} Elo)`
      );
      setActiveExercise(rec);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setTier('all');
    setSelectedTopics([]);
    setMinElo(800);
    setMaxElo(2000);
    setStatusFilter('all');
  };

  // Active Problem View (Full Scroll or Tabbed Workspace)
  if (activeExercise) {
    const prog = state.exerciseProgress[activeExercise.id];
    const solved = isExerciseSolved(prog);
    const showTags = !state.blindMode || solved;
    const viContext = isVi ? getExerciseContextVi(activeExercise.id) : null;
    const scenarioText = viContext ?? activeExercise.realLifeContext;

    const problemPanel = (
      <div className="card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-3.5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-bold text-[var(--text-muted)]">{activeExercise.code}</span>
              <span className={`px-2 py-0.5 rounded-md border font-mono font-bold ${tierColor(activeExercise.tier)}`}>
                {activeExercise.elo} Elo · {activeExercise.tier}
              </span>
              <span className="text-[var(--text-muted)]">~{activeExercise.estMinutes} min</span>
            </div>
            <h2 className="font-display font-bold text-xl leading-snug m-0 text-[var(--text-primary)]">
              {activeExercise.title}
            </h2>
          </div>

          {/* Topic Tags (Respects Blind Mode!) */}
          <div className="flex flex-wrap gap-1.5">
            {showTags ? (
              activeExercise.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full text-[11px] bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-secondary)]"
                >
                  {tag}
                </span>
              ))
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] bg-[var(--violet-soft)] text-[var(--violet)] border border-[var(--violet)]/40 font-medium">
                <EyeOff className="w-3 h-3" />{' '}
                {isVi ? 'Đã ẩn chủ đề (giải ở Blind Mode để nhận huy hiệu)' : 'Topic tags hidden (solve blind for badge)'}
              </span>
            )}
          </div>
        </div>

        {/* Real-Life Scenario Context (Codeforces-style problem framing) */}
        {scenarioText && (
          <div className="p-4 rounded-md bg-[var(--bg-subtle)]/70 border border-[var(--border)] space-y-1.5">
            <div className="text-[11px] font-display font-bold uppercase tracking-wider text-[var(--accent)]">
              {t.realLifeContextTitle}
            </div>
            <p className="prose-copy-sm text-[var(--text-primary)] m-0 max-w-3xl">
              <RichText text={scenarioText} />
            </p>
          </div>
        )}

        <div className="space-y-3 prose-measure">
          <p className="prose-copy text-[var(--text-primary)] m-0">
            <RichText text={activeExercise.prompt} />
          </p>

          {activeExercise.constraints && (
            <div className="p-3.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] prose-copy-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">
                {isVi ? 'Ràng buộc & Lưu ý: ' : 'Constraints & Notes: '}
              </strong>
              <RichText text={activeExercise.constraints} />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border)] text-xs">
          <div className="flex flex-wrap items-center gap-4 font-mono text-[var(--text-secondary)]">
            <span className="font-sans font-semibold text-[var(--text-primary)]">
              {prog?.status === 'solved-blind' ? (
                <span className="text-[var(--violet)]">★ Solved Blind</span>
              ) : prog?.status === 'solved' ? (
                <span className="text-[var(--pass)]">✓ Solved</span>
              ) : prog?.status === 'in-progress' ? (
                <span className="text-[var(--warn)]">In Progress</span>
              ) : (
                <span className="text-[var(--text-muted)]">Not Started</span>
              )}
            </span>
            <span>
              Tests: {prog?.bestPassed ?? 0}/{prog?.totalTests ?? activeExercise.tests.length}
            </span>
            <span>
              Best: {prog?.bestScore ?? 0}/{activeExercise.maxScore}
            </span>
            <span>Runs: {prog?.attempts ?? 0}</span>
          </div>

          {!(solved || revealCatch) && (
            <button
              type="button"
              onClick={() => setRevealCatch(true)}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--accent)] underline cursor-pointer"
            >
              {isVi
                ? 'Bị kẹt? Xem “Điểm mấu chốt” (tự mở khi giải xong)'
                : 'Stuck? Peek “The Catch & Takeaway” (unlocks on solve)'}
            </button>
          )}
        </div>

        {(solved || revealCatch) && (
          <div className="p-3.5 rounded-md bg-[var(--pass-soft)] border border-[var(--pass)]/40 prose-copy-xs space-y-1">
            <div className="font-semibold text-[var(--pass)] flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> The Catch: <RichText text={activeExercise.catchTitle} />
            </div>
            <p className="text-[var(--text-primary)] m-0">
              <RichText text={activeExercise.catchExplanation} />
            </p>
          </div>
        )}
      </div>
    );

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveExercise(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-medium cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />{' '}
              {isVi ? 'Quay lại Ngân hàng Bài tập' : 'Back to Exercise Bank'}
            </button>
            <button
              type="button"
              onClick={handleShufflePick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--violet)] text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" /> {isVi ? 'Chọn ngẫu nhiên bài khác' : 'Shuffle Another'}
            </button>
          </div>

          <button
            type="button"
            onClick={toggleBlindMode}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
              state.blindMode
                ? 'bg-[var(--violet-soft)] border-[var(--violet)] text-[var(--violet)]'
                : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-secondary)]'
            }`}
          >
            {state.blindMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>Blind Mode: {state.blindMode ? 'ON (Tags Hidden)' : 'OFF'}</span>
          </button>
        </div>

        {pickBanner && (
          <div className="px-3.5 py-2 rounded-xl bg-[var(--violet-soft)] border border-[var(--violet)]/40 text-xs text-[var(--violet)] font-medium flex items-center gap-2">
            <Shuffle className="w-3.5 h-3.5 shrink-0" />
            <span>{pickBanner}</span>
          </div>
        )}

        <CodeWorkspace
          problemId={activeExercise.id}
          title={`${activeExercise.code} ${activeExercise.title}`}
          files={activeExercise.files}
          checkMode={activeExercise.checkMode}
          tests={activeExercise.tests}
          totalChecks={activeExercise.tests.length}
          allowAsan={true}
          hints={activeExercise.hints}
          problemPanel={problemPanel}
          problemSummary={`${activeExercise.code} (${activeExercise.elo} Elo): ${activeExercise.prompt}`}
          onOpenManDrawer={onOpenManDrawer}
          onTestSummary={(summary) => {
            recordExerciseResult(activeExercise.id, {
              passed: summary.passed,
              total: summary.total,
              score: summary.score,
              maxScore: summary.maxScore,
              usedHints: summary.usedHints,
              blind: state.blindMode,
            });
          }}
        />
      </div>
    );
  }

  // Bank Listing & Filter View
  const easyCount = ALL_EXERCISES.filter((e) => e.tier === 'easy').length;
  const modCount = ALL_EXERCISES.filter((e) => e.tier === 'moderate').length;
  const hardCount = ALL_EXERCISES.filter((e) => e.tier === 'hard').length;

  return (
    <div className="space-y-5">
      {/* Top Header + Prominent Blind Mode & Shuffle Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div className="space-y-1">
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)] leading-tight m-0">
            {isVi ? 'Ngân hàng 60 Bài tập C theo Elo' : 'Exercise Bank (60 Rated Problems)'}
          </h1>
          <p className="prose-copy-sm text-[var(--text-secondary)] m-0 max-w-2xl">
            {isVi ? (
              <>
                60 bài tập C từ <strong>800 đến 2000 Elo</strong> ({easyCount} Dễ · {modCount} Trung bình · {hardCount} Khó), kèm bối cảnh thực tế và một điểm gài tư duy ở mỗi bài.
              </>
            ) : (
              <>
                60 C problems ranked from <strong>800 to 2000 Elo</strong> ({easyCount} Easy · {modCount} Moderate · {hardCount} Hard), each with real-world context and one subtle catch to sharpen your code habits.
              </>
            )}
          </p>
        </div>

        {/* High-Visibility Action Cluster: Blind Mode + Shuffle & Blind Pick + Next Recommended */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleBlindMode}
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-md border text-xs font-semibold transition cursor-pointer ${
              state.blindMode
                ? 'bg-[var(--violet)] text-white border-[var(--violet)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[var(--violet)]'
            }`}
          >
            {state.blindMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-[var(--violet)]" />}
            <span>Blind Mode: {state.blindMode ? 'ON (Tags Hidden)' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={handleShufflePick}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Shuffle &amp; Blind Pick ({filtered.length})</span>
          </button>

          <button
            type="button"
            onClick={handleNextRecommended}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-xs font-medium cursor-pointer"
          >
            <Target className="w-3.5 h-3.5 text-[var(--pass)]" />
            <span>Next Ladder ({eloSummary.nextTargetRange[0]}–{eloSummary.nextTargetRange[1]})</span>
          </button>
        </div>
      </div>

      {/* Elo & Proficiency Banner */}
      <SectionGuide section="exercises" />
      <div className="card p-4 flex flex-wrap items-center justify-between gap-4 bg-[var(--bg-subtle)]/50">
        <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm">
          <div>
            <span className="text-[var(--text-muted)] text-xs block">Your Reference Elo</span>
            <span className="font-mono font-extrabold text-xl text-[var(--violet)]">{eloSummary.rating}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] text-xs block">Solved Progress</span>
            <span className="font-mono font-bold text-base">
              {eloSummary.solvedCount} / {ALL_EXERCISES.length}
            </span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] text-xs block">Solved Blind ★</span>
            <span className="font-mono font-bold text-base text-[var(--violet)]">
              {eloSummary.blindSolvedCount}
            </span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] text-xs block">Highest Solved</span>
            <span className="font-mono font-bold text-base">
              {eloSummary.highestSolvedElo > 0 ? `${eloSummary.highestSolvedElo} Elo` : '—'}
            </span>
          </div>
        </div>
        <div className="text-xs text-[var(--text-secondary)] max-w-md">
          <Sparkles className="w-3.5 h-3.5 inline text-[var(--violet)] mr-1" />
          <strong>Tip:</strong> Toggle <strong>Blind Mode ON</strong> and click <strong>Shuffle &amp; Blind Pick</strong> on any Elo band or All Mixed to practice choosing the right C pattern without topic spoilers!
        </div>
      </div>

      {/* Multi-Filter Toolbar */}
      <div className="card p-4 space-y-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                state.blindMode
                  ? 'Search code or title (tags excluded in Blind Mode)...'
                  : 'Search title, code (EX31), topic, or concept...'
              }
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          {/* Tier Pills */}
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(
              [
                ['all', `All (${ALL_EXERCISES.length})`],
                ['easy', `Easy 800–1000 (${easyCount})`],
                ['moderate', `Moderate 1100–1600 (${modCount})`],
                ['hard', `Hard 1700–2000 (${hardCount})`],
              ] as ['all' | DifficultyTier, string][]
            ).map(([t, lbl]) => (
              <button
                key={t}
                type="button"
                onClick={() => setTier(t)}
                className={`px-2.5 py-1.5 rounded-lg border font-medium cursor-pointer ${
                  tier === t
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {/* Status & Sort */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ExerciseStatusFilter)}
            className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] text-xs"
            aria-label="Filter by status"
          >
            <option value="all">All Status</option>
            <option value="unsolved">Unsolved Only</option>
            <option value="in-progress">In Progress</option>
            <option value="solved">Solved</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as ExerciseSortMode)}
            className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] text-xs"
            aria-label="Sort exercises"
          >
            <option value="elo-asc">Sort: Elo ↑</option>
            <option value="elo-desc">Sort: Elo ↓</option>
            <option value="unsolved-first">Sort: Unsolved First</option>
          </select>
        </div>

        {/* Elo Range Sliders */}
        <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
          <div className="flex items-center gap-2">
            <span className="text-[var(--text-muted)]">Min Elo:</span>
            <input
              type="range"
              min={800}
              max={2000}
              step={50}
              value={minElo}
              onChange={(e) => setMinElo(Math.min(Number(e.target.value), maxElo))}
              className="w-28 accent-[var(--accent)]"
            />
            <span className="font-mono font-bold w-10">{minElo}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[var(--text-muted)]">Max Elo:</span>
            <input
              type="range"
              min={800}
              max={2000}
              step={50}
              value={maxElo}
              onChange={(e) => setMaxElo(Math.max(Number(e.target.value), minElo))}
              className="w-28 accent-[var(--accent)]"
            />
            <span className="font-mono font-bold w-10">{maxElo}</span>
          </div>
          {(search || tier !== 'all' || selectedTopics.length > 0 || minElo !== 800 || maxElo !== 2000 || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs text-[var(--accent)] hover:underline ml-auto cursor-pointer"
            >
              Reset All Filters
            </button>
          )}
        </div>

        {/* Multi-Topic Filter Chips */}
        <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
          <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span>Filter by Syllabus Topics (multi-select — works with Shuffle &amp; Blind Pick!):</span>
            {selectedTopics.length > 1 && (
              <div className="inline-flex gap-1">
                <button
                  type="button"
                  onClick={() => setTopicMatchMode('any')}
                  className={`px-2 py-0.5 rounded border cursor-pointer ${
                    topicMatchMode === 'any' ? 'border-[var(--accent)] text-[var(--accent)] font-semibold' : 'border-[var(--border)]'
                  }`}
                >
                  Match ANY
                </button>
                <button
                  type="button"
                  onClick={() => setTopicMatchMode('all')}
                  className={`px-2 py-0.5 rounded border cursor-pointer ${
                    topicMatchMode === 'all' ? 'border-[var(--accent)] text-[var(--accent)] font-semibold' : 'border-[var(--border)]'
                  }`}
                >
                  Match ALL
                </button>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ALL_SYLLABUS_TOPICS.map((topic) => {
              const active = selectedTopics.includes(topic);
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => toggleTopic(topic)}
                  className={`px-2.5 py-1 rounded-full text-[11px] border transition cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)] font-semibold'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--accent)]'
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="text-xs text-[var(--text-muted)]">
        Showing <strong>{filtered.length}</strong> of {ALL_EXERCISES.length} problems
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center space-y-2">
          <p className="text-sm font-medium">No exercises match those exact filters.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-3.5 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-semibold cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((ex) => {
            const prog = state.exerciseProgress[ex.id];
            const solved = isExerciseSolved(prog);
            const pct = prog && prog.maxScore > 0 ? Math.round((prog.bestScore / prog.maxScore) * 100) : 0;
            const showTags = !state.blindMode || solved;
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => {
                  setPickBanner(null);
                  setActiveExercise(ex);
                }}
                className="card p-4 text-left hover:border-[var(--accent)] transition flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--text-muted)]">{ex.code}</span>
                      <span className={`px-2 py-0.5 rounded-md border font-mono text-[11px] font-bold ${tierColor(ex.tier)}`}>
                        {ex.elo}
                      </span>
                    </div>

                    {prog?.status === 'solved-blind' ? (
                      <span className="text-[11px] font-semibold text-[var(--violet)] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Blind ★
                      </span>
                    ) : prog?.status === 'solved' ? (
                      <span className="text-[11px] font-semibold text-[var(--pass)] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Solved
                      </span>
                    ) : prog?.status === 'in-progress' ? (
                      <span className="text-[11px] font-semibold text-[var(--warn)]">In Progress</span>
                    ) : (
                      <span className="text-[11px] text-[var(--text-muted)]">~{ex.estMinutes}m</span>
                    )}
                  </div>

                  <div className="font-display font-bold text-sm leading-snug">{ex.title}</div>

                  <div className="flex flex-wrap gap-1">
                    {showTags ? (
                      ex.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-full text-[10px] bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-secondary)]"
                        >
                          {t}
                        </span>
                      ))
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-[var(--violet-soft)] text-[var(--violet)]">
                        <EyeOff className="w-2.5 h-2.5" /> Tags hidden
                      </span>
                    )}
                  </div>
                </div>

                {/* Proficiency Mini-Bar */}
                <div className="space-y-1 pt-2 border-t border-[var(--border)]">
                  <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)]">
                    <span>
                      Tests: {prog?.bestPassed ?? 0}/{prog?.totalTests ?? ex.tests.length}
                    </span>
                    <span>
                      Score: {prog?.bestScore ?? 0}/{ex.maxScore}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: solved ? 'var(--pass)' : 'var(--warn)',
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
