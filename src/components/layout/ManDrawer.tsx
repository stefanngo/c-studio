import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Lock, Search, X } from 'lucide-react';
import { MAN_PAGES } from '../../data/manPages';
import { PYTHON_TO_C_ROSETTA } from '../../data/pythonRosetta';
import { ROSETTA_CATEGORY_VI, ROSETTA_ENTRIES_VI } from '../../i18n/rosettaVi';
import { useAppStore } from '../../store/useAppStore';
import { RichText } from '../ui/RichText';

interface ManDrawerProps {
  open: boolean;
  onClose: () => void;
  /** True inside Exam Arena: locks out Python Rosetta so only Linux man 3 is available */
  closedBookLocked?: boolean;
}

export const ManDrawer: React.FC<ManDrawerProps> = ({
  open,
  onClose,
  closedBookLocked = false,
}) => {
  const { state } = useAppStore();
  const [tab, setTab] = useState<'man' | 'rosetta'>('man');
  const [query, setQuery] = useState('');
  const [selectedName, setSelectedName] = useState<string>(MAN_PAGES[0].name);

  useEffect(() => {
    if (closedBookLocked && tab === 'rosetta') {
      setTab('man');
    }
  }, [closedBookLocked, tab]);

  const filteredMan = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MAN_PAGES;
    return MAN_PAGES.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.header.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredRosetta = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PYTHON_TO_C_ROSETTA;
    return PYTHON_TO_C_ROSETTA.filter(
      (r) =>
        r.task.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.python.toLowerCase().includes(q) ||
        r.c.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  const activeMan = filteredMan.find((m) => m.name === selectedName) ?? filteredMan[0];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
      <div className="w-full max-w-xl h-full bg-[var(--bg-surface)] border-l border-[var(--border)] shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--bg-subtle)]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="font-display font-semibold text-sm m-0">
              {tab === 'man' ? 'Linux man 3 Quick Reference' : 'Python → C Quick Rosetta'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md hover:bg-[var(--bg-surface)] cursor-pointer"
            aria-label="Close reference drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher: Linux man 3 | Python -> C Rosetta */}
        <div className="px-4 py-2 border-b border-[var(--border)] bg-[var(--bg-surface)] flex items-center justify-between gap-2">
          <div className="inline-flex rounded-md bg-[var(--bg-subtle)] p-0.5 border border-[var(--border)] text-xs">
            <button
              type="button"
              onClick={() => {
                setTab('man');
                setQuery('');
              }}
              className={`px-3 py-1 rounded font-medium cursor-pointer ${
                tab === 'man'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Linux man 3 (Exam Allowed)
            </button>
            <button
              type="button"
              disabled={closedBookLocked}
              onClick={() => {
                setTab('rosetta');
                setQuery('');
              }}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded font-medium ${
                closedBookLocked
                  ? 'opacity-45 cursor-not-allowed text-[var(--text-muted)]'
                  : tab === 'rosetta'
                    ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold cursor-pointer'
                    : 'text-[var(--text-secondary)] cursor-pointer'
              }`}
              title={
                closedBookLocked
                  ? 'Disabled inside Exam Arena to match closed-book Linux rules'
                  : 'Quick Python-to-C syntax lookup for labs and exercises'
              }
            >
              {closedBookLocked && <Lock className="w-3 h-3" />}
              Python → C Rosetta
            </button>
          </div>
          {!closedBookLocked && state.lens === 'python' && tab === 'man' && (
            <button
              type="button"
              onClick={() => setTab('rosetta')}
              className="text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
            >
              Need Python syntax?
            </button>
          )}
        </div>

        {/* Search Input */}
        <div className="p-3 border-b border-[var(--border)]">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                tab === 'man'
                  ? 'Search malloc, memmove, qsort, snprintf, fgets...'
                  : 'Search len, append, split, open, sort, string compare...'
              }
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          {tab === 'man' && (
            <div className="flex flex-wrap gap-1.5 mt-2.5 max-h-24 overflow-y-auto">
              {filteredMan.map((m) => (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => setSelectedName(m.name)}
                  className={`px-2 py-0.5 rounded-md font-mono text-xs border cursor-pointer ${
                    activeMan?.name === m.name
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--bg-subtle)] border-[var(--border)] hover:border-[var(--accent)]'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {tab === 'man' ? (
            !activeMan ? (
              <p className="prose-copy-sm text-[var(--text-muted)]">No matching man 3 page found.</p>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-mono font-bold text-lg m-0">{activeMan.name}(3)</h4>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] font-mono text-xs">
                    #include {activeMan.header}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-[var(--code-bg)] border border-[var(--border)] font-mono text-xs overflow-x-auto">
                  {activeMan.prototype}
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">Summary</div>
                  <p className="prose-copy-sm text-[var(--text-secondary)] m-0">
                    <RichText text={activeMan.summary} />
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">Return Value</div>
                  <p className="prose-copy-sm text-[var(--text-secondary)] m-0">
                    <RichText text={activeMan.returns} />
                  </p>
                </div>

                <div className="p-3.5 rounded-md bg-[var(--warn-soft)] border border-[var(--warn)]/40 prose-copy-xs">
                  <strong className="text-[var(--warn)]">Exam Gotcha: </strong>
                  <RichText text={activeMan.examGotcha} />
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">Example</div>
                  <pre className="p-3 rounded-lg bg-[var(--code-bg)] border border-[var(--border)] font-mono text-xs leading-relaxed overflow-x-auto m-0">
                    {activeMan.example}
                  </pre>
                </div>
              </>
            )
          ) : (
            <div className="space-y-4">
              {filteredRosetta.length === 0 ? (
                <p className="prose-copy-sm text-[var(--text-muted)]">No matching Python → C pattern found.</p>
              ) : (
                filteredRosetta.map((item) => {
                  const vi = state.language === 'vi' ? ROSETTA_ENTRIES_VI[item.id] : null;
                  return (
                  <div
                    key={item.id}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[var(--text-primary)]">
                        <RichText text={vi?.task ?? item.task} />
                      </span>
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        {state.language === 'vi' ? ROSETTA_CATEGORY_VI[item.category] ?? item.category : item.category}
                      </span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <div className="space-y-1 min-w-0">
                        <div className="font-mono text-[10px] text-[var(--text-muted)]">Python</div>
                        <pre className="p-2.5 rounded bg-[var(--code-bg)] border border-[var(--border)] font-mono text-[11px] leading-relaxed overflow-x-auto m-0">
                          {item.python}
                        </pre>
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="font-mono text-[10px] text-[var(--accent)]">C</div>
                        <pre className="p-2.5 rounded bg-[var(--code-bg)] border border-[var(--accent-border)] font-mono text-[11px] leading-relaxed overflow-x-auto m-0">
                          {item.c}
                        </pre>
                      </div>
                    </div>
                    <div className="prose-copy-xs text-[var(--text-secondary)]">
                      <strong className="text-[var(--warn)]">
                        {state.language === 'vi' ? 'Cẩn thận: ' : 'Watch out: '}
                      </strong>
                      <RichText text={vi?.watchOut ?? item.watchOut} />
                    </div>
                  </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
