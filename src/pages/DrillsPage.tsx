import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { RichText } from '../components/ui/RichText';
import { SectionGuide } from '../components/layout/SectionGuide';
import { BlockHardwareWorkbench } from '../components/workbench/BlockHardwareWorkbench';
import { BLOCK_CHALLENGE_DRILLS, PYTHON_BUG_DRILLS } from '../data/blockChallenges';
import { RECALL_DRILLS } from '../data/drills';
import {
  BUG_TRACE_DRILLS,
  MEMORY_WIRE_DRILLS,
  evaluateOrderedDrill,
} from '../data/interactiveDrills';
import { useAppStore } from '../store/useAppStore';
import {
  ALL_SYLLABUS_TOPICS,
  type BlockChallengeDrill,
  type BugTraceDrill,
  type CBlockNode,
  type MemoryWireDrill,
  type PythonBugDrill,
  type ReviewQueueItem,
  type SyllabusTopic,
} from '../types';
import { evaluateBlockChallenge } from '../utils/blockSimulator';

type DrillTab = 'block-lab' | 'python-bug' | 'memory-wire' | 'bug-trace' | 'mcq';

const BlockChallengeView: React.FC<{
  drill: BlockChallengeDrill;
  onResult: (passed: boolean) => void;
}> = ({ drill, onResult }) => {
  const [blocks, setBlocks] = useState<CBlockNode[]>(drill.starterBlocks);
  const [feedback, setFeedback] = useState<{ passed: boolean; message: string } | null>(null);

  useEffect(() => {
    setBlocks(drill.starterBlocks);
    setFeedback(null);
  }, [drill.id, drill.starterBlocks]);

  const handleVerify = () => {
    const res = evaluateBlockChallenge(blocks, drill);
    setFeedback({ passed: res.passed, message: res.message });
    onResult(res.passed);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <h2 className="font-display font-semibold text-lg text-[var(--text-primary)] m-0">
          <RichText text={drill.title} />
        </h2>
        <p className="prose-copy-sm text-[var(--text-secondary)] m-0">
          <RichText text={drill.scenario} />
        </p>
        <p className="prose-copy-xs font-medium text-[var(--accent)] m-0">
          Goal: <RichText text={drill.goal} />
        </p>
      </div>

      <BlockHardwareWorkbench
        blocks={blocks}
        onChange={(next) => {
          setBlocks(next);
          setFeedback(null);
        }}
        palette={drill.palette}
        initialEnv={drill.initialEnv}
        editable={false}
        blurCodeByDefault={false}
      />

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={handleVerify}
          className="px-4 py-2 rounded-md bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
        >
          Verify Blocks &amp; Hardware
        </button>
        <button
          type="button"
          onClick={() => {
            setBlocks(drill.solutionBlocks);
            setFeedback(null);
          }}
          className="px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
        >
          Load Example Solution
        </button>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-md border prose-copy-xs space-y-1.5 ${
            feedback.passed
              ? 'border-[var(--pass)]/50 bg-[var(--pass-soft)]'
              : 'border-[var(--fail)]/50 bg-[var(--fail-soft)]'
          }`}
        >
          <div className={`font-semibold ${feedback.passed ? 'text-[var(--pass)]' : 'text-[var(--fail)]'}`}>
            <RichText text={feedback.message} />
          </div>
          {feedback.passed && (
            <p className="text-[var(--text-secondary)] m-0">
              <RichText text={drill.explanation} />
            </p>
          )}
        </div>
      )}
    </div>
  );
};

const PythonBugView: React.FC<{
  drill: PythonBugDrill;
  onResult: (passed: boolean) => void;
}> = ({ drill, onResult }) => {
  const [pickedLine, setPickedLine] = useState<number | null>(null);

  useEffect(() => {
    setPickedLine(null);
  }, [drill.id]);

  const isCorrect = pickedLine === drill.bugLine;

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <h2 className="font-display font-semibold text-lg text-[var(--text-primary)] m-0">
          <RichText text={drill.title} />
        </h2>
        <p className="prose-copy-sm text-[var(--text-secondary)] m-0">
          A student translated the working Python snippet on the left into C on the right. Click the exact C line that carries a silent Python-habit bug.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-[var(--text-muted)]">Original Working Python</div>
          <pre className="p-3.5 rounded-md border border-[var(--border)] bg-[var(--code-bg)] font-mono text-xs leading-relaxed overflow-x-auto m-0">
            {drill.pythonCode}
          </pre>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-mono text-[var(--accent)]">
            C Translation (click the buggy line)
          </div>
          <div className="rounded-md border border-[var(--border)] bg-[var(--code-bg)] p-2 font-mono text-xs space-y-0.5 overflow-x-auto">
            {drill.cCodeLines.map((line, i) => {
              const lineNum = i + 1;
              const isPicked = pickedLine === lineNum;
              const isTarget = lineNum === drill.bugLine;
              const revealed = pickedLine !== null;
              return (
                <button
                  key={lineNum}
                  type="button"
                  onClick={() => {
                    setPickedLine(lineNum);
                    onResult(lineNum === drill.bugLine);
                  }}
                  className={`w-full flex items-baseline gap-3 px-2.5 py-1.5 rounded text-left transition cursor-pointer ${
                    revealed && isTarget
                      ? 'bg-[var(--pass-soft)] text-[var(--text-primary)] ring-1 ring-[var(--pass)]'
                      : revealed && isPicked && !isTarget
                        ? 'bg-[var(--fail-soft)] text-[var(--fail)] ring-1 ring-[var(--fail)]'
                        : 'hover:bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  <span className="w-5 shrink-0 text-right text-[11px] tnum text-[var(--text-muted)] select-none">
                    {lineNum}
                  </span>
                  <span className="whitespace-pre">{line}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {pickedLine !== null && (
        <div
          className={`p-4 rounded-md border prose-copy-xs space-y-2 ${
            isCorrect
              ? 'border-[var(--pass)]/50 bg-[var(--pass-soft)]'
              : 'border-[var(--fail)]/50 bg-[var(--fail-soft)]'
          }`}
        >
          <div className={`font-semibold ${isCorrect ? 'text-[var(--pass)]' : 'text-[var(--fail)]'}`}>
            {isCorrect
              ? `Exact catch on line ${drill.bugLine}.`
              : `Not line ${pickedLine} — the Python-habit bug is on line ${drill.bugLine}. Added to Review Queue.`}
          </div>
          <div className="text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Python habit to drop: </strong>
            <RichText text={drill.pythonHabit} />
          </div>
          <p className="text-[var(--text-secondary)] m-0">
            <RichText text={drill.explanation} />
          </p>
          <div className="pt-1">
            <strong className="text-[var(--text-primary)]">C fix: </strong>
            <code className="inline-code">{drill.fixLine.trim()}</code>
          </div>
        </div>
      )}
    </div>
  );
};

const MemoryWireInteractiveView: React.FC<{
  drill: MemoryWireDrill;
  onResult: (passed: boolean) => void;
}> = ({ drill, onResult }) => {
  const shuffledItems = useMemo(() => {
    const arr = [...drill.items];
    for (let i = arr.length - 1; i > 0; i--) {
      const hash = (drill.id.charCodeAt(drill.id.length - 1) * 29 + i * 13) % (i + 1);
      const tmp = arr[i];
      arr[i] = arr[hash];
      arr[hash] = tmp;
    }
    return arr;
  }, [drill]);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ passed: boolean; message: string; firstWrongIndex: number } | null>(null);

  useEffect(() => {
    setSelectedIds([]);
    setFeedback(null);
  }, [drill.id]);

  const byId = useMemo(() => new Map(drill.items.map((s) => [s.id, s])), [drill.items]);
  const distractors = useMemo(
    () =>
      new Map(
        drill.items
          .filter((s) => s.isDistractor && s.distractorReason)
          .map((s) => [s.id, s.distractorReason!])
      ),
    [drill.items]
  );

  const handleCheck = () => {
    const res = evaluateOrderedDrill(selectedIds, drill.correctOrder, distractors);
    setFeedback(res);
    onResult(res.passed);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <h2 className="font-display font-semibold text-lg text-[var(--text-primary)] m-0">
          <RichText text={drill.title} />
        </h2>
        <p className="prose-copy-sm text-[var(--text-secondary)] m-0">
          <RichText text={drill.scenario} />
        </p>
        <pre className="p-3.5 rounded-md bg-[var(--code-bg)] border border-[var(--border)] font-mono text-xs leading-relaxed overflow-x-auto m-0">
          {drill.codeContext}
        </pre>
        <p className="prose-copy-xs font-medium text-[var(--accent)] m-0">
          <RichText text={drill.prompt} /> (Pick {drill.correctOrder.length} steps in order)
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-2.5">
        {shuffledItems.map((item) => {
          const idx = selectedIds.indexOf(item.id);
          const picked = idx >= 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (picked) {
                  setSelectedIds((prev) => prev.filter((x) => x !== item.id));
                } else {
                  setSelectedIds((prev) => [...prev, item.id]);
                }
                setFeedback(null);
              }}
              className={`p-3 rounded-md border text-left transition cursor-pointer ${
                picked
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">{item.label}</span>
                {picked ? (
                  <span className="w-5 h-5 rounded-full bg-[var(--accent)] text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono uppercase text-[var(--text-muted)]">{item.region}</span>
                )}
              </div>
              <div className="prose-copy-xs text-[var(--text-secondary)] mt-1">{item.detail}</div>
            </button>
          );
        })}
      </div>

      {selectedIds.length > 0 && (
        <div className="p-3 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] space-y-2">
          <div className="text-[11px] font-mono text-[var(--text-muted)]">
            Selected Order (click any card above to toggle)
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
            {selectedIds.map((id, i) => {
              const item = byId.get(id);
              const badHere = feedback && !feedback.passed && feedback.firstWrongIndex === i;
              return (
                <React.Fragment key={id}>
                  <span
                    className={`px-2 py-1 rounded border ${
                      badHere
                        ? 'border-[var(--fail)] bg-[var(--fail-soft)] text-[var(--fail)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                    }`}
                  >
                    {i + 1}. {item?.label}
                  </span>
                  {i < selectedIds.length - 1 && <span className="text-[var(--text-muted)]">→</span>}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={selectedIds.length === 0}
          onClick={handleCheck}
          className="px-4 py-2 rounded-md bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-40 cursor-pointer"
        >
          Verify Hardware Order
        </button>
        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setSelectedIds([]);
              setFeedback(null);
            }}
            className="px-3 py-2 rounded-md border border-[var(--border)] text-xs cursor-pointer"
          >
            Reset Order
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-md border prose-copy-xs space-y-1.5 ${
            feedback.passed
              ? 'border-[var(--pass)]/50 bg-[var(--pass-soft)]'
              : 'border-[var(--fail)]/50 bg-[var(--fail-soft)]'
          }`}
        >
          <div className={`font-semibold ${feedback.passed ? 'text-[var(--pass)]' : 'text-[var(--fail)]'}`}>
            <RichText text={feedback.message} />
          </div>
          {feedback.passed && (
            <p className="text-[var(--text-secondary)] m-0">
              <RichText text={drill.explanation} />
            </p>
          )}
        </div>
      )}
    </div>
  );
};

const BugTraceInteractiveView: React.FC<{
  drill: BugTraceDrill;
  onResult: (passed: boolean) => void;
}> = ({ drill, onResult }) => {
  const [pickedLine, setPickedLine] = useState<number | null>(null);

  useEffect(() => {
    setPickedLine(null);
  }, [drill.id]);

  const isCorrect = pickedLine === drill.bugLine;

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <h2 className="font-display font-semibold text-lg text-[var(--text-primary)] m-0">
          <RichText text={drill.title} />
        </h2>
        <p className="prose-copy-sm text-[var(--text-secondary)] m-0">
          <RichText text={drill.scenario} />
        </p>
        <div className="prose-copy-xs font-mono text-[var(--accent)]">
          Failing input: <code className="inline-code">{drill.failingInput}</code> — click the exact line where the bug starts.
        </div>
      </div>

      <div className="rounded-md border border-[var(--border)] bg-[var(--code-bg)] p-2.5 font-mono text-xs sm:text-[13px] space-y-0.5 overflow-x-auto">
        {drill.codeLines.map((line, i) => {
          const lineNum = i + 1;
          const isPicked = pickedLine === lineNum;
          const isTarget = lineNum === drill.bugLine;
          const revealed = pickedLine !== null;
          return (
            <button
              key={lineNum}
              type="button"
              onClick={() => {
                setPickedLine(lineNum);
                onResult(lineNum === drill.bugLine);
              }}
              className={`w-full flex items-baseline gap-3 px-2.5 py-1.5 rounded text-left transition cursor-pointer ${
                revealed && isTarget
                  ? 'bg-[var(--pass-soft)] text-[var(--text-primary)] ring-1 ring-[var(--pass)]'
                  : revealed && isPicked && !isTarget
                    ? 'bg-[var(--fail-soft)] text-[var(--fail)] ring-1 ring-[var(--fail)]'
                    : 'hover:bg-[var(--bg-subtle)] text-[var(--text-primary)]'
              }`}
            >
              <span className="w-5 shrink-0 text-right text-[11px] tnum text-[var(--text-muted)] select-none">
                {lineNum}
              </span>
              <span className="whitespace-pre">{line}</span>
            </button>
          );
        })}
      </div>

      {pickedLine !== null && (
        <div
          className={`p-4 rounded-md border prose-copy-xs space-y-2 ${
            isCorrect
              ? 'border-[var(--pass)]/50 bg-[var(--pass-soft)]'
              : 'border-[var(--fail)]/50 bg-[var(--fail-soft)]'
          }`}
        >
          <div className={`font-semibold ${isCorrect ? 'text-[var(--pass)]' : 'text-[var(--fail)]'}`}>
            {isCorrect
              ? `Root bug found on line ${drill.bugLine}.`
              : `Not line ${pickedLine} — the bug starts on line ${drill.bugLine}. Added to Review Queue.`}
          </div>
          <p className="text-[var(--text-secondary)] m-0">
            <RichText text={drill.explanation} />
          </p>
          <div className="pt-1">
            <strong className="text-[var(--text-primary)]">Fix: </strong>
            <code className="inline-code">{drill.fixLine}</code>
          </div>
        </div>
      )}
    </div>
  );
};

interface DrillsPageProps {
  initialTarget?: string; // e.g. "block-lab:bl-01" or "python-bug:py-02"
}

export const DrillsPage: React.FC<DrillsPageProps> = ({ initialTarget }) => {
  const {
    state,
    setDrillStatus,
    setInteractiveDrillStatus,
    addToReviewQueue,
    clearFromReviewQueue,
  } = useAppStore();

  const [tab, setTab] = useState<DrillTab>(() =>
    state.lens === 'python' ? 'block-lab' : 'block-lab'
  );
  const [topicFilter, setTopicFilter] = useState<'all' | SyllabusTopic>('all');
  const [onlyReview, setOnlyReview] = useState(false);
  const [index, setIndex] = useState(0);
  const [chosenMcq, setChosenMcq] = useState<number | null>(null);

  useEffect(() => {
    if (!initialTarget || !initialTarget.includes(':')) return;
    const [kind, targetId] = initialTarget.split(':');
    const validTabs: DrillTab[] = ['block-lab', 'python-bug', 'memory-wire', 'bug-trace', 'mcq'];
    if (validTabs.includes(kind as DrillTab)) {
      const nextTab = kind as DrillTab;
      setTab(nextTab);
      setTopicFilter('all');
      setOnlyReview(false);
      setChosenMcq(null);
      const list =
        nextTab === 'block-lab'
          ? BLOCK_CHALLENGE_DRILLS
          : nextTab === 'python-bug'
            ? PYTHON_BUG_DRILLS
            : nextTab === 'memory-wire'
              ? MEMORY_WIRE_DRILLS
              : nextTab === 'bug-trace'
                ? BUG_TRACE_DRILLS
                : RECALL_DRILLS;
      const idx = list.findIndex((item) => item.id === targetId);
      if (idx >= 0) setIndex(idx);
    }
  }, [initialTarget]);

  const activeDeck = useMemo(() => {
    if (tab === 'block-lab') {
      return BLOCK_CHALLENGE_DRILLS.filter((d) => {
        if (topicFilter !== 'all' && d.topic !== topicFilter) return false;
        if (onlyReview && !state.interactiveDrillNeedsReview[d.id]) return false;
        return true;
      });
    }
    if (tab === 'python-bug') {
      return PYTHON_BUG_DRILLS.filter((d) => {
        if (topicFilter !== 'all' && d.topic !== topicFilter) return false;
        if (onlyReview && !state.interactiveDrillNeedsReview[d.id]) return false;
        return true;
      });
    }
    if (tab === 'memory-wire') {
      return MEMORY_WIRE_DRILLS.filter((d) => {
        if (topicFilter !== 'all' && d.topic !== topicFilter) return false;
        if (onlyReview && !state.interactiveDrillNeedsReview[d.id]) return false;
        return true;
      });
    }
    if (tab === 'bug-trace') {
      return BUG_TRACE_DRILLS.filter((d) => {
        if (topicFilter !== 'all' && d.topic !== topicFilter) return false;
        if (onlyReview && !state.interactiveDrillNeedsReview[d.id]) return false;
        return true;
      });
    }
    return RECALL_DRILLS.filter((d) => {
      if (topicFilter !== 'all' && d.topic !== topicFilter) return false;
      if (onlyReview && !state.drillNeedsReview[d.id]) return false;
      return true;
    });
  }, [tab, topicFilter, onlyReview, state.drillNeedsReview, state.interactiveDrillNeedsReview]);

  const safeIdx = activeDeck.length > 0 ? Math.min(index, activeDeck.length - 1) : 0;
  const current = activeDeck[safeIdx];

  const totalInteractive =
    BLOCK_CHALLENGE_DRILLS.length +
    PYTHON_BUG_DRILLS.length +
    MEMORY_WIRE_DRILLS.length +
    BUG_TRACE_DRILLS.length;
  const masteredInteractive = Object.keys(state.interactiveDrillMastered).length;
  const masteredMcq = Object.keys(state.drillMastered).length;
  const totalReview =
    Object.keys(state.drillNeedsReview).length +
    Object.keys(state.interactiveDrillNeedsReview).length;

  const queuedDrillItems = useMemo<ReviewQueueItem[]>(
    () =>
      Object.values(state.reviewQueue)
        .filter((item) => item.kind !== 'lesson-check')
        .sort((a, b) => b.missedAt - a.missedAt),
    [state.reviewQueue]
  );

  const recordOutcome = (
    kind: ReviewQueueItem['kind'],
    id: string,
    title: string,
    topic: SyllabusTopic,
    passed: boolean
  ) => {
    const queueKey = `${kind}:${id}`;
    if (kind === 'mcq') {
      setDrillStatus(id, passed ? 'mastered' : 'review');
    } else {
      setInteractiveDrillStatus(id, passed ? 'mastered' : 'review');
    }
    if (passed) {
      clearFromReviewQueue(queueKey);
    } else {
      addToReviewQueue({ id: queueKey, kind, targetId: id, title, topic });
    }
  };

  const jumpToQueueItem = (item: ReviewQueueItem) => {
    if (item.kind === 'lesson-check') return;
    const nextTab = item.kind as DrillTab;
    setTab(nextTab);
    setTopicFilter('all');
    setOnlyReview(false);
    setChosenMcq(null);
    const list =
      nextTab === 'block-lab'
        ? BLOCK_CHALLENGE_DRILLS
        : nextTab === 'python-bug'
          ? PYTHON_BUG_DRILLS
          : nextTab === 'memory-wire'
            ? MEMORY_WIRE_DRILLS
            : nextTab === 'bug-trace'
              ? BUG_TRACE_DRILLS
              : RECALL_DRILLS;
    const idx = list.findIndex((x) => x.id === item.targetId);
    if (idx >= 0) setIndex(idx);
  };

  const move = (delta: number) => {
    if (activeDeck.length === 0) return;
    setChosenMcq(null);
    setIndex((i) => (i + delta + activeDeck.length) % activeDeck.length);
  };

  const switchTab = (next: DrillTab) => {
    setTab(next);
    setIndex(0);
    setChosenMcq(null);
  };

  const isCurrentMastered =
    current &&
    (tab === 'mcq'
      ? Boolean(state.drillMastered[current.id])
      : Boolean(state.interactiveDrillMastered[current.id]));
  const isCurrentFlagged =
    current &&
    (tab === 'mcq'
      ? Boolean(state.drillNeedsReview[current.id])
      : Boolean(state.interactiveDrillNeedsReview[current.id]));

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)] leading-tight m-0">
            {state.language === 'vi'
              ? 'Luyện Tư duy & Khối lệnh Phần cứng'
              : 'Mindset Drills & Block Hardware Lab'}
          </h1>
          <p className="prose-copy-sm text-[var(--text-secondary)] m-0 max-w-2xl">
            {state.language === 'vi'
              ? 'Ghép khối lệnh C kèm mô phỏng RAM trực tiếp, săn lỗi dịch sai từ Python, luyện thứ tự dọn bộ nhớ heap và tìm dòng bug.'
              : 'Arrange C blocks and watch the stack and heap change. Practice freeing memory, tracing unusual inputs, and finding bugs in code translated from Python.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono tnum">
          <span className="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
            Interactive: <strong className="text-[var(--pass)]">{masteredInteractive}/{totalInteractive}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
            MCQs: <strong className="text-[var(--text-primary)]">{masteredMcq}/{RECALL_DRILLS.length}</strong>
          </span>
        </div>
      </div>

      <SectionGuide section="drills" />

      {/* Automatic Missed-Drill Review Strip */}
      {queuedDrillItems.length > 0 && (
        <div className="p-3.5 rounded-md border border-[var(--warn)]/45 bg-[var(--warn-soft)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <Sparkles className="w-4 h-4 text-[var(--warn)] shrink-0" />
            <span>
              <strong>{queuedDrillItems.length} missed drill{queuedDrillItems.length === 1 ? '' : 's'}</strong>{' '}
              waiting in your Review Queue — clear them by getting each right once.
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {queuedDrillItems.slice(0, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToQueueItem(item)}
                className="px-2.5 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
              >
                Retry: {item.title.slice(0, 28)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5 text-xs">
          {(
            [
              ['block-lab', `Block + Hardware Lab (${BLOCK_CHALLENGE_DRILLS.length})`],
              ['python-bug', `Python → C Bugs (${PYTHON_BUG_DRILLS.length})`],
              ['memory-wire', `Memory Wiring (${MEMORY_WIRE_DRILLS.length})`],
              ['bug-trace', `Bug Trace (${BUG_TRACE_DRILLS.length})`],
              ['mcq', `Design MCQs (${RECALL_DRILLS.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => switchTab(id)}
              className={`px-3 py-1.5 rounded font-medium transition cursor-pointer ${
                tab === id
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <select
            value={topicFilter}
            onChange={(e) => {
              setTopicFilter(e.target.value as 'all' | SyllabusTopic);
              setIndex(0);
              setChosenMcq(null);
            }}
            className="px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-medium"
          >
            <option value="all">All 13 Topics</option>
            {ALL_SYLLABUS_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-1.5 cursor-pointer text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={onlyReview}
              onChange={(e) => {
                setOnlyReview(e.target.checked);
                setIndex(0);
                setChosenMcq(null);
              }}
              className="accent-[var(--accent)]"
            />
            <span>Review Only ({totalReview})</span>
          </label>

          <span className="font-mono tnum text-[var(--text-muted)]">
            {activeDeck.length > 0 ? safeIdx + 1 : 0}/{activeDeck.length}
          </span>
        </div>
      </div>

      {/* Main Active Card */}
      {!current ? (
        <div className="card p-10 text-center space-y-3">
          <p className="prose-copy-sm text-[var(--text-secondary)] m-0">
            No drills in this tab match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setTopicFilter('all');
              setOnlyReview(false);
            }}
            className="px-3.5 py-1.5 rounded-md bg-[var(--accent)] text-white text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="card p-5 sm:p-6 space-y-5">
          {/* Card Meta Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)] text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border)] font-medium text-[var(--text-primary)]">
                {current.topic}
              </span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {tab === 'block-lab'
                  ? 'Nested Blocks + Live RAM'
                  : tab === 'python-bug'
                    ? 'Python → C Translation Bug'
                    : tab === 'memory-wire'
                      ? 'Heap & Pointer Order'
                      : tab === 'bug-trace'
                        ? 'Find First Bug'
                        : 'Design Decision'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {isCurrentMastered && (
                <span className="text-[var(--pass)] font-medium inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
                </span>
              )}
              {isCurrentFlagged && (
                <span className="text-[var(--warn)] font-medium inline-flex items-center gap-1">
                  <Flag className="w-3.5 h-3.5" /> Needs Review
                </span>
              )}
            </div>
          </div>

          {tab === 'block-lab' && (
            <BlockChallengeView
              drill={current as BlockChallengeDrill}
              onResult={(passed) =>
                recordOutcome(
                  'block-lab',
                  current.id,
                  (current as BlockChallengeDrill).title,
                  current.topic,
                  passed
                )
              }
            />
          )}

          {tab === 'python-bug' && (
            <PythonBugView
              drill={current as PythonBugDrill}
              onResult={(passed) =>
                recordOutcome(
                  'python-bug',
                  current.id,
                  (current as PythonBugDrill).title,
                  current.topic,
                  passed
                )
              }
            />
          )}

          {tab === 'memory-wire' && (
            <MemoryWireInteractiveView
              drill={current as MemoryWireDrill}
              onResult={(passed) =>
                recordOutcome(
                  'memory-wire',
                  current.id,
                  (current as MemoryWireDrill).title,
                  current.topic,
                  passed
                )
              }
            />
          )}

          {tab === 'bug-trace' && (
            <BugTraceInteractiveView
              drill={current as BugTraceDrill}
              onResult={(passed) =>
                recordOutcome(
                  'bug-trace',
                  current.id,
                  (current as BugTraceDrill).title,
                  current.topic,
                  passed
                )
              }
            />
          )}

          {tab === 'mcq' && (() => {
            const mcq = current as (typeof RECALL_DRILLS)[number];
            return (
              <div className="space-y-4">
                <h2 className="font-display font-semibold text-base sm:text-lg leading-snug text-[var(--text-primary)] m-0">
                  <RichText text={mcq.prompt} />
                </h2>

                {mcq.code && (
                  <pre className="p-4 rounded-md bg-[var(--code-bg)] border border-[var(--border)] font-mono text-xs sm:text-[13px] leading-relaxed overflow-x-auto m-0">
                    {mcq.code}
                  </pre>
                )}

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {mcq.options.map((opt, idx) => {
                    const isSelected = chosenMcq === idx;
                    const isCorrect = idx === mcq.correctIndex;
                    const revealed = chosenMcq !== null;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setChosenMcq(idx);
                          recordOutcome(
                            'mcq',
                            mcq.id,
                            mcq.prompt.slice(0, 48),
                            mcq.topic,
                            idx === mcq.correctIndex
                          );
                        }}
                        className={`p-3.5 rounded-md border text-left prose-copy-xs transition cursor-pointer ${
                          revealed && isCorrect
                            ? 'border-[var(--pass)] bg-[var(--pass-soft)] font-medium'
                            : revealed && isSelected && !isCorrect
                              ? 'border-[var(--fail)] bg-[var(--fail-soft)]'
                              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)]'
                        }`}
                      >
                        <span className="font-mono text-[var(--text-muted)] mr-2">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <RichText text={opt} />
                      </button>
                    );
                  })}
                </div>

                {chosenMcq !== null && (
                  <div className="p-4 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] prose-copy-xs space-y-1.5">
                    <div className="font-semibold">
                      {chosenMcq === mcq.correctIndex ? (
                        <span className="text-[var(--pass)]">Correct — marked mastered.</span>
                      ) : (
                        <span className="text-[var(--fail)]">Missed — added to your Review Queue.</span>
                      )}
                    </div>
                    <p className="text-[var(--text-secondary)] m-0">
                      <RichText text={mcq.explanation} />
                    </p>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Bottom Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border)]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (tab === 'mcq') {
                    setDrillStatus(current.id, 'mastered');
                    clearFromReviewQueue(`mcq:${current.id}`);
                  } else {
                    setInteractiveDrillStatus(current.id, 'mastered');
                    clearFromReviewQueue(`${tab}:${current.id}`);
                  }
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[var(--border)] hover:border-[var(--pass)] text-[var(--pass)] text-xs font-medium cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
              </button>
              <button
                type="button"
                onClick={() =>
                  recordOutcome(
                    tab,
                    current.id,
                    'title' in current ? current.title : current.prompt.slice(0, 48),
                    current.topic,
                    false
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[var(--border)] hover:border-[var(--warn)] text-[var(--warn)] text-xs font-medium cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" /> Review Later
              </button>
              {tab === 'mcq' && chosenMcq !== null && (
                <button
                  type="button"
                  onClick={() => setChosenMcq(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[var(--border)] text-xs cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retry
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => move(-1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[var(--border)] hover:bg-[var(--bg-subtle)] text-xs font-medium cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-md bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] text-xs font-semibold cursor-pointer"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
