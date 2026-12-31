import { describe, expect, it } from 'vitest';
import { BLOCK_CHALLENGE_DRILLS, PYTHON_BUG_DRILLS } from '../data/blockChallenges';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { ALL_INTERACTIVE_DRILLS } from '../data/interactiveDrills';
import { PYTHON_TO_C_ROSETTA } from '../data/pythonRosetta';
import { validateBackupJson } from '../store/useAppStore';
import type { CBlockNode } from '../types';
import {
  evaluateBlockChallenge,
  generateCFromBlocks,
  simulateBlockProgram,
} from '../utils/blockSimulator';

describe('C Studio v3 Block + Hardware Simulator & Dual-Track Features', () => {
  it('passes every curated Block + Hardware Challenge with its reference solution', () => {
    expect(BLOCK_CHALLENGE_DRILLS.length).toBe(6);
    for (const drill of BLOCK_CHALLENGE_DRILLS) {
      const res = evaluateBlockChallenge(drill.solutionBlocks, drill);
      expect(res.passed, `${drill.id} failed: ${res.message}`).toBe(true);
    }
  });

  it('detects memory leak, use-after-free, heap OOB, uninitialized read, and NULL dereference', () => {
    // 1. Memory leak
    const leaky: CBlockNode[] = [{ id: '1', kind: 'malloc', name: 'p', expr: '3' }];
    const leakSnap = simulateBlockProgram(leaky);
    expect(leakSnap[leakSnap.length - 1].faults.some((f) => f.kind === 'leak')).toBe(true);

    // 2. Use-After-Free
    const uaf: CBlockNode[] = [
      { id: '1', kind: 'malloc', name: 'p', expr: '2' },
      { id: '2', kind: 'free', name: 'p' },
      { id: '3', kind: 'array-set', name: 'p', indexExpr: '0', expr: '42' },
    ];
    const uafSnap = simulateBlockProgram(uaf);
    expect(uafSnap[uafSnap.length - 1].faults.some((f) => f.kind === 'uaf')).toBe(true);

    // 3. Heap Out-of-Bounds
    const oob: CBlockNode[] = [
      { id: '1', kind: 'malloc', name: 'p', expr: '2' },
      { id: '2', kind: 'array-set', name: 'p', indexExpr: '2', expr: '99' },
      { id: '3', kind: 'free', name: 'p' },
    ];
    const oobSnap = simulateBlockProgram(oob);
    expect(oobSnap[oobSnap.length - 1].faults.some((f) => f.kind === 'oob')).toBe(true);

    // 4. Uninitialized read
    const uninit: CBlockNode[] = [
      { id: '1', kind: 'var', varType: 'int', name: 'sum', expr: '' },
      { id: '2', kind: 'assign', name: 'sum', expr: 'sum + 5' },
    ];
    const uninitSnap = simulateBlockProgram(uninit);
    expect(uninitSnap[uninitSnap.length - 1].faults.some((f) => f.kind === 'uninit')).toBe(true);

    // 5. Short-circuit NULL guard vs reversed NULL dereference
    const safeNull: CBlockNode[] = [
      { id: '1', kind: 'var', varType: 'int *', name: 'p', expr: 'NULL' },
      {
        id: '2',
        kind: 'if',
        cond: 'p != NULL && *p > 0',
        body: [{ id: '3', kind: 'print', expr: '1' }],
        elseBody: [{ id: '4', kind: 'print', expr: '0' }],
      },
    ];
    const safeSnap = simulateBlockProgram(safeNull);
    expect(safeSnap[safeSnap.length - 1].faults).toHaveLength(0);
    expect(safeSnap[safeSnap.length - 1].stdout).toEqual(['0']);

    const badNull: CBlockNode[] = [
      { id: '1', kind: 'var', varType: 'int *', name: 'p', expr: 'NULL' },
      {
        id: '2',
        kind: 'if',
        cond: '*p > 0 && p != NULL',
        body: [{ id: '3', kind: 'print', expr: '1' }],
      },
    ];
    const badSnap = simulateBlockProgram(badNull);
    expect(badSnap[badSnap.length - 1].faults.some((f) => f.kind === 'null-deref')).toBe(true);
  });

  it('implements C integer division and negative remainder faithfully and generates synced C code', () => {
    const blocks: CBlockNode[] = [
      { id: 'a', kind: 'var', varType: 'int', name: 'q', expr: '5 / 2' },
      { id: 'b', kind: 'var', varType: 'int', name: 'r', expr: '-1 % 4' },
      { id: 'c', kind: 'print', expr: 'q' },
      { id: 'd', kind: 'print', expr: 'r' },
    ];
    const snaps = simulateBlockProgram(blocks);
    const last = snaps[snaps.length - 1];
    expect(last.stdout).toEqual(['2', '-1']);

    const gen = generateCFromBlocks(blocks);
    expect(gen.code).toContain('int q = 5 / 2;');
    expect(gen.blockToLine['a']).toBeGreaterThan(0);
    expect(gen.blockToLine['d']).toBeGreaterThan(gen.blockToLine['a']);
  });

  it('keeps zero raw LaTeX dollar-math leaks across curriculum and interactive drills', () => {
    const rawMathRegex = /\$[A-Za-z0-9\\][^$]*\$/;
    const allChunks = CURRICULUM_MODULES.flatMap((m) => m.chunks);
    for (const chunk of allChunks) {
      const texts = [
        chunk.whyItMatters ?? '',
        chunk.beginnerIntro,
        chunk.pythonBridge,
        chunk.hardwareNote,
        ...(chunk.walkthrough ?? []),
        ...chunk.corePoints,
        ...(chunk.cramSummary ?? []),
        ...(chunk.goDeeper?.paragraphs ?? []),
        ...(chunk.bugAnatomy?.flatMap((b) => [b.trap, b.whatBreaks, b.fix]) ?? []),
      ];
      for (const t of texts) {
        expect(rawMathRegex.test(t), `raw math leak in ${chunk.id}: ${t}`).toBe(false);
      }
      if (chunk.codeFill) {
        const joined = chunk.codeFill.templateLines.join('\n');
        chunk.codeFill.blanks.forEach((_, idx) => {
          expect(joined, `missing placeholder ___${idx}___ in ${chunk.id}`).toContain(`___${idx}___`);
        });
      }
    }

    for (const drill of ALL_INTERACTIVE_DRILLS) {
      const blob = JSON.stringify(drill);
      expect(rawMathRegex.test(blob), `raw math leak in drill ${drill.id}`).toBe(false);
    }
  });

  it('validates Python -> C Bug drills, Rosetta entries, and legacy backup compatibility', () => {
    expect(PYTHON_BUG_DRILLS.length).toBe(10);
    for (const d of PYTHON_BUG_DRILLS) {
      expect(d.bugLine).toBeGreaterThanOrEqual(1);
      expect(d.bugLine).toBeLessThanOrEqual(d.cCodeLines.length);
    }
    expect(PYTHON_TO_C_ROSETTA.length).toBeGreaterThanOrEqual(20);

    const v1Json = JSON.stringify({
      version: 1,
      theme: 'light',
      lens: 'beginner',
      blindMode: false,
      planner: { mode: 'sprint', examDate: '2026-12-01', hoursPerDay: 4, includeBeginnerPrimer: true },
      completedChunks: {},
      flaggedChunks: {},
      labProgress: {},
      exerciseProgress: {},
      examProgress: {},
      drillMastered: {},
      drillNeedsReview: {},
      drafts: {},
      wandboxEndpoint: 'https://wandbox.org/api/compile.json',
    });
    const res = validateBackupJson(v1Json);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.state.reviewQueue).toEqual({});
      expect(res.state.completedQuickChecks).toEqual({});
    }
  });
});
