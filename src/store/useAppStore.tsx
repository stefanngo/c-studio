import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_WANDBOX_ENDPOINT } from '../services/gccRunner';
import type {
  AppState,
  ExamSubmission,
  ExerciseProgress,
  LanguageMode,
  LearnerLens,
  PlannerSettings,
  ReviewQueueItem,
  ThemeMode,
  WorkbenchDraft,
  WorkspaceLayoutMode,
} from '../types';
import { getDefaultExamDate } from '../utils/planner';
import { decodeSyncCode, encodeSyncCode, mergeSyncPayload } from '../utils/syncCode';

export const STORAGE_KEY = 'c-studio-state-v1';
export const DEFAULT_LOCAL_BRIDGE_URL = 'http://127.0.0.1:4174';

export function createDefaultState(today: Date = new Date()): AppState {
  return {
    version: 1,
    theme: 'light',
    language: 'en',
    workspaceLayout: 'scroll',
    lens: 'python',
    blindMode: false,
    onboardingCompleted: false,
    planner: {
      mode: 'sprint',
      examDate: getDefaultExamDate(today),
      hoursPerDay: 4.5,
      includeBeginnerPrimer: false,
    },
    completedChunks: {},
    completedQuickChecks: {},
    flaggedChunks: {},
    completedVizTasks: {},
    labProgress: {},
    exerciseProgress: {},
    examProgress: {},
    drillMastered: {},
    drillNeedsReview: {},
    interactiveDrillMastered: {},
    interactiveDrillNeedsReview: {},
    reviewQueue: {},
    drafts: {},
    workbenchDrafts: {},
    wandboxEndpoint: DEFAULT_WANDBOX_ENDPOINT,
    useLocalBridge: false,
    localBridgeUrl: DEFAULT_LOCAL_BRIDGE_URL,
  };
}

export function validateBackupJson(
  raw: string
): { ok: true; state: AppState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Backup file is not a valid JSON object.' };
    }
    if (parsed.version !== 1) {
      return { ok: false, error: 'Unsupported backup version. Expected version 1.' };
    }
    if (!parsed.planner || typeof parsed.planner.hoursPerDay !== 'number') {
      return { ok: false, error: 'Backup file is missing planner settings.' };
    }
    const base = createDefaultState();
    const merged: AppState = {
      ...base,
      ...parsed,
      version: 1,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      language: parsed.language === 'vi' ? 'vi' : 'en',
      workspaceLayout: parsed.workspaceLayout === 'tabbed' ? 'tabbed' : 'scroll',
      lens: parsed.lens === 'beginner' ? 'beginner' : 'python',
      blindMode: Boolean(parsed.blindMode),
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
      planner: {
        mode: parsed.planner.mode === 'self-paced' ? 'self-paced' : 'sprint',
        examDate: typeof parsed.planner.examDate === 'string' ? parsed.planner.examDate : base.planner.examDate,
        hoursPerDay: Math.max(0.5, Math.min(14, parsed.planner.hoursPerDay)),
        includeBeginnerPrimer: Boolean(parsed.planner.includeBeginnerPrimer),
      },
      completedChunks: parsed.completedChunks && typeof parsed.completedChunks === 'object' ? parsed.completedChunks : {},
      completedQuickChecks:
        parsed.completedQuickChecks && typeof parsed.completedQuickChecks === 'object'
          ? parsed.completedQuickChecks
          : {},
      flaggedChunks: parsed.flaggedChunks && typeof parsed.flaggedChunks === 'object' ? parsed.flaggedChunks : {},
      completedVizTasks:
        parsed.completedVizTasks && typeof parsed.completedVizTasks === 'object' ? parsed.completedVizTasks : {},
      labProgress: parsed.labProgress && typeof parsed.labProgress === 'object' ? parsed.labProgress : {},
      exerciseProgress: parsed.exerciseProgress && typeof parsed.exerciseProgress === 'object' ? parsed.exerciseProgress : {},
      examProgress: parsed.examProgress && typeof parsed.examProgress === 'object' ? parsed.examProgress : {},
      drillMastered: parsed.drillMastered && typeof parsed.drillMastered === 'object' ? parsed.drillMastered : {},
      drillNeedsReview: parsed.drillNeedsReview && typeof parsed.drillNeedsReview === 'object' ? parsed.drillNeedsReview : {},
      interactiveDrillMastered:
        parsed.interactiveDrillMastered && typeof parsed.interactiveDrillMastered === 'object'
          ? parsed.interactiveDrillMastered
          : {},
      interactiveDrillNeedsReview:
        parsed.interactiveDrillNeedsReview && typeof parsed.interactiveDrillNeedsReview === 'object'
          ? parsed.interactiveDrillNeedsReview
          : {},
      reviewQueue:
        parsed.reviewQueue && typeof parsed.reviewQueue === 'object' ? parsed.reviewQueue : {},
      drafts: parsed.drafts && typeof parsed.drafts === 'object' ? parsed.drafts : {},
      workbenchDrafts:
        parsed.workbenchDrafts && typeof parsed.workbenchDrafts === 'object' ? parsed.workbenchDrafts : {},
      wandboxEndpoint:
        typeof parsed.wandboxEndpoint === 'string' && parsed.wandboxEndpoint.startsWith('http')
          ? parsed.wandboxEndpoint
          : DEFAULT_WANDBOX_ENDPOINT,
      useLocalBridge: Boolean(parsed.useLocalBridge),
      localBridgeUrl:
        typeof parsed.localBridgeUrl === 'string' && parsed.localBridgeUrl.startsWith('http')
          ? parsed.localBridgeUrl
          : DEFAULT_LOCAL_BRIDGE_URL,
    };
    return { ok: true, state: merged };
  } catch {
    return { ok: false, error: 'Could not parse JSON backup file.' };
  }
}

export function loadPersistedState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const res = validateBackupJson(raw);
    return res.ok ? res.state : createDefaultState();
  } catch {
    return createDefaultState();
  }
}

export interface ExerciseRunRecord {
  passed: number;
  total: number;
  score: number;
  maxScore: number;
  usedHints: boolean;
  blind: boolean;
}

interface AppStoreContextValue {
  state: AppState;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setLanguage: (lang: LanguageMode) => void;
  toggleLanguage: () => void;
  setWorkspaceLayout: (layout: WorkspaceLayoutMode) => void;
  setLens: (lens: LearnerLens) => void;
  setBlindMode: (blind: boolean) => void;
  toggleBlindMode: () => void;
  setOnboardingCompleted: (done: boolean) => void;
  updatePlanner: (patch: Partial<PlannerSettings>) => void;
  toggleChunkComplete: (chunkId: string) => void;
  markQuickCheckPassed: (chunkId: string) => void;
  toggleChunkFlagged: (chunkId: string) => void;
  markVizTaskComplete: (taskId: string) => void;
  addToReviewQueue: (item: Omit<ReviewQueueItem, 'missedAt'>) => void;
  clearFromReviewQueue: (id: string) => void;
  recordLabResult: (labId: string, passedChecks: number, totalChecks: number) => void;
  recordExerciseResult: (exerciseId: string, run: ExerciseRunRecord) => void;
  recordExamSubmission: (examId: string, sub: ExamSubmission) => void;
  setDrillStatus: (drillId: string, status: 'mastered' | 'review' | 'none') => void;
  setInteractiveDrillStatus: (drillId: string, status: 'mastered' | 'review' | 'none') => void;
  saveDraft: (problemId: string, fileName: string, code: string) => void;
  resetDrafts: (problemId: string) => void;
  saveWorkbenchDraft: (problemId: string, draft: WorkbenchDraft) => void;
  resetWorkbenchDraft: (problemId: string) => void;
  setWandboxEndpoint: (endpoint: string) => void;
  setUseLocalBridge: (enabled: boolean) => void;
  setLocalBridgeUrl: (url: string) => void;
  getSyncCode: () => string;
  applySyncCode: (token: string, mode: 'merge' | 'replace') => { ok: boolean; error?: string };
  exportJsonBackup: () => string;
  importJsonBackup: (rawJson: string) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadPersistedState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = state.language;
  }, [state.theme, state.language]);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setLanguage = useCallback((language: LanguageMode) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const toggleLanguage = useCallback(() => {
    setState((prev) => ({ ...prev, language: prev.language === 'vi' ? 'en' : 'vi' }));
  }, []);

  const setWorkspaceLayout = useCallback((workspaceLayout: WorkspaceLayoutMode) => {
    setState((prev) => ({ ...prev, workspaceLayout }));
  }, []);

  const setUseLocalBridge = useCallback((useLocalBridge: boolean) => {
    setState((prev) => ({ ...prev, useLocalBridge }));
  }, []);

  const setLocalBridgeUrl = useCallback((localBridgeUrl: string) => {
    setState((prev) => ({
      ...prev,
      localBridgeUrl: localBridgeUrl.trim() || DEFAULT_LOCAL_BRIDGE_URL,
    }));
  }, []);

  const setLens = useCallback((lens: LearnerLens) => {
    setState((prev) => ({
      ...prev,
      lens,
      planner: {
        ...prev.planner,
        includeBeginnerPrimer: lens === 'beginner',
      },
    }));
  }, []);

  const setBlindMode = useCallback((blindMode: boolean) => {
    setState((prev) => ({ ...prev, blindMode }));
  }, []);

  const toggleBlindMode = useCallback(() => {
    setState((prev) => ({ ...prev, blindMode: !prev.blindMode }));
  }, []);

  const setOnboardingCompleted = useCallback((onboardingCompleted: boolean) => {
    setState((prev) => ({ ...prev, onboardingCompleted }));
  }, []);

  const updatePlanner = useCallback((patch: Partial<PlannerSettings>) => {
    setState((prev) => ({
      ...prev,
      planner: { ...prev.planner, ...patch },
    }));
  }, []);

  const toggleChunkComplete = useCallback((chunkId: string) => {
    setState((prev) => {
      const next = { ...prev.completedChunks };
      if (next[chunkId]) {
        delete next[chunkId];
      } else {
        next[chunkId] = true;
      }
      return { ...prev, completedChunks: next };
    });
  }, []);

  const markQuickCheckPassed = useCallback((chunkId: string) => {
    setState((prev) => {
      const nextQueue = { ...prev.reviewQueue };
      delete nextQueue[`chunk:${chunkId}`];
      return {
        ...prev,
        completedQuickChecks: { ...prev.completedQuickChecks, [chunkId]: true },
        reviewQueue: nextQueue,
      };
    });
  }, []);

  const addToReviewQueue = useCallback((item: Omit<ReviewQueueItem, 'missedAt'>) => {
    setState((prev) => ({
      ...prev,
      reviewQueue: {
        ...prev.reviewQueue,
        [item.id]: { ...item, missedAt: Date.now() },
      },
    }));
  }, []);

  const clearFromReviewQueue = useCallback((id: string) => {
    setState((prev) => {
      if (!prev.reviewQueue[id]) return prev;
      const next = { ...prev.reviewQueue };
      delete next[id];
      return { ...prev, reviewQueue: next };
    });
  }, []);

  const toggleChunkFlagged = useCallback((chunkId: string) => {
    setState((prev) => {
      const next = { ...prev.flaggedChunks };
      if (next[chunkId]) {
        delete next[chunkId];
      } else {
        next[chunkId] = true;
      }
      return { ...prev, flaggedChunks: next };
    });
  }, []);

  const markVizTaskComplete = useCallback((taskId: string) => {
    setState((prev) => {
      if (prev.completedVizTasks[taskId]) return prev;
      return {
        ...prev,
        completedVizTasks: { ...prev.completedVizTasks, [taskId]: true },
      };
    });
  }, []);

  const recordLabResult = useCallback((labId: string, passedChecks: number, totalChecks: number) => {
    setState((prev) => {
      const existing = prev.labProgress[labId];
      const bestPassed = Math.max(existing?.passedChecks ?? 0, passedChecks);
      const effectiveTotal = Math.max(existing?.totalChecks ?? 0, totalChecks);
      const solved = effectiveTotal > 0 && bestPassed >= effectiveTotal;
      return {
        ...prev,
        labProgress: {
          ...prev.labProgress,
          [labId]: {
            status: solved ? 'solved' : 'in-progress',
            passedChecks: bestPassed,
            totalChecks: effectiveTotal,
            attempts: (existing?.attempts ?? 0) + 1,
            lastUpdated: Date.now(),
          },
        },
      };
    });
  }, []);

  const recordExerciseResult = useCallback((exerciseId: string, run: ExerciseRunRecord) => {
    setState((prev) => {
      const existing = prev.exerciseProgress[exerciseId];
      const solvedNow = run.total > 0 && run.passed >= run.total;
      const wasSolved = existing?.status === 'solved' || existing?.status === 'solved-blind';
      const solvedBlindNow = solvedNow && run.blind;
      const solvedBlindEver = Boolean(existing?.solvedBlind || solvedBlindNow);

      let status: ExerciseProgress['status'] = 'in-progress';
      if (solvedBlindEver) {
        status = 'solved-blind';
      } else if (solvedNow || wasSolved) {
        status = 'solved';
      }

      const nextProg: ExerciseProgress = {
        status,
        bestPassed: Math.max(existing?.bestPassed ?? 0, run.passed),
        totalTests: Math.max(existing?.totalTests ?? 0, run.total),
        bestScore: Math.max(existing?.bestScore ?? 0, run.score),
        maxScore: Math.max(existing?.maxScore ?? 0, run.maxScore),
        usedHints: existing ? existing.usedHints && run.usedHints : run.usedHints,
        solvedBlind: solvedBlindEver,
        attempts: (existing?.attempts ?? 0) + 1,
        lastUpdated: Date.now(),
      };

      return {
        ...prev,
        exerciseProgress: {
          ...prev.exerciseProgress,
          [exerciseId]: nextProg,
        },
      };
    });
  }, []);

  const recordExamSubmission = useCallback((examId: string, sub: ExamSubmission) => {
    setState((prev) => {
      const existing = prev.examProgress[examId];
      const submissions = [...(existing?.submissions ?? []), sub];
      const bestScore = Math.max(existing?.bestScore ?? 0, sub.score);
      return {
        ...prev,
        examProgress: {
          ...prev.examProgress,
          [examId]: {
            submissions,
            lastScore: sub.score,
            bestScore,
            maxScore: sub.maxScore,
          },
        },
      };
    });
  }, []);

  const setDrillStatus = useCallback((drillId: string, status: 'mastered' | 'review' | 'none') => {
    setState((prev) => {
      const mastered = { ...prev.drillMastered };
      const review = { ...prev.drillNeedsReview };
      delete mastered[drillId];
      delete review[drillId];
      if (status === 'mastered') mastered[drillId] = true;
      if (status === 'review') review[drillId] = true;
      return { ...prev, drillMastered: mastered, drillNeedsReview: review };
    });
  }, []);

  const setInteractiveDrillStatus = useCallback(
    (drillId: string, status: 'mastered' | 'review' | 'none') => {
      setState((prev) => {
        const mastered = { ...prev.interactiveDrillMastered };
        const review = { ...prev.interactiveDrillNeedsReview };
        delete mastered[drillId];
        delete review[drillId];
        if (status === 'mastered') mastered[drillId] = true;
        if (status === 'review') review[drillId] = true;
        return {
          ...prev,
          interactiveDrillMastered: mastered,
          interactiveDrillNeedsReview: review,
        };
      });
    },
    []
  );

  const saveDraft = useCallback((problemId: string, fileName: string, code: string) => {
    setState((prev) => ({
      ...prev,
      drafts: {
        ...prev.drafts,
        [problemId]: {
          ...(prev.drafts[problemId] ?? {}),
          [fileName]: code,
        },
      },
    }));
  }, []);

  const resetDrafts = useCallback((problemId: string) => {
    setState((prev) => {
      const next = { ...prev.drafts };
      delete next[problemId];
      return { ...prev, drafts: next };
    });
  }, []);

  const saveWorkbenchDraft = useCallback((problemId: string, draft: WorkbenchDraft) => {
    setState((prev) => ({
      ...prev,
      workbenchDrafts: {
        ...prev.workbenchDrafts,
        [problemId]: draft,
      },
    }));
  }, []);

  const resetWorkbenchDraft = useCallback((problemId: string) => {
    setState((prev) => {
      const next = { ...prev.workbenchDrafts };
      delete next[problemId];
      return { ...prev, workbenchDrafts: next };
    });
  }, []);

  const setWandboxEndpoint = useCallback((wandboxEndpoint: string) => {
    setState((prev) => ({
      ...prev,
      wandboxEndpoint: wandboxEndpoint.trim() || DEFAULT_WANDBOX_ENDPOINT,
    }));
  }, []);

  const getSyncCode = useCallback(() => encodeSyncCode(state), [state]);

  const applySyncCode = useCallback((token: string, mode: 'merge' | 'replace') => {
    const decoded = decodeSyncCode(token);
    if (!decoded.ok) {
      return { ok: false, error: decoded.error };
    }
    setState((prev) => mergeSyncPayload(prev, decoded.data, mode));
    return { ok: true };
  }, []);

  const exportJsonBackup = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const importJsonBackup = useCallback((rawJson: string) => {
    const parsed = validateBackupJson(rawJson);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error };
    }
    setState(parsed.state);
    return { ok: true };
  }, []);

  const resetAllProgress = useCallback(() => {
    setState((prev) => ({
      ...createDefaultState(),
      theme: prev.theme,
      language: prev.language,
      workspaceLayout: prev.workspaceLayout,
      lens: prev.lens,
      onboardingCompleted: prev.onboardingCompleted,
      wandboxEndpoint: prev.wandboxEndpoint,
      useLocalBridge: prev.useLocalBridge,
      localBridgeUrl: prev.localBridgeUrl,
    }));
  }, []);

  const value = useMemo<AppStoreContextValue>(
    () => ({
      state,
      setTheme,
      toggleTheme,
      setLanguage,
      toggleLanguage,
      setWorkspaceLayout,
      setLens,
      setBlindMode,
      toggleBlindMode,
      setOnboardingCompleted,
      updatePlanner,
      toggleChunkComplete,
      markQuickCheckPassed,
      toggleChunkFlagged,
      markVizTaskComplete,
      addToReviewQueue,
      clearFromReviewQueue,
      recordLabResult,
      recordExerciseResult,
      recordExamSubmission,
      setDrillStatus,
      setInteractiveDrillStatus,
      saveDraft,
      resetDrafts,
      saveWorkbenchDraft,
      resetWorkbenchDraft,
      setWandboxEndpoint,
      setUseLocalBridge,
      setLocalBridgeUrl,
      getSyncCode,
      applySyncCode,
      exportJsonBackup,
      importJsonBackup,
      resetAllProgress,
    }),
    [
      state,
      setTheme,
      toggleTheme,
      setLanguage,
      toggleLanguage,
      setWorkspaceLayout,
      setLens,
      setBlindMode,
      toggleBlindMode,
      setOnboardingCompleted,
      updatePlanner,
      toggleChunkComplete,
      markQuickCheckPassed,
      toggleChunkFlagged,
      markVizTaskComplete,
      addToReviewQueue,
      clearFromReviewQueue,
      recordLabResult,
      recordExerciseResult,
      recordExamSubmission,
      setDrillStatus,
      setInteractiveDrillStatus,
      saveDraft,
      resetDrafts,
      saveWorkbenchDraft,
      resetWorkbenchDraft,
      setWandboxEndpoint,
      setUseLocalBridge,
      setLocalBridgeUrl,
      getSyncCode,
      applySyncCode,
      exportJsonBackup,
      importJsonBackup,
      resetAllProgress,
    ]
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
};

export function useAppStore(): AppStoreContextValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }
  return ctx;
}
