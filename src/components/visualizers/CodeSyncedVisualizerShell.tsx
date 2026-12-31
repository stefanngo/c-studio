import React from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Eye, RotateCcw, Target } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { RichText } from '../ui/RichText';

export interface VizMiniTask {
  id: string;
  prompt: string;
  hint?: string;
  completed: boolean;
}

export interface CodeSyncedStep {
  activeLine: number; // 1-indexed line in codeLines, or 0 for none
  narration: string;
}

interface CodeSyncedVisualizerShellProps {
  title: string;
  purpose: string;
  whatToWatch: string;
  codeTitle?: string;
  codeLines: string[];
  stepIndex: number;
  steps: CodeSyncedStep[];
  onStepChange: (nextIndex: number) => void;
  onReset: () => void;
  toolbarExtra?: React.ReactNode;
  tasks: VizMiniTask[];
  children: React.ReactNode;
}

export const CodeSyncedVisualizerShell: React.FC<CodeSyncedVisualizerShellProps> = ({
  title,
  purpose,
  whatToWatch,
  codeTitle = 'Synced C Code',
  codeLines,
  stepIndex,
  steps,
  onStepChange,
  onReset,
  toolbarExtra,
  tasks,
  children,
}) => {
  const { state, markVizTaskComplete } = useAppStore();

  // Persist newly completed tasks automatically
  React.useEffect(() => {
    for (const t of tasks) {
      if (t.completed && !state.completedVizTasks[t.id]) {
        markVizTaskComplete(t.id);
      }
    }
  }, [tasks, state.completedVizTasks, markVizTaskComplete]);

  const currentStep = steps[Math.min(stepIndex, Math.max(0, steps.length - 1))];
  const completedCount = tasks.filter(
    (t) => t.completed || Boolean(state.completedVizTasks[t.id])
  ).length;

  return (
    <section className="card overflow-hidden">
      {/* Header & Purpose Strip */}
      <div className="px-5 py-4 border-b border-[var(--border)] flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 max-w-3xl">
          <h3 className="font-display font-semibold text-base sm:text-lg text-[var(--text-primary)]">
            <RichText text={title} />
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] m-0">
            <RichText text={purpose} />
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {toolbarExtra}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Explicit "How to read & what to watch" strip */}
      <div className="px-5 py-2.5 bg-[var(--bg-subtle)] border-b border-[var(--border)] flex items-start gap-2 text-xs text-[var(--text-secondary)]">
        <Eye className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
        <div>
          <strong className="text-[var(--text-primary)] font-semibold">What to watch: </strong>
          <RichText text={whatToWatch} />
        </div>
      </div>

      {/* Split Code-Synced Interactive Stage */}
      <div className="grid lg:grid-cols-[340px_1fr] divide-y lg:divide-y-0 lg:divide-x divide-[var(--border)]">
        {/* Left: Code Stepper */}
        <div className="flex flex-col bg-[var(--code-bg)] min-w-0">
          <div className="px-3.5 py-2 border-b border-[var(--border)] flex items-center justify-between gap-2 bg-[var(--bg-subtle)]">
            <span className="text-xs font-medium text-[var(--text-secondary)]">{codeTitle}</span>
            <span className="text-[11px] font-mono tnum text-[var(--text-muted)]">
              Step {steps.length > 0 ? stepIndex + 1 : 0}/{steps.length}
            </span>
          </div>

          <div className="p-2.5 font-mono text-[11.5px] overflow-x-auto flex-1 space-y-0.5">
            {codeLines.map((line, idx) => {
              const lineNum = idx + 1;
              const isActive = currentStep?.activeLine === lineNum;
              const matchingStepIdx = steps.findIndex((s) => s.activeLine === lineNum);
              const clickable = matchingStepIdx >= 0;
              return (
                <button
                  key={lineNum}
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && onStepChange(matchingStepIdx)}
                  className={`w-full flex items-baseline gap-2.5 px-2 py-1 rounded text-left transition ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--text-primary)] font-semibold ring-1 ring-[var(--accent-border)]'
                      : clickable
                        ? 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer'
                        : 'text-[var(--text-muted)] cursor-default'
                  }`}
                >
                  <span className="w-4 shrink-0 text-right text-[10px] tnum text-[var(--text-muted)] select-none">
                    {lineNum}
                  </span>
                  <span className="whitespace-pre">{line}</span>
                </button>
              );
            })}
          </div>

          {/* Step Controls + Live Narration */}
          <div className="p-3 border-t border-[var(--border)] bg-[var(--bg-surface)] space-y-2.5">
            {currentStep && (
              <div className="text-xs text-[var(--text-primary)] leading-relaxed">
                <RichText text={currentStep.narration} />
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={stepIndex <= 0}
                onClick={() => onStepChange(Math.max(0, stepIndex - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[var(--border)] text-xs font-medium disabled:opacity-40 hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <div className="flex items-center gap-1">
                {steps.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => onStepChange(i)}
                    aria-label={`Jump to step ${i + 1}`}
                    className={`h-1.5 rounded-full transition cursor-pointer ${
                      i === stepIndex
                        ? 'w-5 bg-[var(--accent)]'
                        : i < stepIndex
                          ? 'w-2 bg-[var(--border-strong)]'
                          : 'w-2 bg-[var(--border)]'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                disabled={stepIndex >= steps.length - 1}
                onClick={() => onStepChange(Math.min(steps.length - 1, stepIndex + 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[var(--accent)] text-white text-xs font-medium disabled:opacity-40 hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Editorial SVG Canvas (always local overflow-x-auto per /diagram-design) */}
        <div className="p-4 sm:p-5 bg-[var(--bg-surface)] overflow-x-auto min-w-0 flex flex-col justify-between gap-3">
          {children}
        </div>
      </div>

      {/* Guided Hands-On Mini-Tasks */}
      {tasks.length > 0 && (
        <div className="px-5 py-3.5 border-t border-[var(--border)] bg-[var(--bg-subtle)] space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-[var(--accent)]" /> Try It — Hands-On Diagram Tasks
            </span>
            <span className="font-mono tnum text-[11px] text-[var(--text-muted)]">
              {completedCount}/{tasks.length} completed
            </span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {tasks.map((task) => {
              const done = task.completed || Boolean(state.completedVizTasks[task.id]);
              return (
                <div
                  key={task.id}
                  className={`px-3 py-2 rounded-md border text-xs flex items-start gap-2 ${
                    done
                      ? 'border-[var(--pass)]/50 bg-[var(--pass-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                      done ? 'text-[var(--pass)]' : 'text-[var(--border-strong)]'
                    }`}
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className={done ? 'font-medium text-[var(--text-primary)]' : ''}>
                      <RichText text={task.prompt} />
                    </div>
                    {!done && task.hint && (
                      <div className="text-[11px] text-[var(--text-muted)]">
                        <RichText text={task.hint} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
