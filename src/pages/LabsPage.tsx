import React, { useEffect, useState } from 'react';
import { Bug, CheckCircle2, Clock, FileCode2, ListChecks, Target } from 'lucide-react';
import { CodeWorkspace } from '../components/ide/CodeWorkspace';
import { SectionGuide } from '../components/layout/SectionGuide';
import { RichText } from '../components/ui/RichText';
import { OFFICIAL_LABS } from '../data/labs';
import { getLabBriefingVi } from '../i18n/labsVi';
import { getUiText } from '../i18n/ui';
import { useAppStore } from '../store/useAppStore';

interface LabsPageProps {
  initialLabId?: string;
  onOpenManDrawer: () => void;
}

export const LabsPage: React.FC<LabsPageProps> = ({ initialLabId, onOpenManDrawer }) => {
  const { state, recordLabResult } = useAppStore();
  const t = getUiText(state.language);
  const isVi = state.language === 'vi';

  const [selectedId, setSelectedId] = useState<string>(
    initialLabId && OFFICIAL_LABS.some((l) => l.id === initialLabId)
      ? initialLabId
      : OFFICIAL_LABS[0].id
  );

  useEffect(() => {
    if (initialLabId && OFFICIAL_LABS.some((l) => l.id === initialLabId)) {
      setSelectedId(initialLabId);
    }
  }, [initialLabId]);

  const lab = OFFICIAL_LABS.find((l) => l.id === selectedId) ?? OFFICIAL_LABS[0];
  const progress = state.labProgress[lab.id];
  const viBrief = isVi ? getLabBriefingVi(lab.id) : null;
  const briefing = viBrief ?? lab.briefing;

  const problemPanel = (
    <div className="card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono font-semibold text-[var(--accent)]">{lab.labNumber}</span>
            <span className="text-[var(--text-muted)]">·</span>
            <span className="text-[var(--text-muted)] font-mono tnum inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> ~{lab.estMinutes} min
            </span>
            <span className="text-[var(--text-muted)]">·</span>
            <span className="font-mono text-[var(--text-muted)]">{lab.subtitle}</span>
          </div>
          <h2 className="font-display font-semibold text-xl m-0 text-[var(--text-primary)]">
            {viBrief?.title ?? lab.title}
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {lab.syllabusTopics.map((topic) => (
            <span
              key={topic}
              className="px-2 py-0.5 rounded text-[11px] bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-secondary)]"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>

      {/* Structured Lab Briefing: Purpose, Provided Files, Step-by-Step Tasks, Check Coverage */}
      {briefing ? (
        <div className="space-y-5">
          <div className="p-4 rounded-md bg-[var(--bg-subtle)]/70 border border-[var(--border)] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider text-[var(--accent)]">
              <Target className="w-3.5 h-3.5" />
              {t.labPurposeTitle}
            </div>
            <p className="prose-copy-sm text-[var(--text-primary)] m-0">
              <RichText text={briefing.purpose} />
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                <FileCode2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                {t.labProvidedTitle}
              </div>
              <ul className="space-y-2 m-0 pl-0 list-none">
                {briefing.providedFiles.map((pf) => (
                  <li
                    key={pf.name}
                    className="p-2.5 rounded-md bg-[var(--bg-subtle)]/50 border border-[var(--border)] prose-copy-xs text-[var(--text-secondary)]"
                  >
                    <code className="inline-code font-semibold">{pf.name}</code> —{' '}
                    <RichText text={pf.role} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                <ListChecks className="w-3.5 h-3.5 text-[var(--pass)]" />
                {t.labTasksTitle}
              </div>
              <ol className="pl-5 list-decimal space-y-2 prose-copy-xs text-[var(--text-primary)] m-0">
                {briefing.tasks.map((task, idx) => (
                  <li key={idx}>
                    <RichText text={task} />
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border)] text-xs">
            <div className="text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">{t.labCheckTitle}: </strong>
              <RichText text={briefing.verificationNote} />
            </div>
            <div className="font-mono tnum text-[var(--text-secondary)] shrink-0">
              {progress
                ? `${progress.passedChecks}/${progress.totalChecks} ${isVi ? 'đạt' : 'passed'} (${progress.attempts} ${isVi ? 'lần chạy' : `run${progress.attempts === 1 ? '' : 's'}`})`
                : isVi
                  ? 'Chưa chạy kiểm tra'
                  : 'Not run yet'}
            </div>
          </div>
        </div>
      ) : (
        <p className="prose-copy-sm text-[var(--text-secondary)] m-0">
          <RichText text={lab.description} />
        </p>
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-[var(--border)] pb-4 space-y-1.5">
        <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)] leading-tight m-0">
          {isVi ? (
            <>
              Bài Lab Chính thức <code className="inline-code text-2xl">cse-lab</code>
            </>
          ) : (
            <>
              Official VGU <code className="inline-code text-2xl">cse-lab</code> Sessions
            </>
          )}
        </h1>
        <p className="prose-copy-sm text-[var(--text-secondary)] m-0 max-w-3xl">
          {isVi ? (
            <>
              Đầy đủ 7 bài lab gốc (<code className="inline-code">lab01.c</code> đến <code className="inline-code">lab04/student</code>, <code className="inline-code">buggy.c</code>, <code className="inline-code">leaky.c</code> và <code className="inline-code">lab03_io.c</code> kèm file dữ liệu). Biên dịch trực tiếp bằng terminal GCC hoặc chuyển chế độ Chia từng tab để tập trung từng bước.
            </>
          ) : (
            <>
              All 7 official starter labs verbatim (<code className="inline-code">lab01.c</code> through multi-file <code className="inline-code">lab04/student</code>, <code className="inline-code">buggy.c</code>, <code className="inline-code">leaky.c</code>, and <code className="inline-code">lab03_io.c</code>). Compile manually in the GCC terminal or switch to Tabbed View to focus on one step at a time.
            </>
          )}
        </p>
      </div>

      <SectionGuide section="labs" />

      {/* Lab Selector Strip */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2">
        {OFFICIAL_LABS.map((item) => {
          const prog = state.labProgress[item.id];
          const isSelected = item.id === lab.id;
          const solved = prog?.status === 'solved';
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`p-3 rounded-md border text-left transition cursor-pointer ${
                isSelected
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-xs font-semibold">
                <span className="flex items-center gap-1">
                  {item.isBugHunt && <Bug className="w-3.5 h-3.5 text-[var(--warn)]" />}
                  {item.labNumber}
                </span>
                {solved && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--pass)]" />}
              </div>
              <div className="text-xs font-medium mt-0.5 truncate text-[var(--text-primary)]">
                {item.title}
              </div>
              <div className="text-[10px] font-mono tnum text-[var(--text-muted)] mt-1">
                {prog ? `${prog.passedChecks}/${prog.totalChecks} pass` : `${item.totalChecks} checks`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Unified Full Scroll / Tabbed Code + Terminal Workspace */}
      <CodeWorkspace
        problemId={`lab-${lab.id}`}
        title={lab.title}
        files={lab.files}
        checkMode={lab.checkMode}
        expectedStdout={lab.expectedStdout}
        totalChecks={lab.totalChecks}
        extraFlags={lab.compileFlags}
        allowDebugToggle={lab.allowDebugToggle}
        allowAsan={lab.allowAsan ?? true}
        hints={lab.hints}
        problemPanel={problemPanel}
        problemSummary={`${lab.labNumber}: ${viBrief?.purpose ?? lab.briefing?.purpose ?? lab.description}`}
        onOpenManDrawer={onOpenManDrawer}
        onTestSummary={(summary) => {
          recordLabResult(lab.id, summary.passed, summary.total);
        }}
      />
    </div>
  );
};
