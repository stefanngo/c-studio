import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Map } from 'lucide-react';
import { getLessonVi, getModuleTitleVi } from '../../i18n/curriculumVi';
import { useAppStore } from '../../store/useAppStore';
import type { CurriculumModule, LearnerLens } from '../../types';
import { RichText } from '../ui/RichText';

interface SkillTreeProps {
  modules: CurriculumModule[];
  activeModule: CurriculumModule;
  activeChunkId: string;
  completedChunks: Record<string, boolean>;
  lens: LearnerLens;
  onSelectChunk: (chunkId: string) => void;
}

export const SkillTree: React.FC<SkillTreeProps> = ({
  modules,
  activeModule,
  activeChunkId,
  completedChunks,
  lens,
  onSelectChunk,
}) => {
  const { state } = useAppStore();
  const isVi = state.language === 'vi';
  const [expanded, setExpanded] = useState(false);

  const activeIdx = Math.max(
    0,
    activeModule.chunks.findIndex((c) => c.id === activeChunkId)
  );
  const modPrefix =
    activeModule.track === 'beginner'
      ? 'Module 0A'
      : activeModule.track === 'python'
        ? 'Module 0B'
        : `Module ${activeModule.order}`;
  const activeModTitle = isVi ? getModuleTitleVi(activeModule.id) ?? activeModule.title : activeModule.title;

  const totalTrackLessons = modules.reduce((sum, m) => sum + m.chunks.length, 0);
  const doneTrackLessons = modules.reduce(
    (sum, m) => sum + m.chunks.filter((c) => completedChunks[c.id]).length,
    0
  );

  return (
    <section className="card overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-4 py-2.5 bg-[var(--bg-subtle)] flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer hover:opacity-95"
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0 text-xs">
          <Map className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
          <span className="font-medium text-[var(--text-muted)]">
            {lens === 'beginner'
              ? isVi ? 'Nhánh Người mới' : 'Beginner Track'
              : isVi ? 'Nhánh Python → C' : 'Python → C Track'}
          </span>
          <span className="text-[var(--border-strong)]">/</span>
          <span className="font-semibold text-[var(--text-primary)] truncate">
            {modPrefix}: {activeModTitle}
          </span>
          <span className="text-[var(--border-strong)]">·</span>
          <span className="font-mono tnum text-[11px] text-[var(--text-secondary)]">
            {isVi
              ? `Bài ${activeIdx + 1} / ${activeModule.chunks.length}`
              : `Lesson ${activeIdx + 1} of ${activeModule.chunks.length}`}
          </span>
          <span className="hidden md:inline font-mono tnum text-[11px] text-[var(--text-muted)]">
            ({doneTrackLessons}/{totalTrackLessons} {isVi ? 'tổng' : 'overall'})
          </span>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] shrink-0">
          {expanded
            ? isVi ? 'Thu gọn sơ đồ' : 'Hide course map'
            : isVi ? 'Sơ đồ khóa học' : 'Course map'}
          {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        </span>
      </button>

      {expanded && (
        <div className="p-4 space-y-4 border-t border-[var(--border)]">
          {/* Course-Level Spine */}
          <div className="flex items-stretch gap-1.5 overflow-x-auto pb-1">
            {modules.map((mod, idx) => {
              const isCurrentMod = mod.id === activeModule.id;
              const doneInMod = mod.chunks.filter((c) => completedChunks[c.id]).length;
              const allDone = doneInMod === mod.chunks.length && mod.chunks.length > 0;
              const labelPrefix =
                mod.track === 'beginner'
                  ? '0A'
                  : mod.track === 'python'
                    ? '0B'
                    : `M${mod.order}`;
              return (
                <React.Fragment key={mod.id}>
                  <button
                    type="button"
                    onClick={() => onSelectChunk(mod.chunks[0].id)}
                    className={`min-w-[136px] flex-1 px-2.5 py-2 rounded-md border text-left transition cursor-pointer ${
                      isCurrentMod
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : allDone
                          ? 'border-[var(--pass)]/50 bg-[var(--pass-soft)]'
                          : 'border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] font-mono tnum">
                      <span className={isCurrentMod ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'}>
                        {labelPrefix}
                      </span>
                      <span className="text-[var(--text-muted)]">
                        {doneInMod}/{mod.chunks.length}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-[var(--text-primary)] leading-snug mt-0.5 line-clamp-2">
                      {isVi ? getModuleTitleVi(mod.id) ?? mod.title : mod.title}
                    </div>
                  </button>
                  {idx < modules.length - 1 && (
                    <div className="flex items-center text-[var(--border-strong)] text-xs select-none">→</div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Current Branch Action List */}
          <div className="pt-3 border-t border-[var(--border)] space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                {activeModTitle}
              </div>
              {activeModule.bigPictureGoal && (
                <div className="text-xs text-[var(--text-secondary)]">
                  <RichText text={activeModule.bigPictureGoal} />
                </div>
              )}
            </div>

            <div className="pl-2 border-l border-[var(--border-strong)] space-y-1">
              {activeModule.chunks.map((c) => {
                const isHere = c.id === activeChunkId;
                const done = Boolean(completedChunks[c.id]);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onSelectChunk(c.id);
                      setExpanded(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-left text-xs transition cursor-pointer ${
                      isHere
                        ? 'bg-[var(--accent-soft)] text-[var(--text-primary)] font-medium'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          done
                            ? 'text-[var(--pass)]'
                            : isHere
                              ? 'text-[var(--accent)]'
                              : 'text-[var(--border-strong)]'
                        }`}
                      />
                      <span className="truncate">
                        <RichText text={isVi ? getLessonVi(c.id)?.title ?? c.title : c.skillGoal ?? c.title} />
                      </span>
                    </span>
                    <span className="font-mono text-[10px] shrink-0">
                      {isHere ? (
                        <span className="text-[var(--accent)] font-semibold">← here</span>
                      ) : done ? (
                        <span className="text-[var(--pass)]">done</span>
                      ) : (
                        <span className="text-[var(--text-muted)]">~{c.estMinutes}m</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
