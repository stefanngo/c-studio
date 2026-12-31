import { describe, expect, it } from 'vitest';
import { tokenizeRichText } from '../components/ui/RichText';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { RECALL_DRILLS } from '../data/drills';
import { EXAM_ARENA_SETS } from '../data/exams';
import { ALL_EXERCISES } from '../data/exercises';
import {
  ALL_INTERACTIVE_DRILLS,
  BUG_TRACE_DRILLS,
  FLOWCHART_DRILLS,
  MEMORY_WIRE_DRILLS,
  evaluateOrderedDrill,
} from '../data/interactiveDrills';
import { OFFICIAL_LABS } from '../data/labs';
import { createDefaultState, validateBackupJson } from '../store/useAppStore';
import { buildOrderedTaskQueue } from '../utils/planner';

describe('C Studio v2 Redesign Features', () => {
  it('parses inline backtick code, bold, and italic without leaving raw backticks', () => {
    const tokens = tokenizeRichText('Use `int *p = &x;` and **always** check `NULL` or **`Node **` Delete**.');
    expect(tokens.length).toBeGreaterThan(3);
    const plainStrings = tokens.filter((t) => typeof t === 'string') as string[];
    expect(plainStrings.join('')).not.toContain('`');
    expect(plainStrings.join('')).not.toContain('**');
  });

  it('routes Beginner lens to Module 0A and Python lens to Module 0B Boarding Station', () => {
    const inputs = {
      modules: CURRICULUM_MODULES,
      labs: OFFICIAL_LABS,
      exercises: ALL_EXERCISES,
      exams: EXAM_ARENA_SETS,
    };

    const pyState = createDefaultState();
    pyState.lens = 'python';
    pyState.planner.includeBeginnerPrimer = false;
    const pyQueue = buildOrderedTaskQueue(pyState, inputs);
    expect(pyQueue.some((t) => t.targetId === 'm0b-c1')).toBe(true);
    expect(pyQueue.some((t) => t.targetId === 'm0-c1')).toBe(false);

    const begState = createDefaultState();
    begState.lens = 'beginner';
    const begQueue = buildOrderedTaskQueue(begState, inputs);
    expect(begQueue.some((t) => t.targetId === 'm0-c1')).toBe(true);
    expect(begQueue.some((t) => t.targetId === 'm0b-c1')).toBe(false);
  });

  it('ensures every curriculum lesson carries /tutor stepped content and cram summary', () => {
    const allChunks = CURRICULUM_MODULES.flatMap((m) => m.chunks);
    expect(allChunks.length).toBeGreaterThanOrEqual(32);
    for (const chunk of allChunks) {
      expect(chunk.skillGoal, `missing skillGoal on ${chunk.id}`).toBeTruthy();
      expect(chunk.whyItMatters, `missing whyItMatters on ${chunk.id}`).toBeTruthy();
      expect(chunk.walkthrough && chunk.walkthrough.length > 0, `missing walkthrough on ${chunk.id}`).toBe(true);
      expect(chunk.cramSummary && chunk.cramSummary.length > 0, `missing cramSummary on ${chunk.id}`).toBe(true);
    }
  });

  it('evaluates Flowchart & Memory Wiring drills accurately including distractor detection', () => {
    expect(FLOWCHART_DRILLS.length).toBe(12);
    expect(MEMORY_WIRE_DRILLS.length).toBe(10);
    expect(BUG_TRACE_DRILLS.length).toBe(10);
    expect(ALL_INTERACTIVE_DRILLS.length).toBe(36);
    expect(RECALL_DRILLS.length).toBe(45);

    const fc = FLOWCHART_DRILLS[0];
    const distractors = new Map(
      fc.steps
        .filter((s) => s.isDistractor && s.distractorReason)
        .map((s) => [s.id, s.distractorReason!])
    );

    expect(evaluateOrderedDrill(fc.correctOrder, fc.correctOrder, distractors).passed).toBe(true);

    const withTrap = [...fc.correctOrder.slice(0, 2), 'trap1'];
    const trapRes = evaluateOrderedDrill(withTrap, fc.correctOrder, distractors);
    expect(trapRes.passed).toBe(false);
    expect(trapRes.firstWrongIndex).toBe(2);
    expect(trapRes.message).toContain('Trap');

    const swapped = [fc.correctOrder[1], fc.correctOrder[0], ...fc.correctOrder.slice(2)];
    const orderRes = evaluateOrderedDrill(swapped, fc.correctOrder, distractors);
    expect(orderRes.passed).toBe(false);
    expect(orderRes.firstWrongIndex).toBe(0);
  });

  it('preserves 100% backward compatibility loading v1 JSON backups missing v2 fields', () => {
    const legacyV1 = JSON.stringify({
      version: 1,
      theme: 'dark',
      lens: 'python',
      blindMode: true,
      planner: {
        mode: 'sprint',
        examDate: '2026-11-20',
        hoursPerDay: 4.5,
        includeBeginnerPrimer: false,
      },
      completedChunks: { 'm1-c1': true },
      flaggedChunks: {},
      labProgress: {},
      exerciseProgress: {},
      examProgress: {},
      drillMastered: {},
      drillNeedsReview: {},
      drafts: {},
      wandboxEndpoint: 'https://wandbox.org/api/compile.json',
    });

    const parsed = validateBackupJson(legacyV1);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.state.completedChunks['m1-c1']).toBe(true);
      expect(parsed.state.completedVizTasks).toEqual({});
      expect(parsed.state.interactiveDrillMastered).toEqual({});
      expect(parsed.state.workbenchDrafts).toEqual({});
      expect(parsed.state.onboardingCompleted).toBe(false);
    }
  });
});
