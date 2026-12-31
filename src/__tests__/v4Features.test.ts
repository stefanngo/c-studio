import { describe, expect, it } from 'vitest';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { ALL_EXERCISES } from '../data/exercises';
import { OFFICIAL_LABS } from '../data/labs';
import { PYTHON_TO_C_ROSETTA, ROSETTA_GRAND_SCHEME } from '../data/pythonRosetta';
import { getAllTranslatedLessonIds, getLessonVi } from '../i18n/curriculumVi';
import { getExerciseContextVi } from '../i18n/exercisesVi';
import { getLabBriefingVi } from '../i18n/labsVi';
import { ROSETTA_ENTRIES_VI } from '../i18n/rosettaVi';
import { NAV_LABELS, SECTION_GUIDES } from '../i18n/ui';
import {
  createEmptyTerminalSession,
  executeTerminalLine,
  localPreprocessFallback,
  parseGccInvocation,
  splitChainedCommands,
  tokenizeShell,
} from '../services/terminalEngine';
import { createDefaultState, validateBackupJson } from '../store/useAppStore';
import type { NavSection, VirtualFile } from '../types';

describe('C Studio v4 — Interactive GCC Terminal, Real-Life Framing, Lab Briefs & EN/VI', () => {
  const sampleFiles: VirtualFile[] = [
    {
      name: 'helper.h',
      code: '#ifndef HELPER_H\n#define HELPER_H\n#define SCALE 10\nint double_val(int x);\n#endif\n',
      readOnly: true,
    },
    {
      name: 'main.c',
      code: '#include <stdio.h>\n#include "helper.h"\nint main(void) {\n    printf("%d\\n", SCALE);\n    return 0;\n}\n',
      isEntry: true,
    },
  ];

  it('tokenizes shell arguments, splits &&/; chains, and parses custom GCC flags cleanly', () => {
    expect(tokenizeShell('gcc -Wall -DMSG="hi there" main.c -o app')).toEqual([
      'gcc',
      '-Wall',
      '-DMSG=hi there',
      'main.c',
      '-o',
      'app',
    ]);

    expect(splitChainedCommands('gcc -Wall main.c -o app && ./app; ls -la')).toEqual([
      { cmd: 'gcc -Wall main.c -o app', op: 'start' },
      { cmd: './app', op: '&&' },
      { cmd: 'ls -la', op: ';' },
    ]);

    const parsed = parseGccInvocation([
      '-Wall',
      '-Wextra',
      '-DDEBUG',
      '-O2',
      '-fsanitize=address',
      'main.c',
      'q1.c',
      '-o',
      'q1',
    ]);
    expect(parsed.cFiles).toEqual(['main.c', 'q1.c']);
    expect(parsed.outputFile).toBe('q1');
    expect(parsed.hasAsan).toBe(true);
    expect(parsed.flags).toContain('-DDEBUG');
    expect(parsed.flags).toContain('-O2');

    const pre = parseGccInvocation(['-E', 'main.c', '-o', 'main.i']);
    expect(pre.preprocessOnly).toBe(true);
    expect(pre.outputFile).toBe('main.i');
  });

  it('executes built-in Linux workspace inspection commands (ls, cat, grep, wc, pwd, help)', async () => {
    const baseCtx = {
      problemId: 'lab-demo',
      files: sampleFiles,
      stdin: '',
      wandboxEndpoint: 'https://wandbox.org/api',
      useLocalBridge: false,
      localBridgeUrl: 'http://127.0.0.1:4174',
      session: createEmptyTerminalSession(),
    };

    const lsRes = await executeTerminalLine('ls -la', baseCtx);
    expect(lsRes.exitCode).toBe(0);
    expect(lsRes.stdout).toContain('helper.h');
    expect(lsRes.stdout).toContain('main.c');

    const catRes = await executeTerminalLine('cat helper.h', baseCtx);
    expect(catRes.exitCode).toBe(0);
    expect(catRes.stdout).toContain('#define SCALE 10');

    const grepRes = await executeTerminalLine('grep SCALE helper.h', baseCtx);
    expect(grepRes.exitCode).toBe(0);
    expect(grepRes.stdout).toContain('3: #define SCALE 10');

    const pp = localPreprocessFallback('main.c', sampleFiles, ['-DDEBUG']);
    expect(pp).toContain('#define SCALE 10');
    expect(pp).toContain('DEBUG=1');
  });

  it('preserves v1 backup compatibility and defaults new v4 state fields cleanly', () => {
    const def = createDefaultState();
    expect(def.language).toBe('en');
    expect(def.workspaceLayout).toBe('scroll');
    expect(def.useLocalBridge).toBe(false);

    // Simulate older v1 JSON without language / workspaceLayout / useLocalBridge
    const legacy = JSON.stringify({
      version: 1,
      theme: 'dark',
      lens: 'beginner',
      planner: { mode: 'sprint', examDate: '2026-12-31', hoursPerDay: 4, includeBeginnerPrimer: true },
    });
    const parsed = validateBackupJson(legacy);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.state.language).toBe('en');
      expect(parsed.state.workspaceLayout).toBe('scroll');
      expect(parsed.state.useLocalBridge).toBe(false);
    }
  });

  it('provides real-life context in both EN and VI for all 60 exercises', () => {
    expect(ALL_EXERCISES.length).toBe(60);
    for (const ex of ALL_EXERCISES) {
      expect(ex.realLifeContext && ex.realLifeContext.length > 40).toBe(true);
      const vi = getExerciseContextVi(ex.id);
      expect(vi && vi.length > 40).toBe(true);
    }
  });

  it('provides structured official lab briefings in both EN and VI for all 7 labs', () => {
    expect(OFFICIAL_LABS.length).toBe(7);
    for (const lab of OFFICIAL_LABS) {
      expect(lab.briefing).toBeDefined();
      expect(lab.briefing!.providedFiles.length).toBeGreaterThanOrEqual(1);
      expect(lab.briefing!.tasks.length).toBeGreaterThanOrEqual(4);
      const vi = getLabBriefingVi(lab.id);
      expect(vi).not.toBeNull();
      expect(vi!.tasks.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('covers all 33 lessons with Vietnamese translations, non-giveaway fill blanks, and zero raw LaTeX leaks', () => {
    const allChunks = CURRICULUM_MODULES.flatMap((m) => m.chunks);
    expect(allChunks.length).toBe(33);
    expect(getAllTranslatedLessonIds().length).toBe(33);

    const rawLatexRegex = /\$[A-Za-z0-9\\][^$\n]{1,40}\$/;
    for (const chunk of allChunks) {
      const vi = getLessonVi(chunk.id);
      expect(vi, `Missing Vietnamese translation for ${chunk.id}`).not.toBeNull();
      expect(vi!.title.length).toBeGreaterThan(5);
      expect(vi!.walkthrough && vi!.walkthrough.length > 0).toBe(true);

      // Ensure no giveaway placeholders like "1 <= x and x <= 10"
      if (chunk.codeFill) {
        for (const blank of chunk.codeFill.blanks) {
          expect(blank.placeholder.toLowerCase()).not.toContain('1 <= x and x <= 10');
          expect(blank.placeholder.toLowerCase()).not.toContain('stop at 4');
        }
      }

      // Guard against raw LaTeX leaks in Vietnamese translations too
      const viJoined = [
        vi!.title,
        vi!.whyItMatters ?? '',
        ...(vi!.walkthrough ?? []),
        ...(vi!.corePoints ?? []),
        ...(vi!.goDeeper?.paragraphs ?? []),
      ].join('\n');
      expect(rawLatexRegex.test(viJoined), `Raw LaTeX leaked in VI ${chunk.id}`).toBe(false);
    }
  });

  it('ships a 20-entry Python -> C Rosetta Appendix and guides for all 9 sidebar sections', () => {
    expect(PYTHON_TO_C_ROSETTA.length).toBe(20);
    expect(ROSETTA_GRAND_SCHEME.length).toBe(6);
    for (const item of PYTHON_TO_C_ROSETTA) {
      expect(ROSETTA_ENTRIES_VI[item.id]).toBeDefined();
    }

    const navSections: NavSection[] = [
      'dashboard',
      'curriculum',
      'visualizers',
      'drills',
      'labs',
      'exercises',
      'exams',
      'man',
      'rosetta',
    ];
    for (const sec of navSections) {
      expect(NAV_LABELS.en[sec].label.length).toBeGreaterThan(0);
      expect(NAV_LABELS.vi[sec].label.length).toBeGreaterThan(0);
      expect(SECTION_GUIDES.en[sec].features.length).toBeGreaterThanOrEqual(1);
      expect(SECTION_GUIDES.vi[sec].features.length).toBeGreaterThanOrEqual(1);
    }
    expect(NAV_LABELS.en.exercises.shortHint).toBe('60 rated exercises');
    expect(NAV_LABELS.en.exercises.shortHint.toLowerCase()).not.toContain('blind');
  });
});
