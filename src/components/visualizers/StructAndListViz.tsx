import React, { useMemo, useState } from 'react';
import { CodeSyncedVisualizerShell, type CodeSyncedStep, type VizMiniTask } from './CodeSyncedVisualizerShell';
import { SVG_TOKENS, SvgArrowLabel, SvgMarkerDefs, buildOrthoPath } from './svgTheme';

type StructTab = 'padding' | 'node-pp' | 'bst-free';

interface StructField {
  id: string;
  name: string;
  type: string;
  size: number;
  align: number;
}

const INITIAL_FIELDS: StructField[] = [
  { id: 'a', name: 'a', type: 'char', size: 1, align: 1 },
  { id: 'b', name: 'b', type: 'double', size: 8, align: 8 },
  { id: 'c', name: 'c', type: 'char', size: 1, align: 1 },
];

function computeStructLayout(fields: StructField[]) {
  let offset = 0;
  let maxAlign = 1;
  const cells: { byte: number; kind: 'field' | 'pad'; label: string; fieldId?: string }[] = [];

  for (const f of fields) {
    maxAlign = Math.max(maxAlign, f.align);
    while (offset % f.align !== 0) {
      cells.push({ byte: offset, kind: 'pad', label: 'PAD' });
      offset++;
    }
    for (let k = 0; k < f.size; k++) {
      cells.push({ byte: offset, kind: 'field', label: k === 0 ? `${f.name}` : '', fieldId: f.id });
      offset++;
    }
  }
  while (offset % maxAlign !== 0) {
    cells.push({ byte: offset, kind: 'pad', label: 'PAD' });
    offset++;
  }
  const padCount = cells.filter((c) => c.kind === 'pad').length;
  return { totalBytes: offset, padCount, cells };
}

const NODE_PP_CODE = [
  '/* Remove head node (10) from 10 -> 20 -> 30 */',
  'Node **pp = &head;          /* pp points at head box */',
  '/* (*pp)->val == 10 matches immediately! */',
  'Node *victim = *pp;         /* save 10 before unlink */',
  '*pp = victim->next;         /* head now points to 20! */',
  'free(victim);               /* 10 freed, zero leaks */',
];

const BST_CODE = [
  'void bst_free(TreeNode *r) {',
  '    if (!r) return;',
  '    bst_free(r->left);   /* 1. free left child (5) */',
  '    bst_free(r->right);  /* 2. free right child (15) */',
  '    free(r);             /* 3. free root (10) LAST! */',
  '}',
];

export const StructAndListViz: React.FC = () => {
  const [tab, setTab] = useState<StructTab>('padding');
  const [fields, setFields] = useState<StructField[]>(INITIAL_FIELDS);
  const [step, setStep] = useState(0);
  const [packedTo16, setPackedTo16] = useState(false);
  const [didNodePpDelete, setDidNodePpDelete] = useState(false);
  const [didBstPostFree, setDidBstPostFree] = useState(false);

  const layout = useMemo(() => computeStructLayout(fields), [fields]);

  const moveField = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= fields.length) return;
    const next = [...fields];
    const tmp = next[idx];
    next[idx] = next[target];
    next[target] = tmp;
    setFields(next);
    const nextLayout = computeStructLayout(next);
    if (nextLayout.totalBytes === 16) setPackedTo16(true);
  };

  const paddingCode = useMemo(
    () => [
      'struct Record {',
      ...fields.map((f) => `    ${f.type.padEnd(7)} ${f.name}; /* ${f.size}B, align ${f.align} */`),
      `}; /* sizeof = ${layout.totalBytes} bytes (${layout.padCount}B padding) */`,
    ],
    [fields, layout]
  );

  const paddingSteps: CodeSyncedStep[] = [
    {
      activeLine: 5,
      narration:
        layout.totalBytes === 16
          ? '**Optimal packing achieved (`16` bytes)!** Grouping `double b` beside the two `char`s eliminated 8 bytes of alignment waste.'
          : `Currently **\`${layout.totalBytes}\` bytes** (\`${layout.padCount}\` wasted padding bytes). Use the **Reorder buttons** on the right to move \`double b\` first (or last) and shrink \`sizeof\` from \`24B\` down to \`16B\`!`,
    },
  ];

  const nodePpSteps: CodeSyncedStep[] = [
    { activeLine: 2, narration: '`Node **pp = &head;` aims `pp` directly at the `head` pointer variable itself (`*pp` is `Node(10)`).' },
    { activeLine: 4, narration: '`Node *victim = *pp;` saves `Node(10)`’s heap address so we can `free` it after rewiring.' },
    { activeLine: 5, narration: '`*pp = victim->next;` overwrites `head` directly with `Node(20)` — **zero `if (head)` special case needed!**' },
    { activeLine: 6, narration: '`free(victim);` releases `Node(10)` safely. The list is now `head → 20 → 30 → NULL`.' },
  ];

  const bstSteps: CodeSyncedStep[] = [
    { activeLine: 1, narration: 'Start at root `10`. Both `10->left` (`5`) and `10->right` (`15`) are live on the heap.' },
    { activeLine: 3, narration: '**Step 1 (Left)**: `bst_free(10->left)` visits and frees leaf `5`. Notice `10` is STILL alive so we can still read `10->right`!' },
    { activeLine: 4, narration: '**Step 2 (Right)**: `bst_free(10->right)` visits and frees leaf `15`.' },
    { activeLine: 5, narration: '**Step 3 (Self LAST)**: Now that both children are freed, `free(10)` finishes cleanly with zero Use-After-Free!' },
  ];

  const handleTab = (next: StructTab) => {
    setTab(next);
    setStep(0);
  };

  const handleStep = (next: number) => {
    setStep(next);
    if (tab === 'node-pp' && next === 3) setDidNodePpDelete(true);
    if (tab === 'bst-free' && next === 3) setDidBstPostFree(true);
  };

  const tasks: VizMiniTask[] = [
    {
      id: 'viz-struct-pack16',
      prompt: 'In **Struct Padding**, reorder `{char a; double b; char c;}` to cut `sizeof` from `24B` down to **`16B`**.',
      completed: packedTo16,
    },
    {
      id: 'viz-struct-nodepp',
      prompt: 'In `Node **` **Delete**, step through removing head `10` and watch `*pp` update `head` directly.',
      completed: didNodePpDelete,
    },
    {
      id: 'viz-struct-bst',
      prompt: 'In **BST Post-Order**, step `bst_free` through `5 → 15 → 10` so `root` is freed last.',
      completed: didBstPostFree,
    },
  ];

  return (
    <CodeSyncedVisualizerShell
      title="5. Struct Alignment Padding, `Node **` Lists & BST Post-Order Free"
      purpose="Demonstrates how CPU alignment inserts hidden padding bytes inside structs, why `Node **pp` deletes head nodes with zero special cases, and why trees must be freed post-order."
      whatToWatch="Switch between the three tabs above: reorder fields in **Struct Padding** to watch padding cells disappear, then step the pointer rewires in `Node **` and **BST**."
      codeTitle={
        tab === 'padding'
          ? 'Struct Alignment Layout'
          : tab === 'node-pp'
            ? 'Double-Pointer Deletion'
            : 'Post-Order Tree Free'
      }
      codeLines={tab === 'padding' ? paddingCode : tab === 'node-pp' ? NODE_PP_CODE : BST_CODE}
      stepIndex={tab === 'padding' ? 0 : step}
      steps={tab === 'padding' ? paddingSteps : tab === 'node-pp' ? nodePpSteps : bstSteps}
      onStepChange={handleStep}
      onReset={() => {
        setFields(INITIAL_FIELDS);
        setStep(0);
      }}
      toolbarExtra={
        <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5 text-xs">
          {(
            [
              ['padding', 'Struct Padding'],
              ['node-pp', 'Node ** Delete'],
              ['bst-free', 'BST Post-Order'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => handleTab(id)}
              className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                tab === id ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold' : 'text-[var(--text-secondary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      }
      tasks={tasks}
    >
      {tab === 'padding' && (
        <div className="space-y-4 w-full">
          {/* Interactive Reorder Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[var(--text-secondary)] font-medium">Reorder struct fields to minimize padding:</span>
            <div className="flex flex-wrap gap-1.5">
              {fields.map((f, idx) => (
                <div
                  key={f.id}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] font-mono text-[11px]"
                >
                  <span>{f.type} {f.name}</span>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveField(idx, -1)}
                    aria-label={`Move ${f.name} left`}
                    className="px-1 rounded hover:bg-[var(--bg-surface)] disabled:opacity-30 cursor-pointer"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    disabled={idx === fields.length - 1}
                    onClick={() => moveField(idx, 1)}
                    aria-label={`Move ${f.name} right`}
                    className="px-1 rounded hover:bg-[var(--bg-surface)] disabled:opacity-30 cursor-pointer"
                  >
                    →
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              role="img"
              aria-labelledby="pad-title pad-desc"
              viewBox="0 0 600 212"
              className="w-full min-w-[520px] h-auto block"
            >
              <title id="pad-title">Struct Byte Alignment and Padding Diagram</title>
              <desc id="pad-desc">
                Shows 8-byte CPU memory rows filled with struct fields and shaded padding bytes based on field order.
              </desc>

              <text x={16} y={18} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} letterSpacing="0.08em" fill={SVG_TOKENS.soft}>
                8-BYTE ALIGNED MEMORY LANES — TOTAL: {layout.totalBytes}B ({layout.padCount}B WASTED PADDING)
              </text>

              {Array.from({ length: Math.ceil(layout.totalBytes / 8) }, (_, rowIdx) => {
                const y = 34 + rowIdx * 54;
                return (
                  <g key={rowIdx}>
                    <text x={16} y={y + 26} fontFamily={SVG_TOKENS.mono} fontSize={9} fill={SVG_TOKENS.soft}>
                      +{rowIdx * 8}B
                    </text>
                    {Array.from({ length: 8 }, (_, colIdx) => {
                      const byteIdx = rowIdx * 8 + colIdx;
                      const cell = layout.cells[byteIdx];
                      const x = 56 + colIdx * 66;
                      if (!cell) return null;
                      const isPad = cell.kind === 'pad';
                      const isDouble = cell.fieldId === 'b';
                      return (
                        <g key={byteIdx}>
                          <rect
                            x={x}
                            y={y}
                            width={60}
                            height={42}
                            rx={4}
                            fill={
                              isPad
                                ? SVG_TOKENS.paper
                                : isDouble
                                  ? SVG_TOKENS.accentTint
                                  : SVG_TOKENS.paper2
                            }
                            stroke={
                              isPad
                                ? SVG_TOKENS.ruleStrong
                                : isDouble
                                  ? SVG_TOKENS.accent
                                  : SVG_TOKENS.ink
                            }
                            strokeDasharray={isPad ? '3 3' : undefined}
                          />
                          <text x={x + 30} y={y + 14} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={8} fill={SVG_TOKENS.soft}>
                            B{byteIdx}
                          </text>
                          <text
                            x={x + 30}
                            y={y + 30}
                            textAnchor="middle"
                            fontFamily={SVG_TOKENS.mono}
                            fontSize={10}
                            fontWeight={600}
                            fill={isPad ? SVG_TOKENS.soft : isDouble ? SVG_TOKENS.accent : SVG_TOKENS.ink}
                          >
                            {isPad ? 'PAD' : cell.fieldId}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {tab === 'node-pp' && (
        <div className="w-full overflow-x-auto">
          <svg
            role="img"
            aria-labelledby="nodepp-title nodepp-desc"
            viewBox="0 0 640 220"
            className="w-full min-w-[560px] h-auto block"
          >
            <title id="nodepp-title">Node** Double-Pointer Head Deletion Schematic</title>
            <desc id="nodepp-desc">
              Shows pp pointing to head, rewiring head directly past victim node 10 to node 20, then freeing node 10.
            </desc>
            <SvgMarkerDefs prefix="np" />

            <text x={16} y={18} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} letterSpacing="0.08em" fill={SVG_TOKENS.soft}>
              DOUBLE-POINTER DELETION — ZERO SPECIAL CASE FOR HEAD
            </text>

            {/* Orthogonal Arrows BEFORE boxes */}
            {/* pp -> head */}
            <path
              d={buildOrthoPath([[80, 148], [80, 108]])}
              fill="none"
              stroke={SVG_TOKENS.accent}
              strokeWidth={1.5}
              markerEnd="url(#np-arrow-accent)"
            />
            <SvgArrowLabel x={80} y={128} text="pp=&head" accent />

            {/* head -> Node 10 (steps 0..1) OR head -> Node 20 (steps 2..3) */}
            {step < 2 ? (
              <path
                d={buildOrthoPath([[136, 76], [192, 76]])}
                fill="none"
                stroke={SVG_TOKENS.ink}
                strokeWidth={1.3}
                markerEnd="url(#np-arrow)"
              />
            ) : (
              <g>
                <path
                  d={buildOrthoPath([[136, 64], [164, 64], [164, 36], [388, 36], [388, 52]])}
                  fill="none"
                  stroke={SVG_TOKENS.accent}
                  strokeWidth={1.6}
                  markerEnd="url(#np-arrow-accent)"
                />
                <SvgArrowLabel x={276} y={36} text="*pp = victim->next" accent />
              </g>
            )}

            {/* Node 10 -> Node 20 */}
            {step < 3 && (
              <path
                d={buildOrthoPath([[296, 76], [344, 76]])}
                fill="none"
                stroke={step === 2 ? SVG_TOKENS.ruleStrong : SVG_TOKENS.muted}
                strokeWidth={1.2}
                strokeDasharray={step === 2 ? '4 3' : undefined}
                markerEnd="url(#np-arrow)"
              />
            )}

            {/* Node 20 -> Node 30 */}
            <path
              d={buildOrthoPath([[448, 76], [496, 76]])}
              fill="none"
              stroke={SVG_TOKENS.muted}
              strokeWidth={1.2}
              markerEnd="url(#np-arrow)"
            />

            {/* head box */}
            <rect x={24} y={52} width={112} height={52} rx={6} fill={SVG_TOKENS.paper} />
            <rect
              x={24}
              y={52}
              width={112}
              height={52}
              rx={6}
              fill={step === 2 ? SVG_TOKENS.accentTint : SVG_TOKENS.paper2}
              stroke={step === 2 ? SVG_TOKENS.accent : SVG_TOKENS.ink}
              strokeWidth={step === 2 ? 1.5 : 1}
            />
            <text x={80} y={72} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={9.5} fontWeight={600} fill={SVG_TOKENS.ink}>
              Node *head
            </text>
            <text x={80} y={92} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={9} fill={SVG_TOKENS.muted}>
              {step < 2 ? '-> Node(10)' : '-> Node(20)'}
            </text>

            {/* pp box */}
            <rect x={24} y={148} width={112} height={48} rx={6} fill={SVG_TOKENS.accentTint} stroke={SVG_TOKENS.accent} strokeWidth={1.3} />
            <text x={80} y={168} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={9.5} fontWeight={600} fill={SVG_TOKENS.accent}>
              Node **pp
            </text>
            <text x={80} y={184} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.ink}>
              holds &amp;head
            </text>

            {/* Node 10 (victim) */}
            <g>
              <rect x={192} y={52} width={104} height={52} rx={6} fill={SVG_TOKENS.paper} />
              <rect
                x={192}
                y={52}
                width={104}
                height={52}
                rx={6}
                fill={step >= 1 ? SVG_TOKENS.failTint : SVG_TOKENS.paper}
                stroke={step >= 1 ? SVG_TOKENS.fail : SVG_TOKENS.ink}
                strokeDasharray={step === 3 ? '4 3' : undefined}
              />
              <text x={244} y={72} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={13} fontWeight={600} fill={step === 3 ? SVG_TOKENS.fail : SVG_TOKENS.ink}>
                {step === 3 ? 'FREED' : '10'}
              </text>
              <text x={244} y={92} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={step >= 1 ? SVG_TOKENS.fail : SVG_TOKENS.soft}>
                {step === 0 ? 'head node' : step < 3 ? 'victim' : 'free(victim)'}
              </text>
            </g>

            {/* Node 20 */}
            <rect x={344} y={52} width={104} height={52} rx={6} fill={step >= 2 ? SVG_TOKENS.passTint : SVG_TOKENS.paper} stroke={step >= 2 ? SVG_TOKENS.pass : SVG_TOKENS.ink} />
            <text x={396} y={72} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={13} fontWeight={600} fill={SVG_TOKENS.ink}>
              20
            </text>
            <text x={396} y={92} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.soft}>
              {step >= 2 ? 'new head' : 'next'}
            </text>

            {/* Node 30 */}
            <rect x={496} y={52} width={104} height={52} rx={6} fill={SVG_TOKENS.paper} stroke={SVG_TOKENS.ink} />
            <text x={548} y={72} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={13} fontWeight={600} fill={SVG_TOKENS.ink}>
              30
            </text>
            <text x={548} y={92} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.soft}>
              next: NULL
            </text>
          </svg>
        </div>
      )}

      {tab === 'bst-free' && (
        <div className="w-full overflow-x-auto">
          <svg
            role="img"
            aria-labelledby="bst-title bst-desc"
            viewBox="0 0 560 220"
            className="w-full min-w-[480px] h-auto block"
          >
            <title id="bst-title">Post-Order BST Deallocation Schematic</title>
            <desc id="bst-desc">
              Binary search tree with root 10 and children 5 and 15 freed in strict post-order: 5 first, 15 second, 10 last.
            </desc>
            <SvgMarkerDefs prefix="bt" />

            <text x={16} y={18} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} letterSpacing="0.08em" fill={SVG_TOKENS.soft}>
              POST-ORDER DEALLOCATION: FREE CHILDREN BEFORE PARENT (ZERO UAF)
            </text>

            {/* Orthogonal Tree Edges BEFORE nodes */}
            <path
              d={buildOrthoPath([[280, 96], [280, 116], [156, 116], [156, 136]])}
              fill="none"
              stroke={step === 1 ? SVG_TOKENS.accent : SVG_TOKENS.muted}
              strokeWidth={step === 1 ? 1.5 : 1.2}
              markerEnd={step === 1 ? 'url(#bt-arrow-accent)' : 'url(#bt-arrow)'}
            />
            <path
              d={buildOrthoPath([[280, 96], [280, 116], [404, 116], [404, 136]])}
              fill="none"
              stroke={step === 2 ? SVG_TOKENS.accent : SVG_TOKENS.muted}
              strokeWidth={step === 2 ? 1.5 : 1.2}
              markerEnd={step === 2 ? 'url(#bt-arrow-accent)' : 'url(#bt-arrow)'}
            />

            {/* Root 10 */}
            <g>
              <rect x={216} y={40} width={128} height={56} rx={6} fill={SVG_TOKENS.paper} />
              <rect
                x={216}
                y={40}
                width={128}
                height={56}
                rx={6}
                fill={step === 3 ? SVG_TOKENS.passTint : SVG_TOKENS.paper}
                stroke={step === 3 ? SVG_TOKENS.pass : SVG_TOKENS.ink}
                strokeDasharray={step === 3 ? '4 3' : undefined}
              />
              <text x={280} y={64} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={14} fontWeight={600} fill={SVG_TOKENS.ink}>
                {step === 3 ? '10 (FREED #3)' : 'Root: 10'}
              </text>
              <text x={280} y={82} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.soft}>
                {step < 3 ? 'kept alive for links' : 'freed LAST!'}
              </text>
            </g>

            {/* Left Child 5 */}
            <g>
              <rect x={92} y={136} width={128} height={56} rx={6} fill={SVG_TOKENS.paper} />
              <rect
                x={92}
                y={136}
                width={128}
                height={56}
                rx={6}
                fill={step >= 1 ? SVG_TOKENS.accentTint : SVG_TOKENS.paper}
                stroke={step >= 1 ? SVG_TOKENS.accent : SVG_TOKENS.ink}
                strokeDasharray={step >= 1 ? '4 3' : undefined}
              />
              <text x={156} y={160} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={14} fontWeight={600} fill={SVG_TOKENS.ink}>
                {step >= 1 ? '5 (FREED #1)' : 'Left: 5'}
              </text>
              <text x={156} y={178} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.soft}>
                {step >= 1 ? 'free(5) done' : 'leaf node'}
              </text>
            </g>

            {/* Right Child 15 */}
            <g>
              <rect x={340} y={136} width={128} height={56} rx={6} fill={SVG_TOKENS.paper} />
              <rect
                x={340}
                y={136}
                width={128}
                height={56}
                rx={6}
                fill={step >= 2 ? SVG_TOKENS.accentTint : SVG_TOKENS.paper}
                stroke={step >= 2 ? SVG_TOKENS.accent : SVG_TOKENS.ink}
                strokeDasharray={step >= 2 ? '4 3' : undefined}
              />
              <text x={404} y={160} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={14} fontWeight={600} fill={SVG_TOKENS.ink}>
                {step >= 2 ? '15 (FREED #2)' : 'Right: 15'}
              </text>
              <text x={404} y={178} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.soft}>
                {step >= 2 ? 'free(15) done' : 'leaf node'}
              </text>
            </g>
          </svg>
        </div>
      )}
    </CodeSyncedVisualizerShell>
  );
};
