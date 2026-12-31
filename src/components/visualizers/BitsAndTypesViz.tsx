import React, { useState } from 'react';
import { CodeSyncedVisualizerShell, type CodeSyncedStep, type VizMiniTask } from './CodeSyncedVisualizerShell';
import { SVG_TOKENS } from './svgTheme';

const CODE_LINES = [
  'int8_t  s = 65;   /* 01000001 -> ASCII \'A\' */',
  'int8_t  m = 127;  /* 01111111 -> max signed 8-bit */',
  'm = m + 1;        /* 10000000 -> OVERFLOWS to -128! */',
  'int8_t  n = -1;   /* 11111111 -> unsigned = 255 */',
];

const BIT_WEIGHTS_UNSIGNED = [128, 64, 32, 16, 8, 4, 2, 1];
const BIT_WEIGHTS_SIGNED = [-128, 64, 32, 16, 8, 4, 2, 1];

const STEP_BITS: number[][] = [
  [0, 1, 0, 0, 0, 0, 0, 1], // 65 ('A')
  [0, 1, 1, 1, 1, 1, 1, 1], // 127
  [1, 0, 0, 0, 0, 0, 0, 0], // -128 (overflow)
  [1, 1, 1, 1, 1, 1, 1, 1], // -1 / 255
];

export const BitsAndTypesViz: React.FC = () => {
  const [step, setStep] = useState<number>(0);
  const [bits, setBits] = useState<number[]>(STEP_BITS[0]);
  const [madeMinusOne, setMadeMinusOne] = useState(false);
  const [hitOverflowCliff, setHitOverflowCliff] = useState(false);
  const [madeDigit7, setMadeDigit7] = useState(false);

  const unsignedVal = bits.reduce((acc, b, i) => acc + b * BIT_WEIGHTS_UNSIGNED[i], 0);
  const signedVal = unsignedVal >= 128 ? unsignedVal - 256 : unsignedVal;
  const hex = '0x' + unsignedVal.toString(16).toUpperCase().padStart(2, '0');
  const ascii =
    unsignedVal >= 32 && unsignedVal <= 126
      ? `'${String.fromCharCode(unsignedVal)}'`
      : unsignedVal === 0
        ? `'\\0'`
        : unsignedVal === 10
          ? `'\\n'`
          : 'non-printable';

  const checkTasks = (nextBits: number[], viaAddOne = false) => {
    const u = nextBits.reduce((acc, b, i) => acc + b * BIT_WEIGHTS_UNSIGNED[i], 0);
    if (u === 255) setMadeMinusOne(true);
    if (u === 128 && viaAddOne) setHitOverflowCliff(true);
    if (u === 55) setMadeDigit7(true); // ASCII '7' = 55 = 0x37
  };

  const handleStep = (next: number) => {
    setStep(next);
    const nextBits = [...STEP_BITS[next]];
    setBits(nextBits);
    checkTasks(nextBits, next === 2);
  };

  const toggleBit = (idx: number) => {
    const nextBits = bits.map((b, i) => (i === idx ? 1 - b : b));
    setBits(nextBits);
    checkTasks(nextBits, false);
  };

  const addOne = () => {
    const was127 = unsignedVal === 127;
    const nextU = (unsignedVal + 1) & 0xff;
    const nextBits = Array.from({ length: 8 }, (_, i) => (nextU >> (7 - i)) & 1);
    setBits(nextBits);
    checkTasks(nextBits, was127);
  };

  const steps: CodeSyncedStep[] = [
    {
      activeLine: 1,
      narration:
        'Same 8 bits `01000001` equal decimal `65`, hex `0x41`, and ASCII `\'A\'`. In C, `char` is simply a 1-byte integer.',
    },
    {
      activeLine: 2,
      narration:
        '`01111111` is `+127` (`64+32+16+8+4+2+1`) — the ceiling of signed `int8_t`. Notice the sign bit (bit 7) is `0`.',
    },
    {
      activeLine: 3,
      narration:
        'Adding `1` carries into bit 7 (`10000000`): unsigned sees `128`, but Two’s Complement gives bit 7 weight **`-128`** — silent signed overflow!',
    },
    {
      activeLine: 4,
      narration:
        'All ones (`11111111`) is **`-1`** as signed `int8_t`, yet **`255`** as unsigned! This is why `-1 < strlen("abc")` turns FALSE in C.',
    },
  ];

  const tasks: VizMiniTask[] = [
    {
      id: 'viz-bits-overflow',
      prompt: 'Hit the overflow cliff: start from `+127` (Step 2) and click **+1** (or Step 3) to flip `+127 → -128`.',
      completed: hitOverflowCliff,
    },
    {
      id: 'viz-bits-neg1',
      prompt: 'Construct **`-1`** in Two’s Complement (`11111111`, unsigned `255`).',
      completed: madeMinusOne,
    },
    {
      id: 'viz-bits-ascii7',
      prompt: 'Toggle bits directly in the SVG to build ASCII **`\'7\'`** (`55` = `32 + 16 + 4 + 2 + 1`).',
      hint: 'Turn on bits with weights 32, 16, 4, 2, 1 (`00110111`).',
      completed: madeDigit7,
    },
  ];

  const isSignActive = bits[0] === 1;

  return (
    <CodeSyncedVisualizerShell
      title="2. Bits, Two’s Complement Overflow & ASCII Register"
      purpose="Proves that raw bits in RAM have no built-in meaning until a C type (`int8_t`, `uint8_t`, `char`) interprets them — explaining signed overflow and signed/unsigned traps."
      whatToWatch="Click any individual bit cell in the 8-bit register (or click **+1**) and watch how **Bit 7** carries weight `-128` in signed mode vs `+128` in unsigned mode."
      codeTitle="8-Bit Hardware Register"
      codeLines={CODE_LINES}
      stepIndex={step}
      steps={steps}
      onStepChange={handleStep}
      onReset={() => handleStep(0)}
      toolbarExtra={
        <button
          type="button"
          onClick={addOne}
          className="px-2.5 py-1.5 rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-mono text-xs font-semibold hover:opacity-90 cursor-pointer"
        >
          +1 (add 1)
        </button>
      }
      tasks={tasks}
    >
      <div className="space-y-4 w-full">
        <div className="w-full overflow-x-auto">
          <svg
            role="img"
            aria-labelledby="bits-viz-title bits-viz-desc"
            viewBox="0 0 640 208"
            className="w-full min-w-[560px] h-auto block"
          >
            <title id="bits-viz-title">Interactive 8-Bit Register and Two’s Complement Decoder</title>
            <desc id="bits-viz-desc">
              Eight clickable bit cells showing signed and unsigned weights, decoding live to signed decimal, unsigned decimal, hex, and ASCII.
            </desc>

            <text x={16} y={18} fontFamily={SVG_TOKENS.mono} fontSize={9} fontWeight={600} letterSpacing="0.1em" fill={SVG_TOKENS.soft}>
              CLICK ANY BIT CELL TO TOGGLE (MSB BIT 7 = SIGN BIT IN TWO’S COMPLEMENT)
            </text>

            {/* 8 Bit Cells on 4px grid */}
            {bits.map((b, i) => {
              const x = 16 + i * 76;
              const y = 32;
              const isMsb = i === 0;
              const isOn = b === 1;
              return (
                <g key={i} onClick={() => toggleBit(i)} style={{ cursor: 'pointer' }}>
                  <rect
                    x={x}
                    y={y}
                    width={68}
                    height={76}
                    rx={6}
                    fill={
                      isMsb && isOn
                        ? SVG_TOKENS.accentTint
                        : isOn
                          ? SVG_TOKENS.paper2
                          : SVG_TOKENS.paper
                    }
                    stroke={
                      isMsb && isOn
                        ? SVG_TOKENS.accent
                        : isOn
                          ? SVG_TOKENS.ink
                          : SVG_TOKENS.ruleStrong
                    }
                    strokeWidth={isMsb && isOn ? 1.5 : 1}
                  />
                  <text
                    x={x + 34}
                    y={y + 16}
                    textAnchor="middle"
                    fontFamily={SVG_TOKENS.mono}
                    fontSize={8.5}
                    fill={isMsb ? SVG_TOKENS.accent : SVG_TOKENS.soft}
                  >
                    {isMsb ? 'SIGN b7' : `b${7 - i}`}
                  </text>
                  <text
                    x={x + 34}
                    y={y + 46}
                    textAnchor="middle"
                    fontFamily={SVG_TOKENS.mono}
                    fontSize={22}
                    fontWeight={600}
                    fill={isMsb && isOn ? SVG_TOKENS.accent : SVG_TOKENS.ink}
                  >
                    {b}
                  </text>
                  <text
                    x={x + 34}
                    y={y + 66}
                    textAnchor="middle"
                    fontFamily={SVG_TOKENS.mono}
                    fontSize={9}
                    fill={isMsb ? SVG_TOKENS.accent : SVG_TOKENS.muted}
                  >
                    {BIT_WEIGHTS_SIGNED[i] > 0 ? `+${BIT_WEIGHTS_SIGNED[i]}` : BIT_WEIGHTS_SIGNED[i]}
                  </text>
                </g>
              );
            })}

            {/* Decoded Output Row (4 clean aligned readouts) */}
            {[
              { x: 16, label: 'SIGNED (int8_t)', val: String(signedVal), focal: isSignActive },
              { x: 172, label: 'UNSIGNED (uint8_t)', val: String(unsignedVal), focal: false },
              { x: 328, label: 'HEXADECIMAL', val: hex, focal: false },
              { x: 484, label: 'ASCII (char)', val: ascii, focal: unsignedVal === 55 || unsignedVal === 65 },
            ].map((box) => (
              <g key={box.label}>
                <rect
                  x={box.x}
                  y={128}
                  width={144}
                  height={64}
                  rx={6}
                  fill={box.focal ? SVG_TOKENS.accentTint : SVG_TOKENS.paper2}
                  stroke={box.focal ? SVG_TOKENS.accent : SVG_TOKENS.rule}
                  strokeWidth={box.focal ? 1.2 : 1}
                />
                <text
                  x={box.x + 12}
                  y={146}
                  fontFamily={SVG_TOKENS.mono}
                  fontSize={8.5}
                  fontWeight={600}
                  letterSpacing="0.06em"
                  fill={box.focal ? SVG_TOKENS.accent : SVG_TOKENS.soft}
                >
                  {box.label}
                </text>
                <text
                  x={box.x + 12}
                  y={176}
                  fontFamily={SVG_TOKENS.mono}
                  fontSize={18}
                  fontWeight={600}
                  fill={SVG_TOKENS.ink}
                >
                  {box.val}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Compact 64-bit Linux (LP64) Reference Bar */}
        <div className="pt-2 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-secondary)]">
          <span className="font-sans font-semibold text-[var(--text-primary)]">VGU 64-bit Linux sizeof:</span>
          <span>char <strong>1B</strong></span>
          <span>short <strong>2B</strong></span>
          <span>int <strong>4B</strong> (max 2.14e9)</span>
          <span>long <strong>8B</strong></span>
          <span>double <strong>8B</strong></span>
          <span>any T* <strong>8B</strong></span>
        </div>
      </div>
    </CodeSyncedVisualizerShell>
  );
};
