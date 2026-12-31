import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  CornerDownRight,
  CornerUpLeft,
  Eye,
  EyeOff,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import type { BlockPaletteItem, CBlockKind, CBlockNode } from '../../types';
import {
  formatHex,
  generateCFromBlocks,
  simulateBlockProgram,
  type SimSnapshot,
} from '../../utils/blockSimulator';
import { SVG_TOKENS, SvgMarkerDefs, buildOrthoPath } from '../visualizers/svgTheme';

export interface BlockHardwareWorkbenchProps {
  blocks: CBlockNode[];
  onChange: (next: CBlockNode[]) => void;
  /** Optional curated palette (for Mindset Drills); omitted = full C sandbox palette */
  palette?: BlockPaletteItem[];
  /** Pre-populated stack variables/arrays (e.g. for a drill scenario) */
  initialEnv?: Record<string, number | number[]>;
  /** Allow inline editing of block names/conditions/expressions (true in Plan & Sketch) */
  editable?: boolean;
  /** Start with generated C code blurred (true in Exercise Bank & Labs Plan & Sketch) */
  blurCodeByDefault?: boolean;
  /** Optional compact mode for narrower split-pane IDE */
  compact?: boolean;
}

type InsertTarget =
  | { kind: 'root' }
  | { kind: 'body'; parentId: string }
  | { kind: 'elseBody'; parentId: string };

const SANDBOX_PALETTE: BlockPaletteItem[] = [
  {
    paletteId: 'sb-var',
    label: 'int var = 0',
    category: 'variables',
    block: { kind: 'var', varType: 'int', name: 'sum', expr: '0' },
  },
  {
    paletteId: 'sb-assign',
    label: 'x = expr',
    category: 'variables',
    block: { kind: 'assign', name: 'sum', expr: 'sum + i' },
  },
  {
    paletteId: 'sb-for',
    label: 'for loop',
    category: 'control',
    block: { kind: 'for', loopInit: 'int i = 0', cond: 'i < 4', loopStep: 'i++', body: [] },
  },
  {
    paletteId: 'sb-while',
    label: 'while loop',
    category: 'control',
    block: { kind: 'while', cond: 'n > 0', body: [] },
  },
  {
    paletteId: 'sb-if',
    label: 'if (cond)',
    category: 'control',
    block: { kind: 'if', cond: 'p == NULL', body: [], elseBody: [] },
  },
  {
    paletteId: 'sb-malloc',
    label: 'malloc(n)',
    category: 'memory',
    block: { kind: 'malloc', name: 'p', expr: '3' },
  },
  {
    paletteId: 'sb-arrset',
    label: 'p[i] = val',
    category: 'memory',
    block: { kind: 'array-set', name: 'p', indexExpr: 'i', expr: 'i * 10' },
  },
  {
    paletteId: 'sb-ptrwrite',
    label: '*p = val',
    category: 'memory',
    block: { kind: 'ptr-write', name: 'p', expr: '42' },
  },
  {
    paletteId: 'sb-free',
    label: 'free(p)',
    category: 'memory',
    block: { kind: 'free', name: 'p' },
  },
  {
    paletteId: 'sb-print',
    label: 'printf(expr)',
    category: 'io',
    block: { kind: 'print', expr: 'sum' },
  },
  {
    paletteId: 'sb-return',
    label: 'return 0',
    category: 'io',
    block: { kind: 'return', expr: '0' },
  },
];

let uidCounter = 1;
function makeBlockId(): string {
  uidCounter += 1;
  return `blk-${Date.now()}-${uidCounter}`;
}

function cloneBlockTemplate(tpl: Omit<CBlockNode, 'id'>, note?: string): CBlockNode {
  return {
    ...tpl,
    id: makeBlockId(),
    note: tpl.note ?? note,
    body: tpl.body ? tpl.body.map((c) => cloneBlockTemplate(c)) : tpl.kind === 'for' || tpl.kind === 'while' || tpl.kind === 'if' ? [] : undefined,
    elseBody: tpl.elseBody ? tpl.elseBody.map((c) => cloneBlockTemplate(c)) : undefined,
  };
}

function blockStyleVars(kind: CBlockKind): { bg: string; border: string; tag: string } {
  if (kind === 'if' || kind === 'for' || kind === 'while') {
    return { bg: 'var(--blk-ctrl-bg)', border: 'var(--blk-ctrl-border)', tag: 'CTRL' };
  }
  if (kind === 'malloc' || kind === 'free' || kind === 'ptr-write' || kind === 'array-set') {
    return { bg: 'var(--blk-mem-bg)', border: 'var(--blk-mem-border)', tag: 'MEM' };
  }
  if (kind === 'print' || kind === 'return') {
    return { bg: 'var(--blk-io-bg)', border: 'var(--blk-io-border)', tag: 'OUT' };
  }
  return { bg: 'var(--blk-var-bg)', border: 'var(--blk-var-border)', tag: 'VAR' };
}

function isContainerKind(kind: CBlockKind): boolean {
  return kind === 'if' || kind === 'for' || kind === 'while';
}

function summarizeBlock(b: CBlockNode): string {
  switch (b.kind) {
    case 'var':
      return b.expr?.trim()
        ? `${b.varType ?? 'int'} ${b.name ?? 'x'} = ${b.expr}`
        : `${b.varType ?? 'int'} ${b.name ?? 'x'}  /* uninitialized */`;
    case 'assign':
      return `${b.name ?? 'x'} = ${b.expr ?? '0'}`;
    case 'malloc':
      return `int *${b.name ?? 'p'} = malloc(${b.expr ?? '3'} * sizeof(int))`;
    case 'free':
      return `free(${b.name ?? 'p'})`;
    case 'ptr-write':
      return `*${b.name ?? 'p'} = ${b.expr ?? '0'}`;
    case 'array-set':
      return `${b.name ?? 'p'}[${b.indexExpr ?? '0'}] = ${b.expr ?? '0'}`;
    case 'if':
      return `if (${b.cond ?? '1'})`;
    case 'for':
      return `for (${b.loopInit ?? 'int i = 0'}; ${b.cond ?? 'i < 3'}; ${b.loopStep ?? 'i++'})`;
    case 'while':
      return `while (${b.cond ?? 'x > 0'})`;
    case 'print':
      return `printf("%d\\n", ${b.expr ?? '0'})`;
    case 'return':
      return `return ${b.expr ?? '0'}`;
  }
}

// --- Tree helpers ---

function insertIntoTree(tree: CBlockNode[], target: InsertTarget, node: CBlockNode): CBlockNode[] {
  if (target.kind === 'root') {
    return [...tree, node];
  }
  return tree.map((item) => {
    if (item.id === target.parentId) {
      if (target.kind === 'body') {
        return { ...item, body: [...(item.body ?? []), node] };
      }
      return { ...item, elseBody: [...(item.elseBody ?? []), node] };
    }
    return {
      ...item,
      body: item.body ? insertIntoTree(item.body, target, node) : item.body,
      elseBody: item.elseBody ? insertIntoTree(item.elseBody, target, node) : item.elseBody,
    };
  });
}

function updateInTree(
  tree: CBlockNode[],
  id: string,
  updater: (b: CBlockNode) => CBlockNode
): CBlockNode[] {
  return tree.map((item) => {
    if (item.id === id) return updater(item);
    return {
      ...item,
      body: item.body ? updateInTree(item.body, id, updater) : item.body,
      elseBody: item.elseBody ? updateInTree(item.elseBody, id, updater) : item.elseBody,
    };
  });
}

function removeFromTree(tree: CBlockNode[], id: string): CBlockNode[] {
  return tree
    .filter((item) => item.id !== id)
    .map((item) => ({
      ...item,
      body: item.body ? removeFromTree(item.body, id) : item.body,
      elseBody: item.elseBody ? removeFromTree(item.elseBody, id) : item.elseBody,
    }));
}

function moveSiblingInTree(tree: CBlockNode[], id: string, delta: -1 | 1): CBlockNode[] {
  const idx = tree.findIndex((b) => b.id === id);
  if (idx !== -1) {
    const target = idx + delta;
    if (target < 0 || target >= tree.length) return tree;
    const copy = [...tree];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    return copy;
  }
  return tree.map((item) => ({
    ...item,
    body: item.body ? moveSiblingInTree(item.body, id, delta) : item.body,
    elseBody: item.elseBody ? moveSiblingInTree(item.elseBody, id, delta) : item.elseBody,
  }));
}

function nestIntoPreviousContainer(tree: CBlockNode[], id: string): CBlockNode[] {
  const idx = tree.findIndex((b) => b.id === id);
  if (idx > 0 && isContainerKind(tree[idx - 1].kind)) {
    const target = tree[idx - 1];
    const moved = tree[idx];
    const nextParent: CBlockNode = { ...target, body: [...(target.body ?? []), moved] };
    return [...tree.slice(0, idx - 1), nextParent, ...tree.slice(idx + 1)];
  }
  return tree.map((item) => ({
    ...item,
    body: item.body ? nestIntoPreviousContainer(item.body, id) : item.body,
    elseBody: item.elseBody ? nestIntoPreviousContainer(item.elseBody, id) : item.elseBody,
  }));
}

function unnestFromParent(tree: CBlockNode[], id: string): CBlockNode[] {
  const result: CBlockNode[] = [];
  for (const item of tree) {
    if (item.body && item.body.some((c) => c.id === id)) {
      const extracted = item.body.find((c) => c.id === id)!;
      result.push({ ...item, body: item.body.filter((c) => c.id !== id) });
      result.push(extracted);
      continue;
    }
    if (item.elseBody && item.elseBody.some((c) => c.id === id)) {
      const extracted = item.elseBody.find((c) => c.id === id)!;
      result.push({ ...item, elseBody: item.elseBody.filter((c) => c.id !== id) });
      result.push(extracted);
      continue;
    }
    result.push({
      ...item,
      body: item.body ? unnestFromParent(item.body, id) : item.body,
      elseBody: item.elseBody ? unnestFromParent(item.elseBody, id) : item.elseBody,
    });
  }
  return result;
}

function findBlockLabel(tree: CBlockNode[], id: string): string | null {
  for (const item of tree) {
    if (item.id === id) return summarizeBlock(item);
    if (item.body) {
      const found = findBlockLabel(item.body, id);
      if (found) return found;
    }
    if (item.elseBody) {
      const found = findBlockLabel(item.elseBody, id);
      if (found) return found;
    }
  }
  return null;
}

// --- Editorial SVG Live Hardware Rack (Stack + Heap + Pointer Cables) ---

const HardwareRackSvg: React.FC<{ snap: SimSnapshot }> = ({ snap }) => {
  const stackRowH = 44;
  const heapCardH = 60;
  const stackH = Math.max(88, snap.stack.length * stackRowH + 44);
  const heapH = Math.max(88, snap.heap.length * (heapCardH + 12) + 44);
  const svgH = Math.max(152, Math.max(stackH, heapH) + 16);

  const stackY = (idx: number) => 40 + idx * stackRowH;
  const heapY = (idx: number) => 40 + idx * (heapCardH + 12);

  // Build orthogonal pointer edges from Stack pointers -> Heap slabs
  const pointerEdges = snap.stack
    .map((slot, sIdx) => {
      if (!slot.isPointer || !slot.initialized || !slot.value) return null;
      const hIdx = snap.heap.findIndex((h) => h.address === slot.value);
      if (hIdx === -1) return null;
      const slab = snap.heap[hIdx];
      return {
        id: `${slot.name}-${slab.id}`,
        sIdx,
        hIdx,
        freed: slab.freed,
        y1: stackY(sIdx) + 18,
        y2: heapY(hIdx) + 28,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <svg
      role="img"
      aria-label="Live C Stack and Heap hardware board"
      viewBox={`0 0 544 ${svgH}`}
      className="w-full h-auto block"
    >
      <SvgMarkerDefs prefix="bhw" />

      {/* Zone Headers */}
      <rect
        x={12}
        y={12}
        width={216}
        height={svgH - 24}
        rx={6}
        fill={SVG_TOKENS.paper2}
        stroke={SVG_TOKENS.ruleStrong}
        strokeWidth={1}
      />
      <text
        x={24}
        y={28}
        fontFamily={SVG_TOKENS.mono}
        fontSize={9}
        fontWeight={600}
        fill={SVG_TOKENS.muted}
      >
        STACK FRAME (main)
      </text>

      <rect
        x={288}
        y={12}
        width={244}
        height={svgH - 24}
        rx={6}
        fill={SVG_TOKENS.paper2}
        stroke={SVG_TOKENS.ruleStrong}
        strokeWidth={1}
      />
      <text
        x={300}
        y={28}
        fontFamily={SVG_TOKENS.mono}
        fontSize={9}
        fontWeight={600}
        fill={SVG_TOKENS.muted}
      >
        HEAP RAM (malloc / free)
      </text>

      {/* Orthogonal Pointer Cables (drawn before cards/labels) */}
      {pointerEdges.map((edge, idx) => {
        const midX = 248 + (idx % 3) * 10;
        const d = buildOrthoPath(
          [
            [220, edge.y1],
            [midX, edge.y1],
            [midX, edge.y2],
            [296, edge.y2],
          ],
          6
        );
        return (
          <g key={edge.id}>
            <path
              d={d}
              fill="none"
              stroke={edge.freed ? SVG_TOKENS.fail : SVG_TOKENS.accent}
              strokeWidth={1.4}
              strokeDasharray={edge.freed ? '4,3' : undefined}
              markerEnd={edge.freed ? 'url(#bhw-arrow-fail)' : 'url(#bhw-arrow-accent)'}
            />
            {edge.freed && (
              <>
                <rect x={232} y={Math.min(edge.y1, edge.y2) - 10} width={52} height={13} rx={3} fill={SVG_TOKENS.paper} />
                <text
                  x={258}
                  y={Math.min(edge.y1, edge.y2) - 1}
                  textAnchor="middle"
                  fontFamily={SVG_TOKENS.mono}
                  fontSize={7.5}
                  fontWeight={700}
                  fill={SVG_TOKENS.fail}
                >
                  DANGLING
                </text>
              </>
            )}
          </g>
        );
      })}

      {/* Stack Slots */}
      {snap.stack.length === 0 ? (
        <text
          x={120}
          y={76}
          textAnchor="middle"
          fontFamily={SVG_TOKENS.sans}
          fontSize={11}
          fill={SVG_TOKENS.soft}
        >
          No local variables yet
        </text>
      ) : (
        snap.stack.map((slot, idx) => {
          const y = stackY(idx);
          const isGarbage = !slot.initialized;
          const displayVal = slot.arrayValues
            ? `[${slot.arrayValues.join(', ')}]`
            : isGarbage
              ? '??? (garbage)'
              : slot.isPointer
                ? slot.value === 0
                  ? 'NULL'
                  : formatHex(slot.value ?? 0)
                : String(slot.value);

          return (
            <g key={slot.name}>
              <rect
                x={20}
                y={y}
                width={200}
                height={36}
                rx={5}
                fill={
                  isGarbage
                    ? SVG_TOKENS.warnTint
                    : slot.justChanged
                      ? SVG_TOKENS.accentTint
                      : SVG_TOKENS.paper
                }
                stroke={
                  isGarbage
                    ? SVG_TOKENS.warn
                    : slot.justChanged
                      ? SVG_TOKENS.accent
                      : SVG_TOKENS.ruleStrong
                }
                strokeWidth={slot.justChanged || isGarbage ? 1.3 : 1}
              />
              <text
                x={28}
                y={y + 13}
                fontFamily={SVG_TOKENS.mono}
                fontSize={8}
                fill={SVG_TOKENS.soft}
              >
                {`${formatHex(slot.address)} · ${slot.varType}`}
              </text>
              <text
                x={28}
                y={y + 28}
                fontFamily={SVG_TOKENS.mono}
                fontSize={11}
                fontWeight={600}
                fill={SVG_TOKENS.ink}
              >
                {slot.name}
              </text>
              <text
                x={212}
                y={y + 28}
                textAnchor="end"
                fontFamily={SVG_TOKENS.mono}
                fontSize={10.5}
                fontWeight={600}
                fill={isGarbage ? SVG_TOKENS.warn : slot.isPointer ? SVG_TOKENS.accent : SVG_TOKENS.ink}
              >
                {displayVal.slice(0, 18)}
              </text>
            </g>
          );
        })
      )}

      {/* Heap Slabs */}
      {snap.heap.length === 0 ? (
        <text
          x={410}
          y={76}
          textAnchor="middle"
          fontFamily={SVG_TOKENS.sans}
          fontSize={11}
          fill={SVG_TOKENS.soft}
        >
          No malloc() blocks allocated
        </text>
      ) : (
        snap.heap.map((slab, idx) => {
          const y = heapY(idx);
          const visibleCells = slab.cells.slice(0, 6);
          const cellW = Math.min(34, Math.floor(212 / Math.max(1, visibleCells.length)));
          return (
            <g key={slab.id}>
              <rect
                x={296}
                y={y}
                width={228}
                height={heapCardH}
                rx={5}
                fill={
                  slab.freed
                    ? SVG_TOKENS.failTint
                    : slab.justChanged
                      ? SVG_TOKENS.accentTint
                      : SVG_TOKENS.paper
                }
                stroke={
                  slab.freed
                    ? SVG_TOKENS.fail
                    : slab.justChanged
                      ? SVG_TOKENS.accent
                      : SVG_TOKENS.ink
                }
                strokeWidth={slab.justChanged || slab.freed ? 1.3 : 1}
                strokeDasharray={slab.freed ? '4,3' : undefined}
              />
              <text
                x={304}
                y={y + 14}
                fontFamily={SVG_TOKENS.mono}
                fontSize={8.5}
                fontWeight={600}
                fill={slab.freed ? SVG_TOKENS.fail : SVG_TOKENS.muted}
              >
                {`${formatHex(slab.address)} · ${slab.bytes}B (${slab.count} int)`}
              </text>
              <text
                x={516}
                y={y + 14}
                textAnchor="end"
                fontFamily={SVG_TOKENS.mono}
                fontSize={8}
                fontWeight={700}
                fill={slab.freed ? SVG_TOKENS.fail : SVG_TOKENS.pass}
              >
                {slab.freed ? 'FREED' : 'LIVE'}
              </text>

              {/* Individual memory cells */}
              {visibleCells.map((val, cIdx) => {
                const cx = 304 + cIdx * (cellW + 2);
                return (
                  <g key={cIdx}>
                    <rect
                      x={cx}
                      y={y + 22}
                      width={cellW}
                      height={28}
                      rx={3}
                      fill={SVG_TOKENS.paper}
                      stroke={slab.freed ? SVG_TOKENS.fail : SVG_TOKENS.ruleStrong}
                      strokeWidth={0.9}
                    />
                    <text
                      x={cx + cellW / 2}
                      y={y + 32}
                      textAnchor="middle"
                      fontFamily={SVG_TOKENS.mono}
                      fontSize={7}
                      fill={SVG_TOKENS.soft}
                    >
                      {`[${cIdx}]`}
                    </text>
                    <text
                      x={cx + cellW / 2}
                      y={y + 45}
                      textAnchor="middle"
                      fontFamily={SVG_TOKENS.mono}
                      fontSize={9.5}
                      fontWeight={600}
                      fill={val === null ? SVG_TOKENS.warn : SVG_TOKENS.ink}
                    >
                      {val === null ? '??' : String(val)}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })
      )}
    </svg>
  );
};

// --- Recursive C-Shaped Block Renderer ---

interface BlockItemViewProps {
  block: CBlockNode;
  index: number;
  siblingsCount: number;
  canNestIntoPrev: boolean;
  depth: number;
  editable: boolean;
  activeBlockId: string | null;
  insertTarget: InsertTarget;
  onSelectTarget: (t: InsertTarget) => void;
  onMove: (id: string, delta: -1 | 1) => void;
  onNest: (id: string) => void;
  onUnnest: (id: string) => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, patch: Partial<CBlockNode>) => void;
  onDropPalette: (paletteId: string, target: InsertTarget) => void;
}

const BlockItemView: React.FC<BlockItemViewProps> = ({
  block,
  index,
  siblingsCount,
  canNestIntoPrev,
  depth,
  editable,
  activeBlockId,
  insertTarget,
  onSelectTarget,
  onMove,
  onNest,
  onUnnest,
  onRemove,
  onUpdate,
  onDropPalette,
}) => {
  const style = blockStyleVars(block.kind);
  const isActive = activeBlockId === block.id;
  const isContainer = isContainerKind(block.kind);
  const bodySelected = insertTarget.kind === 'body' && insertTarget.parentId === block.id;
  const elseSelected = insertTarget.kind === 'elseBody' && insertTarget.parentId === block.id;

  const renderEditableBody = () => {
    if (!editable) {
      return (
        <span className="font-mono text-xs font-medium text-[var(--text-primary)] break-all">
          {summarizeBlock(block)}
        </span>
      );
    }

    const inputCls =
      'px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border)] font-mono text-[11px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]';

    switch (block.kind) {
      case 'var':
        return (
          <div className="flex flex-wrap items-center gap-1 font-mono text-[11px]">
            <select
              value={block.varType ?? 'int'}
              onChange={(e) => onUpdate(block.id, { varType: e.target.value as CBlockNode['varType'] })}
              className={inputCls}
            >
              <option value="int">int</option>
              <option value="int *">int *</option>
              <option value="double">double</option>
            </select>
            <input
              value={block.name ?? ''}
              onChange={(e) => onUpdate(block.id, { name: e.target.value })}
              className={`${inputCls} w-16`}
              placeholder="name"
            />
            <span>=</span>
            <input
              value={block.expr ?? ''}
              onChange={(e) => onUpdate(block.id, { expr: e.target.value })}
              className={`${inputCls} w-24`}
              placeholder="empty=uninit"
            />
          </div>
        );
      case 'assign':
        return (
          <div className="flex flex-wrap items-center gap-1 font-mono text-[11px]">
            <input
              value={block.name ?? ''}
              onChange={(e) => onUpdate(block.id, { name: e.target.value })}
              className={`${inputCls} w-16`}
            />
            <span>=</span>
            <input
              value={block.expr ?? ''}
              onChange={(e) => onUpdate(block.id, { expr: e.target.value })}
              className={`${inputCls} w-28`}
            />
          </div>
        );
      case 'malloc':
        return (
          <div className="flex flex-wrap items-center gap-1 font-mono text-[11px]">
            <span>int *</span>
            <input
              value={block.name ?? ''}
              onChange={(e) => onUpdate(block.id, { name: e.target.value })}
              className={`${inputCls} w-12`}
            />
            <span>= malloc(</span>
            <input
              value={block.expr ?? ''}
              onChange={(e) => onUpdate(block.id, { expr: e.target.value })}
              className={`${inputCls} w-12`}
            />
            <span>* sizeof(int))</span>
          </div>
        );
      case 'free':
        return (
          <div className="flex items-center gap-1 font-mono text-[11px]">
            <span>free(</span>
            <input
              value={block.name ?? ''}
              onChange={(e) => onUpdate(block.id, { name: e.target.value })}
              className={`${inputCls} w-16`}
            />
            <span>)</span>
          </div>
        );
      case 'ptr-write':
        return (
          <div className="flex items-center gap-1 font-mono text-[11px]">
            <span>*</span>
            <input
              value={block.name ?? ''}
              onChange={(e) => onUpdate(block.id, { name: e.target.value })}
              className={`${inputCls} w-14`}
            />
            <span>=</span>
            <input
              value={block.expr ?? ''}
              onChange={(e) => onUpdate(block.id, { expr: e.target.value })}
              className={`${inputCls} w-20`}
            />
          </div>
        );
      case 'array-set':
        return (
          <div className="flex flex-wrap items-center gap-1 font-mono text-[11px]">
            <input
              value={block.name ?? ''}
              onChange={(e) => onUpdate(block.id, { name: e.target.value })}
              className={`${inputCls} w-12`}
            />
            <span>[</span>
            <input
              value={block.indexExpr ?? ''}
              onChange={(e) => onUpdate(block.id, { indexExpr: e.target.value })}
              className={`${inputCls} w-12`}
            />
            <span>] =</span>
            <input
              value={block.expr ?? ''}
              onChange={(e) => onUpdate(block.id, { expr: e.target.value })}
              className={`${inputCls} w-20`}
            />
          </div>
        );
      case 'if':
        return (
          <div className="flex items-center gap-1 font-mono text-[11px]">
            <span className="font-semibold">if (</span>
            <input
              value={block.cond ?? ''}
              onChange={(e) => onUpdate(block.id, { cond: e.target.value })}
              className={`${inputCls} w-28`}
            />
            <span className="font-semibold">) {'{'}</span>
          </div>
        );
      case 'for':
        return (
          <div className="flex flex-wrap items-center gap-1 font-mono text-[11px]">
            <span className="font-semibold">for (</span>
            <input
              value={block.loopInit ?? ''}
              onChange={(e) => onUpdate(block.id, { loopInit: e.target.value })}
              className={`${inputCls} w-20`}
            />
            <span>;</span>
            <input
              value={block.cond ?? ''}
              onChange={(e) => onUpdate(block.id, { cond: e.target.value })}
              className={`${inputCls} w-16`}
            />
            <span>;</span>
            <input
              value={block.loopStep ?? ''}
              onChange={(e) => onUpdate(block.id, { loopStep: e.target.value })}
              className={`${inputCls} w-14`}
            />
            <span className="font-semibold">) {'{'}</span>
          </div>
        );
      case 'while':
        return (
          <div className="flex items-center gap-1 font-mono text-[11px]">
            <span className="font-semibold">while (</span>
            <input
              value={block.cond ?? ''}
              onChange={(e) => onUpdate(block.id, { cond: e.target.value })}
              className={`${inputCls} w-28`}
            />
            <span className="font-semibold">) {'{'}</span>
          </div>
        );
      case 'print':
        return (
          <div className="flex items-center gap-1 font-mono text-[11px]">
            <span>printf(&quot;%d&quot;,</span>
            <input
              value={block.expr ?? ''}
              onChange={(e) => onUpdate(block.id, { expr: e.target.value })}
              className={`${inputCls} w-24`}
            />
            <span>)</span>
          </div>
        );
      case 'return':
        return (
          <div className="flex items-center gap-1 font-mono text-[11px]">
            <span>return</span>
            <input
              value={block.expr ?? ''}
              onChange={(e) => onUpdate(block.id, { expr: e.target.value })}
              className={`${inputCls} w-16`}
            />
          </div>
        );
    }
  };

  return (
    <div
      className="rounded-md transition-all"
      style={{
        backgroundColor: style.bg,
        border: `1.5px solid ${isActive ? 'var(--accent)' : style.border}`,
        boxShadow: isActive ? '0 0 0 2px var(--accent-soft)' : undefined,
      }}
    >
      {/* Block Header Row */}
      <div className="px-2.5 py-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="font-mono text-[9px] font-semibold px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-[var(--text-muted)] shrink-0">
            {style.tag}
          </span>
          <div className="min-w-0 flex-1">{renderEditableBody()}</div>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-0.5 shrink-0">
          {isContainer && (
            <button
              type="button"
              onClick={() => onSelectTarget({ kind: 'body', parentId: block.id })}
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono cursor-pointer transition ${
                bodySelected
                  ? 'bg-[var(--accent)] text-white font-semibold'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent)]'
              }`}
              title="Click palette blocks to insert inside this block"
            >
              + Inside
            </button>
          )}
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(block.id, -1)}
            className="p-1 rounded hover:bg-[var(--bg-surface)] disabled:opacity-25 cursor-pointer"
            aria-label="Move block up"
            title="Move up"
          >
            <ArrowUp className="w-3 h-3" />
          </button>
          <button
            type="button"
            disabled={index === siblingsCount - 1}
            onClick={() => onMove(block.id, 1)}
            className="p-1 rounded hover:bg-[var(--bg-surface)] disabled:opacity-25 cursor-pointer"
            aria-label="Move block down"
            title="Move down"
          >
            <ArrowDown className="w-3 h-3" />
          </button>
          {canNestIntoPrev && (
            <button
              type="button"
              onClick={() => onNest(block.id)}
              className="p-1 rounded hover:bg-[var(--bg-surface)] text-[var(--accent)] cursor-pointer"
              aria-label="Nest inside previous block"
              title="Nest inside loop/if above"
            >
              <CornerDownRight className="w-3 h-3" />
            </button>
          )}
          {depth > 0 && (
            <button
              type="button"
              onClick={() => onUnnest(block.id)}
              className="p-1 rounded hover:bg-[var(--bg-surface)] text-[var(--text-secondary)] cursor-pointer"
              aria-label="Move out of block"
              title="Move out of loop/if"
            >
              <CornerUpLeft className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onRemove(block.id)}
            className="p-1 rounded hover:text-[var(--fail)] cursor-pointer"
            aria-label="Delete block"
            title="Remove block"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Scratch-style C-Block Inner Body Slot */}
      {isContainer && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const pid = e.dataTransfer.getData('text/palette-id');
            if (pid) onDropPalette(pid, { kind: 'body', parentId: block.id });
          }}
          className={`ml-4 mr-2 mb-1.5 pl-2.5 pr-1.5 py-2 rounded-md border border-dashed space-y-1.5 bg-[var(--bg-surface)]/80 ${
            bodySelected ? 'border-[var(--accent)]' : 'border-[var(--border-strong)]'
          }`}
        >
          {(block.body ?? []).length === 0 ? (
            <button
              type="button"
              onClick={() => onSelectTarget({ kind: 'body', parentId: block.id })}
              className="w-full py-1.5 text-left font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
            >
              {bodySelected
                ? 'Active drop slot — click any block in the palette to nest it here.'
                : 'Empty body — click "+ Inside" or drag a block here.'}
            </button>
          ) : (
            (block.body ?? []).map((child, cIdx) => (
              <BlockItemView
                key={child.id}
                block={child}
                index={cIdx}
                siblingsCount={(block.body ?? []).length}
                canNestIntoPrev={cIdx > 0 && isContainerKind((block.body ?? [])[cIdx - 1].kind)}
                depth={depth + 1}
                editable={editable}
                activeBlockId={activeBlockId}
                insertTarget={insertTarget}
                onSelectTarget={onSelectTarget}
                onMove={onMove}
                onNest={onNest}
                onUnnest={onUnnest}
                onRemove={onRemove}
                onUpdate={onUpdate}
                onDropPalette={onDropPalette}
              />
            ))
          )}
        </div>
      )}

      {/* Optional Else Branch for `if` blocks */}
      {block.kind === 'if' && ((block.elseBody && block.elseBody.length > 0) || elseSelected || editable) && (
        <div className="px-2.5 pb-1.5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold text-[var(--text-secondary)]">
              {'} else {'}
            </span>
            <button
              type="button"
              onClick={() => onSelectTarget({ kind: 'elseBody', parentId: block.id })}
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono cursor-pointer ${
                elseSelected
                  ? 'bg-[var(--accent)] text-white font-semibold'
                  : 'bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--accent)]'
              }`}
            >
              + Else
            </button>
          </div>
          {((block.elseBody && block.elseBody.length > 0) || elseSelected) && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const pid = e.dataTransfer.getData('text/palette-id');
                if (pid) onDropPalette(pid, { kind: 'elseBody', parentId: block.id });
              }}
              className={`ml-3 pl-2.5 pr-1.5 py-1.5 rounded-md border border-dashed space-y-1.5 bg-[var(--bg-surface)]/80 ${
                elseSelected ? 'border-[var(--accent)]' : 'border-[var(--border-strong)]'
              }`}
            >
              {(block.elseBody ?? []).length === 0 ? (
                <div className="font-mono text-[11px] text-[var(--text-muted)] py-1">
                  Click any palette block to add it to this else branch.
                </div>
              ) : (
                (block.elseBody ?? []).map((child, cIdx) => (
                  <BlockItemView
                    key={child.id}
                    block={child}
                    index={cIdx}
                    siblingsCount={(block.elseBody ?? []).length}
                    canNestIntoPrev={cIdx > 0 && isContainerKind((block.elseBody ?? [])[cIdx - 1].kind)}
                    depth={depth + 1}
                    editable={editable}
                    activeBlockId={activeBlockId}
                    insertTarget={insertTarget}
                    onSelectTarget={onSelectTarget}
                    onMove={onMove}
                    onNest={onNest}
                    onUnnest={onUnnest}
                    onRemove={onRemove}
                    onUpdate={onUpdate}
                    onDropPalette={onDropPalette}
                  />
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Closing C-Block Footer */}
      {isContainer && (
        <div className="px-3 pb-1 font-mono text-[11px] font-semibold text-[var(--text-muted)]">
          {'}'}
        </div>
      )}
    </div>
  );
};

// --- Main Workbench Component ---

export const BlockHardwareWorkbench: React.FC<BlockHardwareWorkbenchProps> = ({
  blocks,
  onChange,
  palette,
  initialEnv,
  editable = true,
  blurCodeByDefault = false,
  compact = false,
}) => {
  const activePalette = palette ?? SANDBOX_PALETTE;
  const [insertTarget, setInsertTarget] = useState<InsertTarget>({ kind: 'root' });
  const [stepIdx, setStepIdx] = useState(0);
  const [codeBlurred, setCodeBlurred] = useState(blurCodeByDefault);

  useEffect(() => {
    setCodeBlurred(blurCodeByDefault);
  }, [blurCodeByDefault]);

  const snapshots = useMemo(
    () => simulateBlockProgram(blocks, initialEnv),
    [blocks, initialEnv]
  );

  const generated = useMemo(
    () => generateCFromBlocks(blocks, initialEnv),
    [blocks, initialEnv]
  );

  useEffect(() => {
    setStepIdx((prev) => Math.min(prev, Math.max(0, snapshots.length - 1)));
  }, [snapshots.length]);

  const snap = snapshots[stepIdx] ?? snapshots[0];

  const handleAddPaletteItem = (item: BlockPaletteItem, explicitTarget?: InsertTarget) => {
    const newBlock = cloneBlockTemplate(item.block, item.label);
    const tgt = explicitTarget ?? insertTarget;
    const next = insertIntoTree(blocks, tgt, newBlock);
    onChange(next);
    // If the student just added a C-shaped loop/if, keep it easy to nest inside immediately
    if (isContainerKind(newBlock.kind)) {
      setInsertTarget({ kind: 'body', parentId: newBlock.id });
    }
  };

  const handleDropPalette = (paletteId: string, target: InsertTarget) => {
    const found = activePalette.find((p) => p.paletteId === paletteId);
    if (found) handleAddPaletteItem(found, target);
  };

  const targetSummary = useMemo(() => {
    if (insertTarget.kind === 'root') return 'Top level of main()';
    const lbl = findBlockLabel(blocks, insertTarget.parentId);
    if (!lbl) return 'Top level of main()';
    return insertTarget.kind === 'elseBody' ? `else branch of ${lbl}` : `Inside ${lbl}`;
  }, [blocks, insertTarget]);

  return (
    <div className="space-y-3">
      {/* Top Palette Strip */}
      <div className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-medium text-[var(--text-primary)]">
            Block Palette — click or drag blocks to build C logic
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--accent)]">
              Target: {targetSummary}
            </span>
            {insertTarget.kind !== 'root' && (
              <button
                type="button"
                onClick={() => setInsertTarget({ kind: 'root' })}
                className="text-[11px] text-[var(--text-secondary)] hover:text-[var(--accent)] underline cursor-pointer"
              >
                Back to top level
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {activePalette.map((item) => {
            const st = blockStyleVars(item.block.kind);
            return (
              <button
                key={item.paletteId}
                type="button"
                draggable
                onDragStart={(e) => e.dataTransfer.setData('text/palette-id', item.paletteId)}
                onClick={() => handleAddPaletteItem(item)}
                style={{ backgroundColor: st.bg, borderColor: st.border }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border font-mono text-[11px] font-medium text-[var(--text-primary)] hover:opacity-90 cursor-grab active:cursor-grabbing"
              >
                <Plus className="w-3 h-3 text-[var(--text-muted)]" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Left Nested Block Canvas | Right Hardware Simulator + Live C */}
      <div className={compact ? 'space-y-3' : 'grid xl:grid-cols-[1fr_1.1fr] gap-4 items-start'}>
        {/* Left: Scratch-Style Nested Block Program */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const pid = e.dataTransfer.getData('text/palette-id');
            if (pid) handleDropPalette(pid, { kind: 'root' });
          }}
          className="rounded-md border border-[var(--border)] bg-[var(--bg-surface)] p-3 space-y-2 min-h-[180px]"
        >
          <div className="flex items-center justify-between gap-2 pb-1 border-b border-[var(--border)]">
            <span className="font-mono text-[11px] font-semibold text-[var(--text-secondary)]">
              int main(void) {'{'}
            </span>
            {blocks.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onChange([]);
                  setInsertTarget({ kind: 'root' });
                  setStepIdx(0);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--fail)] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Clear blocks
              </button>
            )}
          </div>

          {blocks.length === 0 ? (
            <div className="py-8 px-4 text-center text-xs text-[var(--text-muted)] border border-dashed border-[var(--border-strong)] rounded-md">
              Click any block above to start snapping your C program together. Use <strong>+ Inside</strong> on a{' '}
              <code className="inline-code">for</code>, <code className="inline-code">while</code>, or{' '}
              <code className="inline-code">if</code> block to nest steps inside it.
            </div>
          ) : (
            <div className="space-y-1.5">
              {blocks.map((blk, idx) => (
                <BlockItemView
                  key={blk.id}
                  block={blk}
                  index={idx}
                  siblingsCount={blocks.length}
                  canNestIntoPrev={idx > 0 && isContainerKind(blocks[idx - 1].kind)}
                  depth={0}
                  editable={editable}
                  activeBlockId={snap.activeBlockId}
                  insertTarget={insertTarget}
                  onSelectTarget={setInsertTarget}
                  onMove={(id, delta) => onChange(moveSiblingInTree(blocks, id, delta))}
                  onNest={(id) => onChange(nestIntoPreviousContainer(blocks, id))}
                  onUnnest={(id) => onChange(unnestFromParent(blocks, id))}
                  onRemove={(id) => {
                    onChange(removeFromTree(blocks, id));
                    if (insertTarget.kind !== 'root' && insertTarget.parentId === id) {
                      setInsertTarget({ kind: 'root' });
                    }
                  }}
                  onUpdate={(id, patch) =>
                    onChange(updateInTree(blocks, id, (b) => ({ ...b, ...patch })))
                  }
                  onDropPalette={handleDropPalette}
                />
              ))}
            </div>
          )}

          <div className="font-mono text-[11px] font-semibold text-[var(--text-muted)] pt-1">
            {'}'}
          </div>
        </div>

        {/* Right: Live Hardware RAM Board + Playback + Live C Code Preview */}
        <div className="space-y-3 min-w-0">
          {/* Hardware Playback Controls */}
          <div className="rounded-md border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="px-3 py-2 bg-[var(--bg-subtle)] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={stepIdx <= 0}
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-[11px] font-medium disabled:opacity-35 cursor-pointer"
                >
                  <SkipBack className="w-3 h-3" /> Back
                </button>
                <button
                  type="button"
                  disabled={stepIdx >= snapshots.length - 1}
                  onClick={() => setStepIdx((i) => Math.min(snapshots.length - 1, i + 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--accent)] text-white text-[11px] font-semibold disabled:opacity-35 cursor-pointer"
                >
                  Step <SkipForward className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  disabled={snapshots.length <= 1}
                  onClick={() => setStepIdx(snapshots.length - 1)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[11px] font-medium disabled:opacity-35 cursor-pointer"
                >
                  <Play className="w-3 h-3" /> Run All
                </button>
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx(0)}
                  className="px-2 py-1 rounded text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
                >
                  Reset
                </button>
              </div>
              <span className="font-mono tnum text-[11px] text-[var(--text-muted)]">
                Step {stepIdx} / {Math.max(0, snapshots.length - 1)}
              </span>
            </div>

            {/* Narration Strip */}
            <div className="px-3 py-2 border-b border-[var(--border)] bg-[var(--bg-canvas)] text-xs text-[var(--text-primary)]">
              {snap.narration}
            </div>

            {/* Editorial SVG Hardware Rack */}
            <div className="p-2.5 overflow-x-auto">
              <HardwareRackSvg snap={snap} />
            </div>

            {/* Output & Hardware Health Footer */}
            <div className="px-3 py-2 border-t border-[var(--border)] bg-[var(--bg-subtle)] flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="font-mono text-[var(--text-secondary)]">
                stdout:{' '}
                <strong className="text-[var(--text-primary)]">
                  {snap.stdout.length > 0 ? snap.stdout.join('  ') : '(none yet)'}
                </strong>
              </div>
              {snap.faults.length === 0 ? (
                <span className="inline-flex items-center gap-1 text-[var(--pass)] font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 0 faults · 0 leaks
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[var(--fail)] font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" /> {snap.faults.length} hardware fault(s)
                </span>
              )}
            </div>

            {snap.faults.length > 0 && (
              <div className="px-3 py-2 bg-[var(--fail-soft)] border-t border-[var(--fail)]/30 space-y-1 text-xs text-[var(--fail)]">
                {snap.faults.slice(0, 3).map((f, i) => (
                  <div key={i} className="font-medium">
                    • {f.message}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Generated C Code Preview (with Blur / Reveal toggle for Exercises & Labs) */}
          <div className="rounded-md border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="px-3 py-1.5 bg-[var(--bg-subtle)] border-b border-[var(--border)] flex items-center justify-between gap-2 text-[11px]">
              <span className="font-mono font-medium text-[var(--text-secondary)]">
                Equivalent C Code (live synced)
              </span>
              <button
                type="button"
                onClick={() => setCodeBlurred((v) => !v)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
              >
                {codeBlurred ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                {codeBlurred ? 'Reveal C Code' : 'Blur C Code'}
              </button>
            </div>
            <div className="relative">
              <pre
                className={`p-3 bg-[var(--code-bg)] font-mono text-[11.5px] leading-relaxed overflow-x-auto m-0 transition ${
                  codeBlurred ? 'blur-[6px] select-none pointer-events-none opacity-65' : ''
                }`}
              >
                {generated.lines.map((line, i) => {
                  const lineNo = i + 1;
                  const active = !codeBlurred && snap.activeCLine === lineNo;
                  return (
                    <div
                      key={i}
                      className={`px-1.5 -mx-1.5 rounded ${
                        active ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold' : ''
                      }`}
                    >
                      <span className="inline-block w-6 text-[var(--text-muted)] select-none tnum">
                        {lineNo}
                      </span>
                      {line}
                    </div>
                  );
                })}
              </pre>
              {codeBlurred && (
                <div className="absolute inset-0 flex items-center justify-center p-4">
                  <button
                    type="button"
                    onClick={() => setCodeBlurred(false)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] shadow-sm cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[var(--accent)]" />
                    Try typing C from your blocks first — or click to Reveal
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
