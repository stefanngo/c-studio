import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CheckSquare, Plus, RotateCcw, Square, Trash2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type {
  CBlockNode,
  FlowNodeKind,
  WorkbenchDraft,
  WorkbenchFlowNode,
  WorkbenchMemoryEntry,
} from '../../types';
import { RichText } from '../ui/RichText';
import { SVG_TOKENS, SvgMarkerDefs, buildOrthoPath } from '../visualizers/svgTheme';
import { BlockHardwareWorkbench } from '../workbench/BlockHardwareWorkbench';

export interface DesignWorkbenchProps {
  problemId: string;
  title: string;
  /** True inside Exam Arena: strictly blank paper mode with zero templates, C-preview, or hints */
  blankOnly?: boolean;
  /** Optional guided skeleton for Exercise Bank & Official Labs */
  guidedTemplate?: WorkbenchDraft;
}

const EMPTY_DRAFT: WorkbenchDraft = {
  flowNodes: [],
  blockProgram: [],
  memoryEntries: [],
  traceCols: ['step', 'i', 'state'],
  traceRows: [['1', '0', '']],
};

const STARTER_BLOCK_PROGRAM: CBlockNode[] = [
  { id: 'sb-1', kind: 'var', varType: 'int', name: 'n', expr: '3' },
  { id: 'sb-2', kind: 'malloc', name: 'buf', expr: 'n' },
  {
    id: 'sb-3',
    kind: 'for',
    loopInit: 'int i = 0',
    cond: 'i < n',
    loopStep: 'i++',
    body: [{ id: 'sb-4', kind: 'array-set', name: 'buf', indexExpr: 'i', expr: 'i * 10' }],
  },
  { id: 'sb-5', kind: 'print', expr: 'buf[2]' },
  { id: 'sb-6', kind: 'free', name: 'buf' },
];

const DEFAULT_GUIDED_TEMPLATE: WorkbenchDraft = {
  flowNodes: [],
  blockProgram: STARTER_BLOCK_PROGRAM,
  memoryEntries: [
    { id: 'm1', name: 'input params', region: 'stack', typeInfo: 'const T * / int', ownerNote: 'caller owns (read-only)', freedChecked: true },
    { id: 'm2', name: 'result buffer', region: 'heap', typeInfo: 'malloc / calloc', ownerNote: 'caller frees (free on error too)', freedChecked: false },
  ],
  traceCols: ['step', 'i', 'val', 'note'],
  traceRows: [
    ['1', '0', '', 'initial'],
    ['2', '1', '', 'edge check'],
  ],
};

const KIND_LABELS: Record<FlowNodeKind, string> = {
  input: 'Input / Guard',
  decision: 'Decision',
  loop: 'Loop',
  memory: 'Memory / Free',
  action: 'Step',
  return: 'Return',
};

export const DesignWorkbench: React.FC<DesignWorkbenchProps> = ({
  problemId,
  title,
  blankOnly = false,
  guidedTemplate,
}) => {
  const { state, saveWorkbenchDraft, resetWorkbenchDraft } = useAppStore();
  const [tab, setTab] = useState<'flow' | 'memory' | 'trace'>('flow');
  const [newFlowKind, setNewFlowKind] = useState<FlowNodeKind>('action');
  const [newFlowLabel, setNewFlowLabel] = useState('');
  const [newFlowDetail, setNewFlowDetail] = useState('');

  const [newMemName, setNewMemName] = useState('');
  const [newMemRegion, setNewMemRegion] = useState<'stack' | 'heap'>('heap');
  const [newMemType, setNewMemType] = useState('');
  const [newMemOwner, setNewMemOwner] = useState('');

  const draft: WorkbenchDraft = useMemo(
    () => state.workbenchDrafts[problemId] ?? EMPTY_DRAFT,
    [state.workbenchDrafts, problemId]
  );

  const commit = (next: WorkbenchDraft) => {
    saveWorkbenchDraft(problemId, next);
  };

  const loadStarter = () => {
    if (blankOnly) return;
    commit(guidedTemplate ?? DEFAULT_GUIDED_TEMPLATE);
  };

  const blockProgram = draft.blockProgram ?? [];

  // Blank-paper Exam Flowchart operations
  const addFlowNode = () => {
    if (!newFlowLabel.trim()) return;
    const node: WorkbenchFlowNode = {
      id: `fn-${Date.now()}`,
      kind: newFlowKind,
      label: newFlowLabel.trim(),
      detail: newFlowDetail.trim(),
    };
    commit({ ...draft, flowNodes: [...draft.flowNodes, node] });
    setNewFlowLabel('');
    setNewFlowDetail('');
  };

  const moveFlowNode = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= draft.flowNodes.length) return;
    const next = [...draft.flowNodes];
    const tmp = next[idx];
    next[idx] = next[target];
    next[target] = tmp;
    commit({ ...draft, flowNodes: next });
  };

  const removeFlowNode = (id: string) => {
    commit({ ...draft, flowNodes: draft.flowNodes.filter((n) => n.id !== id) });
  };

  // Memory checklist operations
  const addMemoryEntry = () => {
    if (!newMemName.trim()) return;
    const entry: WorkbenchMemoryEntry = {
      id: `me-${Date.now()}`,
      name: newMemName.trim(),
      region: newMemRegion,
      typeInfo: newMemType.trim() || (newMemRegion === 'heap' ? 'malloc(...)' : 'local'),
      ownerNote: newMemOwner.trim() || (newMemRegion === 'heap' ? 'must free()' : 'auto-freed on return'),
      freedChecked: newMemRegion === 'stack',
    };
    commit({ ...draft, memoryEntries: [...draft.memoryEntries, entry] });
    setNewMemName('');
    setNewMemType('');
    setNewMemOwner('');
  };

  const toggleFreed = (id: string) => {
    commit({
      ...draft,
      memoryEntries: draft.memoryEntries.map((e) =>
        e.id === id ? { ...e, freedChecked: !e.freedChecked } : e
      ),
    });
  };

  const removeMem = (id: string) => {
    commit({ ...draft, memoryEntries: draft.memoryEntries.filter((e) => e.id !== id) });
  };

  // Hand-Trace table operations
  const updateColName = (cIdx: number, val: string) => {
    const nextCols = draft.traceCols.map((c, i) => (i === cIdx ? val : c));
    commit({ ...draft, traceCols: nextCols });
  };

  const updateCell = (rIdx: number, cIdx: number, val: string) => {
    const nextRows = draft.traceRows.map((row, ri) =>
      ri === rIdx ? row.map((cell, ci) => (ci === cIdx ? val : cell)) : row
    );
    commit({ ...draft, traceRows: nextRows });
  };

  const addTraceRow = () => {
    const row = draft.traceCols.map((_, i) => (i === 0 ? String(draft.traceRows.length + 1) : ''));
    commit({ ...draft, traceRows: [...draft.traceRows, row] });
  };

  const addTraceCol = () => {
    if (draft.traceCols.length >= 6) return;
    commit({
      ...draft,
      traceCols: [...draft.traceCols, `v${draft.traceCols.length}`],
      traceRows: draft.traceRows.map((r) => [...r, '']),
    });
  };

  const stackEntries = draft.memoryEntries.filter((e) => e.region === 'stack');
  const heapEntries = draft.memoryEntries.filter((e) => e.region === 'heap');
  const flowHeight = Math.max(120, draft.flowNodes.length * 68 + 20);

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="px-3.5 py-2.5 bg-[var(--bg-subtle)] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(
            [
              [
                'flow',
                blankOnly
                  ? `Scratch Flow (${draft.flowNodes.length})`
                  : `Blocks & Hardware (${blockProgram.length})`,
              ],
              ['memory', `Ownership (${draft.memoryEntries.length})`],
              ['trace', `Hand-Trace (${draft.traceRows.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                tab === id
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] border border-[var(--border)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {!blankOnly && blockProgram.length === 0 && (
            <button
              type="button"
              onClick={loadStarter}
              className="px-2.5 py-1 rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium cursor-pointer"
            >
              Load Starter Blocks
            </button>
          )}
          <button
            type="button"
            onClick={() => resetWorkbenchDraft(problemId)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--fail)] cursor-pointer"
            title="Clear scratchpad"
          >
            <RotateCcw className="w-3 h-3" /> Clear
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-3.5 space-y-3 text-xs">
        {blankOnly && (
          <div className="text-[11px] text-[var(--text-muted)]">
            Blank Paper Scratchpad for <strong>{title}</strong> — no blocks, code preview, or hints loaded (mirrors closed-book exam scratch paper).
          </div>
        )}

        {tab === 'flow' && !blankOnly && (
          <BlockHardwareWorkbench
            blocks={blockProgram}
            onChange={(nextBlocks) => commit({ ...draft, blockProgram: nextBlocks })}
            editable={true}
            blurCodeByDefault={true}
            compact={true}
          />
        )}

        {tab === 'flow' && blankOnly && (
          <div className="grid 2xl:grid-cols-[1fr_270px] gap-4 items-start">
            <div className="space-y-2.5 min-w-0">
              <div className="flex flex-wrap gap-1.5">
                <select
                  value={newFlowKind}
                  onChange={(e) => setNewFlowKind(e.target.value as FlowNodeKind)}
                  className="px-2 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-xs"
                >
                  {Object.entries(KIND_LABELS).map(([k, lbl]) => (
                    <option key={k} value={k}>
                      {lbl}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newFlowLabel}
                  onChange={(e) => setNewFlowLabel(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addFlowNode()}
                  placeholder="Step (e.g. Check bounds)"
                  className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-xs"
                />
                <input
                  type="text"
                  value={newFlowDetail}
                  onChange={(e) => setNewFlowDetail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addFlowNode()}
                  placeholder="Detail (optional)"
                  className="w-36 px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={addFlowNode}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[var(--accent)] text-white font-medium cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>

              {draft.flowNodes.length === 0 ? (
                <div className="p-4 rounded-md border border-dashed border-[var(--border-strong)] text-center text-[var(--text-muted)]">
                  Jot down your steps on blank paper before coding.
                </div>
              ) : (
                <div className="divide-y divide-[var(--border)] rounded-md border border-[var(--border)] overflow-hidden">
                  {draft.flowNodes.map((n, idx) => (
                    <div key={n.id} className="px-2.5 py-2 bg-[var(--bg-surface)] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                            {idx + 1}. {KIND_LABELS[n.kind]}
                          </span>
                          <span className="font-medium text-[var(--text-primary)] truncate">{n.label}</span>
                        </div>
                        {n.detail && (
                          <div className="font-mono text-[11px] text-[var(--text-muted)] mt-0.5 truncate">{n.detail}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveFlowNode(idx, -1)}
                          className="p-1 rounded hover:bg-[var(--bg-subtle)] disabled:opacity-30 cursor-pointer"
                          aria-label="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draft.flowNodes.length - 1}
                          onClick={() => moveFlowNode(idx, 1)}
                          className="p-1 rounded hover:bg-[var(--bg-subtle)] disabled:opacity-30 cursor-pointer"
                          aria-label="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFlowNode(n.id)}
                          className="p-1 rounded hover:text-[var(--fail)] cursor-pointer"
                          aria-label="Remove step"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5 overflow-x-auto min-w-0">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Scratch Outline
              </div>
              {draft.flowNodes.length === 0 ? (
                <div className="h-24 flex items-center justify-center text-[11px] text-[var(--text-muted)]">
                  Your outline renders here
                </div>
              ) : (
                <svg
                  role="img"
                  aria-label="Exam scratch flowchart"
                  viewBox={`0 0 264 ${flowHeight}`}
                  className="w-full max-w-[320px] mx-auto h-auto block"
                >
                  <SvgMarkerDefs prefix="wb" />
                  {draft.flowNodes.slice(0, -1).map((n, idx) => (
                    <path
                      key={`edge-${n.id}`}
                      d={buildOrthoPath([
                        [132, 12 + idx * 68 + 48],
                        [132, 12 + (idx + 1) * 68],
                      ])}
                      fill="none"
                      stroke={SVG_TOKENS.muted}
                      strokeWidth={1.2}
                      markerEnd="url(#wb-arrow)"
                    />
                  ))}
                  {draft.flowNodes.map((n, idx) => {
                    const y = 12 + idx * 68;
                    const isFocal = n.kind === 'memory' || n.kind === 'decision';
                    return (
                      <g key={n.id}>
                        <rect x={12} y={y} width={240} height={48} rx={6} fill={SVG_TOKENS.paper} />
                        <rect
                          x={12}
                          y={y}
                          width={240}
                          height={48}
                          rx={6}
                          fill={isFocal ? SVG_TOKENS.accentTint : SVG_TOKENS.paper}
                          stroke={isFocal ? SVG_TOKENS.accent : SVG_TOKENS.ink}
                          strokeWidth={isFocal ? 1.2 : 1}
                        />
                        <text x={22} y={y + 16} fontFamily={SVG_TOKENS.mono} fontSize={8} fontWeight={600} fill={isFocal ? SVG_TOKENS.accent : SVG_TOKENS.soft}>
                          {`${idx + 1}. ${KIND_LABELS[n.kind].toUpperCase()}`}
                        </text>
                        <text x={22} y={y + 32} fontFamily={SVG_TOKENS.sans} fontSize={11} fontWeight={600} fill={SVG_TOKENS.ink}>
                          {n.label.slice(0, 32)}
                        </text>
                        {n.detail && (
                          <text x={22} y={y + 43} fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.muted}>
                            {n.detail.slice(0, 36)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>
          </div>
        )}

        {tab === 'memory' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <select
                value={newMemRegion}
                onChange={(e) => setNewMemRegion(e.target.value as 'stack' | 'heap')}
                className="px-2 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-xs"
              >
                <option value="heap">Heap (malloc/free)</option>
                <option value="stack">Stack (local)</option>
              </select>
              <input
                type="text"
                value={newMemName}
                onChange={(e) => setNewMemName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addMemoryEntry()}
                placeholder="Name (e.g. m->a[i])"
                className="w-36 px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] font-mono text-xs"
              />
              <input
                type="text"
                value={newMemType}
                onChange={(e) => setNewMemType(e.target.value)}
                placeholder="Type / size"
                className="w-32 px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] font-mono text-xs"
              />
              <input
                type="text"
                value={newMemOwner}
                onChange={(e) => setNewMemOwner(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addMemoryEntry()}
                placeholder="Who frees it (including error paths)?"
                className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-xs"
              />
              <button
                type="button"
                onClick={addMemoryEntry}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[var(--accent)] text-white font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {(
                [
                  ['Stack (auto-freed on return)', stackEntries],
                  ['Heap (manual ownership & free check)', heapEntries],
                ] as const
              ).map(([heading, list]) => (
                <div key={heading} className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5 space-y-2">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    {heading}
                  </div>
                  {list.length === 0 ? (
                    <div className="text-[11px] text-[var(--text-muted)] py-2">None listed yet.</div>
                  ) : (
                    list.map((entry) => (
                      <div
                        key={entry.id}
                        className="p-2 rounded bg-[var(--bg-surface)] border border-[var(--border)] flex items-start justify-between gap-2"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="font-mono font-semibold text-xs text-[var(--text-primary)]">
                            {entry.name} <span className="font-normal text-[var(--text-muted)]">({entry.typeInfo})</span>
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)]">{entry.ownerNote}</div>
                          {entry.region === 'heap' && (
                            <button
                              type="button"
                              onClick={() => toggleFreed(entry.id)}
                              className={`inline-flex items-center gap-1 text-[11px] mt-1 cursor-pointer ${
                                entry.freedChecked ? 'text-[var(--pass)] font-medium' : 'text-[var(--warn)]'
                              }`}
                            >
                              {entry.freedChecked ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                              {entry.freedChecked ? 'free() verified on all paths' : 'Mark free() verified'}
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeMem(entry.id)}
                          className="p-1 text-[var(--text-muted)] hover:text-[var(--fail)] cursor-pointer"
                          aria-label="Remove memory entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'trace' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[var(--text-secondary)]">
                <RichText text="Trace tricky edge cases (such as `n = 1`, negative `k`, or empty string) row by row before compiling." />
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={addTraceCol}
                  disabled={draft.traceCols.length >= 6}
                  className="px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-[11px] disabled:opacity-40 cursor-pointer"
                >
                  + Var Column
                </button>
                <button
                  type="button"
                  onClick={addTraceRow}
                  className="px-2 py-1 rounded bg-[var(--accent)] text-white text-[11px] font-medium cursor-pointer"
                >
                  + Trace Row
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-md border border-[var(--border)]">
              <table className="w-full border-collapse text-xs font-mono">
                <thead>
                  <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border)]">
                    {draft.traceCols.map((col, ci) => (
                      <th key={ci} className="p-1.5 text-left border-r last:border-r-0 border-[var(--border)]">
                        <input
                          type="text"
                          value={col}
                          onChange={(e) => updateColName(ci, e.target.value)}
                          className="w-full bg-transparent font-semibold text-[var(--text-primary)] focus:outline-none"
                        />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {draft.traceRows.map((row, ri) => (
                    <tr key={ri} className="bg-[var(--bg-surface)]">
                      {draft.traceCols.map((_, ci) => (
                        <td key={ci} className="p-1.5 border-r last:border-r-0 border-[var(--border)]">
                          <input
                            type="text"
                            value={row[ci] ?? ''}
                            onChange={(e) => updateCell(ri, ci, e.target.value)}
                            placeholder="…"
                            className="w-full bg-transparent text-[var(--text-primary)] focus:outline-none"
                          />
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
    </div>
  );
};
