import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Compass,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Unlock,
} from 'lucide-react';
import { CodeWorkspace } from '../components/ide/CodeWorkspace';
import { SectionGuide } from '../components/layout/SectionGuide';
import { RichText } from '../components/ui/RichText';
import { EXAM_ARENA_SETS, EXAM_TIER_META } from '../data/exams';
import { useAppStore } from '../store/useAppStore';
import type { ExamProblem, ExamTier } from '../types';

interface ExamArenaPageProps {
  initialExamId?: string;
  onOpenManDrawer: () => void;
}

const TIER_ORDER: ExamTier[] = ['baseline', 'step-up', 'mixed'];

function tierBadgeClass(tier: ExamTier): string {
  if (tier === 'baseline') return 'bg-[var(--pass-soft)] text-[var(--pass)] border-[var(--pass)]/40';
  if (tier === 'step-up') return 'bg-[var(--warn-soft)] text-[var(--warn)] border-[var(--warn)]/40';
  return 'bg-[var(--violet-soft)] text-[var(--violet)] border-[var(--violet)]/40';
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ExamArenaPage: React.FC<ExamArenaPageProps> = ({
  initialExamId,
  onOpenManDrawer,
}) => {
  const { state, recordExamSubmission } = useAppStore();
  const [activeExam, setActiveExam] = useState<ExamProblem | null>(() =>
    initialExamId ? EXAM_ARENA_SETS.find((e) => e.id === initialExamId) ?? null : null
  );
  const [closedBook, setClosedBook] = useState<boolean>(true);
  const [secondsLeft, setSecondsLeft] = useState<number>(3600);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [activePart, setActivePart] = useState<'a' | 'b' | 'c' | 'd'>('a');

  useEffect(() => {
    if (initialExamId) {
      const found = EXAM_ARENA_SETS.find((e) => e.id === initialExamId);
      if (found) openExam(found);
    }
  }, [initialExamId]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft]);

  const openExam = (exam: ExamProblem) => {
    setActiveExam(exam);
    setSecondsLeft(exam.durationMinutes * 60);
    setTimerRunning(false);
    setClosedBook(true);
    setActivePart('a');
  };

  if (activeExam) {
    const prog = state.examProgress[activeExam.id];
    const elapsedSec = activeExam.durationMinutes * 60 - secondsLeft;
    const urgent = secondsLeft <= 300;
    const isVi = state.language === 'vi';

    const examProblemPanel = (
      <div className="space-y-4">
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-muted)]">Official VGU Format</span>
            <span className="font-mono font-bold text-[var(--accent)]">
              Total: {activeExam.totalPoints} pts
            </span>
          </div>

          <p className="prose-copy-sm text-[var(--text-secondary)] m-0 max-w-3xl">
            <RichText text={activeExam.summary} />
          </p>

          {/* Part Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {activeExam.parts.map((pt) => (
              <button
                key={pt.letter}
                type="button"
                onClick={() => setActivePart(pt.letter)}
                className={`py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                  activePart === pt.letter
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'bg-[var(--bg-subtle)] border-[var(--border)] text-[var(--text-secondary)]'
                }`}
              >
                Part {pt.letter} ({pt.points}p)
              </button>
            ))}
          </div>

          {activeExam.parts
            .filter((p) => p.letter === activePart)
            .map((pt) => (
              <div key={pt.letter} className="space-y-3">
                <div className="font-display font-bold text-sm">
                  Part {pt.letter}. {pt.title} ({pt.points} pts)
                </div>
                <p className="prose-copy-sm text-[var(--text-primary)] m-0 max-w-3xl">
                  <RichText text={pt.description} />
                </p>
                <div className="grid sm:grid-cols-2 gap-2.5 font-mono text-[11px]">
                  <div className="p-3 rounded-lg bg-[var(--code-bg)] border border-[var(--border)]">
                    <div className="text-[10px] font-sans font-semibold text-[var(--text-muted)] mb-1">
                      Sample stdin
                    </div>
                    <pre className="m-0 whitespace-pre-wrap">{pt.sampleInput}</pre>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--code-bg)] border border-[var(--border)]">
                    <div className="text-[10px] font-sans font-semibold text-[var(--pass)] mb-1">
                      Expected stdout
                    </div>
                    <pre className="m-0 whitespace-pre-wrap">{pt.sampleOutput}</pre>
                  </div>
                </div>
              </div>
            ))}

          {/* Exam Rules + Submission Log compact row */}
          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-[var(--border)] text-xs text-[var(--text-secondary)]">
            <div className="space-y-1.5">
              <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-[var(--warn)]" /> Grading Rules (Final exam.pptx)
              </div>
              <ul className="pl-4 list-disc space-y-1 m-0">
                {activeExam.rules.map((r, i) => (
                  <li key={i}><RichText text={r} /></li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--text-primary)]">
                  {isVi ? 'Lịch sử nộp bài (Tính lần cuối)' : 'Submission Log (Last Counts)'}
                </span>
                {prog && (
                  <span className="font-mono font-bold text-[var(--accent)]">
                    Last: {prog.lastScore}/{prog.maxScore} · Best: {prog.bestScore}/{prog.maxScore}
                  </span>
                )}
              </div>
              {!prog || prog.submissions.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] m-0">
                  {isVi
                    ? 'Chưa nộp lần nào. Hãy nộp sớm ngay sau khi xong câu a!'
                    : 'No submissions yet. Compile and submit early right after Part a!'}
                </p>
              ) : (
                <div className="space-y-1.5 max-h-32 overflow-y-auto text-xs font-mono">
                  {[...prog.submissions].reverse().map((sub, idx) => (
                    <div
                      key={sub.timestamp}
                      className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between ${
                        idx === 0
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] font-semibold'
                          : 'bg-[var(--bg-subtle)] border-[var(--border)]'
                      }`}
                    >
                      <span>
                        #{prog.submissions.length - idx}{' '}
                        {idx === 0 && <span className="font-sans text-[10px] text-[var(--accent)]">(LAST)</span>}
                      </span>
                      <span>
                        {sub.passedTests}/{sub.totalTests} tests · {sub.score}/{sub.maxScore} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );

    return (
      <div className="space-y-4">
        {/* Top Exam Control Bar */}
        <div className="card p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setActiveExam(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] hover:border-[var(--accent)] text-xs font-medium cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> {isVi ? 'Phòng Thi Thử' : 'Exam Arena'}
            </button>
            <span className={`px-2 py-0.5 rounded-md border text-xs font-bold ${tierBadgeClass(activeExam.tier)}`}>
              {activeExam.code} · {EXAM_TIER_META[activeExam.tier].label}
            </span>
            <h2 className="font-display font-bold text-sm sm:text-base m-0">{activeExam.title}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Timer Controls */}
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-xs font-bold ${
                urgent
                  ? 'bg-[var(--fail-soft)] border-[var(--fail)] text-[var(--fail)]'
                  : 'bg-[var(--bg-subtle)] border-[var(--border)]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{formatClock(secondsLeft)}</span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="p-0.5 hover:text-[var(--accent)] cursor-pointer"
                title={timerRunning ? 'Pause timer' : 'Start countdown'}
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(activeExam.durationMinutes * 60);
                }}
                className="p-0.5 hover:text-[var(--accent)] cursor-pointer"
                title="Reset timer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Closed-Book Lock Toggle */}
            <button
              type="button"
              onClick={() => setClosedBook((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                closedBook
                  ? 'bg-[var(--warn-soft)] border-[var(--warn)] text-[var(--warn)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-secondary)]'
              }`}
            >
              {closedBook ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              <span>
                {closedBook
                  ? isVi ? 'Thi kín: BẬT' : 'Closed-Book ON'
                  : isVi ? 'Chế độ Luyện tập' : 'Practice Mode'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenManDrawer}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] text-xs font-semibold cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" /> man 3
            </button>
          </div>
        </div>

        {/* Unified Full Scroll / Tabbed Exam Workspace */}
        <CodeWorkspace
          problemId={`exam-${activeExam.id}`}
          title={`${activeExam.code} ${activeExam.title}`}
          files={activeExam.files}
          checkMode="io"
          tests={activeExam.tests}
          allowAsan={true}
          hints={activeExam.hints}
          closedBook={closedBook}
          problemPanel={examProblemPanel}
          problemSummary={`${activeExam.code} (${activeExam.totalPoints} pts): ${activeExam.summary}`}
          submitButtonLabel={
            isVi ? 'Nộp bài & Chấm điểm (Tính lần cuối)' : 'Submit & Grade (Counts as Last)'
          }
          onOpenManDrawer={onOpenManDrawer}
          onTestSummary={(summary) => {
            recordExamSubmission(activeExam.id, {
              timestamp: Date.now(),
              score: summary.score,
              maxScore: summary.maxScore,
              passedTests: summary.passed,
              totalTests: summary.total,
              closedBook,
              durationSec: Math.max(0, elapsedSec),
            });
          }}
        />
      </div>
    );
  }

  // Tiered Exam Arena Lobby
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border)] pb-4 space-y-1">
        <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)] leading-tight m-0">
          Tiered Exam Arena (6 Full-Length Mocks)
        </h1>
        <p className="text-sm text-[var(--text-secondary)] m-0 max-w-3xl">
          In each practice exam, read <code className="inline-code">q1.h</code> and <code className="inline-code">main.c</code> without editing them. Write your answers in <code className="inline-code">q1.c</code>. Only your last submission is graded. You can use <code className="inline-code">man 3</code> and the blank Paper Scratchpad.
        </p>
      </div>

      {/* Built-in "Which Exam Should I Take First?" Guide (flat divided columns, no nested cards) */}
      <SectionGuide section="exams" />
      <div className="card p-5 space-y-3">
        <div className="flex items-center gap-2 font-display font-semibold text-sm text-[var(--accent)]">
          <Compass className="w-4 h-4" /> Which Exam Should I Take First?
        </div>
        <div className="grid md:grid-cols-3 gap-4 text-xs divide-y md:divide-y-0 md:divide-x divide-[var(--border)]">
          <div className="space-y-1 pt-2 md:pt-0">
            <div className="font-semibold text-[var(--pass)]">1. Just finished Labs 1–4?</div>
            <p className="text-[var(--text-secondary)] m-0 leading-relaxed">
              Start with <strong>E1 (Official Mock: Matrix Toolkit)</strong> to master the <code className="inline-code">q1.c</code> workflow, then take <strong>E2</strong> for structs/strings/<code className="inline-code">qsort</code> at the exact same difficulty.
            </p>
          </div>
          <div className="space-y-1 pt-3 md:pt-0 md:pl-4">
            <div className="font-semibold text-[var(--warn)]">2. Comfortable with Baseline?</div>
            <p className="text-[var(--text-secondary)] m-0 leading-relaxed">
              Pick <strong>E3 (Linked List Ledger)</strong> if <code className="inline-code">Node **</code> pointers feel shaky, or <strong>E4 (Dynamic Text Engine)</strong> if <code className="inline-code">char **</code> / <code className="inline-code">realloc</code> strings feel shaky.
            </p>
          </div>
          <div className="space-y-1 pt-3 md:pt-0 md:pl-4">
            <div className="font-semibold text-[var(--violet)]">3. Final 48 hours before exam?</div>
            <p className="text-[var(--text-secondary)] m-0 leading-relaxed">
              Take <strong>E5</strong> and <strong>E6</strong> in <strong>Closed-Book Mode</strong>, then spend 30 minutes working through the cases your solution missed.
            </p>
          </div>
        </div>
      </div>

      {/* 3 Visible Exam Tier Categories */}
      {TIER_ORDER.map((tier) => {
        const meta = EXAM_TIER_META[tier];
        const exams = EXAM_ARENA_SETS.filter((e) => e.tier === tier);
        return (
          <section key={tier} className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`px-2.5 py-0.5 rounded-lg border text-xs font-bold ${tierBadgeClass(tier)}`}>
                  {meta.label}
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)]">{meta.durationBadge}</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] m-0">{meta.description}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {exams.map((exam) => {
                const prog = state.examProgress[exam.id];
                return (
                  <div key={exam.id} className="card p-5 flex flex-col justify-between gap-4 hover:border-[var(--accent)] transition">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-bold text-[var(--text-muted)]">
                          {exam.code} · Suggested #{exam.recommendedOrder}
                        </span>
                        <span className="font-mono text-[var(--text-secondary)] flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {exam.durationMinutes} min · {exam.totalPoints} pts
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-lg">{exam.title}</h3>
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] m-0">
                        <RichText text={exam.summary} />
                      </p>
                      <div className="text-xs text-[var(--text-muted)] italic">
                        Best time to take: <RichText text={exam.whenToTake} />
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {exam.syllabusTopics.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded-full text-[10px] bg-[var(--bg-subtle)] border border-[var(--border)]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-mono">
                        {prog && prog.submissions.length > 0 ? (
                          <span>
                            Last: <strong className="text-[var(--accent)]">{prog.lastScore}/{prog.maxScore}</strong>{' '}
                            · Best: <strong className="text-[var(--pass)]">{prog.bestScore}/{prog.maxScore}</strong>{' '}
                            ({prog.submissions.length} sub{prog.submissions.length === 1 ? '' : 's'})
                          </span>
                        ) : (
                          <span className="text-[var(--text-muted)]">Not attempted yet · {exam.tests.length} tests</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => openExam(exam)}
                        className="px-4 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
                      >
                        Start {exam.code} →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};
