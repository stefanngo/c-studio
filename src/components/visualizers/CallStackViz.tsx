import React, { useState } from 'react';
import { CodeSyncedVisualizerShell, type CodeSyncedStep, type VizMiniTask } from './CodeSyncedVisualizerShell';
import { SVG_TOKENS, SvgArrowLabel, SvgMarkerDefs, buildOrthoPath } from './svgTheme';

type StackDemo = 'swap-bad' | 'swap-ok' | 'recursion';

const SWAP_BAD_CODE = [
  'void swap_bad(int a, int b) {',
  '    int t = a; a = b; b = t;',
  '}',
  'int main(void) {',
  '    int x = 3, y = 9;',
  '    swap_bad(x, y);   /* copies 3 and 9! */',
  '    /* x is STILL 3, y is STILL 9! */',
  '}',
];

const SWAP_OK_CODE = [
  'void swap_ok(int *a, int *b) {',
  '    int t = *a; *a = *b; *b = t;',
  '}',
  'int main(void) {',
  '    int x = 3, y = 9;',
  '    swap_ok(&x, &y); /* addrs */',
  '    /* x=9, y=3! */',
  '}',
];

const REC_CODE = [
  'int fact(int n) {',
  '    if (n <= 1) return 1;',
  '    return n * fact(n - 1);',
  '}',
  'int main(void) {',
  '    int r = fact(3);  /* r = 6 */',
  '}',
];

export const CallStackViz: React.FC = () => {
  const [demo, setDemo] = useState<StackDemo>('swap-bad');
  const [step, setStep] = useState(0);
  const [sawBadFail, setSawBadFail] = useState(false);
  const [sawPtrWork, setSawPtrWork] = useState(false);
  const [sawPeakRec, setSawPeakRec] = useState(false);

  const stepsByDemo: Record<StackDemo, CodeSyncedStep[]> = {
    'swap-bad': [
      { activeLine: 5, narration: '`main`’s stack frame creates two boxes: `x = 3` (`0x1000`) and `y = 9` (`0x1004`).' },
      { activeLine: 6, narration: '`swap_bad(x, y)` pushes a **brand-new frame** and copies `3` into `a` and `9` into `b`.' },
      { activeLine: 2, narration: '`swap_bad` swaps its OWN private boxes: `a` becomes `9`, `b` becomes `3`. Notice `main`’s `x` and `y` never moved!' },
      { activeLine: 7, narration: '`swap_bad` returns and its frame is **destroyed**! Back in `main`, `x` is STILL `3` and `y` is STILL `9`.' },
    ],
    'swap-ok': [
      { activeLine: 5, narration: '`main`’s stack frame creates `x = 3` (`0x1000`) and `y = 9` (`0x1004`).' },
      { activeLine: 6, narration: '`swap_ok(&x, &y)` pushes a frame where `a = 0x1000` (points to `x`) and `b = 0x1004` (points to `y`).' },
      { activeLine: 2, narration: '`*a = *b; *b = t;` follows the two arrows RIGHT BACK into `main`’s frame and swaps `x → 9`, `y → 3`!' },
      { activeLine: 7, narration: '`swap_ok`’s frame pops, and `main` now holds `x = 9, y = 3`!' },
    ],
    recursion: [
      { activeLine: 6, narration: '`main` calls `fact(3)` — frame #1 (`fact(3)`) pushes onto the stack.' },
      { activeLine: 3, narration: '`3 <= 1` is false → `fact(3)` pauses and pushes frame #2 (`fact(2)`).' },
      { activeLine: 2, narration: '`fact(2)` pushes frame #3 (`fact(1)`). **Peak stack depth = 4 frames** (`main` + 3 `fact` frames)! Base case returns `1`.' },
      { activeLine: 3, narration: '`fact(1)` pops returning `1` → `fact(2)` computes `2 * 1 = 2` and pops → `fact(3)` computes `3 * 2 = 6`!' },
      { activeLine: 6, narration: 'All recursive frames have popped cleanly; `main` receives `r = 6`.' },
    ],
  };

  const handleDemo = (next: StackDemo) => {
    setDemo(next);
    setStep(0);
  };

  const handleStep = (next: number) => {
    setStep(next);
    if (demo === 'swap-bad' && next === 3) setSawBadFail(true);
    if (demo === 'swap-ok' && next === 3) setSawPtrWork(true);
    if (demo === 'recursion' && next === 2) setSawPeakRec(true);
  };

  const tasks: VizMiniTask[] = [
    {
      id: 'viz-stack-bad',
      prompt: 'Step **Pass by Value (Bug)** to the end to see why `swap_bad` leaves `x=3, y=9` unchanged.',
      completed: sawBadFail,
    },
    {
      id: 'viz-stack-ok',
      prompt: 'Switch to **Pass by Pointer (Fix)** and step through to watch `*a` / `*b` mutate `main`’s frame.',
      completed: sawPtrWork,
    },
    {
      id: 'viz-stack-rec',
      prompt: 'Switch to **Recursion `fact(3)`** and reach peak depth (4 simultaneous stack frames).',
      completed: sawPeakRec,
    },
  ];

  const codeLines =
    demo === 'swap-bad' ? SWAP_BAD_CODE : demo === 'swap-ok' ? SWAP_OK_CODE : REC_CODE;

  return (
    <CodeSyncedVisualizerShell
      title="6. Call Stack Frames, Pass-by-Pointer & Recursion"
      purpose="Shows how every C function call pushes a temporary stack frame and pops it on `return` — proving both why `swap` needs pointers and how recursion unwinds."
      whatToWatch="Watch each new function call stack downward with its own private variables. In **Pass by Pointer**, watch the terracotta arrows reach UP into `main`’s frame!"
      codeTitle={
        demo === 'swap-bad'
          ? 'Pass-by-Value (Copies Only)'
          : demo === 'swap-ok'
            ? 'Pass-by-Pointer (&x, &y)'
            : 'Recursive Stack Unwind'
      }
      codeLines={codeLines}
      stepIndex={step}
      steps={stepsByDemo[demo]}
      onStepChange={handleStep}
      onReset={() => setStep(0)}
      toolbarExtra={
        <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5 text-xs">
          {(
            [
              ['swap-bad', 'Pass by Value (Bug)'],
              ['swap-ok', 'Pass by Pointer (Fix)'],
              ['recursion', 'Recursion fact(3)'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => handleDemo(id)}
              className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                demo === id
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      }
      tasks={tasks}
    >
      <div className="w-full overflow-x-auto">
        {demo !== 'recursion' ? (
          <svg
            role="img"
            aria-labelledby="stack-swap-title stack-swap-desc"
            viewBox="0 0 600 264"
            className="w-full min-w-[520px] h-auto block"
          >
            <title id="stack-swap-title">Call Stack Frame Comparison for Swap</title>
            <desc id="stack-swap-desc">
              Displays main stack frame and callee swap stack frame, illustrating value copies versus pointer arrows reaching back into main.
            </desc>
            <SvgMarkerDefs prefix="cs" />

            <text x={24} y={18} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} letterSpacing="0.08em" fill={SVG_TOKENS.soft}>
              CALL STACK (GROWS DOWNWARD — POPPED ON RETURN)
            </text>

            {/* Pointer arrows reaching back to main in swap-ok (steps 1 & 2) */}
            {demo === 'swap-ok' && (step === 1 || step === 2) && (
              <g>
                <path
                  d={buildOrthoPath([
                    [172, 184],
                    [172, 152],
                    [120, 152],
                    [120, 108],
                  ])}
                  fill="none"
                  stroke={SVG_TOKENS.accent}
                  strokeWidth={1.5}
                  markerEnd="url(#cs-arrow-accent)"
                />
                <path
                  d={buildOrthoPath([
                    [344, 184],
                    [344, 140],
                    [280, 140],
                    [280, 108],
                  ])}
                  fill="none"
                  stroke={SVG_TOKENS.accent}
                  strokeWidth={1.5}
                  markerEnd="url(#cs-arrow-accent)"
                />
                <SvgArrowLabel x={144} y={152} text="*a" accent />
                <SvgArrowLabel x={312} y={140} text="*b" accent />
              </g>
            )}

            {/* Frame 1: main() */}
            <rect x={24} y={32} width={480} height={84} rx={8} fill={SVG_TOKENS.paper2} stroke={SVG_TOKENS.ink} />
            <text x={36} y={50} fontFamily={SVG_TOKENS.mono} fontSize={9.5} fontWeight={600} fill={SVG_TOKENS.ink}>
              FRAME 1 · main()
            </text>

            {/* x box */}
            <rect
              x={44}
              y={60}
              width={152}
              height={44}
              rx={6}
              fill={demo === 'swap-ok' && step >= 2 ? SVG_TOKENS.passTint : SVG_TOKENS.paper}
              stroke={demo === 'swap-ok' && step >= 2 ? SVG_TOKENS.pass : SVG_TOKENS.ink}
            />
            <text x={56} y={76} fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.soft}>
              int x @ 0x1000
            </text>
            <text x={56} y={95} fontFamily={SVG_TOKENS.mono} fontSize={14} fontWeight={600} fill={SVG_TOKENS.ink}>
              {demo === 'swap-ok' && step >= 2 ? '9' : '3'}
            </text>

            {/* y box */}
            <rect
              x={212}
              y={60}
              width={152}
              height={44}
              rx={6}
              fill={demo === 'swap-ok' && step >= 2 ? SVG_TOKENS.passTint : SVG_TOKENS.paper}
              stroke={demo === 'swap-ok' && step >= 2 ? SVG_TOKENS.pass : SVG_TOKENS.ink}
            />
            <text x={224} y={76} fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.soft}>
              int y @ 0x1004
            </text>
            <text x={224} y={95} fontFamily={SVG_TOKENS.mono} fontSize={14} fontWeight={600} fill={SVG_TOKENS.ink}>
              {demo === 'swap-ok' && step >= 2 ? '3' : '9'}
            </text>

            {/* Frame 2: swap_bad or swap_ok */}
            <rect
              x={24}
              y={164}
              width={480}
              height={84}
              rx={8}
              fill={step === 1 || step === 2 ? SVG_TOKENS.paper2 : SVG_TOKENS.paper}
              stroke={step === 1 || step === 2 ? SVG_TOKENS.accent : SVG_TOKENS.ruleStrong}
              strokeDasharray={step === 1 || step === 2 ? undefined : '4 3'}
            />
            <text x={36} y={182} fontFamily={SVG_TOKENS.mono} fontSize={9.5} fontWeight={600} fill={step === 1 || step === 2 ? SVG_TOKENS.accent : SVG_TOKENS.soft}>
              {step === 0
                ? 'FRAME 2 · (not pushed yet)'
                : step === 3
                  ? `FRAME 2 · ${demo}() POPPED & DESTROYED`
                  : `FRAME 2 · ${demo}() — ACTIVE`}
            </text>

            {(step === 1 || step === 2) && (
              <>
                <rect x={44} y={192} width={152} height={44} rx={6} fill={SVG_TOKENS.paper} stroke={SVG_TOKENS.ink} />
                <text x={56} y={208} fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.soft}>
                  {demo === 'swap-ok' ? 'int *a (addr of x)' : 'int a (COPY)'}
                </text>
                <text x={56} y={227} fontFamily={SVG_TOKENS.mono} fontSize={13} fontWeight={600} fill={SVG_TOKENS.ink}>
                  {demo === 'swap-ok' ? '0x1000' : step === 2 ? '9' : '3'}
                </text>

                <rect x={212} y={192} width={152} height={44} rx={6} fill={SVG_TOKENS.paper} stroke={SVG_TOKENS.ink} />
                <text x={224} y={208} fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.soft}>
                  {demo === 'swap-ok' ? 'int *b (addr of y)' : 'int b (COPY)'}
                </text>
                <text x={224} y={227} fontFamily={SVG_TOKENS.mono} fontSize={13} fontWeight={600} fill={SVG_TOKENS.ink}>
                  {demo === 'swap-ok' ? '0x1004' : step === 2 ? '3' : '9'}
                </text>
              </>
            )}
          </svg>
        ) : (
          <svg
            role="img"
            aria-labelledby="stack-rec-title stack-rec-desc"
            viewBox="0 0 600 264"
            className="w-full min-w-[520px] h-auto block"
          >
            <title id="stack-rec-title">Recursive Call Stack Frames for fact(3)</title>
            <desc id="stack-rec-desc">
              Shows main, fact(3), fact(2), and fact(1) stack frames pushing downward and returning values upward as they unwind.
            </desc>

            <text x={24} y={18} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} letterSpacing="0.08em" fill={SVG_TOKENS.soft}>
              RECURSION STACK FRAMES — EACH CALL GETS ITS OWN PRIVATE n
            </text>

            {[
              {
                name: 'main()',
                vars: step === 4 ? 'r = 6 (done!)' : 'waiting on fact(3)',
                visible: true,
                active: step === 4,
              },
              {
                name: 'fact(n = 3)',
                vars: step === 3 ? 'returns 3 * 2 = 6' : 'paused at 3 * fact(2)',
                visible: step >= 0 && step <= 3,
                active: step === 0 || step === 3,
              },
              {
                name: 'fact(n = 2)',
                vars: step === 3 ? 'returns 2 * 1 = 2' : 'paused at 2 * fact(1)',
                visible: step >= 1 && step <= 3,
                active: step === 1,
              },
              {
                name: 'fact(n = 1) — BASE CASE',
                vars: 'n <= 1 true -> returns 1',
                visible: step === 2,
                active: step === 2,
              },
            ].map((frame, i) => {
              const y = 32 + i * 56;
              return (
                <g key={frame.name}>
                  <rect
                    x={24 + i * 16}
                    y={y}
                    width={520 - i * 16}
                    height={44}
                    rx={6}
                    fill={
                      !frame.visible
                        ? SVG_TOKENS.paper
                        : frame.active
                          ? SVG_TOKENS.accentTint
                          : SVG_TOKENS.paper2
                    }
                    stroke={
                      !frame.visible
                        ? SVG_TOKENS.rule
                        : frame.active
                          ? SVG_TOKENS.accent
                          : SVG_TOKENS.ink
                    }
                    strokeWidth={frame.active ? 1.5 : 1}
                    strokeDasharray={!frame.visible ? '4 3' : undefined}
                  />
                  <text
                    x={40 + i * 16}
                    y={y + 26}
                    fontFamily={SVG_TOKENS.mono}
                    fontSize={11.5}
                    fontWeight={600}
                    fill={!frame.visible ? SVG_TOKENS.soft : SVG_TOKENS.ink}
                  >
                    {frame.visible ? frame.name : `${frame.name} (popped)`}
                  </text>
                  <text
                    x={528}
                    y={y + 26}
                    textAnchor="end"
                    fontFamily={SVG_TOKENS.mono}
                    fontSize={10}
                    fill={frame.active ? SVG_TOKENS.accent : SVG_TOKENS.muted}
                  >
                    {frame.visible ? frame.vars : '—'}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </CodeSyncedVisualizerShell>
  );
};
