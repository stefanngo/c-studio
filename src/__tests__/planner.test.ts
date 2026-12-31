import { describe, expect, it } from 'vitest';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { RECALL_DRILLS } from '../data/drills';
import { EXAM_ARENA_SETS } from '../data/exams';
import { ALL_EXERCISES } from '../data/exercises';
import { OFFICIAL_LABS } from '../data/labs';
import { createDefaultState } from '../store/useAppStore';
import { ALL_SYLLABUS_TOPICS } from '../types';
import {
  buildStudySchedule,
  computeEstimatedElo,
  computeTopicReadiness,
} from '../utils/planner';

const inputs = {
  modules: CURRICULUM_MODULES,
  labs: OFFICIAL_LABS,
  exercises: ALL_EXERCISES,
  exams: EXAM_ARENA_SETS,
  drills: RECALL_DRILLS,
};

describe('flexible study planner & readiness', () => {
  it('distributes default 7-day sprint cleanly across 7 days', () => {
    const today = new Date(2026, 10, 10);
    const state = createDefaultState(today);
    const sched = buildStudySchedule(state, inputs, today);
    expect(sched.daysUntilExam).toBe(7);
    expect(sched.days).toHaveLength(7);
    expect(sched.days.every((d) => d.tasks.length > 0)).toBe(true);
  });

  it('reflows dynamically for custom exam date and self-paced mode', () => {
    const today = new Date(2026, 10, 10);
    const state = createDefaultState(today);
    state.planner.examDate = '2026-11-14'; // 4 days
    const fourDay = buildStudySchedule(state, inputs, today);
    expect(fourDay.days).toHaveLength(4);

    state.planner.mode = 'self-paced';
    state.planner.hoursPerDay = 2;
    const selfPaced = buildStudySchedule(state, inputs, today);
    expect(selfPaced.paceStatus).toBe('self-paced');
    expect(selfPaced.days.length).toBeGreaterThan(7);
  });

  it('includes Module 0 chunks when beginner lens is selected', () => {
    const today = new Date(2026, 10, 10);
    const pyState = createDefaultState(today);
    pyState.lens = 'python';
    pyState.planner.includeBeginnerPrimer = false;
    const pyTasks = buildStudySchedule(pyState, inputs, today).days.flatMap((d) => d.tasks);

    const begState = createDefaultState(today);
    begState.lens = 'beginner';
    const begTasks = buildStudySchedule(begState, inputs, today).days.flatMap((d) => d.tasks);

    expect(pyTasks.some((t) => t.targetId === 'm0-c1')).toBe(false);
    expect(begTasks.some((t) => t.targetId === 'm0-c1')).toBe(true);
  });

  it('computes readiness across all 13 syllabus topics and increases Elo on solves', () => {
    const state = createDefaultState();
    const readiness = computeTopicReadiness(state, inputs);
    expect(readiness).toHaveLength(ALL_SYLLABUS_TOPICS.length);

    state.exerciseProgress['ex-31'] = {
      status: 'solved-blind',
      bestPassed: 4,
      totalTests: 4,
      bestScore: 100,
      maxScore: 100,
      usedHints: false,
      solvedBlind: true,
      attempts: 1,
      lastUpdated: Date.now(),
    };
    const elo = computeEstimatedElo(state, ALL_EXERCISES);
    expect(elo.solvedCount).toBe(1);
    expect(elo.blindSolvedCount).toBe(1);
    expect(elo.rating).toBeGreaterThanOrEqual(1400);
  });
});
