import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Columns2,
  Download,
  FileText,
  GitBranch,
  Lightbulb,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Rows3,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { getUiText } from '../../i18n/ui';
import { runCProgram, type RunCResult } from '../../services/gccRunner';
import { useAppStore } from '../../store/useAppStore';
import type { TestCase, VirtualFile } from '../../types';
import { compareOutputs, parseCheckMacroOutput, type DiffResult } from '../../utils/diff';
import { buildGccCommand, buildLocalScript, downloadTextFile } from '../../utils/exporter';
import { RichText } from '../ui/RichText';
import { CodeEditor } from './CodeEditor';
import { DesignWorkbench } from './DesignWorkbench';
import { InteractiveTerminal } from './InteractiveTerminal';

interface TestRunEntry {
  id: string;
  name: string;
  part?: string;
  hidden?: boolean;
  passed: boolean;
  points: number;
  diff?: DiffResult;
  error?: string;
  compilerMessage?: string;
}

export interface CodeWorkspaceProps {
  problemId: string;
  title: string;
  files: VirtualFile[];
  checkMode: 'check-macro' | 'io' | 'stdout';
  tests?: TestCase[];
  expectedStdout?: string;
  totalChecks?: number;
  extraFlags?: string[];
  allowDebugToggle?: boolean;
  allowAsan?: boolean;
  hints?: string[];
  closedBook?: boolean;
  submitButtonLabel?: string;
  /** Optional problem card rendered inside the unified Full Scroll / Tabbed layout */
  problemPanel?: React.ReactNode;
  /** Short 1-2 line prompt summary shown in Tabbed Mode's collapsible quick-peek strip */
  problemSummary?: string;
  onTestSummary?: (summary: {
    passed: number;
    total: number;
    score: number;
    maxScore: number;
    usedHints: boolean;
  }) => void;
  onOpenManDrawer?: () => void;
}

export const CodeWorkspace: React.FC<CodeWorkspaceProps> = ({
  problemId,
  title,
  files,
  checkMode,
  tests = [],
  expectedStdout,
  totalChecks,
  extraFlags = [],
  allowDebugToggle = false,
  allowAsan = true,
  hints = [],
  closedBook = false,
  submitButtonLabel,
  problemPanel,
  problemSummary,
  onTestSummary,
  onOpenManDrawer,
}) => {
  const { state, saveDraft, resetDrafts, setWorkspaceLayout } = useAppStore();
  const t = getUiText(state.language);
  const isVi = state.language === 'vi';

  const [activeFile, setActiveFile] = useState<string>(
    files.find((f) => !f.readOnly)?.name ?? files[0]?.name ?? ''
  );
  const [customStdin, setCustomStdin] = useState<string>(tests[0]?.stdin ?? '');
  const [enableAsan, setEnableAsan] = useState<boolean>(false);
  const [enableDebug, setEnableDebug] = useState<boolean>(false);
  const [running, setRunning] = useState<boolean>(false);
  const [runProgress, setRunProgress] = useState<string>('');
  const [outputTab, setOutputTab] = useState<'results' | 'stdin' | 'hints'>('results');
  const [lastRun, setLastRun] = useState<RunCResult | null>(null);
  const [testResults, setTestResults] = useState<TestRunEntry[]>([]);
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [showWorkbench, setShowWorkbench] = useState<boolean>(false);
  const [promptExpanded, setPromptExpanded] = useState<boolean>(true);
  const [peekOpen, setPeekOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'problem' | 'plan' | 'code' | 'results'>('code');

  useEffect(() => {
    setActiveFile(files.find((f) => !f.readOnly)?.name ?? files[0]?.name ?? '');
    setCustomStdin(tests[0]?.stdin ?? '');
    setLastRun(null);
    setTestResults([]);
    setRevealedHints(0);
    setOutputTab('results');
    setPromptExpanded(true);
    setPeekOpen(false);
    setActiveTab(problemPanel ? 'problem' : 'code');
    if (closedBook) setShowWorkbench(false);
  }, [problemId]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentFiles = useMemo<VirtualFile[]>(() => {
    const draftMap = state.drafts[problemId] ?? {};
    return files.map((f) => ({
      ...f,
      code: !f.readOnly && draftMap[f.name] !== undefined ? draftMap[f.name] : f.code,
    }));
  }, [files, state.drafts, problemId]);

  const activeFileObj = currentFiles.find((f) => f.name === activeFile) ?? currentFiles[0];

  const effectiveFlags = useMemo(() => {
    const flags = [...extraFlags];
    if (allowDebugToggle && enableDebug) flags.push('-DDEBUG');
    return flags;
  }, [extraFlags, allowDebugToggle, enableDebug]);

  const gccPreview = useMemo(
    () => buildGccCommand(currentFiles, effectiveFlags),
    [currentFiles, effectiveFlags]
  );

  const handleCodeChange = (nextCode: string) => {
    if (!activeFileObj || activeFileObj.readOnly) return;
    saveDraft(problemId, activeFileObj.name, nextCode);
  };

  const handleReset = () => {
    resetDrafts(problemId);
    setLastRun(null);
    setTestResults([]);
  };

  const handleExportLocal = () => {
    const script = buildLocalScript(problemId, currentFiles, tests, effectiveFlags);
    downloadTextFile(`c-studio-${problemId}.sh`, script);
  };

  const runAllTests = async () => {
    setRunning(true);
    setOutputTab('results');
    if (state.workspaceLayout === 'tabbed') {
      setActiveTab('results');
    }
    setTestResults([]);

    if (checkMode === 'check-macro') {
      setRunProgress(isVi ? 'Đang biên dịch & chạy bộ CHECK trên GCC...' : 'Compiling & running CHECK assertions on GCC...');
      const res = await runCProgram({
        files: currentFiles,
        extraFlags: effectiveFlags,
        enableAsan: allowAsan && enableAsan,
        endpoint: state.wandboxEndpoint,
      });
      setLastRun(res);

      if (res.networkError || (res.status !== 0 && res.programOutput.trim() === '')) {
        const expectedTotal = totalChecks ?? (tests.length || 1);
        setTestResults([
          {
            id: 'compile-err',
            name: res.networkError ? 'Compiler API Error' : 'Compilation / Runtime Error',
            passed: false,
            points: 0,
            error: res.networkError || res.compilerMessage || res.programError || `Exit status ${res.status}`,
          },
        ]);
        onTestSummary?.({
          passed: 0,
          total: expectedTotal,
          score: 0,
          maxScore: 100,
          usedHints: revealedHints > 0,
        });
        setRunning(false);
        setRunProgress('');
        return;
      }

      const parsed = parseCheckMacroOutput(res.programOutput);
      const total = Math.max(parsed.total, totalChecks ?? 0, tests.length);
      const entries: TestRunEntry[] = parsed.items.map((item, idx) => ({
        id: `chk-${idx}`,
        name: item.expr,
        passed: item.status === 'PASS',
        points: total > 0 ? Math.round((100 / total) * 10) / 10 : 0,
      }));
      setTestResults(entries);
      const score = total > 0 ? Math.round((parsed.passed / total) * 100) : 0;
      onTestSummary?.({
        passed: parsed.passed,
        total,
        score,
        maxScore: 100,
        usedHints: revealedHints > 0,
      });
      setRunning(false);
      setRunProgress('');
      return;
    }

    if (checkMode === 'stdout') {
      setRunProgress(isVi ? 'Đang biên dịch & so sánh kết quả trên GCC...' : 'Compiling & checking output on GCC...');
      const res = await runCProgram({
        files: currentFiles,
        stdin: customStdin,
        extraFlags: effectiveFlags,
        enableAsan: allowAsan && enableAsan,
        endpoint: state.wandboxEndpoint,
      });
      setLastRun(res);
      if (res.networkError || (!res.ok && res.programOutput.trim() === '')) {
        setTestResults([
          {
            id: 'err',
            name: 'Build / Runtime Error',
            passed: false,
            points: 0,
            error: res.networkError || res.compilerMessage || res.programError,
          },
        ]);
        onTestSummary?.({
          passed: 0,
          total: totalChecks ?? 1,
          score: 0,
          maxScore: 100,
          usedHints: revealedHints > 0,
        });
      } else {
        const diff = compareOutputs(expectedStdout ?? '', res.programOutput);
        const asanError =
          res.programError.includes('ERROR: AddressSanitizer') ||
          res.programError.includes('ERROR: LeakSanitizer');
        const allOk = diff.passed && !asanError && res.ok;
        const equalCount = diff.hunks.filter((h) => h.type === 'equal').length;
        const totalLines = Math.max(diff.hunks.length, totalChecks ?? 1);
        setTestResults([
          {
            id: 'stdout-check',
            name: asanError ? 'Output matched, but ASan reported a memory bug!' : 'Expected stdout match',
            passed: allOk,
            points: allOk ? 100 : 0,
            diff,
            error: asanError ? res.programError : undefined,
          },
        ]);
        onTestSummary?.({
          passed: allOk ? totalLines : Math.min(equalCount, totalLines - 1),
          total: totalLines,
          score: allOk ? 100 : Math.round((equalCount / totalLines) * 100),
          maxScore: 100,
          usedHints: revealedHints > 0,
        });
      }
      setRunning(false);
      setRunProgress('');
      return;
    }

    const results: TestRunEntry[] = [];
    let passedCount = 0;
    let earnedPoints = 0;
    const maxScore = tests.reduce((s, tc) => s + tc.points, 0);

    for (let i = 0; i < tests.length; i++) {
      const tc = tests[i];
      setRunProgress(`Running test ${i + 1}/${tests.length}: ${tc.name}...`);
      const res = await runCProgram({
        files: currentFiles,
        stdin: tc.stdin,
        extraFlags: effectiveFlags,
        enableAsan: allowAsan && enableAsan,
        endpoint: state.wandboxEndpoint,
      });
      setLastRun(res);

      if (res.networkError) {
        results.push({
          id: tc.id,
          name: tc.name,
          part: tc.part,
          hidden: tc.hidden,
          passed: false,
          points: tc.points,
          error: res.networkError,
        });
        break;
      }

      const compileFailed = res.status !== 0 && res.compilerMessage.includes('error:');
      if (compileFailed) {
        results.push({
          id: tc.id,
          name: tc.name,
          part: tc.part,
          hidden: tc.hidden,
          passed: false,
          points: tc.points,
          error: res.compilerMessage,
        });
        for (let j = i + 1; j < tests.length; j++) {
          results.push({
            id: tests[j].id,
            name: tests[j].name,
            part: tests[j].part,
            hidden: tests[j].hidden,
            passed: false,
            points: tests[j].points,
            error: 'Skipped due to compilation error.',
          });
        }
        break;
      }

      const diff = compareOutputs(tc.expectedStdout, res.programOutput);
      const passed = res.ok && diff.passed;
      if (passed) {
        passedCount++;
        earnedPoints += tc.points;
      }
      results.push({
        id: tc.id,
        name: tc.name,
        part: tc.part,
        hidden: tc.hidden,
        passed,
        points: tc.points,
        diff,
        error: !res.ok ? res.programError || `Exited with status ${res.status}` : undefined,
        compilerMessage: res.compilerMessage,
      });
      setTestResults([...results]);

      if (i < tests.length - 1) {
        await new Promise((r) => setTimeout(r, 180));
      }
    }

    setTestResults(results);
    onTestSummary?.({
      passed: passedCount,
      total: tests.length,
      score: Math.round(earnedPoints * 100) / 100,
      maxScore: Math.round(maxScore * 100) / 100,
      usedHints: revealedHints > 0,
    });
    setRunning(false);
    setRunProgress('');
  };

  const passedTotal = testResults.filter((r) => r.passed).length;

  const editorAndTerminalBlock = (
    <div className="space-y-3 min-w-0">
      {/* Editor Card */}
      <div className="card overflow-hidden flex flex-col min-w-0">
        {/* File Tabs & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[var(--bg-subtle)] border-b border-[var(--border)]">
          <div className="flex items-center gap-1 overflow-x-auto">
            {currentFiles.map((f) => {
              const isActive = f.name === activeFileObj?.name;
              const isDirty = !f.readOnly && state.drafts[problemId]?.[f.name] !== undefined;
              return (
                <button
                  key={f.name}
                  type="button"
                  onClick={() => setActiveFile(f.name)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono transition cursor-pointer ${
                    isActive
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {f.readOnly && <Lock className="w-3 h-3 text-[var(--text-muted)]" />}
                  <span>{f.name}</span>
                  {f.isDataFile && (
                    <span className="text-[10px] px-1 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
                      data
                    </span>
                  )}
                  {isDirty && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" title="Modified draft saved" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {allowAsan && (
              <label className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs border border-[var(--border)] bg-[var(--bg-surface)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={enableAsan}
                  onChange={(e) => setEnableAsan(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--pass)]" />
                <span>ASan</span>
              </label>
            )}
            {allowDebugToggle && (
              <label className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs border border-[var(--border)] bg-[var(--bg-surface)] cursor-pointer select-none font-mono">
                <input
                  type="checkbox"
                  checked={enableDebug}
                  onChange={(e) => setEnableDebug(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                <span>-DDEBUG</span>
              </label>
            )}
            {state.workspaceLayout === 'scroll' && (
              <button
                type="button"
                onClick={() => setShowWorkbench((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs border cursor-pointer transition ${
                  showWorkbench
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>
                  {closedBook
                    ? isVi ? 'Giấy nháp' : 'Paper Scratchpad'
                    : isVi ? 'Phác thảo khối' : 'Plan & Sketch'}
                </span>
              </button>
            )}
            {onOpenManDrawer && (
              <button
                type="button"
                onClick={onOpenManDrawer}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)] cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" /> man 3
              </button>
            )}
            <button
              type="button"
              onClick={handleExportLocal}
              title={`Download local Linux/WSL script (${gccPreview})`}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> {isVi ? 'Xuất file .sh' : 'Export Local'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              title="Reset editable file(s) to original starter stub"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--fail)] text-[var(--text-secondary)] hover:text-[var(--fail)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> {isVi ? 'Đặt lại' : 'Reset'}
            </button>
          </div>
        </div>

        {/* Read-Only Banner */}
        {activeFileObj?.readOnly && (
          <div className="px-3 py-1.5 text-xs bg-[var(--warn-soft)] text-[var(--text-secondary)] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[var(--warn)]" />
            <span>
              <strong>{activeFileObj.name}</strong>{' '}
              {isVi
                ? 'chỉ đọc (giữ nguyên khi chấm bài). Hãy viết lời giải vào tab file .c được phép sửa.'
                : 'is read-only (kept as-is during grading). Write your solution in the editable .c tab.'}
            </span>
          </div>
        )}

        {/* CodeMirror 6 Editor */}
        <div className="h-[380px] sm:h-[430px]">
          <CodeEditor
            value={activeFileObj?.code ?? ''}
            onChange={handleCodeChange}
            readOnly={Boolean(activeFileObj?.readOnly)}
            theme={state.theme}
            minHeight="380px"
          />
        </div>

        {/* Bottom Grade Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[var(--bg-subtle)] border-t border-[var(--border)]">
          <span className="text-[11px] font-mono text-[var(--text-muted)] truncate max-w-[440px]" title={gccPreview}>
            {isVi ? 'Lệnh chấm chuẩn: ' : 'Grader cmd: '}
            {gccPreview}
          </span>
          <button
            type="button"
            disabled={running}
            onClick={runAllTests}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
          >
            {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            <span>
              {running
                ? isVi ? 'Đang chạy...' : 'Running...'
                : submitButtonLabel || (isVi ? 'Chấm tất cả test' : 'Run All Tests')}
            </span>
          </button>
        </div>
      </div>

      {/* Interactive Linux GCC Terminal */}
      <InteractiveTerminal
        problemId={problemId}
        files={currentFiles}
        stdin={customStdin}
        extraFlags={effectiveFlags}
        closedBook={closedBook}
      />
    </div>
  );

  const resultsAndHintsCard = (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[var(--bg-subtle)] border-b border-[var(--border)]">
        <div className="flex items-center gap-1">
          {(
            [
              [
                'results',
                `${isVi ? 'Kết quả Test' : 'Test Results'}${
                  testResults.length ? ` (${passedTotal}/${testResults.length})` : ''
                }`,
              ],
              ['stdin', isVi ? 'Dữ liệu stdin' : 'Custom Input (stdin)'],
              [
                'hints',
                closedBook
                  ? isVi ? 'Gợi ý (Đã khóa)' : 'Hints (Locked)'
                  : `${isVi ? 'Gợi ý' : 'Hints'} (${revealedHints}/${hints.length})`,
              ],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setOutputTab(id)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                outputTab === id
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {runProgress && (
          <span className="text-xs text-[var(--accent)] flex items-center gap-1.5">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> {runProgress}
          </span>
        )}
      </div>

      <div className="p-4 max-h-[380px] overflow-y-auto text-xs space-y-3">
        {lastRun?.asanFallbackNote && (
          <div className="p-2.5 rounded-lg bg-[var(--warn-soft)] border border-[var(--warn)] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-[var(--warn)] shrink-0 mt-0.5" />
            <span>{lastRun.asanFallbackNote}</span>
          </div>
        )}

        {outputTab === 'results' && (
          <>
            {testResults.length === 0 ? (
              <div className="text-[var(--text-muted)] py-6 text-center prose-copy-xs">
                {isVi ? (
                  <>
                    Gõ lệnh <code className="inline-code">gcc</code> trong Terminal để tự biên dịch, hoặc bấm{' '}
                    <strong>{submitButtonLabel || 'Chấm tất cả test'}</strong> để chấm toàn bộ bộ test.
                  </>
                ) : (
                  <>
                    Compile manually with <code className="inline-code">gcc</code> in the terminal above, or click{' '}
                    <strong>{submitButtonLabel || 'Run All Tests'}</strong> to grade every test case.
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {testResults.map((r) => (
                  <div
                    key={r.id}
                    className={`p-3 rounded-lg border ${
                      r.passed
                        ? 'border-[var(--pass)]/40 bg-[var(--pass-soft)]'
                        : 'border-[var(--fail)]/40 bg-[var(--fail-soft)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-medium">
                        {r.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--pass)] shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[var(--fail)] shrink-0" />
                        )}
                        <span className="font-mono text-xs">{r.name}</span>
                        {r.hidden && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-muted)]">
                            {isVi ? 'Test ẩn' : 'Hidden Test'}
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[11px] font-semibold">
                        {r.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </div>

                    {r.error && (
                      <pre className="mt-2 p-2 rounded bg-[var(--bg-surface)] border border-[var(--border)] overflow-x-auto text-[11px] whitespace-pre-wrap text-[var(--fail)]">
                        {r.error}
                      </pre>
                    )}

                    {!r.passed && r.diff && !r.hidden && (
                      <div className="mt-2 grid sm:grid-cols-2 gap-2 font-mono text-[11px]">
                        <div className="p-2 rounded bg-[var(--bg-surface)] border border-[var(--border)]">
                          <div className="text-[10px] font-sans font-semibold text-[var(--pass)] mb-1">
                            Expected stdout
                          </div>
                          <pre className="m-0 whitespace-pre-wrap">{r.diff.expectedNormalized || '(empty)'}</pre>
                        </div>
                        <div className="p-2 rounded bg-[var(--bg-surface)] border border-[var(--border)]">
                          <div className="text-[10px] font-sans font-semibold text-[var(--fail)] mb-1">
                            Your actual stdout
                          </div>
                          <pre className="m-0 whitespace-pre-wrap">{r.diff.actualNormalized || '(empty)'}</pre>
                        </div>
                      </div>
                    )}
                    {!r.passed && r.diff && r.hidden && (
                      <div className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
                        Hidden edge test output differed on line{' '}
                        {r.diff.hunks.find((h) => h.type !== 'equal')?.lineNumber ?? 1}. Test edge cases via Custom Input + Terminal.
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {outputTab === 'stdin' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[var(--text-secondary)]">
                {isVi ? (
                  <>
                    Dữ liệu đầu vào (<code className="inline-code">stdin</code>) truyền vào khi bạn chạy{' '}
                    <code className="inline-code">./app</code> trong Terminal:
                  </>
                ) : (
                  <>
                    Standard input (<code className="inline-code">stdin</code>) piped whenever you run{' '}
                    <code className="inline-code">./app</code> in the terminal:
                  </>
                )}
              </span>
              {tests.filter((tc) => !tc.hidden && tc.stdin).length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {tests
                    .filter((tc) => !tc.hidden && tc.stdin)
                    .slice(0, 4)
                    .map((tc) => (
                      <button
                        key={tc.id}
                        type="button"
                        onClick={() => setCustomStdin(tc.stdin)}
                        className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-subtle)] hover:border-[var(--accent)] text-[11px] cursor-pointer"
                      >
                        Load {tc.part ? `Sample ${tc.part}` : tc.name}
                      </button>
                    ))}
                </div>
              )}
            </div>
            <textarea
              value={customStdin}
              onChange={(e) => setCustomStdin(e.target.value)}
              rows={5}
              placeholder={isVi ? 'Nhập dữ liệu đầu vào stdin...' : 'Type test stdin here...'}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--code-bg)] p-2.5 font-mono text-xs focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        )}

        {outputTab === 'hints' && (
          <div className="space-y-2.5">
            {closedBook ? (
              <div className="p-4 rounded-lg bg-[var(--warn-soft)] border border-[var(--warn)] text-center space-y-1">
                <Lock className="w-5 h-5 text-[var(--warn)] mx-auto" />
                <div className="font-semibold">
                  {isVi ? 'Chế độ Thi kín đang bật' : 'Closed-Book Exam Mode Active'}
                </div>
                <p className="text-[var(--text-secondary)] m-0">
                  {isVi
                    ? 'Gợi ý bị khóa giống thi thực hành Linux. Bạn vẫn có thể mở ngăn tra cứu man 3.'
                    : 'Hints stay locked to match the real VGU exam. Use the man 3 drawer whenever you need standard library prototypes.'}
                </p>
              </div>
            ) : hints.length === 0 ? (
              <div className="text-[var(--text-muted)] text-center py-4">
                {isVi ? 'Không có gợi ý cho mục này.' : 'No hints available for this item.'}
              </div>
            ) : (
              <>
                {hints.slice(0, revealedHints).map((h, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-md bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-start gap-2"
                  >
                    <Lightbulb className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                    <div className="prose-copy-xs">
                      <strong className="text-[var(--accent)]">
                        {isVi ? `Gợi ý ${i + 1}:` : `Hint ${i + 1}:`}
                      </strong>{' '}
                      <RichText text={h} />
                    </div>
                  </div>
                ))}
                {revealedHints < hints.length ? (
                  <button
                    type="button"
                    onClick={() => setRevealedHints((n) => Math.min(hints.length, n + 1))}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent-soft)] font-medium cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    {isVi
                      ? `Mở gợi ý ${revealedHints + 1} / ${hints.length}`
                      : `Reveal Hint ${revealedHints + 1} of ${hints.length}`}
                  </button>
                ) : (
                  <p className="text-[var(--text-muted)] m-0">
                    {isVi ? 'Đã mở hết các gợi ý.' : 'All hints revealed.'}
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-4 min-w-0 w-full">
      {/* Workspace View Mode Bar (Full Scroll vs Tabbed View) */}
      {problemPanel && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]">
          {state.workspaceLayout === 'tabbed' ? (
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  ['problem', t.tabProblem],
                  ['plan', closedBook ? t.tabScratchpad : t.tabPlan],
                  ['code', t.tabCode],
                  [
                    'results',
                    `${t.tabResults}${testResults.length ? ` (${passedTotal}/${testResults.length})` : ''}`,
                  ],
                ] as const
              ).map(([tabId, label]) => (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => setActiveTab(tabId)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                    activeTab === tabId
                      ? 'bg-[var(--accent)] text-white font-semibold'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setPromptExpanded((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>{promptExpanded ? t.hidePrompt : t.showPrompt}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${promptExpanded ? 'rotate-180' : ''}`}
              />
            </button>
          )}

          {/* Layout Mode Switcher */}
          <div
            className="inline-flex items-center rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5 text-xs"
            role="group"
            aria-label="Workspace Layout"
          >
            <button
              type="button"
              onClick={() => setWorkspaceLayout('scroll')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-medium cursor-pointer transition ${
                state.workspaceLayout === 'scroll'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Rows3 className="w-3.5 h-3.5" />
              <span>{t.layoutScroll}</span>
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceLayout('tabbed')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-medium cursor-pointer transition ${
                state.workspaceLayout === 'tabbed'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>{t.layoutTabbed}</span>
            </button>
          </div>
        </div>
      )}

      {/* TABBED VIEW: 100% full width per focused stage + compact Problem Quick-Peek */}
      {problemPanel && state.workspaceLayout === 'tabbed' ? (
        <div className="space-y-3.5">
          {activeTab === 'problem' && (
            <div className="space-y-3">
              {problemPanel}
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('plan')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-xs font-medium cursor-pointer"
                >
                  <GitBranch className="w-3.5 h-3.5 text-[var(--accent)]" />
                  {closedBook ? t.tabScratchpad : t.tabPlan} →
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('code')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] text-xs font-semibold cursor-pointer"
                >
                  {t.tabCode} →
                </button>
              </div>
            </div>
          )}

          {(activeTab === 'plan' || activeTab === 'code') && problemSummary && (
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
              <button
                type="button"
                onClick={() => setPeekOpen((v) => !v)}
                className="w-full px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-left hover:bg-[var(--bg-subtle)]/60 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <FileText className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  <strong className="text-[var(--text-primary)] shrink-0">
                    {t.problemQuickPeek}:
                  </strong>
                  <span className="text-[var(--text-secondary)] truncate">{problemSummary}</span>
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 transition-transform ${
                    peekOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {peekOpen && (
                <div className="p-4 border-t border-[var(--border)] bg-[var(--bg-subtle)]/30">
                  {problemPanel}
                </div>
              )}
            </div>
          )}

          {activeTab === 'plan' && (
            <DesignWorkbench problemId={problemId} title={title} blankOnly={closedBook} />
          )}

          {activeTab === 'code' && editorAndTerminalBlock}

          {activeTab === 'results' && resultsAndHintsCard}
        </div>
      ) : (
        /* FULL SCROLL VIEW: Full-width collapsible top Problem -> full-width Plan & Sketch -> full-width Code & Terminal -> Results (zero dead side column!) */
        <div className="space-y-4">
          {problemPanel && promptExpanded && <div>{problemPanel}</div>}

          {showWorkbench && (
            <DesignWorkbench problemId={problemId} title={title} blankOnly={closedBook} />
          )}

          {editorAndTerminalBlock}

          {resultsAndHintsCard}
        </div>
      )}
    </div>
  );
};
