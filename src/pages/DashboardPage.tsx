import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { SectionGuide } from '../components/layout/SectionGuide';
import { RichText } from '../components/ui/RichText';
import { RECALL_DRILLS } from '../data/drills';
import { EXAM_ARENA_SETS } from '../data/exams';
import { ALL_EXERCISES } from '../data/exercises';
import { ALL_INTERACTIVE_DRILLS } from '../data/interactiveDrills';
import { OFFICIAL_LABS } from '../data/labs';
import { useAppStore } from '../store/useAppStore';
import type { NavSection } from '../types';
import {
  buildStudySchedule,
  computeEstimatedElo,
  computeOverallReadiness,
  computeTopicReadiness,
  type PlannerTaskItem,
} from '../utils/planner';

interface DashboardPageProps {
  onNavigate: (nav: NavSection, targetId?: string) => void;
  onStartTour?: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, onStartTour }) => {
  const { state, updatePlanner } = useAppStore();
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [showWorkflowGuide, setShowWorkflowGuide] = useState<boolean>(false);

  const inputs = useMemo(
    () => ({
      modules: CURRICULUM_MODULES,
      labs: OFFICIAL_LABS,
      exercises: ALL_EXERCISES,
      exams: EXAM_ARENA_SETS,
      drills: RECALL_DRILLS,
      interactiveDrills: ALL_INTERACTIVE_DRILLS,
    }),
    []
  );

  const schedule = useMemo(() => buildStudySchedule(state, inputs), [state, inputs]);
  const topicReadiness = useMemo(() => computeTopicReadiness(state, inputs), [state, inputs]);
  const eloSummary = useMemo(() => computeEstimatedElo(state, ALL_EXERCISES), [state]);
  const overallReadiness = useMemo(() => computeOverallReadiness(state, inputs), [state, inputs]);

  const activeDay =
    schedule.days.find((d) => d.dayNumber === selectedDay) ?? schedule.days[0];

  const labsDone = OFFICIAL_LABS.filter((l) => state.labProgress[l.id]?.status === 'solved').length;
  const examsTaken = EXAM_ARENA_SETS.filter((e) => (state.examProgress[e.id]?.submissions.length ?? 0) > 0).length;
  const designDrillsDone = Object.keys(state.interactiveDrillMastered).length;
  const completedLessonsCount = Object.keys(state.completedChunks).length;
  const reviewItems = useMemo(
    () => Object.values(state.reviewQueue).sort((a, b) => b.missedAt - a.missedAt),
    [state.reviewQueue]
  );

  const handleOpenReviewItem = (item: (typeof reviewItems)[number]) => {
    if (item.kind === 'lesson-check') {
      onNavigate('curriculum', item.targetId);
    } else {
      onNavigate('drills', `${item.kind}:${item.targetId}`);
    }
  };

  const nextPendingTask = useMemo(() => {
    for (const day of schedule.days) {
      const found = day.tasks.find((t) => !t.completed);
      if (found) return found;
    }
    return null;
  }, [schedule]);

  const handleOpenTask = (task: PlannerTaskItem) => {
    onNavigate(task.nav, task.targetId);
  };

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)] leading-tight m-0">
            {state.language === 'vi'
              ? 'Tổng quan & Lộ trình Ôn thi C'
              : 'Study Dashboard & Exam Planner'}
          </h1>
          <p className="prose-copy-sm text-[var(--text-secondary)] m-0">
            {state.language === 'vi' ? (
              <>
                Nhánh đang học:{' '}
                <strong className="text-[var(--text-primary)]">
                  {state.lens === 'beginner'
                    ? 'Người mới bắt đầu (Module 0A → M6)'
                    : 'Chuyển từ Python (Module 0B → M6)'}
                </strong>{' '}
                · Đổi ngày thi hoặc số giờ học bất cứ lúc nào để lịch tự cập nhật.
              </>
            ) : (
              <>
                Active Track:{' '}
                <strong className="text-[var(--text-primary)]">
                  {state.lens === 'beginner'
                    ? 'Complete Beginner (Module 0A → M6)'
                    : 'Coming from Python (Module 0B Bridge → M6)'}
                </strong>{' '}
                · Change your exam date or daily hours anytime and the schedule updates automatically.
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onStartTour && (
            <button
              type="button"
              onClick={onStartTour}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-[var(--accent)]" /> Replay Tour
            </button>
          )}
          {nextPendingTask && (
            <button
              type="button"
              onClick={() => handleOpenTask(nextPendingTask)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[var(--accent)] text-white text-xs sm:text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <span>
                Next up: <RichText text={nextPendingTask.title} />
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <SectionGuide section="dashboard" />

      {/* Welcoming Day-1 Beginner Start Banner */}
      {state.lens === 'beginner' && completedLessonsCount < 4 && (
        <section className="p-5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
              <BookOpen className="w-3.5 h-3.5" /> New to C? Start right here.
            </div>
            <p className="prose-copy-sm text-[var(--text-primary)] m-0">
              Begin with the 4 short lessons in <strong>Module 0A: Starting From Zero in C</strong>. Each takes about 10 minutes, uses everyday language, and lets you fill in short lines of C before moving to full coding labs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('curriculum', 'm0-c1')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] shrink-0 cursor-pointer"
          >
            Open Lesson 1 <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </section>
      )}

      {/* Automatic Weak Spots to Review Queue */}
      {reviewItems.length > 0 && (
        <section className="card p-4 space-y-3 border-[var(--warn)]/45">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-[var(--warn)]" />
              <h2 className="font-display font-semibold text-sm text-[var(--text-primary)] m-0">
                Weak Spots to Review ({reviewItems.length})
              </h2>
            </div>
            <span className="text-xs text-[var(--text-muted)]">
              Items you missed in lessons or drills stay here until you get them right once.
            </span>
          </div>
          <div className="divide-y divide-[var(--border)] rounded-md border border-[var(--border)] overflow-hidden">
            {reviewItems.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="px-3.5 py-2.5 bg-[var(--bg-surface)] flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-medium text-[var(--text-primary)] truncate">
                    <RichText text={item.title} />
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {item.topic} ·{' '}
                    {item.kind === 'lesson-check'
                      ? 'Lesson Quick Check'
                      : item.kind === 'block-lab'
                        ? 'Block + Hardware Lab'
                        : item.kind === 'python-bug'
                          ? 'Python → C Bug'
                          : item.kind === 'memory-wire'
                            ? 'Memory Wiring'
                            : item.kind === 'bug-trace'
                              ? 'Bug Trace'
                              : 'Design MCQ'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenReviewItem(item)}
                  className="px-3 py-1 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-semibold hover:bg-[var(--accent)] hover:text-white transition shrink-0 cursor-pointer"
                >
                  Review →
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Single Restrained Horizontal Readiness Bar (replaces generic 4-card SaaS KPI grid) */}
      <section className="card grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border)]">
        <div className="p-4 space-y-1.5 col-span-2 lg:col-span-1">
          <div className="text-xs text-[var(--text-muted)]">Exam Readiness</div>
          <div className="font-mono tnum font-semibold text-2xl text-[var(--text-primary)]">
            {overallReadiness}%
          </div>
          <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div className="h-full bg-[var(--accent)] rounded-full" style={{ width: `${overallReadiness}%` }} />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('exercises')}
          className="p-4 text-left hover:bg-[var(--bg-subtle)] transition cursor-pointer space-y-0.5"
        >
          <div className="text-xs text-[var(--text-muted)]">Exercise Bank Elo</div>
          <div className="font-mono tnum font-semibold text-2xl text-[var(--accent)]">{eloSummary.rating}</div>
          <div className="text-[11px] font-mono tnum text-[var(--text-secondary)]">
            {eloSummary.solvedCount}/60 solved · {eloSummary.blindSolvedCount} blind
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('drills')}
          className="p-4 text-left hover:bg-[var(--bg-subtle)] transition cursor-pointer space-y-0.5"
        >
          <div className="text-xs text-[var(--text-muted)]">Mindset Drills</div>
          <div className="font-mono tnum font-semibold text-2xl text-[var(--text-primary)]">
            {designDrillsDone}/{ALL_INTERACTIVE_DRILLS.length}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">Flowcharts, memory, bugs</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('labs')}
          className="p-4 text-left hover:bg-[var(--bg-subtle)] transition cursor-pointer space-y-0.5"
        >
          <div className="text-xs text-[var(--text-muted)]">Official cse-lab</div>
          <div className="font-mono tnum font-semibold text-2xl text-[var(--text-primary)]">
            {labsDone}/{OFFICIAL_LABS.length}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">Labs 1–4 + buggy/leaky</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('exams')}
          className="p-4 text-left hover:bg-[var(--bg-subtle)] transition cursor-pointer space-y-0.5"
        >
          <div className="text-xs text-[var(--text-muted)]">Tiered Exam Arena</div>
          <div className="font-mono tnum font-semibold text-2xl text-[var(--text-primary)]">
            {examsTaken}/{EXAM_ARENA_SETS.length}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">Baseline · Step-Up · Mixed</div>
        </button>
      </section>

      {/* Collapsible Quick Workflow Reference */}
      <div className="card overflow-hidden">
        <button
          type="button"
          onClick={() => setShowWorkflowGuide((v) => !v)}
          className="w-full px-4 py-2.5 bg-[var(--bg-subtle)] flex items-center justify-between gap-2 text-xs font-medium text-[var(--text-primary)] cursor-pointer"
        >
          <span>How to Proceed Through C Studio (Recommended 4-Stage Study Loop)</span>
          <ChevronDown className={`w-3.5 h-3.5 text-[var(--text-muted)] transition ${showWorkflowGuide ? 'rotate-180' : ''}`} />
        </button>
        {showWorkflowGuide && (
          <div className="p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs border-t border-[var(--border)]">
            {[
              {
                step: '1. Learn & Visualize',
                body: 'Read Module 0A or 0B and Modules 1–6 at your own pace, fill in inline C checks, and use Hardware Visualizers for pointers and structs.',
                nav: 'curriculum' as NavSection,
                cta: 'Open Curriculum →',
              },
              {
                step: '2. Build Logic With Blocks',
                body: 'Snap nested C blocks in the Block + Hardware Lab, hunt Python → C bugs, and practice heap cleanup order before writing full programs.',
                nav: 'drills' as NavSection,
                cta: 'Open Drills →',
              },
              {
                step: '3. Code Labs & Bank',
                body: 'Finish all 7 official cse-labs, then practice Elo-ranked problems with the Plan & Sketch block simulator and Python → C Rosetta drawer.',
                nav: 'exercises' as NavSection,
                cta: 'Open Bank →',
              },
              {
                step: '4. Simulate Closed-Book',
                body: 'Take E1–E6 under a 60-minute timer with Closed-Book ON, Blank Paper Scratchpad, and only Linux man 3.',
                nav: 'exams' as NavSection,
                cta: 'Open Exam Arena →',
              },
            ].map((item) => (
              <div key={item.step} className="space-y-1.5">
                <div className="font-semibold text-[var(--text-primary)]">{item.step}</div>
                <p className="prose-copy-xs text-[var(--text-secondary)] m-0">{item.body}</p>
                <button
                  type="button"
                  onClick={() => onNavigate(item.nav)}
                  className="text-[var(--accent)] font-medium hover:underline cursor-pointer"
                >
                  {item.cta}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Flexible Planner Controls + Day-by-Day Roadmap */}
      <div className="grid xl:grid-cols-[330px_1fr] gap-5 items-start">
        {/* Left: Planner Controls */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="font-display font-semibold text-base m-0">Flexible Study Planner</h2>
          </div>

          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] text-xs">
            <button
              type="button"
              onClick={() => updatePlanner({ mode: 'sprint' })}
              className={`py-1.5 rounded font-medium cursor-pointer ${
                state.planner.mode === 'sprint'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Exam Sprint
            </button>
            <button
              type="button"
              onClick={() => updatePlanner({ mode: 'self-paced' })}
              className={`py-1.5 rounded font-medium cursor-pointer ${
                state.planner.mode === 'self-paced'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Self-Paced
            </button>
          </div>

          {state.planner.mode === 'sprint' && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Target Exam Date ({schedule.daysUntilExam} day{schedule.daysUntilExam === 1 ? '' : 's'} left)
              </label>
              <input
                type="date"
                value={state.planner.examDate}
                onChange={(e) => updatePlanner({ examDate: e.target.value })}
                className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-sm font-mono"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Daily Study Budget
              </span>
              <strong className="font-mono tnum text-[var(--accent)]">
                {state.planner.hoursPerDay.toFixed(1)} hrs/day
              </strong>
            </div>
            <input
              type="range"
              min={1}
              max={8}
              step={0.5}
              value={state.planner.hoursPerDay}
              onChange={(e) => updatePlanner({ hoursPerDay: Number(e.target.value) })}
              className="w-full accent-[var(--accent)]"
            />
            <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)]">
              <span>1h</span>
              <span>4.5h (sprint)</span>
              <span>8h</span>
            </div>
          </div>

          <label className="flex items-start gap-2 text-xs cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={state.planner.includeBeginnerPrimer || state.lens === 'beginner'}
              disabled={state.lens === 'beginner'}
              onChange={(e) => updatePlanner({ includeBeginnerPrimer: e.target.checked })}
              className="mt-0.5 accent-[var(--accent)]"
            />
            <span className="text-[var(--text-secondary)]">
              {state.lens === 'beginner' ? (
                <>
                  Includes <strong>Module 0A: Zero-to-Code Primer</strong> (active on Beginner track)
                </>
              ) : (
                <>
                  Also include <strong>Module 0A: Zero-to-Code Primer</strong> alongside Module 0B Python Bridge
                </>
              )}
            </span>
          </label>

          {/* Pace indicator */}
          <div
            className={`p-3 rounded-md border text-xs space-y-1 ${
              schedule.paceStatus === 'overloaded'
                ? 'bg-[var(--fail-soft)] border-[var(--fail)]/40'
                : schedule.paceStatus === 'tight'
                  ? 'bg-[var(--warn-soft)] border-[var(--warn)]/40'
                  : 'bg-[var(--pass-soft)] border-[var(--pass)]/40'
            }`}
          >
            <div className="font-semibold flex items-center gap-1.5">
              {schedule.paceStatus === 'overloaded' && <AlertTriangle className="w-3.5 h-3.5 text-[var(--fail)]" />}
              <span className="tnum">
                Remaining workload: {(schedule.totalRemainingMinutes / 60).toFixed(1)} hrs
              </span>
            </div>
            <div className="text-[var(--text-secondary)]">
              {schedule.paceStatus === 'self-paced'
                ? `Split cleanly into ${schedule.days.length} focused sessions of ~${state.planner.hoursPerDay} hrs.`
                : schedule.paceStatus === 'overloaded'
                  ? `Tight timeline! Needs ~${schedule.recommendedDailyHours} hrs/day, or focus on Labs + Baseline/Step-Up Exams.`
                  : schedule.paceStatus === 'tight'
                    ? `On track at ~${schedule.recommendedDailyHours} hrs/day.`
                    : `Comfortable pace (~${schedule.recommendedDailyHours} hrs/day needed).`}
            </div>
          </div>
        </div>

        {/* Right: Dynamic Day Schedule */}
        <div className="card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-semibold text-base m-0">
              {state.planner.mode === 'sprint' ? 'Adaptive Sprint Schedule' : 'Self-Paced Study Sessions'}
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              Select a day to jump directly into its tasks
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 pb-1">
            {schedule.days.map((d) => {
              const allDone = d.tasks.length > 0 && d.tasks.every((t) => t.completed);
              const isSelected = activeDay?.dayNumber === d.dayNumber;
              return (
                <button
                  key={d.dayNumber}
                  type="button"
                  onClick={() => setSelectedDay(d.dayNumber)}
                  className={`px-3 py-1.5 rounded-md border text-left shrink-0 transition cursor-pointer ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <span>{d.label}</span>
                    {allDone && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--pass)]" />}
                  </div>
                  <div className="text-[10px] font-mono tnum text-[var(--text-muted)] mt-0.5">
                    {d.dateLabel} · {(d.totalMinutes / 60).toFixed(1)}h
                  </div>
                </button>
              );
            })}
          </div>

          {activeDay && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>
                  <strong>{activeDay.label}</strong> ({activeDay.dateLabel}) —{' '}
                  {activeDay.tasks.filter((t) => t.completed).length}/{activeDay.tasks.length} completed
                </span>
                <span className="font-mono tnum">{(activeDay.totalMinutes / 60).toFixed(1)} hrs total</span>
              </div>
              <div className="divide-y divide-[var(--border)] rounded-md border border-[var(--border)] overflow-hidden">
                {activeDay.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] transition"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          task.completed ? 'text-[var(--pass)]' : 'text-[var(--border-strong)]'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className={`text-xs sm:text-sm font-medium truncate ${task.completed ? 'line-through text-[var(--text-muted)]' : ''}`}>
                          <RichText text={task.title} />
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] flex flex-wrap items-center gap-2">
                          <span>{task.subtitle}</span>
                          <span>·</span>
                          <span className="font-mono tnum">{task.estMinutes} min</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {task.badge && (
                        <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-mono bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-secondary)]">
                          {task.badge}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenTask(task)}
                        className="px-2.5 py-1 rounded text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer"
                      >
                        Open →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 13-Topic Syllabus Readiness Matrix (Flat hairline grid — no nested cards) */}
      <section className="card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-semibold text-base m-0">
              Syllabus Topic Readiness (All 13 Final Exam Topics)
            </h2>
            <p className="text-xs text-[var(--text-secondary)] m-0 mt-0.5">
              Weighted across completed curriculum lessons (40%), solved Elo exercises (40%), and mastered drills (20%).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('drills')}
            className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
          >
            Practice Weak Topics in Drills →
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 pt-1">
          {topicReadiness.map((t) => (
            <div key={t.topic} className="space-y-1.5 pb-3 border-b border-[var(--border)]">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--text-primary)] truncate">{t.topic}</span>
                <span className="font-mono tnum font-semibold text-[var(--accent)]">{t.score}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${t.score}%`,
                    backgroundColor:
                      t.score >= 75 ? 'var(--pass)' : t.score >= 35 ? 'var(--accent)' : 'var(--border-strong)',
                  }}
                />
              </div>
              <div className="text-[11px] text-[var(--text-muted)] flex justify-between font-mono tnum">
                <span>Lessons {t.chunksDone}/{t.chunksTotal}</span>
                <span>Bank {t.exercisesSolved}/{t.exercisesTotal}</span>
                <span>Drills {t.drillsMastered}/{t.drillsTotal}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
