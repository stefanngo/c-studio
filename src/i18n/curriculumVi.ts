import type { BugAnatomyItem } from '../types';
import { CURRICULUM_VI_PART1 } from './curriculumViPart1';
import { CURRICULUM_VI_PART2 } from './curriculumViPart2';

export interface LessonViTranslation {
  title: string;
  whyItMatters?: string;
  beginnerIntro?: string;
  pythonBridge?: string;
  walkthrough?: string[];
  corePoints?: string[];
  hardwareNote?: string;
  bugAnatomy?: BugAnatomyItem[];
  goDeeper?: {
    title: string;
    paragraphs: string[];
  };
  cramSummary?: string[];
  quickCheck?: {
    question: string;
    options: string[];
    explanation: string;
  };
}

export const MODULE_TITLES_VI: Record<string, string> = {
  m0: 'Bắt đầu từ số 0 với C',
  m0b: 'Cầu nối Python → C',
  m1: 'Biên dịch GCC, Kiểu dữ liệu & Điều khiển',
  m2: 'Mảng, Chuỗi & Gỡ lỗi (Debug)',
  m3: 'Con trỏ, Bộ nhớ Heap & Ma trận int **',
  m4: 'I/O, File, Struct, Linked List & Cây BST',
  m5: 'Function Pointer, Tensor N-D & Bitwise',
  m6: 'Chiến thuật Thi 60 phút & Sổ tay man 3',
};

const ALL_LESSONS_VI: Record<string, LessonViTranslation> = {
  ...CURRICULUM_VI_PART1,
  ...CURRICULUM_VI_PART2,
};

export function getModuleTitleVi(moduleId: string): string | null {
  return MODULE_TITLES_VI[moduleId] ?? null;
}

export function getLessonVi(chunkId: string): LessonViTranslation | null {
  return ALL_LESSONS_VI[chunkId] ?? null;
}

export function getAllTranslatedLessonIds(): string[] {
  return Object.keys(ALL_LESSONS_VI);
}
