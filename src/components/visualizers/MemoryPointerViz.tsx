import React, { useState } from 'react';
import { CodeSyncedVisualizerShell, type CodeSyncedStep, type VizMiniTask } from './CodeSyncedVisualizerShell';
import { SVG_TOKENS, SvgArrowLabel, SvgMarkerDefs, buildOrthoPath } from './svgTheme';

const CODE_LINES = [
  'int a[4] = {10, 20, 30, 40};',
  'int *p = a;         /* &a[0] */',
  'int v1 = *(p++);    /* 10, p->a[1] */',
  'int v2 = *(++p);    /* p->a[2], 30 */',
  'int v3 = (*p)++;    /* a[2]=31 */',
  'int *h = malloc(sizeof(*h));',
  'free(h);            /* DANGLING! */',
  'h = NULL;           /* safe */',
];

interface MemSnapshot {
  arr: number[];
  pIdx: number;
  v1: string;
  v2: string;
  v3: string;
  heapState: 'none' | 'alive' | 'dangling' | 'null';
}

const SNAPSHOTS: MemSnapshot[] = [
  { arr: [10, 20, 30, 40], pIdx: 0, v1: '—', v2: '—', v3: '—', heapState: 'none' },
  { arr: [10, 20, 30, 40], pIdx: 0, v1: '—', v2: '—', v3: '—', heapState: 'none' },
  { arr: [10, 20, 30, 40], pIdx: 1, v1: '10', v2: '—', v3: '—', heapState: 'none' },
  { arr: [10, 20, 30, 40], pIdx: 2, v1: '10', v2: '30', v3: '—', heapState: 'none' },
  { arr: [10, 20, 31, 40], pIdx: 2, v1: '10', v2: '30', v3: '30', heapState: 'none' },
  { arr: [10, 20, 31, 40], pIdx: 2, v1: '10', v2: '30', v3: '30', heapState: 'alive' },
  { arr: [10, 20, 31, 40], pIdx: 2, v1: '10', v2: '30', v3: '30', heapState: 'dangling' },
  { arr: [10, 20, 31, 40], pIdx: 2, v1: '10', v2: '30', v3: '30', heapState: 'null' },
];

export const MemoryPointerViz: React.FC = () => {
  const [step, setStep] = useState(1);
  const [sawValInc, setSawValInc] = useState(false);
  const [sawDangling, setSawDangling] = useState(false);
  const [sawNullSafe, setSawNullSafe] = useState(false);

  const snap = SNAPSHOTS[step] ?? SNAPSHOTS[0];
  const baseAddr = 0x7ffd1000;
  const heapAddr = 0x55a04200;

  const handleStep = (next: number) => {
    setStep(next);
    if (next === 4) setSawValInc(true);
    if (next === 6) setSawDangling(true);
    if (next === 7) setSawNullSafe(true);
  };

  const steps: CodeSyncedStep[] = [
    { activeLine: 1, narration: 'Allocates 4 contiguous `int` boxes on the Stack (`16` bytes: `0x7ffd1000`..`0x7ffd100c`).' },
    { activeLine: 2, narration: '`int *p = a;` stores `0x7ffd1000` (`&a[0]`) inside pointer box `p`.' },
    { activeLine: 3, narration: '**`*(p++)`**: reads `10` from `a[0]` FIRST (`v1 = 10`), THEN advances `p` by `+4` bytes to `&a[1]` (`0x7ffd1004`).' },
    { activeLine: 4, narration: '**`*(++p)`**: advances `p` FIRST to `&a[2]` (`0x7ffd1008`, skipping `20`), THEN reads `30` (`v2 = 30`).' },
    { activeLine: 5, narration: '**`(*p)++`**: increments the **value** inside `a[2]` (`30 → 31`, `v3 = 30`). Notice `p`’s address does **NOT** move!' },
    { activeLine: 6, narration: '`malloc` reserves 4 bytes on the **Heap** at `0x55a04200`; `h` on the Stack stores that heap address and writes `42`.' },
    { activeLine: 7, narration: '`free(h);` returns `0x55a04200` to the OS, **but `h` still holds `0x55a04200`** — a **Dangling Pointer**! Reading `*h` now is Use-After-Free.' },
    { activeLine: 8, narration: '`h = NULL;` zeroes out `h` (`0x0`). Any accidental `free(h)` or `if (h != NULL)` check is now 100% safe.' },
  ];

  const tasks: VizMiniTask[] = [
    {
      id: 'viz-mem-valinc',
      prompt: 'Step to line 5 (`(*p)++`) and verify `a[2]` becomes `31` while `p` stays fixed at `0x7ffd1008`.',
      completed: sawValInc,
    },
    {
      id: 'viz-mem-dangling',
      prompt: 'Step to line 7 (`free(h)`) to see why `h` becomes a **Dangling Pointer**.',
      completed: sawDangling,
    },
    {
      id: 'viz-mem-null',
      prompt: 'Step to line 8 (`h = NULL`) to safely neutralize the dangling pointer.',
      completed: sawNullSafe,
    },
  ];

  // Pointer p arrow destination center X on the 4-cell array
  const targetCellX = 48 + snap.pIdx * 84 + 36; // cell starts at 48, width 72, gap 12

  return (
    <CodeSyncedVisualizerShell
      title="3. Stack vs Heap & Pointer Arithmetic Machine"
      purpose="Maps every C pointer operator (`*(p++)`, `*(++p)`, `(*p)++`) and heap event (`malloc`, `free`, `NULL`) directly to hex addresses in Stack and Heap RAM."
      whatToWatch="Watch the terracotta pointer arrow from `p` jump `+4` bytes per `int` step, stay motionless on `(*p)++`, and watch `h` turn red (Dangling) between `free(h)` and `h = NULL`."
      codeTitle="Pointers & Heap Lifecycle"
      codeLines={CODE_LINES}
      stepIndex={step}
      steps={steps}
      onStepChange={handleStep}
      onReset={() => setStep(1)}
      tasks={tasks}
    >
      <div className="w-full overflow-x-auto">
        <svg
          role="img"
          aria-labelledby="mem-viz-title mem-viz-desc"
          viewBox="0 0 640 272"
          className="w-full min-w-[560px] h-auto block"
        >
          <title id="mem-viz-title">Stack and Heap Pointer Arithmetic Diagram</title>
          <desc id="mem-viz-desc">
            Shows stack array a[0..3], pointer p stepping across cells by 4 bytes, and heap pointer h transitioning through allocated, dangling, and NULL states.
          </desc>
          <SvgMarkerDefs prefix="mp" />

          {/* Region Containers (4px grid) */}
          <rect x={16} y={16} width={384} height={240} rx={8} fill={SVG_TOKENS.paper2} stroke={SVG_TOKENS.rule} />
          <text x={28} y={36} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} letterSpacing="0.08em" fill={SVG_TOKENS.soft}>
            STACK FRAME (main) — auto-freed on return
          </text>

          <rect x={420} y={16} width={204} height={240} rx={8} fill={SVG_TOKENS.paper2} stroke={SVG_TOKENS.rule} />
          <text x={432} y={36} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} letterSpacing="0.08em" fill={SVG_TOKENS.soft}>
            HEAP — manual malloc / free
          </text>

          {/* Orthogonal Arrow: p -> a[pIdx] (drawn BEFORE node boxes) */}
          {step >= 1 && (
            <g>
              <path
                d={buildOrthoPath([
                  [120, 176],
                  [120, 148],
                  [targetCellX, 148],
                  [targetCellX, 128],
                ])}
                fill="none"
                stroke={SVG_TOKENS.accent}
                strokeWidth={1.5}
                markerEnd="url(#mp-arrow-accent)"
              />
              <SvgArrowLabel x={Math.round((120 + targetCellX) / 2)} y={148} text="*p" accent />
            </g>
          )}

          {/* Orthogonal Arrow: h -> Heap block */}
          {(snap.heapState === 'alive' || snap.heapState === 'dangling') && (
            <g>
              <path
                d={buildOrthoPath([
                  [380, 204],
                  [440, 204],
                  [440, 124],
                  [456, 124],
                ])}
                fill="none"
                stroke={snap.heapState === 'dangling' ? SVG_TOKENS.fail : SVG_TOKENS.pass}
                strokeWidth={1.5}
                strokeDasharray={snap.heapState === 'dangling' ? '4 3' : undefined}
                markerEnd={snap.heapState === 'dangling' ? 'url(#mp-arrow-fail)' : 'url(#mp-arrow-pass)'}
              />
              <SvgArrowLabel
                x={530}
                y={64}
                text={snap.heapState === 'dangling' ? 'dangling ptr!' : 'valid *h'}
                fail={snap.heapState === 'dangling'}
              />
            </g>
          )}

          {/* Contiguous Array a[0..3] */}
          {snap.arr.map((val, idx) => {
            const x = 48 + idx * 84;
            const y = 52;
            const isTarget = step >= 1 && snap.pIdx === idx;
            const addr = '0x' + (baseAddr + idx * 4).toString(16);
            return (
              <g key={idx}>
                <rect x={x} y={y} width={72} height={72} rx={6} fill={SVG_TOKENS.paper} />
                <rect
                  x={x}
                  y={y}
                  width={72}
                  height={72}
                  rx={6}
                  fill={isTarget ? SVG_TOKENS.accentTint : SVG_TOKENS.paper}
                  stroke={isTarget ? SVG_TOKENS.accent : SVG_TOKENS.ink}
                  strokeWidth={isTarget ? 1.5 : 1}
                />
                <text x={x + 36} y={y + 16} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={9} fill={SVG_TOKENS.soft}>
                  a[{idx}]
                </text>
                <text
                  x={x + 36}
                  y={y + 42}
                  textAnchor="middle"
                  fontFamily={SVG_TOKENS.mono}
                  fontSize={18}
                  fontWeight={600}
                  fill={isTarget ? SVG_TOKENS.accent : SVG_TOKENS.ink}
                >
                  {val}
                </text>
                <text x={x + 36} y={y + 62} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={8} fill={SVG_TOKENS.muted}>
                  {addr}
                </text>
              </g>
            );
          })}

          {/* Pointer box: int *p */}
          <g>
            <rect x={48} y={176} width={156} height={60} rx={6} fill={SVG_TOKENS.paper} />
            <rect
              x={48}
              y={176}
              width={156}
              height={60}
              rx={6}
              fill={step >= 1 && step <= 4 ? SVG_TOKENS.accentTint : SVG_TOKENS.paper}
              stroke={step >= 1 && step <= 4 ? SVG_TOKENS.accent : SVG_TOKENS.ink}
              strokeWidth={step >= 1 && step <= 4 ? 1.4 : 1}
            />
            <text x={60} y={194} fontFamily={SVG_TOKENS.mono} fontSize={9} fill={SVG_TOKENS.soft}>
              int *p (8B)
            </text>
            <text x={60} y={214} fontFamily={SVG_TOKENS.mono} fontSize={13} fontWeight={600} fill={SVG_TOKENS.ink}>
              {step === 0 ? '(uninit)' : `0x${(baseAddr + snap.pIdx * 4).toString(16)}`}
            </text>
            <text x={60} y={228} fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.muted}>
              v1={snap.v1}  v2={snap.v2}  v3={snap.v3}
            </text>
          </g>

          {/* Pointer box: int *h */}
          <g>
            <rect x={224} y={176} width={156} height={60} rx={6} fill={SVG_TOKENS.paper} />
            <rect
              x={224}
              y={176}
              width={156}
              height={60}
              rx={6}
              fill={
                snap.heapState === 'dangling'
                  ? SVG_TOKENS.failTint
                  : snap.heapState === 'null'
                    ? SVG_TOKENS.passTint
                    : SVG_TOKENS.paper
              }
              stroke={
                snap.heapState === 'dangling'
                  ? SVG_TOKENS.fail
                  : snap.heapState === 'null'
                    ? SVG_TOKENS.pass
                    : SVG_TOKENS.ink
              }
              strokeWidth={snap.heapState === 'dangling' ? 1.5 : 1}
            />
            <text x={236} y={194} fontFamily={SVG_TOKENS.mono} fontSize={9} fill={SVG_TOKENS.soft}>
              int *h (8B)
            </text>
            <text x={236} y={214} fontFamily={SVG_TOKENS.mono} fontSize={13} fontWeight={600} fill={SVG_TOKENS.ink}>
              {snap.heapState === 'none'
                ? '(not declared)'
                : snap.heapState === 'null'
                  ? '0x0 (NULL)'
                  : `0x${heapAddr.toString(16)}`}
            </text>
            <text
              x={236}
              y={228}
              fontFamily={SVG_TOKENS.mono}
              fontSize={8.5}
              fill={
                snap.heapState === 'dangling'
                  ? SVG_TOKENS.fail
                  : snap.heapState === 'null'
                    ? SVG_TOKENS.pass
                    : SVG_TOKENS.muted
              }
            >
              {snap.heapState === 'alive'
                ? 'valid heap block'
                : snap.heapState === 'dangling'
                  ? 'DANGLING (UAF risk!)'
                  : snap.heapState === 'null'
                    ? 'safe NULL sentinel'
                    : '—'}
            </text>
          </g>

          {/* Heap Block */}
          <g>
            <rect x={456} y={84} width={148} height={80} rx={6} fill={SVG_TOKENS.paper} />
            <rect
              x={456}
              y={84}
              width={148}
              height={80}
              rx={6}
              fill={
                snap.heapState === 'alive'
                  ? SVG_TOKENS.passTint
                  : snap.heapState === 'dangling'
                    ? SVG_TOKENS.failTint
                    : SVG_TOKENS.paper
              }
              stroke={
                snap.heapState === 'alive'
                  ? SVG_TOKENS.pass
                  : snap.heapState === 'dangling'
                    ? SVG_TOKENS.fail
                    : SVG_TOKENS.ruleStrong
              }
              strokeWidth={snap.heapState === 'alive' || snap.heapState === 'dangling' ? 1.4 : 1}
              strokeDasharray={snap.heapState === 'alive' ? undefined : '4 3'}
            />
            <text x={530} y={104} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={8.5} fontWeight={600} fill={SVG_TOKENS.soft}>
              {snap.heapState === 'alive'
                ? 'ALLOCATED (4B)'
                : snap.heapState === 'none'
                  ? 'UNALLOCATED'
                  : 'FREED TO OS'}
            </text>
            <text x={530} y={134} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={22} fontWeight={600} fill={SVG_TOKENS.ink}>
              {snap.heapState === 'alive' ? '42' : '??'}
            </text>
            <text x={530} y={154} textAnchor="middle" fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.muted}>
              0x{heapAddr.toString(16)}
            </text>
          </g>
        </svg>
      </div>
    </CodeSyncedVisualizerShell>
  );
};
