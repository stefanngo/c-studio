import React, { useMemo, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { ManDrawer } from './components/layout/ManDrawer';
import { OnboardingGuide } from './components/layout/OnboardingGuide';
import { SyncModal } from './components/layout/SyncModal';
import { CURRICULUM_MODULES } from './data/curriculum';
import { RECALL_DRILLS } from './data/drills';
import { EXAM_ARENA_SETS } from './data/exams';
import { ALL_EXERCISES } from './data/exercises';
import { ALL_INTERACTIVE_DRILLS } from './data/interactiveDrills';
import { OFFICIAL_LABS } from './data/labs';
import { CurriculumPage } from './pages/CurriculumPage';
import { DashboardPage } from './pages/DashboardPage';
import { DrillsPage } from './pages/DrillsPage';
import { ExamArenaPage } from './pages/ExamArenaPage';
import { ExerciseBankPage } from './pages/ExerciseBankPage';
import { LabsPage } from './pages/LabsPage';
import { ManPagesPage } from './pages/ManPagesPage';
import { RosettaPage } from './pages/RosettaPage';
import { VisualizersPage } from './pages/VisualizersPage';
import { AppStoreProvider, useAppStore } from './store/useAppStore';
import type { NavSection } from './types';
import { computeEstimatedElo, computeOverallReadiness } from './utils/planner';

const CStudioInner: React.FC = () => {
  const { state } = useAppStore();
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [navTarget, setNavTarget] = useState<string | undefined>(undefined);
  const [manOpen, setManOpen] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);
  const [guideManualOpen, setGuideManualOpen] = useState(false);
  const [guideStartAtTour, setGuideStartAtTour] = useState(false);

  const guideOpen = !state.onboardingCompleted || guideManualOpen;

  const readinessPct = useMemo(
    () =>
      computeOverallReadiness(state, {
        modules: CURRICULUM_MODULES,
        labs: OFFICIAL_LABS,
        exercises: ALL_EXERCISES,
        exams: EXAM_ARENA_SETS,
        drills: RECALL_DRILLS,
        interactiveDrills: ALL_INTERACTIVE_DRILLS,
      }),
    [state]
  );

  const eloSummary = useMemo(() => computeEstimatedElo(state, ALL_EXERCISES), [state]);

  const handleNavigate = (nav: NavSection, targetId?: string) => {
    setNavTarget(targetId);
    setActiveNav(nav);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openGuide = (directToTour = false) => {
    setGuideStartAtTour(directToTour);
    setGuideManualOpen(true);
  };

  return (
    <>
      <AppShell
        activeNav={activeNav}
        onSelectNav={(nav) => handleNavigate(nav, undefined)}
        readinessPct={readinessPct}
        eloRating={eloSummary.rating}
        onOpenSync={() => setSyncOpen(true)}
        onOpenGuide={() => openGuide(false)}
      >
        {activeNav === 'dashboard' && (
          <DashboardPage
            onNavigate={handleNavigate}
            onStartTour={() => openGuide(true)}
          />
        )}
        {activeNav === 'curriculum' && <CurriculumPage initialChunkId={navTarget} />}
        {activeNav === 'visualizers' && <VisualizersPage />}
        {activeNav === 'labs' && (
          <LabsPage initialLabId={navTarget} onOpenManDrawer={() => setManOpen(true)} />
        )}
        {activeNav === 'exercises' && (
          <ExerciseBankPage initialEloFilter={navTarget} onOpenManDrawer={() => setManOpen(true)} />
        )}
        {activeNav === 'exams' && (
          <ExamArenaPage initialExamId={navTarget} onOpenManDrawer={() => setManOpen(true)} />
        )}
        {activeNav === 'drills' && <DrillsPage initialTarget={navTarget} />}
        {activeNav === 'man' && <ManPagesPage />}
        {activeNav === 'rosetta' && <RosettaPage />}
      </AppShell>

      <OnboardingGuide
        open={guideOpen}
        startAtTour={guideStartAtTour}
        onClose={() => {
          setGuideManualOpen(false);
          setGuideStartAtTour(false);
        }}
        onNavigate={(nav) => handleNavigate(nav)}
      />
      <ManDrawer
        open={manOpen}
        onClose={() => setManOpen(false)}
        closedBookLocked={activeNav === 'exams'}
      />
      <SyncModal open={syncOpen} onClose={() => setSyncOpen(false)} />
    </>
  );
};

export const App: React.FC = () => (
  <AppStoreProvider>
    <CStudioInner />
  </AppStoreProvider>
);

export default App;
