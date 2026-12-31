export type LearnerLens = 'beginner' | 'python';
export type ThemeMode = 'light' | 'dark';
export type LanguageMode = 'en' | 'vi';
export type WorkspaceLayoutMode = 'tabbed' | 'scroll';
export type NavSection =
  | 'dashboard'
  | 'curriculum'
  | 'visualizers'
  | 'labs'
  | 'exercises'
  | 'exams'
  | 'drills'
  | 'man'
  | 'rosetta';

export type SyllabusTopic =
  | 'Types & Overflow'
  | 'Control Flow'
  | 'Functions & Recursion'
  | 'Arrays & 2D'
  | 'Strings'
  | 'Pointers'
  | 'Double Pointers'
  | 'Dynamic Memory'
  | 'Structs'
  | 'Linked Lists'
  | 'Function Pointers'
  | 'I/O & Parsing'
  | 'Preprocessor & Bitwise';

export const ALL_SYLLABUS_TOPICS: SyllabusTopic[] = [
  'Types & Overflow',
  'Control Flow',
  'Functions & Recursion',
  'Arrays & 2D',
  'Strings',
  'Pointers',
  'Double Pointers',
  'Dynamic Memory',
  'Structs',
  'Linked Lists',
  'Function Pointers',
  'I/O & Parsing',
  'Preprocessor & Bitwise',
];

export type DifficultyTier = 'easy' | 'moderate' | 'hard';
export type ExamTier = 'baseline' | 'step-up' | 'mixed';

export type VisualizerId =
  | 'build-pipeline'
  | 'bits-types'
  | 'memory-pointers'
  | 'array-memory'
  | 'struct-list'
  | 'call-stack'
  | 'decomposition';

export interface VirtualFile {
  name: string;
  code: string;
  readOnly?: boolean;
  isEntry?: boolean;
  isDataFile?: boolean;
}

export interface TestCase {
  id: string;
  name: string;
  stdin: string;
  expectedStdout: string;
  points: number;
  hidden?: boolean;
  part?: string;
}

export interface PrimmSnippet {
  id: string;
  title: string;
  predictPrompt: string;
  code: string;
  expectedOutput: string;
  investigatePrompt: string;
  modifyPrompt: string;
}

export interface QuickCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface WorkedTraceStep {
  line: number;
  code: string;
  state: string;
  why: string;
}

export interface WorkedTrace {
  title: string;
  caption?: string;
  code: string;
  steps: WorkedTraceStep[];
}

export interface PythonComparison {
  title?: string;
  pythonCode: string;
  cCode: string;
  whatPythonHid: string;
}

export interface BugAnatomyItem {
  trap: string;
  whatBreaks: string;
  fix: string;
}

export interface MicroPractice {
  prompt: string;
  code?: string;
  placeholder?: string;
  expectedAnswer: string;
  acceptedAnswers?: string[];
  hint: string;
  explanation: string;
}

export interface CodeFillBlank {
  id: string;
  placeholder: string;
  expected: string;
  accepted?: string[];
}

export interface CodeFillExercise {
  title: string;
  prompt: string;
  /** Lines containing `___0___`, `___1___` placeholders for inline code blanks */
  templateLines: string[];
  blanks: CodeFillBlank[];
  hint: string;
  explanation: string;
}

export interface GoDeeperBlock {
  title: string;
  paragraphs: string[];
  code?: string;
}

export interface ComparisonTableBlock {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface LessonChunk {
  id: string;
  moduleId: string;
  title: string;
  estMinutes: number;
  syllabusTopics: SyllabusTopic[];
  /** Action-oriented label for the /tutor Big-Picture Skill Tree */
  skillGoal?: string;
  prerequisites?: string[];
  unlocks?: string;
  /** Marks syntax basics that Python learners can skim quickly */
  fastTrackForPython?: boolean;
  fastTrackNote?: string;
  /** Concrete problem-first framing before introducing jargon */
  whyItMatters?: string;
  beginnerIntro: string;
  pythonBridge: string;
  /** Plain-English real-numbers walkthrough paragraphs, bullet points, or steps */
  walkthrough?: string[];
  /** Optional structured comparison or step table rendered inside How It Works */
  comparisonTable?: ComparisonTableBlock;
  corePoints: string[];
  codeExample?: {
    caption: string;
    code: string;
  };
  workedTrace?: WorkedTrace;
  pythonComparison?: PythonComparison;
  /** Faded scaffolding: fill 1-2 missing lines of C before full exercises */
  codeFill?: CodeFillExercise;
  /** Hands-on quick prediction/trace practice */
  microPractice?: MicroPractice;
  /** Hardware reality & exam edge cases + Go Deeper */
  hardwareNote: string;
  pitfalls: string[];
  bugAnatomy?: BugAnatomyItem[];
  goDeeper?: GoDeeperBlock;
  cramSummary?: string[];
  primm?: PrimmSnippet;
  visualizerId?: VisualizerId;
  quickCheck?: QuickCheck;
}

export interface CurriculumModule {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  lectureRef: string;
  /** 'beginner' = Module 0A, 'python' = Module 0B, 'all' (default) = shared spine */
  track?: 'all' | 'beginner' | 'python';
  bigPictureGoal?: string;
  optionalForPython?: boolean;
  chunks: LessonChunk[];
}

export interface LabBriefing {
  purpose: string;
  providedFiles: { name: string; role: string }[];
  tasks: string[];
  verificationNote: string;
}

export interface LabExercise {
  id: string;
  labNumber: string;
  title: string;
  subtitle: string;
  estMinutes: number;
  syllabusTopics: SyllabusTopic[];
  description: string;
  briefing?: LabBriefing;
  files: VirtualFile[];
  compileFlags: string[];
  hints: string[];
  checkMode: 'check-macro' | 'stdout';
  expectedStdout?: string;
  totalChecks: number;
  allowDebugToggle?: boolean;
  allowAsan?: boolean;
  isBugHunt?: boolean;
}

export interface BankExercise {
  id: string;
  code: string;
  title: string;
  elo: number;
  tier: DifficultyTier;
  tags: SyllabusTopic[];
  estMinutes: number;
  /** Real-world scenario giving concrete problem context before the function spec */
  realLifeContext?: string;
  prompt: string;
  constraints?: string;
  files: VirtualFile[];
  tests: TestCase[];
  maxScore: number;
  hints: [string, string, string];
  catchTitle: string;
  catchExplanation: string;
  checkMode: 'check-macro' | 'io';
}

export interface ExamPart {
  letter: 'a' | 'b' | 'c' | 'd';
  title: string;
  points: number;
  description: string;
  sampleInput: string;
  sampleOutput: string;
}

export interface ExamProblem {
  id: string;
  code: string;
  title: string;
  tier: ExamTier;
  recommendedOrder: number;
  durationMinutes: number;
  totalPoints: number;
  summary: string;
  whenToTake: string;
  syllabusTopics: SyllabusTopic[];
  rules: string[];
  parts: ExamPart[];
  files: VirtualFile[];
  tests: TestCase[];
  hints: string[];
}

export interface RecallDrillCard {
  id: string;
  topic: SyllabusTopic;
  kind: 'predict' | 'trap' | 'syntax' | 'ub';
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type FlowNodeKind = 'input' | 'decision' | 'loop' | 'memory' | 'action' | 'return';

export interface FlowchartStepOption {
  id: string;
  label: string;
  sublabel?: string;
  kind: FlowNodeKind;
  isDistractor?: boolean;
  distractorReason?: string;
}

export interface FlowchartDrill {
  id: string;
  mode: 'flowchart';
  topic: SyllabusTopic;
  title: string;
  scenario: string;
  goal: string;
  steps: FlowchartStepOption[];
  /** Ordered IDs of the exact required steps (excluding distractors) */
  correctOrder: string[];
  explanation: string;
}

export interface MemoryWireStep {
  id: string;
  label: string;
  detail: string;
  region: 'stack' | 'heap' | 'pointer' | 'struct';
  isDistractor?: boolean;
  distractorReason?: string;
}

export interface MemoryWireDrill {
  id: string;
  mode: 'memory-wire';
  topic: SyllabusTopic;
  title: string;
  scenario: string;
  prompt: string;
  codeContext: string;
  items: MemoryWireStep[];
  correctOrder: string[];
  explanation: string;
}

export interface BugTraceDrill {
  id: string;
  mode: 'bug-trace';
  topic: SyllabusTopic;
  title: string;
  scenario: string;
  failingInput: string;
  /** Lines of C code (1-indexed for user selection) */
  codeLines: string[];
  bugLine: number;
  explanation: string;
  fixLine: string;
}

export type CBlockKind =
  | 'var'
  | 'assign'
  | 'malloc'
  | 'free'
  | 'ptr-write'
  | 'array-set'
  | 'if'
  | 'for'
  | 'while'
  | 'print'
  | 'return';

export interface CBlockNode {
  id: string;
  kind: CBlockKind;
  /** C type for `var` / `malloc` declarations */
  varType?: 'int' | 'int *' | 'double' | 'char';
  /** Target variable, pointer, or array name */
  name?: string;
  /** Initial value, RHS expression, malloc count, or print expression */
  expr?: string;
  /** Array index expression for `array-set` */
  indexExpr?: string;
  /** Boolean condition for `if` / `while` / `for` */
  cond?: string;
  /** `for` loop initializer (e.g. `int i = 0`) and step (e.g. `i = i + 1`) */
  loopInit?: string;
  loopStep?: string;
  /** Nested statements inside C-shaped blocks (`if`, `for`, `while`) */
  body?: CBlockNode[];
  /** Optional `else` body for `if` blocks */
  elseBody?: CBlockNode[];
  /** Short human caption on the block */
  note?: string;
}

export interface BlockPaletteItem {
  paletteId: string;
  label: string;
  category: 'control' | 'memory' | 'variables' | 'io';
  block: Omit<CBlockNode, 'id'>;
  isTrap?: boolean;
  trapReason?: string;
}

export interface BlockChallengeDrill {
  id: string;
  mode: 'block-lab';
  topic: SyllabusTopic;
  title: string;
  scenario: string;
  goal: string;
  /** Pre-populated stack variables/arrays available before block 1 runs */
  initialEnv?: Record<string, number | number[]>;
  starterBlocks: CBlockNode[];
  palette: BlockPaletteItem[];
  check: {
    expectedStdout?: string[];
    expectedReturn?: number;
    expectedVars?: Record<string, number>;
    requireZeroLeaks?: boolean;
    requireZeroFaults?: boolean;
    requireNestedBlock?: boolean;
  };
  solutionBlocks: CBlockNode[];
  explanation: string;
}

export interface PythonBugDrill {
  id: string;
  mode: 'python-bug';
  topic: SyllabusTopic;
  title: string;
  pythonCode: string;
  cCodeLines: string[];
  bugLine: number;
  pythonHabit: string;
  fixLine: string;
  explanation: string;
}

export interface ReviewQueueItem {
  id: string;
  kind: 'lesson-check' | 'block-lab' | 'memory-wire' | 'bug-trace' | 'python-bug' | 'mcq';
  targetId: string;
  title: string;
  topic: SyllabusTopic;
  missedAt: number;
}

export type InteractiveDrill =
  | FlowchartDrill
  | MemoryWireDrill
  | BugTraceDrill
  | BlockChallengeDrill
  | PythonBugDrill;

export interface WorkbenchFlowNode {
  id: string;
  kind: FlowNodeKind;
  label: string;
  detail: string;
}

export interface WorkbenchMemoryEntry {
  id: string;
  name: string;
  region: 'stack' | 'heap';
  typeInfo: string;
  ownerNote: string;
  freedChecked: boolean;
}

export interface WorkbenchDraft {
  flowNodes: WorkbenchFlowNode[];
  blockProgram?: CBlockNode[];
  memoryEntries: WorkbenchMemoryEntry[];
  traceCols: string[];
  traceRows: string[][];
}

export interface ManPageEntry {
  name: string;
  header: string;
  category: 'Memory' | 'Strings' | 'I/O' | 'Algorithms & Conversion';
  prototype: string;
  summary: string;
  returns: string;
  examGotcha: string;
  example: string;
}

export type ExerciseStatus = 'not-started' | 'in-progress' | 'solved' | 'solved-blind';

export interface ExerciseProgress {
  status: ExerciseStatus;
  bestPassed: number;
  totalTests: number;
  bestScore: number;
  maxScore: number;
  usedHints: boolean;
  solvedBlind: boolean;
  attempts: number;
  lastUpdated: number;
}

export interface LabProgress {
  status: 'not-started' | 'in-progress' | 'solved';
  passedChecks: number;
  totalChecks: number;
  attempts: number;
  lastUpdated: number;
}

export interface ExamSubmission {
  timestamp: number;
  score: number;
  maxScore: number;
  passedTests: number;
  totalTests: number;
  closedBook: boolean;
  durationSec: number;
}

export interface ExamProgress {
  submissions: ExamSubmission[];
  lastScore: number;
  bestScore: number;
  maxScore: number;
}

export interface PlannerSettings {
  mode: 'sprint' | 'self-paced';
  examDate: string; // YYYY-MM-DD
  hoursPerDay: number;
  includeBeginnerPrimer: boolean;
}

export interface AppState {
  version: 1;
  theme: ThemeMode;
  language: LanguageMode;
  workspaceLayout: WorkspaceLayoutMode;
  lens: LearnerLens;
  blindMode: boolean;
  onboardingCompleted: boolean;
  planner: PlannerSettings;
  completedChunks: Record<string, boolean>;
  completedQuickChecks: Record<string, boolean>;
  flaggedChunks: Record<string, boolean>;
  completedVizTasks: Record<string, boolean>;
  labProgress: Record<string, LabProgress>;
  exerciseProgress: Record<string, ExerciseProgress>;
  examProgress: Record<string, ExamProgress>;
  drillMastered: Record<string, boolean>;
  drillNeedsReview: Record<string, boolean>;
  interactiveDrillMastered: Record<string, boolean>;
  interactiveDrillNeedsReview: Record<string, boolean>;
  reviewQueue: Record<string, ReviewQueueItem>;
  drafts: Record<string, Record<string, string>>;
  workbenchDrafts: Record<string, WorkbenchDraft>;
  wandboxEndpoint: string;
  useLocalBridge: boolean;
  localBridgeUrl: string;
}
