import React, { useState } from 'react';
import { CodeSyncedVisualizerShell, type CodeSyncedStep, type VizMiniTask } from './CodeSyncedVisualizerShell';
import { SVG_TOKENS, SvgArrowLabel, SvgMarkerDefs, buildOrthoPath } from './svgTheme';

type LayoutMode = 'flat' | 'ptr-ptr';

const FLAT_CODE = [
  'int m[3][4] = { {10,11,12,13},',
  '                {20,21,22,23},',
  '                {30,31,32,33} };',
  '/* Row-major offset: r * 4 + c */',
  'int val = m[1][2];  /* flat[1*4 + 2] = flat[6] = 22 */',
];

const PTR_CODE = [
  '/* Matrix *m: 3 rows x 4 cols on Heap */',
  'if (r < 0 || r >= m->rows || m->rows <= 1) return 0;',
  'free(m->a[1]);       /* 1. Free row 1 heap block FIRST! */',
  'memmove(&m->a[1], &m->a[2], 1 * sizeof(int *));',
  'm->a = realloc(m->a, 2 * sizeof(int *)); m->rows--;',
];

const MATRIX_VALS = [
  [10, 11, 12, 13],
  [20, 21, 22, 23],
  [30, 31, 32, 33],
];

export const ArrayMemoryViz: React.FC = () => {
  const [mode, setMode] = useState<LayoutMode>('flat');
  const [step, setStep] = useState(0);
  const [selectedCell, setSelectedCell] = useState<[number, number]>([0, 0]);
  const [foundCell12, setFoundCell12] = useState(false);
  const [completedRemoveRow, setCompletedRemoveRow] = useState(false);

  const flatSteps: CodeSyncedStep[] = [
    { activeLine: 1, narration: 'Row 0 (`10..13`) sits at flat offsets `0..3` (`base + 0..12` bytes).' },
    { activeLine: 2, narration: 'Row 1 (`20..23`) immediately follows at offsets `4..7` — zero gaps, one contiguous block.' },
    { activeLine: 3, narration: 'Row 2 (`30..33`) sits at offsets `8..11`. All 12 `int`s occupy 48 contiguous bytes.' },
    { activeLine: 5, narration: '`m[1][2]` jumps directly to `1 * 4 + 2 = 6` (`base + 24` bytes) → value **`22`**!' },
  ];

  const ptrSteps: CodeSyncedStep[] = [
    { activeLine: 1, narration: 'Dynamic `int **m->a` holds a spine of 3 pointers, each pointing to an **independent** heap row block.' },
    { activeLine: 2, narration: '**Validate bounds FIRST** (`rows > 1`, `0 <= r < rows`) before touching any heap pointer.' },
    { activeLine: 3, narration: '`free(m->a[1]);` releases Row 1’s heap block FIRST — never shift over `m->a[1]` before freeing it or Row 1 leaks!' },
    { activeLine: 4, narration: '`memmove` shifts pointer `m->a[2]` up into slot `m->a[1]` in $O(\text{rows})$ without copying the row’s numbers!' },
    { activeLine: 5, narration: '`realloc` shrinks the spine from 3 pointers to 2 pointers and decrements `m->rows` to `2`. Zero leaks!' },
  ];

  const handleModeChange = (next: LayoutMode) => {
    setMode(next);
    setStep(0);
  };

  const handleStep = (next: number) => {
    setStep(next);
    if (mode === 'flat' && next === 3) {
      setSelectedCell([1, 2]);
      setFoundCell12(true);
    }
    if (mode === 'ptr-ptr' && next === 4) {
      setCompletedRemoveRow(true);
    }
  };

  const handleCellClick = (r: number, c: number) => {
    setSelectedCell([r, c]);
    if (r === 1 && c === 2) setFoundCell12(true);
  };

  const tasks: VizMiniTask[] = [
    {
      id: 'viz-arr-flat12',
      prompt: 'In **Flat 2D Row-Major** mode, click cell `m[1][2]` (or step to line 5) to verify flat offset `1 * 4 + 2 = 6`.',
      completed: foundCell12,
    },
    {
      id: 'viz-arr-remove',
      prompt: 'Switch to **`int **` Heap & REMOVE** and step all the way to `realloc` to remove Row 1 with zero leaks.',
      completed: completedRemoveRow,
    },
  ];

  const selFlat = selectedCell[0] * 4 + selectedCell[1];

  return (
    <CodeSyncedVisualizerShell
      title="4. 2D Row-Major RAM vs Dynamic `int **` Heap Matrix"
      purpose="Contrasts fixed contiguous `int m[3][4]` arrays (one flat block) against VGU exam `int **m->a` matrices (pointer spine + independent heap rows) during in-place row deletion."
      whatToWatch="In **Flat** mode, click any `(r, c)` cell to see its exact 1D RAM offset `r * 4 + c`. In **`int **`** mode, watch Row 1 get freed BEFORE `memmove` shifts the row pointer up."
      codeTitle={mode === 'flat' ? 'Flat 2D Row-Major' : 'Mock Exam Part d · matrix_remove'}
      codeLines={mode === 'flat' ? FLAT_CODE : PTR_CODE}
      stepIndex={step}
      steps={mode === 'flat' ? flatSteps : ptrSteps}
      onStepChange={handleStep}
      onReset={() => {
        setStep(0);
        setSelectedCell([0, 0]);
      }}
      toolbarExtra={
        <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => handleModeChange('flat')}
            className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
              mode === 'flat' ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold' : 'text-[var(--text-secondary)]'
            }`}
          >
            Flat 2D Row-Major
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('ptr-ptr')}
            className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
              mode === 'ptr-ptr' ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold' : 'text-[var(--text-secondary)]'
            }`}
          >
            int ** Heap &amp; REMOVE
          </button>
        </div>
      }
      tasks={tasks}
    >
      {mode === 'flat' ? (
        <div className="w-full overflow-x-auto">
          <svg
            role="img"
            aria-labelledby="arr-flat-title arr-flat-desc"
            viewBox="0 0 640 256"
            className="w-full min-w-[560px] h-auto block"
          >
            <title id="arr-flat-title">2D Row-Major Flat Memory Mapping</title>
            <desc id="arr-flat-desc">
              3 by 4 logical grid mapped onto a 12-slot contiguous 1D RAM strip using offset r times 4 plus c.
            </desc>

            <text x={16} y={18} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} letterSpacing="0.08em" fill={SVG_TOKENS.soft}>
              LOGICAL 2D GRID m[3][4] — CLICK ANY CELL
            </text>

            {/* 3x4 Grid */}
            {MATRIX_VALS.map((row, r) =>
              row.map((val, c) => {
                const x = 16 + c * 68;
                const y = 32 + r * 40;
                const active = selectedCell[0] === r && selectedCell[1] === c;
                return (
                  <g key={`${r}-${c}`} onClick={() => handleCellClick(r, c)} style={{ cursor: 'pointer' }}>
                    <rect
                      x={x}
                      y={y}
                      width={60}
                      height={32}
                      rx={4}
                      fill={active ? SVG_TOKENS.accentTint : SVG_TOKENS.paper2}
                      stroke={active ? SVG_TOKENS.accent : SVG_TOKENS.ruleStrong}
                      strokeWidth={active ? 1.5 : 1}
                    />
                    <text
                      x={x + 30}
                      y={y + 20}
                      textAnchor="middle"
                      fontFamily={SVG_TOKENS.mono}
                      fontSize={12}
                      fontWeight={600}
                      fill={active ? SVG_TOKENS.accent : SVG_TOKENS.ink}
                    >
                      {val}
                    </text>
                  </g>
                );
              })
            )}

            {/* Formula Readout Box on Right */}
            <rect x={312} y={32} width={312} height={112} rx={6} fill={SVG_TOKENS.paper2} stroke={SVG_TOKENS.rule} />
            <text x={328} y={54} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} fill={SVG_TOKENS.soft}>
              SELECTED ELEMENT FORMULA
            </text>
            <text x={328} y={80} fontFamily={SVG_TOKENS.mono} fontSize={14} fontWeight={600} fill={SVG_TOKENS.accent}>
              m[{selectedCell[0]}][{selectedCell[1]}] = {MATRIX_VALS[selectedCell[0]][selectedCell[1]]}
            </text>
            <text x={328} y={104} fontFamily={SVG_TOKENS.mono} fontSize={11} fill={SVG_TOKENS.ink}>
              flat_idx = {selectedCell[0]} * 4 + {selectedCell[1]} = {selFlat}
            </text>
            <text x={328} y={126} fontFamily={SVG_TOKENS.mono} fontSize={10} fill={SVG_TOKENS.muted}>
              byte offset = +{selFlat * 4}B (contiguous L1 cache line)
            </text>

            {/* Flat 1D RAM Strip */}
            <text x={16} y={176} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} letterSpacing="0.08em" fill={SVG_TOKENS.soft}>
              ACTUAL PHYSICAL 1D RAM (12 CONTIGUOUS INTS = 48 BYTES)
            </text>

            {MATRIX_VALS.flat().map((val, flatIdx) => {
              const x = 16 + flatIdx * 50;
              const active = flatIdx === selFlat;
              const rowNum = Math.floor(flatIdx / 4);
              return (
                <g
                  key={flatIdx}
                  onClick={() => handleCellClick(rowNum, flatIdx % 4)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={x}
                    y={192}
                    width={46}
                    height={52}
                    rx={4}
                    fill={active ? SVG_TOKENS.accentTint : SVG_TOKENS.paper}
                    stroke={active ? SVG_TOKENS.accent : SVG_TOKENS.ruleStrong}
                    strokeWidth={active ? 1.5 : 1}
                  />
                  <text x={x + 23} y={206} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={8} fill={SVG_TOKENS.soft}>
                    [{flatIdx}]
                  </text>
                  <text
                    x={x + 23}
                    y={224}
                    textAnchor="middle"
                    fontFamily={SVG_TOKENS.mono}
                    fontSize={12}
                    fontWeight={600}
                    fill={active ? SVG_TOKENS.accent : SVG_TOKENS.ink}
                  >
                    {val}
                  </text>
                  <text x={x + 23} y={238} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={7.5} fill={SVG_TOKENS.muted}>
                    +{flatIdx * 4}B
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <svg
            role="img"
            aria-labelledby="arr-ptr-title arr-ptr-desc"
            viewBox="0 0 640 256"
            className="w-full min-w-[560px] h-auto block"
          >
            <title id="arr-ptr-title">Dynamic int** Matrix Spine and Row Removal</title>
            <desc id="arr-ptr-desc">
              Shows Matrix struct pointing to row spine m-&gt;a, and each spine slot pointing to an independent heap row block during safe row removal.
            </desc>
            <SvgMarkerDefs prefix="am" />

            <text x={16} y={18} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} letterSpacing="0.08em" fill={SVG_TOKENS.soft}>
              LAYER 1: STRUCT
            </text>
            <text x={176} y={18} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} letterSpacing="0.08em" fill={SVG_TOKENS.soft}>
              LAYER 2: ROW SPINE (int **)
            </text>
            <text x={388} y={18} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} letterSpacing="0.08em" fill={SVG_TOKENS.soft}>
              LAYER 3: INDEPENDENT HEAP ROWS
            </text>

            {/* Orthogonal Connectors BEFORE boxes */}
            {/* m -> spine */}
            <path
              d={buildOrthoPath([[136, 92], [176, 92]])}
              fill="none"
              stroke={SVG_TOKENS.muted}
              strokeWidth={1.2}
              markerEnd="url(#am-arrow)"
            />

            {/* Spine[0] -> Row 0 */}
            <path
              d={buildOrthoPath([[320, 64], [388, 64]])}
              fill="none"
              stroke={SVG_TOKENS.muted}
              strokeWidth={1.2}
              markerEnd="url(#am-arrow)"
            />

            {/* Spine[1] -> Row 1 (before memmove) OR Row 2 (after memmove) */}
            {step < 3 ? (
              <path
                d={buildOrthoPath([[320, 124], [388, 124]])}
                fill="none"
                stroke={step === 2 ? SVG_TOKENS.fail : SVG_TOKENS.muted}
                strokeWidth={step === 2 ? 1.5 : 1.2}
                strokeDasharray={step === 2 ? '4 3' : undefined}
                markerEnd={step === 2 ? 'url(#am-arrow-fail)' : 'url(#am-arrow)'}
              />
            ) : (
              <g>
                <path
                  d={buildOrthoPath([[320, 124], [356, 124], [356, 184], [388, 184]])}
                  fill="none"
                  stroke={SVG_TOKENS.accent}
                  strokeWidth={1.5}
                  markerEnd="url(#am-arrow-accent)"
                />
                <SvgArrowLabel x={356} y={154} text="shifted" accent />
              </g>
            )}

            {/* Spine[2] -> Row 2 (only before shrink) */}
            {step < 3 && (
              <path
                d={buildOrthoPath([[320, 184], [388, 184]])}
                fill="none"
                stroke={SVG_TOKENS.muted}
                strokeWidth={1.2}
                markerEnd="url(#am-arrow)"
              />
            )}

            {/* Layer 1: Matrix struct */}
            <rect x={16} y={48} width={120} height={88} rx={6} fill={SVG_TOKENS.paper} stroke={SVG_TOKENS.ink} />
            <text x={28} y={68} fontFamily={SVG_TOKENS.sans} fontSize={12} fontWeight={600} fill={SVG_TOKENS.ink}>
              Matrix *m
            </text>
            <text x={28} y={88} fontFamily={SVG_TOKENS.mono} fontSize={10} fill={step === 4 ? SVG_TOKENS.accent : SVG_TOKENS.muted}>
              rows = {step >= 4 ? 2 : 3}
            </text>
            <text x={28} y={104} fontFamily={SVG_TOKENS.mono} fontSize={10} fill={SVG_TOKENS.muted}>
              cols = 4
            </text>
            <text x={28} y={120} fontFamily={SVG_TOKENS.mono} fontSize={10} fill={SVG_TOKENS.muted}>
              a = 0x55a010
            </text>

            {/* Layer 2: Spine slots */}
            {[
              { idx: 0, y: 40, addr: '0x55a100', active: false, removed: false },
              {
                idx: 1,
                y: 100,
                addr: step >= 3 ? '0x55a300' : '0x55a200',
                active: step === 2 || step === 3,
                removed: false,
              },
              { idx: 2, y: 160, addr: '0x55a300', active: false, removed: step >= 4 },
            ].map((slot) => (
              <g key={slot.idx}>
                <rect x={176} y={slot.y} width={144} height={48} rx={6} fill={SVG_TOKENS.paper} />
                <rect
                  x={176}
                  y={slot.y}
                  width={144}
                  height={48}
                  rx={6}
                  fill={slot.active ? SVG_TOKENS.accentTint : SVG_TOKENS.paper2}
                  stroke={slot.removed ? SVG_TOKENS.rule : slot.active ? SVG_TOKENS.accent : SVG_TOKENS.ink}
                  strokeWidth={slot.active ? 1.5 : 1}
                  strokeDasharray={slot.removed ? '4 3' : undefined}
                />
                <text x={188} y={slot.y + 18} fontFamily={SVG_TOKENS.mono} fontSize={9.5} fontWeight={600} fill={slot.removed ? SVG_TOKENS.soft : SVG_TOKENS.ink}>
                  m-&gt;a[{slot.idx}] {slot.removed ? '(shrunk)' : ''}
                </text>
                <text x={188} y={slot.y + 36} fontFamily={SVG_TOKENS.mono} fontSize={9.5} fill={SVG_TOKENS.muted}>
                  {slot.removed ? 'released by realloc' : slot.addr}
                </text>
              </g>
            ))}

            {/* Layer 3: Heap Row Blocks */}
            {[
              { r: 0, y: 40, addr: '0x55a100', vals: '10  11  12  13', freed: false },
              { r: 1, y: 100, addr: '0x55a200', vals: '20  21  22  23', freed: step >= 2 },
              { r: 2, y: 160, addr: '0x55a300', vals: '30  31  32  33', freed: false },
            ].map((row) => (
              <g key={row.r}>
                <rect x={388} y={row.y} width={232} height={48} rx={6} fill={SVG_TOKENS.paper} />
                <rect
                  x={388}
                  y={row.y}
                  width={232}
                  height={48}
                  rx={6}
                  fill={row.freed ? SVG_TOKENS.failTint : SVG_TOKENS.paper}
                  stroke={row.freed ? SVG_TOKENS.fail : SVG_TOKENS.ink}
                  strokeDasharray={row.freed ? '4 3' : undefined}
                />
                <text x={400} y={row.y + 18} fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={row.freed ? SVG_TOKENS.fail : SVG_TOKENS.soft}>
                  {row.freed ? `FREED (${row.addr}) — 0 bytes leaked` : `Row block @ ${row.addr}`}
                </text>
                <text x={400} y={row.y + 36} fontFamily={SVG_TOKENS.mono} fontSize={12} fontWeight={600} fill={row.freed ? SVG_TOKENS.muted : SVG_TOKENS.ink}>
                  {row.freed ? 'free(m->a[1]) completed' : `[ ${row.vals} ]`}
                </text>
              </g>
            ))}

            <text x={16} y={240} fontFamily={SVG_TOKENS.mono} fontSize={9} fill={SVG_TOKENS.soft}>
              TEARDOWN ORDER: 1. free(m-&gt;a[i]) for each row  →  2. free(m-&gt;a) spine  →  3. free(m)
            </text>
          </svg>
        </div>
      )}
    </CodeSyncedVisualizerShell>
  );
};
