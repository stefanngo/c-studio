import type { TestCase, VirtualFile } from '../types';

export function buildGccCommand(files: VirtualFile[], extraFlags: string[] = []): string {
  const cFiles = files.filter((f) => f.name.endsWith('.c')).map((f) => f.name);
  const flags = ['-Wall', '-Wextra', '-g', '-std=c11', ...extraFlags];
  const outName = cFiles.includes('main.c') ? 'q1' : cFiles[0]?.replace(/\.c$/, '') || 'prog';
  return `gcc ${flags.join(' ')} ${cFiles.join(' ')} -o ${outName}`;
}

export function buildLocalScript(
  folderName: string,
  files: VirtualFile[],
  tests: TestCase[] = [],
  extraFlags: string[] = []
): string {
  const safeDir = folderName.toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
  const lines: string[] = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    `mkdir -p "${safeDir}/samples"`,
    `cd "${safeDir}"`,
    '',
  ];

  for (const file of files) {
    lines.push(`cat << 'CSTUDIO_EOF' > "${file.name}"`);
    lines.push(file.code.replace(/\r\n/g, '\n'));
    lines.push('CSTUDIO_EOF');
    lines.push('');
  }

  for (const tc of tests.filter((t) => !t.hidden)) {
    const safeId = tc.id.replace(/[^a-z0-9_-]+/gi, '_');
    lines.push(`cat << 'CSTUDIO_EOF' > "samples/${safeId}.in"`);
    lines.push(tc.stdin.replace(/\r\n/g, '\n'));
    lines.push('CSTUDIO_EOF');
    lines.push(`cat << 'CSTUDIO_EOF' > "samples/${safeId}.out"`);
    lines.push(tc.expectedStdout.replace(/\r\n/g, '\n'));
    lines.push('CSTUDIO_EOF');
    lines.push('');
  }

  const cmd = buildGccCommand(files, extraFlags);
  lines.push(`echo "Compiling: ${cmd}"`);
  lines.push(cmd);
  lines.push('echo "Build OK! Run tests with:"');
  const outBin = files.some((f) => f.name === 'main.c')
    ? './q1'
    : `./${files.find((f) => f.name.endsWith('.c'))?.name.replace(/\.c$/, '') || 'prog'}`;

  if (tests.filter((t) => !t.hidden).length > 0) {
    for (const tc of tests.filter((t) => !t.hidden)) {
      const safeId = tc.id.replace(/[^a-z0-9_-]+/gi, '_');
      lines.push(`echo "  ${outBin} < samples/${safeId}.in | diff -wB - samples/${safeId}.out"`);
    }
  } else {
    lines.push(`echo "  ${outBin}"`);
    lines.push(`echo "  valgrind --leak-check=full ${outBin}"`);
  }

  return lines.join('\n') + '\n';
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
