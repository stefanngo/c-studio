export interface DiffLine {
  lineNumber: number;
  type: 'equal' | 'mismatch' | 'missing' | 'extra';
  expected?: string;
  actual?: string;
}

export interface DiffResult {
  passed: boolean;
  hunks: DiffLine[];
  expectedNormalized: string;
  actualNormalized: string;
}

/**
 * Normalizes output according to VGU Programming 1 EXAM.md grading rules:
 * - Normalize CRLF to LF
 * - Ignore trailing spaces on each line
 * - Ignore trailing blank lines at the end of output
 */
export function normalizeLines(raw: string): string[] {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const trimmed = lines.map((line) => line.replace(/[ \t]+$/g, ''));
  while (trimmed.length > 0 && trimmed[trimmed.length - 1] === '') {
    trimmed.pop();
  }
  return trimmed;
}

export function compareOutputs(expected: string, actual: string): DiffResult {
  const expLines = normalizeLines(expected);
  const actLines = normalizeLines(actual);
  const maxLen = Math.max(expLines.length, actLines.length);
  const hunks: DiffLine[] = [];
  let passed = true;

  for (let i = 0; i < maxLen; i++) {
    const e = expLines[i];
    const a = actLines[i];
    if (e === a) {
      hunks.push({ lineNumber: i + 1, type: 'equal', expected: e, actual: a });
    } else if (e !== undefined && a !== undefined) {
      passed = false;
      hunks.push({ lineNumber: i + 1, type: 'mismatch', expected: e, actual: a });
    } else if (e !== undefined) {
      passed = false;
      hunks.push({ lineNumber: i + 1, type: 'missing', expected: e });
    } else {
      passed = false;
      hunks.push({ lineNumber: i + 1, type: 'extra', actual: a });
    }
  }

  return {
    passed,
    hunks,
    expectedNormalized: expLines.join('\n'),
    actualNormalized: actLines.join('\n'),
  };
}

export interface CheckMacroParseResult {
  passed: number;
  total: number;
  items: { status: 'PASS' | 'FAIL'; expr: string }[];
}

export function parseCheckMacroOutput(stdout: string): CheckMacroParseResult {
  const lines = stdout.replace(/\r\n/g, '\n').split('\n');
  const items: { status: 'PASS' | 'FAIL'; expr: string }[] = [];
  let passed = 0;
  let total = 0;

  for (const line of lines) {
    const match = line.match(/^\s*(PASS|FAIL)\s+(.*)$/);
    if (match) {
      const status = match[1] as 'PASS' | 'FAIL';
      total++;
      if (status === 'PASS') passed++;
      items.push({ status, expr: match[2].trim() });
    }
  }

  // Fallback to summary line "Result: X/Y PASS" if present and items empty
  if (total === 0) {
    const summary = stdout.match(/Result:\s*(\d+)\s*\/\s*(\d+)\s*PASS/i);
    if (summary) {
      passed = Number(summary[1]);
      total = Number(summary[2]);
    }
  }

  return { passed, total, items };
}
