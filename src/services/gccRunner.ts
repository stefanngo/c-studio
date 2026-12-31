import type { VirtualFile } from '../types';

export const DEFAULT_WANDBOX_ENDPOINT = 'https://wandbox.org/api';

export interface RunCOptions {
  files: VirtualFile[];
  stdin?: string;
  runtimeArgs?: string[];
  extraFlags?: string[];
  /** When true, pass exactFlags verbatim instead of forcing default -Wall -Wextra -g -std=c11 */
  exactFlags?: string[];
  /** Override which source file is treated as primary entry for Wandbox */
  entryFileName?: string;
  /** Limit compilation strictly to these .c files (if specified) */
  selectedCFiles?: string[];
  enableAsan?: boolean;
  endpoint?: string;
}

export interface RunCResult {
  ok: boolean;
  status: number;
  compiler: string;
  compilerMessage: string;
  programOutput: string;
  programError: string;
  durationMs: number;
  asanFallbackNote?: string;
  networkError?: string;
}

interface WandboxPayload {
  compiler: string;
  code: string;
  codes?: { file: string; code: string }[];
  'compiler-option-raw'?: string;
  'runtime-option-raw'?: string;
  stdin?: string;
}

interface WandboxResponse {
  status?: string;
  signal?: string;
  compiler_output?: string;
  compiler_error?: string;
  compiler_message?: string;
  program_output?: string;
  program_error?: string;
  program_message?: string;
}

let cachedCompiler: string | null = null;

function escapeCString(raw: string): string {
  return raw
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r/g, '')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t');
}

function injectDataFileConstructors(entryCode: string, dataFiles: VirtualFile[]): string {
  if (dataFiles.length === 0) return entryCode;
  const writes = dataFiles
    .map((df, idx) => {
      const escapedName = escapeCString(df.name);
      const escapedBody = escapeCString(df.code);
      return `  { FILE *_csf${idx} = fopen("${escapedName}", "wb"); if (_csf${idx}) { fputs("${escapedBody}", _csf${idx}); fclose(_csf${idx}); } }`;
    })
    .join('\n');

  const hook = `#include <stdio.h>\n__attribute__((constructor)) static void _cstudio_seed_files(void) {\n${writes}\n}\n`;
  return `${hook}\n${entryCode}`;
}

export function buildWandboxPayload(
  options: RunCOptions,
  compilerName: string,
  withAsan: boolean
): WandboxPayload {
  const codeFiles = options.files.filter((f) => !f.isDataFile);
  const dataFiles = options.files.filter((f) => f.isDataFile);

  const entry =
    (options.entryFileName
      ? codeFiles.find((f) => f.name === options.entryFileName)
      : undefined) ??
    (options.selectedCFiles && options.selectedCFiles.length > 0
      ? codeFiles.find((f) => f.name === options.selectedCFiles![0])
      : undefined) ??
    codeFiles.find((f) => f.isEntry) ??
    codeFiles.find((f) => f.name === 'main.c') ??
    codeFiles.find((f) => f.name.endsWith('.c')) ??
    codeFiles[0];

  const others = codeFiles.filter((f) => f !== entry);
  const extraCFiles = options.selectedCFiles
    ? others
        .filter((f) => f.name.endsWith('.c') && options.selectedCFiles!.includes(f.name))
        .map((f) => f.name)
    : others.filter((f) => f.name.endsWith('.c')).map((f) => f.name);

  const flags: string[] = options.exactFlags
    ? [...options.exactFlags]
    : ['-Wall', '-Wextra', '-g', '-std=c11', ...(options.extraFlags ?? [])];

  if (withAsan && !flags.some((f) => f.startsWith('-fsanitize=address'))) {
    flags.push('-fsanitize=address');
  }
  for (const cf of extraCFiles) {
    flags.push(cf);
  }

  const skipDataHook =
    flags.includes('-E') || flags.includes('-S') || flags.includes('-c');
  const entryCode = skipDataHook
    ? entry?.code ?? ''
    : injectDataFileConstructors(entry?.code ?? '', dataFiles);

  const payload: WandboxPayload = {
    compiler: compilerName,
    code: entryCode,
    'compiler-option-raw': flags.join('\n'),
  };

  if (others.length > 0) {
    payload.codes = others.map((f) => ({ file: f.name, code: f.code }));
  }

  if (options.stdin !== undefined && options.stdin.length > 0) {
    payload.stdin = options.stdin;
  }

  if (options.runtimeArgs && options.runtimeArgs.length > 0) {
    payload['runtime-option-raw'] = options.runtimeArgs.join('\n');
  }

  return payload;
}

export function selectBestGccCCompiler(compilers: { name: string; language?: string }[]): string {
  const cCompilers = compilers.filter(
    (c) =>
      c.name.startsWith('gcc-') &&
      (c.language === 'C' || c.name.endsWith('-c'))
  );
  if (cCompilers.some((c) => c.name === 'gcc-head-c')) return 'gcc-head-c';
  if (cCompilers.length > 0) return cCompilers[0].name;
  return 'gcc-head-c';
}

export async function discoverGccCompiler(endpoint = DEFAULT_WANDBOX_ENDPOINT): Promise<string> {
  if (cachedCompiler) return cachedCompiler;
  try {
    const res = await fetch(`${endpoint.replace(/\/$/, '')}/list.json`);
    if (!res.ok) return 'gcc-head-c';
    const list = (await res.json()) as { name: string; language?: string }[];
    cachedCompiler = selectBestGccCCompiler(list);
    return cachedCompiler;
  } catch {
    return 'gcc-head-c';
  }
}

async function executeWandbox(
  endpoint: string,
  payload: WandboxPayload
): Promise<{ data: WandboxResponse; durationMs: number }> {
  const start = performance.now();
  const res = await fetch(`${endpoint.replace(/\/$/, '')}/compile.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Compiler API returned HTTP ${res.status}`);
  }
  const data = (await res.json()) as WandboxResponse;
  return { data, durationMs: Math.round(performance.now() - start) };
}

export async function runCProgram(options: RunCOptions): Promise<RunCResult> {
  const endpoint = (options.endpoint || DEFAULT_WANDBOX_ENDPOINT).replace(/\/$/, '');
  const compiler = await discoverGccCompiler(endpoint);
  const useAsan = Boolean(options.enableAsan);

  try {
    const payload = buildWandboxPayload(options, compiler, useAsan);
    const { data, durationMs } = await executeWandbox(endpoint, payload);

    const compilerMsg = (data.compiler_message || data.compiler_error || data.compiler_output || '').trim();
    const progErr = (data.program_error || '').trim();
    const progOut = data.program_output ?? '';
    const status = data.status !== undefined ? Number(data.status) : -1;

    // Detect remote container sandbox blocking ptrace/LSan/ASan and fall back cleanly
    if (
      useAsan &&
      (progErr.includes('LeakSanitizer has encountered a fatal error') ||
        progErr.includes('ptrace') ||
        compilerMsg.includes('cannot find -lasan'))
    ) {
      const fallbackPayload = buildWandboxPayload(options, compiler, false);
      const fb = await executeWandbox(endpoint, fallbackPayload);
      return {
        ok: Number(fb.data.status ?? -1) === 0,
        status: Number(fb.data.status ?? -1),
        compiler,
        compilerMessage: (fb.data.compiler_message || fb.data.compiler_error || '').trim(),
        programOutput: fb.data.program_output ?? '',
        programError: (fb.data.program_error || '').trim(),
        durationMs: fb.durationMs,
        asanFallbackNote:
          'Remote sandbox blocked AddressSanitizer ptrace; re-ran cleanly with -Wall -Wextra. Export locally for full ASan/valgrind.',
      };
    }

    return {
      ok: status === 0 && !data.signal,
      status,
      compiler,
      compilerMessage: compilerMsg,
      programOutput: progOut,
      programError: data.signal ? `${progErr}\n[Terminated by signal: ${data.signal}]`.trim() : progErr,
      durationMs,
    };
  } catch (err) {
    return {
      ok: false,
      status: -1,
      compiler,
      compilerMessage: '',
      programOutput: '',
      programError: '',
      durationMs: 0,
      networkError:
        err instanceof Error
          ? `${err.message}. Check your internet connection or use Export Local to compile with gcc.`
          : 'Network error reaching compiler API.',
    };
  }
}
