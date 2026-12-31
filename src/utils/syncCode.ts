import type { AppState } from '../types';

export interface SyncPayload {
  v: 1;
  lens: AppState['lens'];
  blindMode: boolean;
  planner: AppState['planner'];
  completedChunks: Record<string, boolean>;
  completedQuickChecks?: Record<string, boolean>;
  flaggedChunks: Record<string, boolean>;
  completedVizTasks?: Record<string, boolean>;
  labProgress: AppState['labProgress'];
  exerciseProgress: AppState['exerciseProgress'];
  examProgress: AppState['examProgress'];
  drillMastered: Record<string, boolean>;
  drillNeedsReview: Record<string, boolean>;
  interactiveDrillMastered?: Record<string, boolean>;
  interactiveDrillNeedsReview?: Record<string, boolean>;
  reviewQueue?: AppState['reviewQueue'];
}

const PREFIX = 'CSTUDIO1';

function fnv1aHex(str: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function extractSyncPayload(state: AppState): SyncPayload {
  return {
    v: 1,
    lens: state.lens,
    blindMode: state.blindMode,
    planner: state.planner,
    completedChunks: state.completedChunks,
    completedQuickChecks: state.completedQuickChecks,
    flaggedChunks: state.flaggedChunks,
    completedVizTasks: state.completedVizTasks,
    labProgress: state.labProgress,
    exerciseProgress: state.exerciseProgress,
    examProgress: state.examProgress,
    drillMastered: state.drillMastered,
    drillNeedsReview: state.drillNeedsReview,
    interactiveDrillMastered: state.interactiveDrillMastered,
    interactiveDrillNeedsReview: state.interactiveDrillNeedsReview,
    reviewQueue: state.reviewQueue,
  };
}

export function encodeSyncCode(state: AppState): string {
  const json = JSON.stringify(extractSyncPayload(state));
  const payload = toBase64Url(json);
  const checksum = fnv1aHex(payload);
  return `${PREFIX}.${checksum}.${payload}`;
}

export function decodeSyncCode(
  rawToken: string
): { ok: true; data: SyncPayload } | { ok: false; error: string } {
  const token = rawToken.trim();
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== PREFIX) {
    return { ok: false, error: 'Invalid sync code format. Expected a code starting with CSTUDIO1.' };
  }
  const [, checksum, payload] = parts;
  if (fnv1aHex(payload) !== checksum) {
    return { ok: false, error: 'Sync code checksum mismatch — make sure the full code was copied.' };
  }
  try {
    const parsed = JSON.parse(fromBase64Url(payload)) as Partial<SyncPayload>;
    if (parsed.v !== 1 || typeof parsed.completedChunks !== 'object' || !parsed.planner) {
      return { ok: false, error: 'Sync code payload is missing required fields.' };
    }
    return { ok: true, data: parsed as SyncPayload };
  } catch {
    return { ok: false, error: 'Could not decode sync code payload.' };
  }
}

export function mergeSyncPayload(
  current: AppState,
  incoming: SyncPayload,
  mode: 'merge' | 'replace'
): AppState {
  if (mode === 'replace') {
    return {
      ...current,
      lens: incoming.lens,
      blindMode: incoming.blindMode,
      planner: incoming.planner,
      completedChunks: incoming.completedChunks ?? {},
      completedQuickChecks: incoming.completedQuickChecks ?? {},
      flaggedChunks: incoming.flaggedChunks ?? {},
      completedVizTasks: incoming.completedVizTasks ?? {},
      labProgress: incoming.labProgress ?? {},
      exerciseProgress: incoming.exerciseProgress ?? {},
      examProgress: incoming.examProgress ?? {},
      drillMastered: incoming.drillMastered ?? {},
      drillNeedsReview: incoming.drillNeedsReview ?? {},
      interactiveDrillMastered: incoming.interactiveDrillMastered ?? {},
      interactiveDrillNeedsReview: incoming.interactiveDrillNeedsReview ?? {},
      reviewQueue: incoming.reviewQueue ?? {},
    };
  }

  const mergedExercises = { ...current.exerciseProgress };
  for (const [id, inc] of Object.entries(incoming.exerciseProgress ?? {})) {
    const cur = mergedExercises[id];
    if (!cur) {
      mergedExercises[id] = inc;
    } else {
      const rank = { 'not-started': 0, 'in-progress': 1, solved: 2, 'solved-blind': 3 };
      const bestStatus = rank[inc.status] >= rank[cur.status] ? inc.status : cur.status;
      mergedExercises[id] = {
        status: bestStatus,
        bestPassed: Math.max(cur.bestPassed, inc.bestPassed),
        totalTests: Math.max(cur.totalTests, inc.totalTests),
        bestScore: Math.max(cur.bestScore, inc.bestScore),
        maxScore: Math.max(cur.maxScore, inc.maxScore),
        usedHints: cur.usedHints && inc.usedHints,
        solvedBlind: cur.solvedBlind || inc.solvedBlind,
        attempts: Math.max(cur.attempts, inc.attempts),
        lastUpdated: Math.max(cur.lastUpdated, inc.lastUpdated),
      };
    }
  }

  const mergedLabs = { ...current.labProgress };
  for (const [id, inc] of Object.entries(incoming.labProgress ?? {})) {
    const cur = mergedLabs[id];
    if (!cur || inc.passedChecks > cur.passedChecks) {
      mergedLabs[id] = inc;
    }
  }

  const mergedExams = { ...current.examProgress };
  for (const [id, inc] of Object.entries(incoming.examProgress ?? {})) {
    const cur = mergedExams[id];
    if (!cur) {
      mergedExams[id] = inc;
    } else {
      const combinedSubs = [...cur.submissions, ...inc.submissions]
        .filter((s, idx, arr) => arr.findIndex((x) => x.timestamp === s.timestamp) === idx)
        .sort((a, b) => a.timestamp - b.timestamp);
      const last = combinedSubs[combinedSubs.length - 1];
      mergedExams[id] = {
        submissions: combinedSubs,
        lastScore: last ? last.score : Math.max(cur.lastScore, inc.lastScore),
        bestScore: Math.max(cur.bestScore, inc.bestScore),
        maxScore: Math.max(cur.maxScore, inc.maxScore),
      };
    }
  }

  return {
    ...current,
    completedChunks: { ...current.completedChunks, ...incoming.completedChunks },
    completedQuickChecks: {
      ...current.completedQuickChecks,
      ...(incoming.completedQuickChecks ?? {}),
    },
    flaggedChunks: { ...current.flaggedChunks, ...incoming.flaggedChunks },
    completedVizTasks: { ...current.completedVizTasks, ...(incoming.completedVizTasks ?? {}) },
    labProgress: mergedLabs,
    exerciseProgress: mergedExercises,
    examProgress: mergedExams,
    drillMastered: { ...current.drillMastered, ...incoming.drillMastered },
    drillNeedsReview: { ...current.drillNeedsReview, ...incoming.drillNeedsReview },
    interactiveDrillMastered: {
      ...current.interactiveDrillMastered,
      ...(incoming.interactiveDrillMastered ?? {}),
    },
    interactiveDrillNeedsReview: {
      ...current.interactiveDrillNeedsReview,
      ...(incoming.interactiveDrillNeedsReview ?? {}),
    },
    reviewQueue: { ...current.reviewQueue, ...(incoming.reviewQueue ?? {}) },
  };
}
