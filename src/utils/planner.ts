import {
  ALL_SYLLABUS_TOPICS,
  type AppState,
  type BankExercise,
  type CurriculumModule,
  type ExamProblem,
  type InteractiveDrill,
  type LabExercise,
  type NavSection,
  type RecallDrillCard,
  type SyllabusTopic,
} from '../types';

export interface PlannerInputs {
  modules: CurriculumModule[];
  labs: LabExercise[];
  exercises: BankExercise[];
  exams: ExamProblem[];
}

export interface PlannerTaskItem {
  id: string;
  kind: 'lesson' | 'lab' | 'exercise-milestone' | 'exam';
  targetId: string;
  title: string;
  subtitle: string;
  estMinutes: number;
  completed: boolean;
  nav: NavSection;
  badge?: string;
}

export interface StudyDayPlan {
  dayNumber: number;
  label: string;
  dateLabel: string;
  totalMinutes: number;
  completedMinutes: number;
  tasks: PlannerTaskItem[];
}

export interface StudySchedule {
  days: StudyDayPlan[];
  daysUntilExam: number;
  totalMinutes: number;
  totalRemainingMinutes: number;
  paceStatus: 'comfortable' | 'tight' | 'overloaded' | 'self-paced';
  recommendedDailyHours: number;
}

export interface TopicReadiness {
  topic: SyllabusTopic;
  score: number;
  chunksDone: number;
  chunksTotal: number;
  exercisesSolved: number;
  exercisesTotal: number;
  drillsMastered: number;
  drillsTotal: number;
}

export interface EloSummary {
  rating: number;
  solvedCount: number;
  blindSolvedCount: number;
  highestSolvedElo: number;
  nextTargetRange: [number, number];
}

export function isModuleIncludedForState(mod: CurriculumModule, state: AppState): boolean {
  const includePrimer = state.planner.includeBeginnerPrimer || state.lens === 'beginner';
  if (mod.track === 'beginner') return includePrimer;
  if (mod.track === 'python') return state.lens === 'python';
  if (mod.optionalForPython && !includePrimer) return false;
  return true;
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultExamDate(today: Date = new Date()): string {
  const target = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  target.setDate(target.getDate() + 7);
  return formatIsoDate(target);
}

export function computeDaysUntilExam(examDate: string, today: Date = new Date()): number {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const parts = examDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return 7;
  }
  const end = new Date(parts[0], parts[1] - 1, parts[2]);
  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(1, Math.min(60, diffDays));
}

function formatShortDate(base: Date, offsetDays: number): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offsetDays);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

interface MilestoneSpec {
  id: string;
  title: string;
  minElo: number;
  maxElo: number;
  targetCount: number;
  estMinutes: number;
}

const EXERCISE_MILESTONES: Record<string, MilestoneSpec> = {
  m1: {
    id: 'ex-m1',
    title: 'Practice 3 Easy Problems (800–950 Elo)',
    minElo: 800,
    maxElo: 950,
    targetCount: 3,
    estMinutes: 45,
  },
  m2: {
    id: 'ex-m2',
    title: 'Practice 4 Array & String Problems (950–1200 Elo)',
    minElo: 950,
    maxElo: 1200,
    targetCount: 4,
    estMinutes: 70,
  },
  m3: {
    id: 'ex-m3',
    title: 'Practice 4 Pointer & Heap Problems (1200–1400 Elo)',
    minElo: 1200,
    maxElo: 1400,
    targetCount: 4,
    estMinutes: 80,
  },
  m4: {
    id: 'ex-m4',
    title: 'Practice 3 Struct & List Problems (1350–1500 Elo)',
    minElo: 1350,
    maxElo: 1500,
    targetCount: 3,
    estMinutes: 65,
  },
  m5: {
    id: 'ex-m5',
    title: 'Practice 2 Blind-Mode Problems (1450–1600 Elo)',
    minElo: 1450,
    maxElo: 1600,
    targetCount: 2,
    estMinutes: 50,
  },
  m6: {
    id: 'ex-m6',
    title: 'Practice 3 Mixed Challenge Problems (1600–1850 Elo)',
    minElo: 1600,
    maxElo: 1850,
    targetCount: 3,
    estMinutes: 75,
  },
};

function countSolvedInBand(
  state: AppState,
  exercises: BankExercise[],
  minElo: number,
  maxElo: number
): number {
  let count = 0;
  for (const ex of exercises) {
    if (ex.elo >= minElo && ex.elo <= maxElo) {
      const p = state.exerciseProgress[ex.id];
      if (p && (p.status === 'solved' || p.status === 'solved-blind')) {
        count++;
      }
    }
  }
  return count;
}

export function buildOrderedTaskQueue(state: AppState, inputs: PlannerInputs): PlannerTaskItem[] {
  const queue: PlannerTaskItem[] = [];

  const labsById = new Map(inputs.labs.map((l) => [l.id, l]));
  const examsById = new Map(inputs.exams.map((e) => [e.id, e]));

  const pushLab = (labId: string) => {
    const lab = labsById.get(labId);
    if (!lab) return;
    const prog = state.labProgress[lab.id];
    queue.push({
      id: `lab:${lab.id}`,
      kind: 'lab',
      targetId: lab.id,
      title: `${lab.labNumber}: ${lab.title}`,
      subtitle: lab.subtitle,
      estMinutes: lab.estMinutes,
      completed: prog?.status === 'solved',
      nav: 'labs',
      badge: 'Official Lab',
    });
  };

  const pushExam = (examId: string) => {
    const exam = examsById.get(examId);
    if (!exam) return;
    const prog = state.examProgress[exam.id];
    const done = Boolean(prog && prog.submissions.length > 0 && prog.bestScore >= exam.totalPoints * 0.7);
    const tierLabel =
      exam.tier === 'baseline' ? 'Baseline' : exam.tier === 'step-up' ? 'Step-Up' : 'Mixed';
    queue.push({
      id: `exam:${exam.id}`,
      kind: 'exam',
      targetId: exam.id,
      title: `${exam.code}: ${exam.title}`,
      subtitle: `${exam.durationMinutes} min · ${exam.totalPoints} pts`,
      estMinutes: exam.durationMinutes,
      completed: done,
      nav: 'exams',
      badge: tierLabel,
    });
  };

  const pushMilestone = (modKey: string) => {
    const spec = EXERCISE_MILESTONES[modKey];
    if (!spec) return;
    const solved = countSolvedInBand(state, inputs.exercises, spec.minElo, spec.maxElo);
    queue.push({
      id: `milestone:${spec.id}`,
      kind: 'exercise-milestone',
      targetId: `${spec.minElo}-${spec.maxElo}`,
      title: spec.title,
      subtitle: `${Math.min(solved, spec.targetCount)}/${spec.targetCount} solved in ${spec.minElo}–${spec.maxElo} Elo`,
      estMinutes: spec.estMinutes,
      completed: solved >= spec.targetCount,
      nav: 'exercises',
      badge: `${spec.minElo}–${spec.maxElo} Elo`,
    });
  };

  const sortedModules = [...inputs.modules].sort((a, b) => a.order - b.order);

  for (const mod of sortedModules) {
    if (!isModuleIncludedForState(mod, state)) {
      continue;
    }
    const modTag =
      mod.track === 'beginner'
        ? 'Module 0A · Beginner Primer'
        : mod.track === 'python'
          ? 'Module 0B · Python → C Bridge'
          : `Module ${mod.order} · ${mod.lectureRef}`;

    for (const chunk of mod.chunks) {
      // Python track moves faster on M1/M2 syntax basics, spending deeper focus on M3–M6 memory/pointers
      const adjustedMins =
        state.lens === 'python' && (mod.id === 'm1' || mod.id === 'm2')
          ? Math.max(8, Math.round(chunk.estMinutes * 0.85))
          : chunk.estMinutes;

      queue.push({
        id: `chunk:${chunk.id}`,
        kind: 'lesson',
        targetId: chunk.id,
        title: chunk.title,
        subtitle: modTag,
        estMinutes: adjustedMins,
        completed: Boolean(state.completedChunks[chunk.id]),
        nav: 'curriculum',
        badge: mod.track === 'python' ? 'Bridge' : mod.track === 'beginner' ? 'Primer' : 'Lesson',
      });
    }

    if (mod.id === 'm1') {
      pushLab('lab01');
      pushMilestone('m1');
    } else if (mod.id === 'm2') {
      pushLab('lab02');
      pushLab('lab02-buggy');
      pushMilestone('m2');
    } else if (mod.id === 'm3') {
      pushLab('lab03');
      pushLab('lab03-leaky');
      pushMilestone('m3');
    } else if (mod.id === 'm4') {
      pushLab('lab03-io');
      pushLab('lab04');
      pushMilestone('m4');
    } else if (mod.id === 'm5') {
      pushExam('e1');
      pushExam('e2');
      pushMilestone('m5');
    } else if (mod.id === 'm6') {
      pushExam('e3');
      pushExam('e4');
      pushMilestone('m6');
    }
  }

  pushExam('e5');
  pushExam('e6');

  return queue;
}

export function buildStudySchedule(
  state: AppState,
  inputs: PlannerInputs,
  today: Date = new Date()
): StudySchedule {
  const queue = buildOrderedTaskQueue(state, inputs);
  const totalMinutes = queue.reduce((acc, t) => acc + t.estMinutes, 0);
  const totalRemainingMinutes = queue
    .filter((t) => !t.completed)
    .reduce((acc, t) => acc + t.estMinutes, 0);

  const dailyBudget = Math.max(45, Math.round(state.planner.hoursPerDay * 60));
  const daysLeft = computeDaysUntilExam(state.planner.examDate, today);

  if (state.planner.mode === 'self-paced') {
    const days: StudyDayPlan[] = [];
    let current: PlannerTaskItem[] = [];
    let currentMins = 0;

    for (const task of queue) {
      if (current.length > 0 && currentMins + task.estMinutes > dailyBudget * 1.15) {
        days.push({
          dayNumber: days.length + 1,
          label: `Session ${days.length + 1}`,
          dateLabel: 'At your pace',
          totalMinutes: currentMins,
          completedMinutes: current.filter((t) => t.completed).reduce((s, t) => s + t.estMinutes, 0),
          tasks: current,
        });
        current = [];
        currentMins = 0;
      }
      current.push(task);
      currentMins += task.estMinutes;
    }
    if (current.length > 0) {
      days.push({
        dayNumber: days.length + 1,
        label: `Session ${days.length + 1}`,
        dateLabel: 'At your pace',
        totalMinutes: currentMins,
        completedMinutes: current.filter((t) => t.completed).reduce((s, t) => s + t.estMinutes, 0),
        tasks: current,
      });
    }

    return {
      days,
      daysUntilExam: daysLeft,
      totalMinutes,
      totalRemainingMinutes,
      paceStatus: 'self-paced',
      recommendedDailyHours: state.planner.hoursPerDay,
    };
  }

  const numDays = Math.max(1, daysLeft);
  const totalCapacity = numDays * dailyBudget;
  const recommendedDailyHours = Math.round((totalRemainingMinutes / numDays / 60) * 10) / 10;

  let paceStatus: StudySchedule['paceStatus'] = 'comfortable';
  if (totalRemainingMinutes > totalCapacity * 1.2) {
    paceStatus = 'overloaded';
  } else if (totalRemainingMinutes > totalCapacity * 0.9) {
    paceStatus = 'tight';
  }

  const effectiveBucketTarget = Math.max(dailyBudget, Math.ceil(totalMinutes / numDays));
  const buckets: PlannerTaskItem[][] = Array.from({ length: numDays }, () => []);
  const bucketMins: number[] = Array.from({ length: numDays }, () => 0);

  let dayIdx = 0;
  let remainingTotal = totalMinutes;

  for (const task of queue) {
    const daysRemainingAfterThis = numDays - 1 - dayIdx;
    const dynamicTarget =
      daysRemainingAfterThis > 0
        ? Math.max(
            dailyBudget * 0.85,
            Math.min(effectiveBucketTarget * 1.15, remainingTotal / (daysRemainingAfterThis + 1))
          )
        : Number.POSITIVE_INFINITY;

    if (
      dayIdx < numDays - 1 &&
      buckets[dayIdx].length > 0 &&
      bucketMins[dayIdx] + task.estMinutes > dynamicTarget * 1.12
    ) {
      dayIdx++;
    }
    buckets[dayIdx].push(task);
    bucketMins[dayIdx] += task.estMinutes;
    remainingTotal -= task.estMinutes;
  }

  const days: StudyDayPlan[] = buckets.map((tasks, idx) => ({
    dayNumber: idx + 1,
    label: `Day ${idx + 1}`,
    dateLabel: formatShortDate(today, idx),
    totalMinutes: tasks.reduce((s, t) => s + t.estMinutes, 0),
    completedMinutes: tasks.filter((t) => t.completed).reduce((s, t) => s + t.estMinutes, 0),
    tasks,
  }));

  return {
    days,
    daysUntilExam: daysLeft,
    totalMinutes,
    totalRemainingMinutes,
    paceStatus,
    recommendedDailyHours,
  };
}

export function computeTopicReadiness(
  state: AppState,
  inputs: PlannerInputs & { drills: RecallDrillCard[]; interactiveDrills?: InteractiveDrill[] }
): TopicReadiness[] {
  const activeChunks = inputs.modules
    .filter((m) => isModuleIncludedForState(m, state))
    .flatMap((m) => m.chunks);
  const interactiveList = inputs.interactiveDrills ?? [];

  return ALL_SYLLABUS_TOPICS.map((topic) => {
    const topicChunks = activeChunks.filter((c) => c.syllabusTopics.includes(topic));
    const chunksDone = topicChunks.filter((c) => state.completedChunks[c.id]).length;

    const topicExercises = inputs.exercises.filter((e) => e.tags.includes(topic));
    const exercisesSolved = topicExercises.filter((e) => {
      const p = state.exerciseProgress[e.id];
      return p && (p.status === 'solved' || p.status === 'solved-blind');
    }).length;

    const topicMcq = inputs.drills.filter((d) => d.topic === topic);
    const topicInteractive = interactiveList.filter((d) => d.topic === topic);
    const drillsTotal = topicMcq.length + topicInteractive.length;
    const drillsMastered =
      topicMcq.filter((d) => state.drillMastered[d.id]).length +
      topicInteractive.filter((d) => state.interactiveDrillMastered[d.id]).length;

    const chunkRatio = topicChunks.length > 0 ? chunksDone / topicChunks.length : 1;
    const exTarget = Math.min(3, Math.max(1, topicExercises.length));
    const exRatio = topicExercises.length > 0 ? Math.min(1, exercisesSolved / exTarget) : 1;
    const drillRatio = drillsTotal > 0 ? drillsMastered / drillsTotal : 1;

    const score = Math.round(chunkRatio * 40 + exRatio * 40 + drillRatio * 20);

    return {
      topic,
      score,
      chunksDone,
      chunksTotal: topicChunks.length,
      exercisesSolved,
      exercisesTotal: topicExercises.length,
      drillsMastered,
      drillsTotal,
    };
  });
}

export function computeEstimatedElo(state: AppState, exercises: BankExercise[]): EloSummary {
  const solved: { elo: number; blind: boolean }[] = [];
  for (const ex of exercises) {
    const p = state.exerciseProgress[ex.id];
    if (p && (p.status === 'solved' || p.status === 'solved-blind')) {
      solved.push({ elo: ex.elo, blind: p.solvedBlind || p.status === 'solved-blind' });
    }
  }

  if (solved.length === 0) {
    return {
      rating: 800,
      solvedCount: 0,
      blindSolvedCount: 0,
      highestSolvedElo: 0,
      nextTargetRange: [800, 950],
    };
  }

  solved.sort((a, b) => b.elo - a.elo);
  const topK = solved.slice(0, Math.min(5, solved.length));
  const avgTop = topK.reduce((acc, s) => acc + s.elo, 0) / topK.length;
  const blindSolvedCount = solved.filter((s) => s.blind).length;
  const volumeBonus = Math.min(120, solved.length * 4);
  const blindBonus = Math.min(60, blindSolvedCount * 8);
  const rating = Math.max(
    800,
    Math.min(2050, Math.round((avgTop + volumeBonus * 0.4 + blindBonus * 0.4) / 10) * 10)
  );

  const minNext = Math.min(1900, Math.max(800, Math.round((rating + 50) / 50) * 50));
  const maxNext = Math.min(2000, minNext + 150);

  return {
    rating,
    solvedCount: solved.length,
    blindSolvedCount,
    highestSolvedElo: solved[0].elo,
    nextTargetRange: [minNext, maxNext],
  };
}

export function computeOverallReadiness(
  state: AppState,
  inputs: PlannerInputs & { drills: RecallDrillCard[]; interactiveDrills?: InteractiveDrill[] }
): number {
  const activeChunks = inputs.modules
    .filter((m) => isModuleIncludedForState(m, state))
    .flatMap((m) => m.chunks);
  const chunksDone = activeChunks.filter((c) => state.completedChunks[c.id]).length;
  const lessonPct = activeChunks.length > 0 ? chunksDone / activeChunks.length : 0;

  const labsDone = inputs.labs.filter((l) => state.labProgress[l.id]?.status === 'solved').length;
  const labPct = inputs.labs.length > 0 ? labsDone / inputs.labs.length : 0;

  const solvedEx = inputs.exercises.filter((e) => {
    const s = state.exerciseProgress[e.id]?.status;
    return s === 'solved' || s === 'solved-blind';
  }).length;
  const exPct = Math.min(1, solvedEx / 18);

  let examEarned = 0;
  let examMax = 0;
  for (const exam of inputs.exams) {
    examMax += exam.totalPoints;
    examEarned += state.examProgress[exam.id]?.bestScore ?? 0;
  }
  const examPct = examMax > 0 ? Math.min(1, examEarned / (examMax * 0.7)) : 0;

  const interactiveList = inputs.interactiveDrills ?? [];
  const totalDrillsDone =
    inputs.drills.filter((d) => state.drillMastered[d.id]).length +
    interactiveList.filter((d) => state.interactiveDrillMastered[d.id]).length;
  const drillTarget = Math.min(30, inputs.drills.length + interactiveList.length);
  const drillPct = drillTarget > 0 ? Math.min(1, totalDrillsDone / drillTarget) : 0;

  return Math.round(lessonPct * 25 + labPct * 20 + exPct * 25 + examPct * 20 + drillPct * 10);
}
