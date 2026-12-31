import React, { useState } from 'react';
import { CodeSyncedVisualizerShell, type CodeSyncedStep, type VizMiniTask } from './CodeSyncedVisualizerShell';
import { SVG_TOKENS, SvgArrowLabel, SvgMarkerDefs, SvgNodeBox, buildOrthoPath } from './svgTheme';

type BuildScenario = 'ok' | 'missing-q1' | 'dup-main';

const CODE_LINES = [
  '/* q1.h  */ int matrix_sum(const int *a, int n);',
  '/* q1.c  */ #include "q1.h"',
  '            int matrix_sum(const int *a, int n) { ... }',
  '/* main.c*/ #include "q1.h"',
  '            int main(void) { return matrix_sum(a, 4); }',
  '/* CLI   */ gcc -Wall -g main.c q1.c -o q1',
];

export const BuildPipelineViz: React.FC = () => {
  const [scenario, setScenario] = useState<BuildScenario>('ok');
  const [step, setStep] = useState<number>(0);
  const [seenMissingLinkErr, setSeenMissingLinkErr] = useState(false);
  const [seenDupMainErr, setSeenDupMainErr] = useState(false);
  const [seenCleanLink, setSeenCleanLink] = useState(false);

  const steps: CodeSyncedStep[] = [
    {
      activeLine: 1,
      narration:
        '**Stage 1 · Preprocessor**: `#include "q1.h"` pastes the declaration `int matrix_sum(...)` into BOTH `main.c` and `q1.c` before compiling begins.',
    },
    {
      activeLine: 3,
      narration:
        scenario === 'missing-q1'
          ? '**Stage 2 · Compiler**: `main.c` compiles cleanly into `main.o` (trusting `q1.h`), leaving `U matrix_sum` unresolved — because you omitted `q1.c` from the `gcc` command!'
          : scenario === 'dup-main'
            ? '**Stage 2 · Compiler**: Both `main.c` and `q1.c` compile into `.o` files, **both** exporting `T main` in their symbol tables!'
            : '**Stage 2 · Compiler**: `main.c → main.o` (`T main`, `U matrix_sum`) and `q1.c → q1.o` (`T matrix_sum`) compile independently into CPU machine code.',
    },
    {
      activeLine: 6,
      narration:
        scenario === 'missing-q1'
          ? '**Stage 3 · Linker FAILS**: `undefined reference to \'matrix_sum\'` — `main.o` asked for `U matrix_sum`, but no `.o` file provided `T matrix_sum`!'
          : scenario === 'dup-main'
            ? '**Stage 3 · Linker FAILS**: `multiple definition of \'main\'` — two `.o` files exported `T main`! Never leave a test `main()` inside `q1.c`.'
            : '**Stage 3 · Linker SUCCEEDS**: Matches `U matrix_sum` in `main.o` with `T matrix_sum` in `q1.o`, producing runnable `./q1`!',
    },
  ];

  const handleStep = (next: number) => {
    setStep(next);
    if (next === 2) {
      if (scenario === 'missing-q1') setSeenMissingLinkErr(true);
      if (scenario === 'dup-main') setSeenDupMainErr(true);
      if (scenario === 'ok') setSeenCleanLink(true);
    }
  };

  const handleScenario = (next: BuildScenario) => {
    setScenario(next);
    if (step === 2) {
      if (next === 'missing-q1') setSeenMissingLinkErr(true);
      if (next === 'dup-main') setSeenDupMainErr(true);
      if (next === 'ok') setSeenCleanLink(true);
    }
  };

  const tasks: VizMiniTask[] = [
    {
      id: 'viz-build-undef',
      prompt: 'Switch to **Missing `q1.c`** and step to Stage 3 to see why `undefined reference` is a Linker error.',
      completed: seenMissingLinkErr,
    },
    {
      id: 'viz-build-dup',
      prompt: 'Switch to **Duplicate `main()`** and step to Stage 3 to observe the `T main` symbol clash.',
      completed: seenDupMainErr,
    },
    {
      id: 'viz-build-ok',
      prompt: 'Switch back to **Valid Build** and link `./q1` cleanly.',
      completed: seenCleanLink,
    },
  ];

  const linkFailed = step === 2 && scenario !== 'ok';

  return (
    <CodeSyncedVisualizerShell
      title="1. GCC Multi-File Build Pipeline (Preprocess → Compile → Link)"
      purpose="Shows how `gcc -Wall -g main.c q1.c -o q1` turns separate `.c` and `.h` files into one executable — and why missing files or duplicate `main()` fail at the Linker, not the Compiler."
      whatToWatch="Watch the `T` (defined) and `U` (undefined) symbol tables inside `main.o` and `q1.o` as you step from Stage 1 to Stage 3, then toggle failure scenarios above."
      codeTitle="VGU Multi-File Exam Build"
      codeLines={CODE_LINES}
      stepIndex={step}
      steps={steps}
      onStepChange={handleStep}
      onReset={() => {
        setScenario('ok');
        setStep(0);
      }}
      toolbarExtra={
        <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5 text-xs">
          {(
            [
              ['ok', 'Valid Build'],
              ['missing-q1', 'Missing q1.c'],
              ['dup-main', 'Duplicate main()'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => handleScenario(id)}
              className={`px-2 py-1 rounded text-[11px] font-medium transition cursor-pointer ${
                scenario === id
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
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
        <svg
          role="img"
          aria-labelledby="build-pipe-title build-pipe-desc"
          viewBox="0 0 680 264"
          className="w-full min-w-[600px] h-auto block"
        >
          <title id="build-pipe-title">GCC Preprocess Compile Link Pipeline</title>
          <desc id="build-pipe-desc">
            Orthogonal schematic tracing q1.h, main.c, and q1.c through preprocessing, object symbol tables, and linking into ./q1.
          </desc>
          <SvgMarkerDefs prefix="bp" />

          {/* Orthogonal Connectors (drawn BEFORE boxes) */}
          {/* q1.h -> main.c and q1.c */}
          <path
            d={buildOrthoPath([[144, 48], [168, 48], [168, 108], [144, 108]])}
            fill="none"
            stroke={step === 0 ? SVG_TOKENS.accent : SVG_TOKENS.muted}
            strokeWidth={step === 0 ? 1.5 : 1}
            strokeDasharray="4 3"
          />
          <path
            d={buildOrthoPath([[168, 108], [168, 188], [144, 188]])}
            fill="none"
            stroke={step === 0 ? SVG_TOKENS.accent : SVG_TOKENS.muted}
            strokeWidth={step === 0 ? 1.5 : 1}
            strokeDasharray="4 3"
          />
          <SvgArrowLabel x={168} y={76} text="#include" accent={step === 0} />

          {/* main.c -> main.o */}
          <path
            d={buildOrthoPath([[144, 112], [232, 112]])}
            fill="none"
            stroke={step === 1 ? SVG_TOKENS.accent : SVG_TOKENS.muted}
            strokeWidth={step === 1 ? 1.5 : 1}
            markerEnd={step === 1 ? 'url(#bp-arrow-accent)' : 'url(#bp-arrow)'}
          />
          <SvgArrowLabel x={190} y={100} text="gcc -c" accent={step === 1} />

          {/* q1.c -> q1.o */}
          {scenario !== 'missing-q1' && (
            <path
              d={buildOrthoPath([[144, 188], [232, 188]])}
              fill="none"
              stroke={step === 1 ? SVG_TOKENS.accent : SVG_TOKENS.muted}
              strokeWidth={step === 1 ? 1.5 : 1}
              markerEnd={step === 1 ? 'url(#bp-arrow-accent)' : 'url(#bp-arrow)'}
            />
          )}

          {/* main.o -> Linker */}
          <path
            d={buildOrthoPath([[392, 112], [432, 112], [432, 144], [468, 144]])}
            fill="none"
            stroke={linkFailed ? SVG_TOKENS.fail : step === 2 ? SVG_TOKENS.accent : SVG_TOKENS.muted}
            strokeWidth={step === 2 ? 1.5 : 1}
            markerEnd={
              linkFailed
                ? 'url(#bp-arrow-fail)'
                : step === 2
                  ? 'url(#bp-arrow-accent)'
                  : 'url(#bp-arrow)'
            }
          />
          {/* q1.o -> Linker */}
          {scenario !== 'missing-q1' && (
            <path
              d={buildOrthoPath([[392, 188], [432, 188], [432, 156], [468, 156]])}
              fill="none"
              stroke={linkFailed ? SVG_TOKENS.fail : step === 2 ? SVG_TOKENS.accent : SVG_TOKENS.muted}
              strokeWidth={step === 2 ? 1.5 : 1}
              markerEnd={
                linkFailed
                  ? 'url(#bp-arrow-fail)'
                  : step === 2
                    ? 'url(#bp-arrow-accent)'
                    : 'url(#bp-arrow)'
              }
            />
          )}
          <SvgArrowLabel x={432} y={128} text="link .o" accent={step === 2 && !linkFailed} fail={linkFailed} />

          {/* Column Headers */}
          {[
            [24, '1. SOURCE FILES'],
            [232, '2. OBJECT FILES (.o)'],
            [468, '3. LINKER OUTPUT'],
          ].map(([x, label]) => (
            <text
              key={label as string}
              x={x as number}
              y={16}
              fontFamily={SVG_TOKENS.mono}
              fontSize={9}
              fontWeight={600}
              letterSpacing="0.1em"
              fill={SVG_TOKENS.soft}
            >
              {label as string}
            </text>
          ))}

          {/* Source Column */}
          <SvgNodeBox
            x={24}
            y={28}
            w={120}
            h={44}
            title="q1.h"
            sublabel="prototypes only"
            variant={step === 0 ? 'focal' : 'store'}
          />
          <SvgNodeBox
            x={24}
            y={84}
            w={120}
            h={56}
            tag="read-only"
            title="main.c"
            sublabel="calls matrix_sum"
            variant={step === 0 ? 'focal' : 'default'}
          />
          <SvgNodeBox
            x={24}
            y={160}
            w={120}
            h={56}
            tag={scenario === 'missing-q1' ? 'omitted' : 'graded'}
            title="q1.c"
            sublabel={scenario === 'dup-main' ? 'has extra main()!' : 'defines matrix_sum'}
            variant={
              scenario === 'missing-q1'
                ? 'dashed'
                : scenario === 'dup-main'
                  ? 'fail'
                  : 'default'
            }
          />

          {/* Object Files Column */}
          <SvgNodeBox
            x={232}
            y={80}
            w={160}
            h={64}
            tag="object"
            title="main.o"
            sublabel="T main  |  U matrix_sum"
            variant={step === 1 ? 'focal' : 'store'}
          />
          <SvgNodeBox
            x={232}
            y={156}
            w={160}
            h={64}
            tag={scenario === 'missing-q1' ? 'missing' : 'object'}
            title={scenario === 'missing-q1' ? '(not compiled)' : 'q1.o'}
            sublabel={
              scenario === 'missing-q1'
                ? 'no T matrix_sum!'
                : scenario === 'dup-main'
                  ? 'T main  |  T matrix_sum'
                  : 'T matrix_sum'
            }
            variant={
              scenario === 'missing-q1'
                ? 'dashed'
                : scenario === 'dup-main' && step >= 1
                  ? 'fail'
                  : step === 1
                    ? 'focal'
                    : 'store'
            }
          />

          {/* Linker Output */}
          <SvgNodeBox
            x={468}
            y={112}
            w={188}
            h={76}
            tag={step < 2 ? 'pending' : linkFailed ? 'linker error' : 'executable'}
            title={
              step < 2
                ? './q1 (waiting)'
                : scenario === 'missing-q1'
                  ? 'undefined reference'
                  : scenario === 'dup-main'
                    ? 'multiple definition'
                    : './q1 (ready to run)'
            }
            sublabel={
              step < 2
                ? 'step to Stage 3'
                : scenario === 'missing-q1'
                  ? 'matrix_sum unresolved'
                  : scenario === 'dup-main'
                    ? 'T main in 2 .o files'
                    : 'all symbols matched'
            }
            variant={
              step < 2 ? 'dashed' : linkFailed ? 'fail' : 'pass'
            }
          />

          {/* Bottom Legend Strip */}
          <g transform="translate(24, 240)">
            <text fontFamily={SVG_TOKENS.mono} fontSize={9} fill={SVG_TOKENS.soft}>
              LEGEND:  T = symbol defined in this .o   |   U = external symbol needed from another .o
            </text>
          </g>
        </svg>
      </div>
    </CodeSyncedVisualizerShell>
  );
};
