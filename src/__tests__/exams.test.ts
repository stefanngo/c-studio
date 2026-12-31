import { describe, expect, it } from 'vitest';
import { EXAM_ARENA_SETS } from '../data/exams';

describe('Tiered Exam Arena (6 full-length VGU exams)', () => {
  it('includes 6 exams evenly distributed across Baseline, Step-Up, and Mixed tiers', () => {
    expect(EXAM_ARENA_SETS).toHaveLength(6);
    expect(EXAM_ARENA_SETS.filter((e) => e.tier === 'baseline')).toHaveLength(2);
    expect(EXAM_ARENA_SETS.filter((e) => e.tier === 'step-up')).toHaveLength(2);
    expect(EXAM_ARENA_SETS.filter((e) => e.tier === 'mixed')).toHaveLength(2);
  });

  it('enforces VGU multi-file q1.h / main.c (readOnly) + q1.c (editable) format and 10-point rubrics', () => {
    for (const exam of EXAM_ARENA_SETS) {
      const q1c = exam.files.find((f) => f.name === 'q1.c');
      const q1h = exam.files.find((f) => f.name === 'q1.h');
      const mainc = exam.files.find((f) => f.name === 'main.c');

      expect(q1c && !q1c.readOnly).toBe(true);
      expect(q1h && q1h.readOnly).toBe(true);
      expect(mainc && mainc.readOnly && mainc.isEntry).toBe(true);

      expect(exam.parts).toHaveLength(4);
      const testPointSum = exam.tests.reduce((acc, t) => acc + t.points, 0);
      expect(testPointSum).toBeCloseTo(exam.totalPoints, 5);
      expect(exam.tests.some((t) => !t.hidden)).toBe(true);
      expect(exam.tests.some((t) => t.hidden)).toBe(true);
    }
  });
});
