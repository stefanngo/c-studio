import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Flag,
  Layers,
  Loader2,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';
import { SkillTree } from '../components/curriculum/SkillTree';
import { SectionGuide } from '../components/layout/SectionGuide';
import { RichText } from '../components/ui/RichText';
import { VisualizerRenderer } from '../components/visualizers/VisualizerRenderer';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { getLessonVi, getModuleTitleVi } from '../i18n/curriculumVi';
import { getUiText } from '../i18n/ui';
import { runCProgram } from '../services/gccRunner';
import { useAppStore } from '../store/useAppStore';
import type {
  CodeFillExercise,
  ComparisonTableBlock,
  CurriculumModule,
  LessonChunk,
  MicroPractice,
  PrimmSnippet,
} from '../types';
import { compareOutputs } from '../utils/diff';

/** Renders walkthrough blocks with true paragraph gaps, bullet lists, and numbered steps */
const StructuredWalkthrough: React.FC<{
  blocks: string[];
  comparisonTable?: ComparisonTableBlock;
}> = ({ blocks, comparisonTable }) => {
  type ParsedGroup =
    | { kind: 'p'; text: string }
    | { kind: 'ul'; items: string[] }
    | { kind: 'ol'; items: string[] };

  const groups: ParsedGroup[] = [];
  const rawLines = blocks.flatMap((b) =>
    b
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  );

  for (const line of rawLines) {
    const ulMatch = line.match(/^[-•]\s+(.*)$/);
    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (ulMatch) {
      const last = groups[groups.length - 1];
      if (last && last.kind === 'ul') last.items.push(ulMatch[1]);
      else groups.push({ kind: 'ul', items: [ulMatch[1]] });
    } else if (olMatch) {
      const last = groups[groups.length - 1];
      if (last && last.kind === 'ol') last.items.push(olMatch[1]);
      else groups.push({ kind: 'ol', items: [olMatch[1]] });
    } else {
      groups.push({ kind: 'p', text: line });
    }
  }

  return (
    <div className="space-y-4">
      {groups.map((g, idx) => {
        if (g.kind === 'ul') {
          return (
            <ul
              key={idx}
              className="pl-5 list-disc space-y-2.5 prose-copy text-[var(--text-primary)] m-0"
            >
              {g.items.map((item, j) => (
                <li key={j}>
                  <RichText text={item} />
                </li>
              ))}
            </ul>
          );
        }
        if (g.kind === 'ol') {
          return (
            <ol
              key={idx}
              className="pl-5 list-decimal space-y-2.5 prose-copy text-[var(--text-primary)] m-0"
            >
              {g.items.map((item, j) => (
                <li key={j}>
                  <RichText text={item} />
                </li>
              ))}
            </ol>
          );
        }
        return (
          <p key={idx} className="prose-copy m-0">
            <RichText text={g.text} />
          </p>
        );
      })}

      {comparisonTable && (
        <div className="pt-2 space-y-2">
          {comparisonTable.caption && (
            <div className="text-xs font-semibold text-[var(--text-secondary)]">
              <RichText text={comparisonTable.caption} />
            </div>
          )}
          <div className="overflow-x-auto rounded-md border border-[var(--border)]">
            <table className="w-full text-left border-collapse prose-copy-xs">
              <thead>
                <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border)] text-[var(--text-muted)] font-mono text-[11px]">
                  {comparisonTable.headers.map((h, i) => (
                    <th key={i} className="py-2.5 px-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {comparisonTable.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="bg-[var(--bg-surface)] align-top">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`py-2.5 px-3 ${
                          cIdx === 0
                            ? 'font-medium text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        <RichText text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

function normalizeCodeAnswer(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

const CodeFillCard: React.FC<{ exercise: CodeFillExercise }> = ({ exercise }) => {
  const [values, setValues] = useState<string[]>(() => exercise.blanks.map(() => ''));
  const [checked, setChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setValues(exercise.blanks.map(() => ''));
    setChecked(false);
    setShowHint(false);
  }, [exercise.title]);

  const results = exercise.blanks.map((blank, idx) => {
    const got = normalizeCodeAnswer(values[idx] ?? '');
    const accepted = (blank.accepted ?? [blank.expected]).map(normalizeCodeAnswer);
    return accepted.includes(got);
  });
  const allCorrect = results.every(Boolean);

  return (
    <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
          <Code2 className="w-4 h-4" /> Write C Yourself: {exercise.title}
        </div>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          {exercise.blanks.length} short blanks
        </span>
      </div>

      <p className="prose-copy-sm text-[var(--text-primary)] m-0">
        <RichText text={exercise.prompt} />
      </p>

      <div className="rounded-md bg-[var(--code-bg)] border border-[var(--border)] p-4 font-mono text-xs leading-8 overflow-x-auto space-y-1">
        {exercise.templateLines.map((line, lineIdx) => {
          const parts = line.split(/(___\d+___)/g);
          return (
            <div key={lineIdx} className="whitespace-pre">
              {parts.map((part, pIdx) => {
                const m = part.match(/^___(\d+)___$/);
                if (!m) return <span key={pIdx}>{part}</span>;
                const bIdx = Number(m[1]);
                const blank = exercise.blanks[bIdx];
                if (!blank) return null;
                const ok = results[bIdx];
                return (
                  <input
                    key={pIdx}
                    type="text"
                    value={values[bIdx] ?? ''}
                    onChange={(e) => {
                      const next = [...values];
                      next[bIdx] = e.target.value;
                      setValues(next);
                      setChecked(false);
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && setChecked(true)}
                    placeholder={blank.placeholder}
                    style={{ width: `${Math.max(14, blank.expected.length + 4)}ch` }}
                    className={`inline-block px-2 py-0.5 mx-0.5 rounded border font-mono text-xs focus:outline-none ${
                      checked
                        ? ok
                          ? 'border-[var(--pass)] bg-[var(--pass-soft)] text-[var(--text-primary)]'
                          : 'border-[var(--fail)] bg-[var(--fail-soft)] text-[var(--text-primary)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--accent)]'
                    }`}
                  />
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setChecked(true)}
          className="px-3.5 py-1.5 rounded-md bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
        >
          Check Lines
        </button>
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          className="px-2.5 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)] cursor-pointer"
        >
          {showHint ? 'Hide hint' : 'Hint'}
        </button>
        {checked && !allCorrect && (
          <button
            type="button"
            onClick={() => {
              setValues(exercise.blanks.map((b) => b.expected));
              setChecked(true);
            }}
            className="px-2.5 py-1.5 rounded-md text-xs text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
          >
            Fill solution
          </button>
        )}
      </div>

      {showHint && !checked && (
        <div className="prose-copy-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] p-3 rounded border border-[var(--border)]">
          <RichText text={exercise.hint} />
        </div>
      )}

      {checked && (
        <div
          className={`p-3.5 rounded-md border prose-copy-xs space-y-1 ${
            allCorrect
              ? 'border-[var(--pass)]/50 bg-[var(--pass-soft)]'
              : 'border-[var(--fail)]/50 bg-[var(--fail-soft)]'
          }`}
        >
          <div className={`font-semibold ${allCorrect ? 'text-[var(--pass)]' : 'text-[var(--fail)]'}`}>
            {allCorrect
              ? 'Both lines look right.'
              : `Check the highlighted blank(s) — expected: ${exercise.blanks.map((b) => b.expected).join('  |  ')}`}
          </div>
          <div className="text-[var(--text-secondary)]">
            <RichText text={exercise.explanation} />
          </div>
        </div>
      )}
    </div>
  );
};

const PrimmCard: React.FC<{ primm: PrimmSnippet; endpoint: string }> = ({ primm, endpoint }) => {
  const [prediction, setPrediction] = useState('');
  const [locked, setLocked] = useState(true);
  const [code, setCode] = useState(primm.code);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPrediction('');
    setLocked(true);
    setCode(primm.code);
    setOutput(null);
    setError(null);
  }, [primm.id, primm.code]);

  const handleRun = async () => {
    setRunning(true);
    setError(null);
    const res = await runCProgram({
      files: [{ name: 'main.c', isEntry: true, code }],
      endpoint,
    });
    if (res.networkError) {
      setError(res.networkError);
    } else if (!res.ok && res.compilerMessage) {
      setError(res.compilerMessage);
    } else {
      setOutput(res.programOutput.trim());
    }
    setRunning(false);
  };

  const predMatches =
    output !== null && prediction.trim().length > 0 && compareOutputs(output, prediction).passed;

  return (
    <div className="rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
          <Sparkles className="w-3.5 h-3.5" /> Live GCC Try-It: {primm.title}
        </div>
        <span className="text-[11px] font-mono text-[var(--text-muted)]">
          Predict → Run → Modify
        </span>
      </div>

      <p className="prose-copy-sm text-[var(--text-primary)] m-0">
        <RichText text={primm.predictPrompt} />
      </p>

      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        readOnly={locked}
        rows={Math.min(12, code.split('\n').length + 1)}
        className="w-full rounded-md border border-[var(--border)] bg-[var(--code-bg)] p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
      />

      {locked ? (
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--text-secondary)] block">
            Type your predicted output to unlock live GCC:
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={prediction}
              onChange={(e) => setPrediction(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && prediction.trim() && setLocked(false)}
              placeholder="Exact line this will print..."
              className="flex-1 min-w-[200px] px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-xs"
            />
            <button
              type="button"
              disabled={!prediction.trim()}
              onClick={() => setLocked(false)}
              className="px-3.5 py-1.5 rounded-md bg-[var(--accent)] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              Unlock Run
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-secondary)]">
              Your prediction: <code className="inline-code">{prediction}</code>
            </span>
            <button
              type="button"
              disabled={running}
              onClick={handleRun}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
            >
              {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              Run on Live GCC
            </button>
          </div>

          {error && (
            <pre className="p-2.5 rounded-md bg-[var(--fail-soft)] text-[var(--fail)] font-mono text-xs whitespace-pre-wrap m-0">
              {error}
            </pre>
          )}

          {output !== null && (
            <div className="p-3.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border)] space-y-2 prose-copy-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Actual GCC Output:</span>
                {predMatches && <span className="text-[var(--pass)] font-semibold">Exact match</span>}
              </div>
              <pre className="p-2.5 rounded bg-[var(--code-bg)] font-mono text-xs m-0">{output}</pre>
              <div className="text-[var(--text-secondary)] space-y-1.5 pt-1">
                <div>
                  <strong className="text-[var(--text-primary)]">Check why: </strong>
                  <RichText text={primm.investigatePrompt} />
                </div>
                <div>
                  <strong className="text-[var(--text-primary)]">Try modifying: </strong>
                  <RichText text={primm.modifyPrompt} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const MicroPracticeCard: React.FC<{ item: MicroPractice }> = ({ item }) => {
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setAnswer('');
    setChecked(false);
    setShowHint(false);
  }, [item.prompt]);

  const normalized = answer.trim().toLowerCase();
  const accepted = (item.acceptedAnswers ?? [item.expectedAnswer]).map((a) => a.trim().toLowerCase());
  const isCorrect = accepted.includes(normalized);

  return (
    <div className="rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] p-5 space-y-3.5">
      <div className="text-xs font-semibold text-[var(--accent)]">Quick Trace</div>
      <p className="prose-copy-sm text-[var(--text-primary)] m-0">
        <RichText text={item.prompt} />
      </p>
      {item.code && (
        <pre className="p-3.5 rounded-md bg-[var(--code-bg)] border border-[var(--border)] font-mono text-xs leading-relaxed overflow-x-auto m-0">
          {item.code}
        </pre>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            setChecked(false);
          }}
          onKeyDown={(e) => e.key === 'Enter' && answer.trim() && setChecked(true)}
          placeholder={item.placeholder ?? 'Type your answer...'}
          className="flex-1 min-w-[180px] px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-xs"
        />
        <button
          type="button"
          disabled={!answer.trim()}
          onClick={() => setChecked(true)}
          className="px-3.5 py-1.5 rounded-md bg-[var(--accent)] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
        >
          Check
        </button>
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          className="px-2.5 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)] cursor-pointer"
        >
          {showHint ? 'Hide hint' : 'Hint'}
        </button>
      </div>
      {showHint && !checked && (
        <div className="prose-copy-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] p-3 rounded border border-[var(--border)]">
          <RichText text={item.hint} />
        </div>
      )}
      {checked && (
        <div
          className={`p-3.5 rounded-md border prose-copy-xs space-y-1 ${
            isCorrect
              ? 'border-[var(--pass)]/50 bg-[var(--pass-soft)]'
              : 'border-[var(--fail)]/50 bg-[var(--fail-soft)]'
          }`}
        >
          <div className={`font-semibold ${isCorrect ? 'text-[var(--pass)]' : 'text-[var(--fail)]'}`}>
            {isCorrect ? 'Correct.' : `Expected: ${item.expectedAnswer}`}
          </div>
          <div className="text-[var(--text-secondary)]">
            <RichText text={item.explanation} />
          </div>
        </div>
      )}
    </div>
  );
};

interface CurriculumPageProps {
  initialChunkId?: string;
}

export const CurriculumPage: React.FC<CurriculumPageProps> = ({ initialChunkId }) => {
  const {
    state,
    toggleChunkComplete,
    markQuickCheckPassed,
    toggleChunkFlagged,
    addToReviewQueue,
  } = useAppStore();

  const checkSectionRef = useRef<HTMLDivElement | null>(null);

  const trackModules = useMemo<CurriculumModule[]>(() => {
    return CURRICULUM_MODULES.filter((mod) => {
      if (mod.track === 'beginner') return state.lens === 'beginner';
      if (mod.track === 'python') return state.lens === 'python';
      return true;
    });
  }, [state.lens]);

  const otherBoardingMod = useMemo(
    () =>
      CURRICULUM_MODULES.find((m) =>
        state.lens === 'beginner' ? m.track === 'python' : m.track === 'beginner'
      ),
    [state.lens]
  );

  const allChunks = useMemo<LessonChunk[]>(
    () => CURRICULUM_MODULES.flatMap((m) => m.chunks),
    []
  );
  const trackChunks = useMemo<LessonChunk[]>(
    () => trackModules.flatMap((m) => m.chunks),
    [trackModules]
  );

  const [activeChunkId, setActiveChunkId] = useState<string>(() => {
    if (initialChunkId && allChunks.some((c) => c.id === initialChunkId)) {
      return initialChunkId;
    }
    return state.lens === 'beginner' ? 'm0-c1' : 'm0b-c1';
  });

  const [showCram, setShowCram] = useState(false);
  const [showGoDeeper, setShowGoDeeper] = useState(false);
  const [peekOtherLens, setPeekOtherLens] = useState(false);
  const [showOtherBoarding, setShowOtherBoarding] = useState(false);
  const [showLessonList, setShowLessonList] = useState(true);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [softNudgeShown, setSoftNudgeShown] = useState(false);

  const t = getUiText(state.language);
  const isVi = state.language === 'vi';

  useEffect(() => {
    if (initialChunkId && allChunks.some((c) => c.id === initialChunkId)) {
      setActiveChunkId(initialChunkId);
    }
  }, [initialChunkId, allChunks]);

  useEffect(() => {
    if (state.lens === 'python' && activeChunkId.startsWith('m0-')) {
      setActiveChunkId('m0b-c1');
    } else if (state.lens === 'beginner' && activeChunkId.startsWith('m0b-')) {
      setActiveChunkId('m0-c1');
    }
  }, [state.lens]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setShowCram(false);
    setShowGoDeeper(false);
    setPeekOtherLens(false);
    setSelectedOption(null);
    setSoftNudgeShown(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeChunkId]);

  const chunk = allChunks.find((c) => c.id === activeChunkId) ?? trackChunks[0];
  const viChunk = isVi ? getLessonVi(chunk.id) : null;
  const activeMod =
    CURRICULUM_MODULES.find((m) => m.id === chunk.moduleId) ?? trackModules[0];
  const navChunks = trackChunks.some((c) => c.id === chunk.id) ? trackChunks : allChunks;
  const activeIndex = navChunks.findIndex((c) => c.id === chunk.id);

  const displayTitle = viChunk?.title ?? chunk.title;
  const displayWhy = viChunk?.whyItMatters ?? chunk.whyItMatters;
  const displayBeginnerIntro = viChunk?.beginnerIntro ?? chunk.beginnerIntro;
  const displayPythonBridge = viChunk?.pythonBridge ?? chunk.pythonBridge;
  const displayWalkthrough = viChunk?.walkthrough ?? chunk.walkthrough;
  const displayCorePoints = viChunk?.corePoints ?? chunk.corePoints;
  const displayHardwareNote = viChunk?.hardwareNote ?? chunk.hardwareNote;
  const displayBugAnatomy = viChunk?.bugAnatomy ?? chunk.bugAnatomy;
  const displayGoDeeper = viChunk?.goDeeper
    ? {
        ...chunk.goDeeper,
        title: viChunk.goDeeper.title,
        paragraphs: viChunk.goDeeper.paragraphs,
        code: chunk.goDeeper?.code,
      }
    : chunk.goDeeper;
  const displayCram = viChunk?.cramSummary ?? chunk.cramSummary;
  const displayQuickCheck = chunk.quickCheck
    ? viChunk?.quickCheck
      ? {
          ...chunk.quickCheck,
          question: viChunk.quickCheck.question,
          options: viChunk.quickCheck.options,
          explanation: viChunk.quickCheck.explanation,
        }
      : chunk.quickCheck
    : undefined;

  const isCompleted = Boolean(state.completedChunks[chunk.id]);
  const isFlagged = Boolean(state.flaggedChunks[chunk.id]);
  const checkPassed = Boolean(state.completedQuickChecks[chunk.id]);
  const completedInTrack = trackChunks.filter((c) => state.completedChunks[c.id]).length;

  const handleSelectQuickCheck = (idx: number) => {
    setSelectedOption(idx);
    if (!chunk.quickCheck) return;
    if (idx === chunk.quickCheck.correctIndex) {
      markQuickCheckPassed(chunk.id);
    } else {
      addToReviewQueue({
        id: `chunk:${chunk.id}`,
        kind: 'lesson-check',
        targetId: chunk.id,
        title: chunk.title,
        topic: chunk.syllabusTopics[0] ?? 'Pointers',
      });
    }
  };

  const handleMarkCompleteClick = () => {
    if (!isCompleted && chunk.quickCheck && !checkPassed && !softNudgeShown) {
      setSoftNudgeShown(true);
      checkSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSoftNudgeShown(false);
    toggleChunkComplete(chunk.id);
  };

  return (
    <div className="space-y-4">
      <SectionGuide section="curriculum" />

      {/* Top Strip: Expand/Collapse Lesson List + Collapsible Course Map Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setShowLessonList((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer transition"
          aria-expanded={showLessonList}
        >
          {showLessonList ? (
            <PanelLeftClose className="w-4 h-4 text-[var(--accent)]" />
          ) : (
            <PanelLeftOpen className="w-4 h-4 text-[var(--accent)]" />
          )}
          <span>{showLessonList ? t.hideLessons : t.showLessons}</span>
        </button>

        <div className="flex-1 min-w-0">
          <SkillTree
            modules={trackModules}
            activeModule={activeMod}
            activeChunkId={chunk.id}
            completedChunks={state.completedChunks}
            lens={state.lens}
            onSelectChunk={setActiveChunkId}
          />
        </div>
      </div>

      <div
        className={
          showLessonList
            ? 'grid lg:grid-cols-[276px_1fr] gap-6 items-start'
            : 'max-w-4xl mx-auto'
        }
      >
        {/* Expandable / Collapsible Left Lesson List */}
        {showLessonList && (
          <aside className="card p-3.5 space-y-3.5 lg:sticky lg:top-20 max-h-[calc(100vh-7rem)] overflow-y-auto">
            <div className="px-2 pt-0.5 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-semibold text-sm text-[var(--text-primary)] m-0">
                  {state.lens === 'beginner' ? t.beginnerLessons : t.pythonLessons}
                </h2>
                <p className="text-[11px] font-mono tnum text-[var(--text-muted)] mt-0.5 m-0">
                  {t.completeOf(completedInTrack, trackChunks.length)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLessonList(false)}
                className="p-1 rounded hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                title={t.hideLessons}
                aria-label={t.hideLessons}
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>

            {trackModules.map((mod) => {
              const prefix =
                mod.track === 'beginner' ? '0A' : mod.track === 'python' ? '0B' : `M${mod.order}`;
              const modLabel = isVi ? getModuleTitleVi(mod.id) ?? mod.title : mod.title;
              return (
                <div key={mod.id} className="space-y-1">
                  <div className="px-2 py-1 text-[11px] font-semibold text-[var(--text-muted)] truncate">
                    {prefix} · {modLabel}
                  </div>
                  {mod.chunks.map((c) => {
                    const active = c.id === chunk.id;
                    const done = Boolean(state.completedChunks[c.id]);
                    const flagged = Boolean(state.flaggedChunks[c.id]);
                    const itemTitle = isVi ? getLessonVi(c.id)?.title ?? c.title : c.title;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setActiveChunkId(c.id)}
                        className={`w-full flex items-start gap-2 px-2.5 py-1.5 rounded-md text-left text-xs transition cursor-pointer ${
                          active
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                            done ? 'text-[var(--pass)]' : 'text-[var(--border-strong)]'
                          }`}
                        />
                        <span className="flex-1 leading-relaxed">
                          <RichText text={itemTitle} />
                        </span>
                        {state.lens === 'python' && c.fastTrackForPython && !done && (
                          <span
                            title="Fast-track option for Python learners"
                            className="text-[9px] font-mono text-[var(--text-muted)] shrink-0 mt-0.5"
                          >
                            FAST
                          </span>
                        )}
                        {flagged && <Flag className="w-3 h-3 text-[var(--warn)] shrink-0 mt-0.5" />}
                      </button>
                    );
                  })}
                </div>
              );
            })}

            {otherBoardingMod && (
              <div className="pt-2 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setShowOtherBoarding((v) => !v)}
                  className="w-full px-2 py-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-between cursor-pointer"
                >
                  <span>
                    {isVi ? 'Mở thêm ' : 'Open '}
                    {isVi ? getModuleTitleVi(otherBoardingMod.id) ?? otherBoardingMod.title : otherBoardingMod.title}
                  </span>
                  <ChevronDown className={`w-3 h-3 transition ${showOtherBoarding ? 'rotate-180' : ''}`} />
                </button>
                {showOtherBoarding && (
                  <div className="mt-1 space-y-0.5">
                    {otherBoardingMod.chunks.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setActiveChunkId(c.id)}
                        className={`w-full px-2.5 py-1.5 rounded-md text-left text-xs cursor-pointer ${
                          c.id === chunk.id
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                            : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        <RichText text={isVi ? getLessonVi(c.id)?.title ?? c.title : c.title} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </aside>
        )}

        {/* Single Clean Scrollable Reading Pane */}
        <article className="card p-6 sm:p-10 space-y-10 min-w-0">
          {/* Header */}
          <header className="space-y-4 border-b border-[var(--border)] pb-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                  <span className="font-mono font-medium text-[var(--accent)]">
                    {activeMod.track === 'beginner'
                      ? 'Module 0A · Starting From Zero'
                      : activeMod.track === 'python'
                        ? 'Module 0B · Python → C Bridge'
                        : `Module ${activeMod.order} · ${activeMod.lectureRef}`}
                  </span>
                  <span>·</span>
                  <span className="font-mono tnum">~{chunk.estMinutes} min</span>
                  <span>·</span>
                  <span>{chunk.syllabusTopics.join(', ')}</span>
                </div>
                <h1 className="font-editorial text-2xl sm:text-[34px] text-[var(--text-primary)] leading-tight m-0">
                  <RichText text={displayTitle} />
                </h1>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleChunkFlagged(chunk.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer ${
                    isFlagged
                      ? 'border-[var(--warn)] bg-[var(--warn-soft)] text-[var(--warn)]'
                      : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  {isFlagged ? t.flagged : t.flag}
                </button>
                <button
                  type="button"
                  onClick={handleMarkCompleteClick}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                    isCompleted
                      ? 'bg-[var(--pass)] text-white'
                      : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isCompleted ? t.completed : softNudgeShown ? t.markCompleteAnyway : t.markComplete}
                </button>
              </div>
            </div>

            {softNudgeShown && !isCompleted && (
              <div className="p-3 rounded-md border border-[var(--warn)]/45 bg-[var(--warn-soft)] text-xs text-[var(--text-primary)] flex flex-wrap items-center justify-between gap-2">
                <span>
                  {isVi
                    ? 'Hãy thử câu Kiểm tra nhanh cuối bài để chắc chắn đã nắm ý — hoặc bấm Vẫn đánh dấu đã học nếu bạn đang ôn lướt.'
                    : 'Try the quick check at the bottom to make sure this sticks — or click Mark Complete Anyway if you are skimming for review.'}
                </span>
              </div>
            )}

            {/* Python Fast-Track Note for Basic Syntax Lessons */}
            {state.lens === 'python' && chunk.fastTrackForPython && (
              <div className="p-3.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-subtle)] flex flex-wrap items-center justify-between gap-3 prose-copy-xs">
                <div className="flex items-start gap-2 text-[var(--text-secondary)]">
                  <Zap className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[var(--text-primary)]">
                      {isVi ? 'Lối tắt cho người biết Python: ' : 'Python Fast-Track: '}
                    </strong>
                    <RichText
                      text={
                        chunk.fastTrackNote ??
                        'You already know the basics from Python. Read the Python ↔ C diff below, scan the traps, and take the quick check.'
                      }
                    />
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => checkSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="text-xs font-semibold text-[var(--accent)] hover:underline shrink-0 cursor-pointer"
                >
                  {isVi ? 'Tới câu kiểm tra ↓' : 'Jump to Check ↓'}
                </button>
              </div>
            )}

            {/* Collapsible 2-Minute Cram Summary */}
            {displayCram && displayCram.length > 0 && (
              <div className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowCram((v) => !v)}
                  className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <BookMarked className="w-3.5 h-3.5 text-[var(--accent)]" />
                    {t.twoMinSummary}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-[var(--text-muted)] transition ${showCram ? 'rotate-180' : ''}`} />
                </button>
                {showCram && (
                  <ul className="px-8 pb-4 pt-3 list-disc space-y-2.5 prose-copy-sm text-[var(--text-secondary)] m-0 border-t border-[var(--border)]">
                    {displayCram.map((line, i) => (
                      <li key={i}>
                        <RichText text={line} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </header>

          {/* SECTION 1: Core Idea & Track Framing */}
          <section className="space-y-5 prose-measure">
            {displayWhy && (
              <p className="prose-copy m-0">
                <RichText text={displayWhy} />
              </p>
            )}

            <div className="p-5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                  {state.lens === 'beginner' ? t.corePicture : t.comingFromPython}
                </span>
                <button
                  type="button"
                  onClick={() => setPeekOtherLens((v) => !v)}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
                >
                  {peekOtherLens
                    ? t.hideOtherView
                    : state.lens === 'beginner'
                      ? t.seePythonNote
                      : t.seeBeginnerNote}
                </button>
              </div>
              <p className="prose-copy m-0">
                <RichText text={state.lens === 'beginner' ? displayBeginnerIntro : displayPythonBridge} />
              </p>
              {peekOtherLens && (
                <p className="prose-copy-sm text-[var(--text-secondary)] pt-3 border-t border-[var(--border)] m-0">
                  <strong className="text-[var(--text-primary)]">
                    {state.lens === 'beginner'
                      ? isVi ? 'So sánh với Python: ' : 'Python comparison: '
                      : isVi ? 'Giải thích cơ bản: ' : 'Beginner view: '}
                  </strong>
                  <RichText text={state.lens === 'beginner' ? displayPythonBridge : displayBeginnerIntro} />
                </p>
              )}
            </div>
          </section>

          {/* PYTHON LENS TOP PLACEMENT: Side-by-Side Python <-> C Diff right up front */}
          {state.lens === 'python' && chunk.pythonComparison && (
            <section className="rounded-lg border border-[var(--accent-border)] bg-[var(--bg-subtle)] p-5 sm:p-6 space-y-4">
              <h2 className="font-display font-semibold text-base text-[var(--accent)] m-0">
                Python → C: {chunk.pythonComparison.title ?? 'Side-by-Side Comparison'}
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="text-xs font-mono text-[var(--text-muted)]">Python</div>
                  <pre className="p-3.5 rounded-md bg-[var(--code-bg)] border border-[var(--border)] font-mono text-xs leading-relaxed overflow-x-auto m-0">
                    {chunk.pythonComparison.pythonCode}
                  </pre>
                </div>
                <div className="space-y-1.5 min-w-0">
                  <div className="text-xs font-mono text-[var(--accent)]">C</div>
                  <pre className="p-3.5 rounded-md bg-[var(--code-bg)] border border-[var(--accent-border)] font-mono text-xs leading-relaxed overflow-x-auto m-0">
                    {chunk.pythonComparison.cCode}
                  </pre>
                </div>
              </div>
              <p className="prose-copy-sm text-[var(--text-secondary)] m-0 pt-1">
                <strong className="text-[var(--text-primary)]">
                  {isVi ? 'Python đã giấu điều gì: ' : 'What Python hid: '}
                </strong>
                <RichText text={chunk.pythonComparison.whatPythonHid} />
              </p>
            </section>
          )}

          {/* SECTION 2: Step-by-Step Explanation */}
          <section className="prose-measure pt-2">
            <h2 className="lesson-h2">{t.howItWorks}</h2>
            {displayWalkthrough && displayWalkthrough.length > 0 ? (
              <StructuredWalkthrough
                blocks={displayWalkthrough}
                comparisonTable={chunk.comparisonTable}
              />
            ) : (
              <ul className="space-y-3 prose-copy pl-5 list-disc m-0">
                {displayCorePoints.map((pt, i) => (
                  <li key={i}>
                    <RichText text={pt} />
                  </li>
                ))}
              </ul>
            )}

            {displayWalkthrough && displayCorePoints.length > 0 && (
              <div className="mt-7 p-5 rounded-md border border-[var(--border)] bg-[var(--bg-subtle)]/65">
                <h3 className="lesson-h3">{t.keyRules}</h3>
                <ul className="space-y-2.5 prose-copy-sm pl-5 list-disc text-[var(--text-primary)] m-0">
                  {displayCorePoints.map((pt, i) => (
                    <li key={i}>
                      <RichText text={pt} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* SECTION 3: Worked Trace or Code Example */}
          {chunk.workedTrace ? (
            <section className="pt-4 border-t border-[var(--border)]">
              <h2 className="lesson-h2">
                {t.workedExample}: <RichText text={chunk.workedTrace.title} />
              </h2>
              <div className="space-y-4">
                <pre className="p-4 rounded-md bg-[var(--code-bg)] border border-[var(--border)] font-mono text-xs leading-relaxed overflow-x-auto m-0">
                  {chunk.workedTrace.code}
                </pre>
                <div className="overflow-x-auto rounded-md border border-[var(--border)]">
                  <table className="w-full text-left border-collapse prose-copy-xs">
                    <thead>
                      <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border)] text-[var(--text-muted)] font-mono text-[11px]">
                        <th className="py-2.5 px-3 w-12">Line</th>
                        <th className="py-2.5 px-3">Step</th>
                        <th className="py-2.5 px-3">State</th>
                        <th className="py-2.5 px-3">Why</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {chunk.workedTrace.steps.map((st, idx) => (
                        <tr key={idx} className="bg-[var(--bg-surface)] align-top">
                          <td className="py-3 px-3 font-mono tnum text-[var(--text-muted)]">L{st.line}</td>
                          <td className="py-3 px-3 font-mono text-[var(--text-primary)]">
                            <RichText text={st.code} />
                          </td>
                          <td className="py-3 px-3 text-[var(--text-primary)]">
                            <RichText text={st.state} />
                          </td>
                          <td className="py-3 px-3 text-[var(--text-secondary)]">
                            <RichText text={st.why} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          ) : (
            chunk.codeExample && (
              <section className="pt-4 border-t border-[var(--border)]">
                <h2 className="lesson-h2">
                  <RichText text={chunk.codeExample.caption} />
                </h2>
                <pre className="p-4 rounded-md bg-[var(--code-bg)] border border-[var(--border)] font-mono text-xs leading-relaxed overflow-x-auto m-0">
                  {chunk.codeExample.code}
                </pre>
              </section>
            )
          )}

          {/* SECTION 4: Interactive Visualizer, Code Fill, PRIMM, Micro-Practice */}
          {(chunk.visualizerId || chunk.codeFill || chunk.primm || chunk.microPractice) && (
            <section className="pt-5 border-t border-[var(--border)]">
              <h2 className="lesson-h2">{t.practiceItNow}</h2>
              <div className="space-y-5">
                {chunk.visualizerId && <VisualizerRenderer id={chunk.visualizerId} />}
                {chunk.codeFill && <CodeFillCard exercise={chunk.codeFill} />}
                {chunk.primm && <PrimmCard primm={chunk.primm} endpoint={state.wandboxEndpoint} />}
                {chunk.microPractice && <MicroPracticeCard item={chunk.microPractice} />}
              </div>
            </section>
          )}

          {/* SECTION 5: Hardware Note, Common Bugs & Optional Go Deeper */}
          <section className="space-y-7 pt-5 border-t border-[var(--border)]">
            <div className="p-5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] flex items-start gap-3 prose-measure">
              <Cpu className="w-4 h-4 text-[var(--accent)] shrink-0 mt-1" />
              <div className="space-y-2">
                <h2 className="font-display font-semibold text-sm uppercase tracking-wider text-[var(--accent)] m-0">
                  {t.underTheHood}
                </h2>
                <p className="prose-copy-sm text-[var(--text-secondary)] m-0">
                  <RichText text={displayHardwareNote} />
                </p>
              </div>
            </div>

            <div>
              <h2 className="lesson-h2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[var(--warn)]" /> {t.commonExamTraps}
              </h2>

              {displayBugAnatomy && displayBugAnatomy.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {displayBugAnatomy.map((b, i) => (
                    <div
                      key={i}
                      className="p-5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] space-y-3 prose-copy-xs"
                    >
                      <div>
                        <span className="font-mono text-[10px] uppercase text-[var(--fail)] font-semibold">
                          {t.trapLabel}{' '}
                        </span>
                        <span className="font-medium text-[var(--text-primary)]">
                          <RichText text={b.trap} />
                        </span>
                      </div>
                      <div className="text-[var(--text-secondary)] leading-[1.72]">
                        <strong className="text-[var(--text-primary)]">{t.whatBreaksLabel} </strong>
                        <RichText text={b.whatBreaks} />
                      </div>
                      <div className="pt-2.5 border-t border-[var(--border)] text-[var(--pass)] leading-[1.72]">
                        <strong>{t.fixLabel} </strong>
                        <span className="text-[var(--text-primary)]">
                          <RichText text={b.fix} />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="pl-5 list-disc prose-copy-sm space-y-2.5 text-[var(--text-secondary)] m-0">
                  {chunk.pitfalls.map((p, i) => (
                    <li key={i}>
                      <RichText text={p} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {displayGoDeeper && (
              <div className="rounded-md border border-[var(--border)] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowGoDeeper((v) => !v)}
                  className="w-full px-4 py-3 bg-[var(--bg-subtle)] flex items-center justify-between gap-2 text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[var(--violet)]" />
                    {t.goDeeperOptional}: {displayGoDeeper.title}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 transition ${showGoDeeper ? 'rotate-180' : ''}`} />
                </button>
                {showGoDeeper && (
                  <div className="p-5 sm:p-6 space-y-4 bg-[var(--bg-surface)] prose-measure border-t border-[var(--border)]">
                    {displayGoDeeper.paragraphs.map((p, i) => (
                      <p key={i} className="prose-copy-sm text-[var(--text-secondary)] m-0">
                        <RichText text={p} />
                      </p>
                    ))}
                    {displayGoDeeper.code && (
                      <pre className="p-3.5 rounded-md bg-[var(--code-bg)] border border-[var(--border)] font-mono text-xs leading-relaxed overflow-x-auto m-0">
                        {displayGoDeeper.code}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* SECTION 6: Final Quick Check */}
          {displayQuickCheck && (
            <section ref={checkSectionRef} className="pt-5 border-t border-[var(--border)]">
              <div className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display font-semibold text-base text-[var(--text-primary)] m-0">
                    {t.quickCheck}
                  </h2>
                  {checkPassed && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--pass)]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {isVi ? 'Đã đạt' : 'Passed'}
                    </span>
                  )}
                </div>

                <div className="prose-copy font-medium text-[var(--text-primary)]">
                  <RichText text={displayQuickCheck.question} />
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {displayQuickCheck.options.map((opt, idx) => {
                    const chosen = selectedOption === idx;
                    const isCorrect = idx === displayQuickCheck.correctIndex;
                    const showResult = selectedOption !== null;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectQuickCheck(idx)}
                        className={`p-3.5 rounded-md border text-left prose-copy-xs transition cursor-pointer ${
                          showResult && isCorrect
                            ? 'border-[var(--pass)] bg-[var(--pass-soft)] font-medium'
                            : showResult && chosen && !isCorrect
                              ? 'border-[var(--fail)] bg-[var(--fail-soft)]'
                              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)]'
                        }`}
                      >
                        <RichText text={opt} />
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="prose-copy-xs p-3.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border)] space-y-1">
                    <div>
                      <strong
                        className={
                          selectedOption === displayQuickCheck.correctIndex
                            ? 'text-[var(--pass)]'
                            : 'text-[var(--fail)]'
                        }
                      >
                        {selectedOption === displayQuickCheck.correctIndex
                          ? isVi ? 'Chính xác. ' : 'Correct. '
                          : isVi ? 'Chưa đúng — ' : 'Not quite — '}
                      </strong>
                      <RichText text={displayQuickCheck.explanation} />
                    </div>
                    {selectedOption !== displayQuickCheck.correctIndex && (
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {isVi
                          ? 'Đã thêm vào mục Cần ôn lại trên Tổng quan cho đến khi bạn trả lời đúng.'
                          : 'Added to your Dashboard Review Queue until you answer it right.'}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Footer Navigation */}
          <footer className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-[var(--border)]">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => setActiveChunkId(navChunks[activeIndex - 1].id)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-[var(--border)] text-xs font-medium disabled:opacity-40 hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Previous Lesson
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!isCompleted) toggleChunkComplete(chunk.id);
                  if (activeIndex < navChunks.length - 1) {
                    setActiveChunkId(navChunks[activeIndex + 1].id);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {activeIndex < navChunks.length - 1 ? 'Complete & Next Lesson' : 'Finish Lesson'}
                {activeIndex < navChunks.length - 1 && <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
};
