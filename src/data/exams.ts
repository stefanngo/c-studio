import type { ExamProblem } from '../types';
import { EXAMS_PART_A } from './examsA';
import { EXAMS_PART_B } from './examsB';

export const EXAM_ARENA_SETS: ExamProblem[] = [...EXAMS_PART_A, ...EXAMS_PART_B];

export const EXAM_TIER_META = {
  baseline: {
    label: 'Baseline · Mock-Level',
    durationBadge: '60 min',
    description: 'Matches the official VGU Mock Exam difficulty so you master the q1.c workflow and core patterns.',
  },
  'step-up': {
    label: 'Step-Up · Harder',
    durationBadge: '90 min',
    description: 'Steps up pointer indirection, dynamic strings, linked lists, and zero-leak edge cases beyond the mock.',
  },
  mixed: {
    label: 'Mixed · Comprehensive',
    durationBadge: '120 min',
    description: 'Full-syllabus capstones blending flat N-D tensors, callbacks, recursive BSTs, and 2D algorithms.',
  },
} as const;
