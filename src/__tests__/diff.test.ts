import { describe, expect, it } from 'vitest';
import { compareOutputs, normalizeLines, parseCheckMacroOutput } from '../utils/diff';

describe('diff & EXAM.md output normalization', () => {
  it('ignores trailing spaces per line and trailing blank lines at EOF', () => {
    const exp = 'Matrix 2x2\n1 2\n3 4\n';
    const act = 'Matrix 2x2   \r\n1 2\t \r\n3 4  \n\n\n';
    const res = compareOutputs(exp, act);
    expect(res.passed).toBe(true);
    expect(normalizeLines(act)).toEqual(['Matrix 2x2', '1 2', '3 4']);
  });

  it('detects line mismatches, missing lines, and extra lines', () => {
    const res1 = compareOutputs('a\nb\nc', 'a\nX\nc');
    expect(res1.passed).toBe(false);
    expect(res1.hunks[1].type).toBe('mismatch');

    const res2 = compareOutputs('a\nb', 'a');
    expect(res2.passed).toBe(false);
    expect(res2.hunks[1].type).toBe('missing');

    const res3 = compareOutputs('a', 'a\nb');
    expect(res3.passed).toBe(false);
    expect(res3.hunks[1].type).toBe('extra');
  });

  it('parses CHECK macro PASS/FAIL lines cleanly', () => {
    const stdout = [
      '1.1 add',
      '  PASS  add(2, 3) == 5',
      '  FAIL  add(-4, 4) == 0',
      'Result: 1/2 PASS',
    ].join('\n');
    const parsed = parseCheckMacroOutput(stdout);
    expect(parsed.passed).toBe(1);
    expect(parsed.total).toBe(2);
    expect(parsed.items).toHaveLength(2);
  });
});
