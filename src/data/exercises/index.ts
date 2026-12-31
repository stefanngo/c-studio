import type { BankExercise, DifficultyTier, ExerciseProgress, SyllabusTopic } from '../../types';
import { EXERCISE_CONTEXTS } from './contexts';
import { EASY_EXERCISES } from './easy';
import { HARD_EXERCISES } from './hard';
import { MODERATE_A_EXERCISES } from './moderateA';
import { MODERATE_B_EXERCISES } from './moderateB';

const RAW_EXERCISES: BankExercise[] = [
  ...EASY_EXERCISES,
  ...MODERATE_A_EXERCISES,
  ...MODERATE_B_EXERCISES,
  ...HARD_EXERCISES,
];

export const ALL_EXERCISES: BankExercise[] = RAW_EXERCISES.map((ex) => ({
  ...ex,
  realLifeContext: ex.realLifeContext ?? EXERCISE_CONTEXTS[ex.id],
}));

export type ExerciseStatusFilter = 'all' | 'unsolved' | 'in-progress' | 'solved';
export type ExerciseSortMode = 'elo-asc' | 'elo-desc' | 'unsolved-first';

export interface ExerciseFilterOptions {
  search: string;
  tier: 'all' | DifficultyTier;
  selectedTopics: SyllabusTopic[];
  topicMatchMode: 'any' | 'all';
  minElo: number;
  maxElo: number;
  statusFilter: ExerciseStatusFilter;
  sortBy: ExerciseSortMode;
  blindMode: boolean;
}

export function isExerciseSolved(progress?: ExerciseProgress): boolean {
  return progress?.status === 'solved' || progress?.status === 'solved-blind';
}

export function filterExercises(
  exercises: BankExercise[],
  options: ExerciseFilterOptions,
  progressMap: Record<string, ExerciseProgress>
): BankExercise[] {
  const q = options.search.trim().toLowerCase();

  const filtered = exercises.filter((ex) => {
    if (options.tier !== 'all' && ex.tier !== options.tier) return false;
    if (ex.elo < options.minElo || ex.elo > options.maxElo) return false;

    if (options.selectedTopics.length > 0) {
      if (options.topicMatchMode === 'all') {
        if (!options.selectedTopics.every((t) => ex.tags.includes(t))) return false;
      } else {
        if (!options.selectedTopics.some((t) => ex.tags.includes(t))) return false;
      }
    }

    const prog = progressMap[ex.id];
    const solved = isExerciseSolved(prog);
    if (options.statusFilter === 'solved' && !solved) return false;
    if (options.statusFilter === 'unsolved' && solved) return false;
    if (options.statusFilter === 'in-progress' && prog?.status !== 'in-progress') return false;

    if (q.length > 0) {
      const inTitle = ex.title.toLowerCase().includes(q);
      const inCode = ex.code.toLowerCase().includes(q);
      const inPrompt = ex.prompt.toLowerCase().includes(q);
      // In Blind Mode, do not match hidden topic tags via search so tags stay concealed
      const inTags = !options.blindMode && ex.tags.some((t) => t.toLowerCase().includes(q));
      if (!inTitle && !inCode && !inPrompt && !inTags) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  if (options.sortBy === 'elo-asc') {
    sorted.sort((a, b) => a.elo - b.elo || a.code.localeCompare(b.code));
  } else if (options.sortBy === 'elo-desc') {
    sorted.sort((a, b) => b.elo - a.elo || a.code.localeCompare(b.code));
  } else {
    sorted.sort((a, b) => {
      const sa = isExerciseSolved(progressMap[a.id]) ? 1 : 0;
      const sb = isExerciseSolved(progressMap[b.id]) ? 1 : 0;
      if (sa !== sb) return sa - sb;
      return a.elo - b.elo || a.code.localeCompare(b.code);
    });
  }

  return sorted;
}

/**
 * Picks a random exercise from the currently filtered subcategory (All Mixed, Difficulty, or Topic).
 * Prioritizes unsolved/in-progress exercises first; falls back to all filtered exercises if all solved.
 */
export function pickShuffleBlind(
  filtered: BankExercise[],
  progressMap: Record<string, ExerciseProgress>,
  excludeId?: string,
  rng: () => number = Math.random
): BankExercise | null {
  if (filtered.length === 0) return null;
  const unsolved = filtered.filter((ex) => !isExerciseSolved(progressMap[ex.id]));
  const primaryPool = unsolved.length > 0 ? unsolved : filtered;
  const pool =
    excludeId && primaryPool.length > 1
      ? primaryPool.filter((ex) => ex.id !== excludeId)
      : primaryPool;
  const idx = Math.floor(rng() * pool.length) % pool.length;
  return pool[idx] ?? null;
}

/**
 * Picks the best next ladder exercise inside the target [+50..+150 Elo] window.
 */
export function pickNextRecommended(
  allExercises: BankExercise[],
  progressMap: Record<string, ExerciseProgress>,
  targetRange: [number, number]
): BankExercise | null {
  const unsolved = allExercises.filter((ex) => !isExerciseSolved(progressMap[ex.id]));
  if (unsolved.length === 0) return allExercises[0] ?? null;

  const [lo, hi] = targetRange;
  const inBand = unsolved
    .filter((ex) => ex.elo >= lo && ex.elo <= hi)
    .sort((a, b) => a.elo - b.elo);
  if (inBand.length > 0) return inBand[0];

  const mid = (lo + hi) / 2;
  return [...unsolved].sort((a, b) => Math.abs(a.elo - mid) - Math.abs(b.elo - mid))[0] ?? null;
}
