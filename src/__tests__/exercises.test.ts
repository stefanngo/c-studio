import { describe, expect, it } from 'vitest';
import {
  ALL_EXERCISES,
  filterExercises,
  pickNextRecommended,
  pickShuffleBlind,
} from '../data/exercises';
import { ALL_SYLLABUS_TOPICS, type ExerciseProgress } from '../types';

describe('60-problem Elo Exercise Bank & Blind Mode', () => {
  it('contains exactly 60 unique exercises with exact 12/33/15 (20/55/25%) split', () => {
    expect(ALL_EXERCISES).toHaveLength(60);

    const ids = new Set(ALL_EXERCISES.map((e) => e.id));
    const codes = new Set(ALL_EXERCISES.map((e) => e.code));
    expect(ids.size).toBe(60);
    expect(codes.size).toBe(60);

    const easy = ALL_EXERCISES.filter((e) => e.tier === 'easy');
    const moderate = ALL_EXERCISES.filter((e) => e.tier === 'moderate');
    const hard = ALL_EXERCISES.filter((e) => e.tier === 'hard');

    expect(easy).toHaveLength(12);
    expect(moderate).toHaveLength(33);
    expect(hard).toHaveLength(15);

    expect(easy.every((e) => e.elo >= 800 && e.elo <= 1000)).toBe(true);
    expect(moderate.every((e) => e.elo >= 1100 && e.elo <= 1600)).toBe(true);
    expect(hard.every((e) => e.elo >= 1700 && e.elo <= 2000)).toBe(true);
  });

  it('covers every single syllabus topic and has non-empty hints, tests, and catches', () => {
    for (const topic of ALL_SYLLABUS_TOPICS) {
      const count = ALL_EXERCISES.filter((e) => e.tags.includes(topic)).length;
      expect(count, `Topic ${topic} should have exercises`).toBeGreaterThanOrEqual(4);
    }
    for (const ex of ALL_EXERCISES) {
      expect(ex.tags.length).toBeGreaterThanOrEqual(2);
      expect(ex.tests.length).toBeGreaterThanOrEqual(3);
      expect(ex.hints).toHaveLength(3);
      expect(ex.catchTitle.length).toBeGreaterThan(3);
      expect(ex.files.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('conceals topic tags from keyword search when Blind Mode is enabled', () => {
    const baseOpts = {
      search: 'Double Pointers',
      tier: 'all' as const,
      selectedTopics: [],
      topicMatchMode: 'any' as const,
      minElo: 800,
      maxElo: 2000,
      statusFilter: 'all' as const,
      sortBy: 'elo-asc' as const,
    };
    const visibleHits = filterExercises(ALL_EXERCISES, { ...baseOpts, blindMode: false }, {});
    const blindHits = filterExercises(ALL_EXERCISES, { ...baseOpts, blindMode: true }, {});
    expect(visibleHits.length).toBeGreaterThan(blindHits.length);
  });

  it('Shuffle & Blind Pick prioritizes unsolved exercises within any active subcategory', () => {
    const easy = ALL_EXERCISES.filter((e) => e.tier === 'easy');
    const prog: Record<string, ExerciseProgress> = {};
    for (const ex of easy.slice(0, 11)) {
      prog[ex.id] = {
        status: 'solved',
        bestPassed: 4,
        totalTests: 4,
        bestScore: 100,
        maxScore: 100,
        usedHints: false,
        solvedBlind: false,
        attempts: 1,
        lastUpdated: 1,
      };
    }
    const lastUnsolved = easy[11];
    const picked = pickShuffleBlind(easy, prog, undefined, () => 0.42);
    expect(picked?.id).toBe(lastUnsolved.id);

    const rec = pickNextRecommended(ALL_EXERCISES, prog, [1100, 1250]);
    expect(rec).not.toBeNull();
    expect(rec!.elo).toBeGreaterThanOrEqual(1100);
    expect(rec!.elo).toBeLessThanOrEqual(1250);
  });
});
