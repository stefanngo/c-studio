import type { VirtualFile } from '../types';
import { runCProgram } from './gccRunner';

export interface VirtualBinary {
  name: string;
  cFiles: string[];
  flags: string[];
  builtAt: number;
}

export interface TerminalSessionState {
  artifacts: Record<string, string>;
  binaries: Record<string, VirtualBinary>;
  lastCompiledBin: string | null;
}

export interface TerminalExecContext {
  problemId: string;
  files: VirtualFile[];
  stdin: string;
  wandboxEndpoint: string;
  useLocalBridge: boolean;
  localBridgeUrl: string;
  session: TerminalSessionState;
}

export interface TerminalExecResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  clearScreen?: boolean;
  nextSession: TerminalSessionState;
  durationMs: number;
  engineLabel: string;
}

export function createEmptyTerminalSession(): TerminalSessionState {
  return {
    artifacts: {},
    binaries: {},
    lastCompiledBin: null,
  };
}

/** Tokenize a simple POSIX shell command preserving quoted strings */
export function tokenizeShell(cmd: string): string[] {
  const tokens: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < cmd.length; i++) {
    const ch = cmd[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else if (ch === '\\' && quote === '"' && i + 1 < cmd.length) {
        cur += cmd[++i];
      } else {
        cur += ch;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (cur.length > 0) {
        tokens.push(cur);
        cur = '';
      }
    } else {
      cur += ch;
    }
  }
  if (cur.length > 0) tokens.push(cur);
  return tokens;
}

/** Split chained shell commands by && or ; outside quotes */
export function splitChainedCommands(input: string): { cmd: string; op: 'start' | '&&' | ';' }[] {
  const parts: { cmd: string; op: 'start' | '&&' | ';' }[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  let nextOp: 'start' | '&&' | ';' = 'start';

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      cur += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === '&' && input[i + 1] === '&') {
      if (cur.trim()) parts.push({ cmd: cur.trim(), op: nextOp });
      cur = '';
      nextOp = '&&';
      i++;
      continue;
    }
    if (ch === ';') {
      if (cur.trim()) parts.push({ cmd: cur.trim(), op: nextOp });
      cur = '';
      nextOp = ';';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) parts.push({ cmd: cur.trim(), op: nextOp });
  return parts;
}

export interface ParsedGccInvocation {
  flags: string[];
  cFiles: string[];
  oFiles: string[];
  aFiles: string[];
  outputFile: string | null;
  preprocessOnly: boolean;
  assemblyOnly: boolean;
  compileOnly: boolean;
  hasAsan: boolean;
}

export function parseGccInvocation(args: string[]): ParsedGccInvocation {
  const flags: string[] = [];
  const cFiles: string[] = [];
  const oFiles: string[] = [];
  const aFiles: string[] = [];
  let outputFile: string | null = null;
  let preprocessOnly = false;
  let assemblyOnly = false;
  let compileOnly = false;
  let hasAsan = false;

  for (let i = 0; i < args.length; i++) {
    const tok = args[i];
    if (tok === '-o' && i + 1 < args.length) {
      outputFile = args[++i];
    } else if (tok.startsWith('-o') && tok.length > 2) {
      outputFile = tok.slice(2);
    } else if (tok === '-E') {
      preprocessOnly = true;
      flags.push(tok);
    } else if (tok === '-S') {
      assemblyOnly = true;
      flags.push(tok);
    } else if (tok === '-c') {
      compileOnly = true;
      flags.push(tok);
    } else if (tok.startsWith('-')) {
      if (tok.startsWith('-fsanitize=address')) hasAsan = true;
      flags.push(tok);
      // Preserve flags taking an immediate separate argument (-I dir, -D NAME, -include file)
      if ((tok === '-I' || tok === '-D' || tok === '-U' || tok === '-include') && i + 1 < args.length) {
        flags.push(args[++i]);
      }
    } else if (tok.endsWith('.c')) {
      cFiles.push(tok);
    } else if (tok.endsWith('.o')) {
      oFiles.push(tok);
    } else if (tok.endsWith('.a')) {
      aFiles.push(tok);
    } else {
      flags.push(tok);
    }
  }

  return {
    flags,
    cFiles,
    oFiles,
    aFiles,
    outputFile,
    preprocessOnly,
    assemblyOnly,
    compileOnly,
    hasAsan,
  };
}

/** Local lightweight C preprocessor preview used as fallback if remote -E output is empty */
export function localPreprocessFallback(
  entryName: string,
  files: VirtualFile[],
  flags: string[]
): string {
  const fileMap = new Map(files.map((f) => [f.name, f.code]));
  const entry = fileMap.get(entryName) ?? '';
  const defines: Record<string, string> = {};
  for (const f of flags) {
    if (f.startsWith('-D')) {
      const def = f.slice(2);
      const eq = def.indexOf('=');
      if (eq >= 0) defines[def.slice(0, eq)] = def.slice(eq + 1);
      else if (def) defines[def] = '1';
    }
  }

  const lines = entry.split('\n');
  const out: string[] = [
    `# 1 "${entryName}"`,
    ...(Object.keys(defines).length > 0
      ? [`/* Active -D macros: ${Object.entries(defines).map(([k, v]) => `${k}=${v}`).join(', ')} */`]
      : []),
  ];

  for (const line of lines) {
    const localInc = line.match(/^\s*#include\s+"([^"]+)"/);
    if (localInc && fileMap.has(localInc[1])) {
      out.push(`# 1 "${localInc[1]}" 1`);
      out.push(fileMap.get(localInc[1]) ?? '');
      out.push(`# 1 "${entryName}" 2`);
      continue;
    }
    const sysInc = line.match(/^\s*#include\s+<([^>]+)>/);
    if (sysInc) {
      out.push(`/* <${sysInc[1]}> standard library declarations expanded by GCC */`);
      continue;
    }
    out.push(line);
  }
  return out.join('\n');
}

function extractCDefinedSymbols(code: string): string[] {
  const syms: string[] = [];
  const fnRe = /^(?:int|void|double|float|char|long|size_t|unsigned|struct\s+\w+\s*\*?)\s*\*?\s*([a-zA-Z_]\w*)\s*\([^;]*\)\s*\{/gm;
  let m: RegExpExecArray | null;
  while ((m = fnRe.exec(code)) !== null) {
    if (!['if', 'for', 'while', 'switch'].includes(m[1])) {
      syms.push(m[1]);
    }
  }
  return syms;
}

function resolveFileText(
  name: string,
  files: VirtualFile[],
  session: TerminalSessionState
): string | null {
  const clean = name.replace(/^\.\//, '');
  const src = files.find((f) => f.name === clean);
  if (src) return src.code;
  if (session.artifacts[clean] !== undefined) return session.artifacts[clean];
  return null;
}

async function execViaLocalBridge(
  command: string,
  ctx: TerminalExecContext
): Promise<TerminalExecResult> {
  const start = performance.now();
  try {
    const res = await fetch(`${ctx.localBridgeUrl.replace(/\/$/, '')}/exec`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        problemId: ctx.problemId,
        command,
        stdin: ctx.stdin,
        files: ctx.files.map((f) => ({ name: f.name, code: f.code })),
      }),
    });
    if (!res.ok) {
      return {
        stdout: '',
        stderr: `Local GCC bridge returned HTTP ${res.status}. Make sure "npm run bridge" is running or switch engine back to Wandbox Linux GCC.`,
        exitCode: 1,
        nextSession: ctx.session,
        durationMs: Math.round(performance.now() - start),
        engineLabel: 'Local WSL/GCC Bridge',
      };
    }
    const data = (await res.json()) as {
      stdout?: string;
      stderr?: string;
      exitCode?: number;
      artifacts?: Record<string, string>;
    };
    const nextSession: TerminalSessionState = {
      ...ctx.session,
      artifacts: { ...ctx.session.artifacts, ...(data.artifacts ?? {}) },
    };
    return {
      stdout: data.stdout ?? '',
      stderr: data.stderr ?? '',
      exitCode: typeof data.exitCode === 'number' ? data.exitCode : 0,
      nextSession,
      durationMs: Math.round(performance.now() - start),
      engineLabel: 'Local WSL/GCC Bridge',
    };
  } catch (err) {
    return {
      stdout: '',
      stderr: `Could not reach Local Bridge at ${ctx.localBridgeUrl} (${err instanceof Error ? err.message : 'offline'}). Run "npm run bridge" in c-studio/ or toggle back to Wandbox Linux GCC.`,
      exitCode: 1,
      nextSession: ctx.session,
      durationMs: Math.round(performance.now() - start),
      engineLabel: 'Local WSL/GCC Bridge',
    };
  }
}

async function execSingleCommand(
  rawCmd: string,
  ctx: TerminalExecContext
): Promise<TerminalExecResult> {
  const start = performance.now();
  const tokens = tokenizeShell(rawCmd);
  if (tokens.length === 0) {
    return {
      stdout: '',
      stderr: '',
      exitCode: 0,
      nextSession: ctx.session,
      durationMs: 0,
      engineLabel: 'Shell',
    };
  }

  const cmd = tokens[0];
  const args = tokens.slice(1);
  const nextSession: TerminalSessionState = {
    artifacts: { ...ctx.session.artifacts },
    binaries: { ...ctx.session.binaries },
    lastCompiledBin: ctx.session.lastCompiledBin,
  };

  if (cmd === 'clear') {
    return {
      stdout: '',
      stderr: '',
      exitCode: 0,
      clearScreen: true,
      nextSession,
      durationMs: 0,
      engineLabel: 'Shell',
    };
  }

  if (cmd === 'help') {
    const cNames = ctx.files.filter((f) => f.name.endsWith('.c')).map((f) => f.name).join(' ');
    return {
      stdout: [
        'C Studio Linux GCC Terminal — supported commands:',
        `  gcc -Wall -Wextra -g ${cNames || 'main.c'} -o app   Compile with custom flags (turn flags on/off freely)`,
        '  gcc -DDEBUG -O2 -fsanitize=address main.c -o app  Compile with macros, optimization, or ASan',
        '  gcc -E main.c -o main.i                           Preprocess only (.i output with expanded headers/macros)',
        '  gcc -S -O1 main.c -o main.s                       Compile to x86-64 assembly (.s output)',
        '  gcc -c foo.c && ar rcs libfoo.a foo.o && nm libfoo.a  Build object (.o) / static library (.a) & inspect symbols',
        '  ./app [args...]                                   Run compiled binary (uses Custom Input tab as stdin)',
        '  ls [-la] | cat <file> | head -n 30 <file> | tail -n 30 <file> | grep <pat> <file> | wc -l <file> | rm <artifact>',
        '  Chain commands with && or ;  (e.g. gcc -Wall main.c -o app && ./app)',
      ].join('\n'),
      stderr: '',
      exitCode: 0,
      nextSession,
      durationMs: 0,
      engineLabel: 'Shell',
    };
  }

  if (cmd === 'pwd') {
    return {
      stdout: `/home/student/c-studio/${ctx.problemId}`,
      stderr: '',
      exitCode: 0,
      nextSession,
      durationMs: 0,
      engineLabel: 'Shell',
    };
  }

  if (cmd === 'ls') {
    const longFmt = args.some((a) => a.startsWith('-') && a.includes('l'));
    const entries: { name: string; bytes: number; exec?: boolean; ro?: boolean }[] = [
      ...ctx.files.map((f) => ({ name: f.name, bytes: f.code.length, ro: f.readOnly })),
      ...Object.entries(nextSession.artifacts).map(([name, content]) => ({
        name,
        bytes: content.length,
      })),
      ...Object.values(nextSession.binaries).map((b) => ({
        name: b.name,
        bytes: 16384,
        exec: true,
      })),
    ];
    // Deduplicate by name
    const seen = new Set<string>();
    const unique = entries.filter((e) => {
      if (seen.has(e.name)) return false;
      seen.add(e.name);
      return true;
    });
    const out = longFmt
      ? unique
          .map((e) => {
            const perm = e.exec ? '-rwxr-xr-x' : e.ro ? '-r--r--r--' : '-rw-r--r--';
            return `${perm} 1 student vgu ${String(e.bytes).padStart(6, ' ')} ${e.name}`;
          })
          .join('\n')
      : unique.map((e) => (e.exec ? `${e.name}*` : e.name)).join('  ');
    return {
      stdout: out,
      stderr: '',
      exitCode: 0,
      nextSession,
      durationMs: 0,
      engineLabel: 'Shell',
    };
  }

  if (cmd === 'cat' || cmd === 'head' || cmd === 'tail' || cmd === 'wc') {
    let lineLimit = cmd === 'cat' ? Infinity : 20;
    const fileArgs: string[] = [];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-n' && i + 1 < args.length) {
        const n = Number(args[++i]);
        if (Number.isFinite(n) && n > 0) lineLimit = n;
      } else if (!args[i].startsWith('-')) {
        fileArgs.push(args[i]);
      }
    }
    if (fileArgs.length === 0) {
      return {
        stdout: '',
        stderr: `${cmd}: missing file operand (try: ls)`,
        exitCode: 1,
        nextSession,
        durationMs: 0,
        engineLabel: 'Shell',
      };
    }
    const outputs: string[] = [];
    for (const fName of fileArgs) {
      const content = resolveFileText(fName, ctx.files, nextSession);
      if (content === null) {
        return {
          stdout: '',
          stderr: `${cmd}: ${fName}: No such file in workspace`,
          exitCode: 1,
          nextSession,
          durationMs: 0,
          engineLabel: 'Shell',
        };
      }
      if (cmd === 'wc') {
        const lines = content ? content.split('\n').length : 0;
        const words = content.trim() ? content.trim().split(/\s+/).length : 0;
        outputs.push(`${String(lines).padStart(6)} ${String(words).padStart(6)} ${String(content.length).padStart(7)} ${fName}`);
      } else if (cmd === 'head') {
        outputs.push(content.split('\n').slice(0, lineLimit).join('\n'));
      } else if (cmd === 'tail') {
        const arr = content.split('\n');
        outputs.push(arr.slice(Math.max(0, arr.length - lineLimit)).join('\n'));
      } else {
        outputs.push(content);
      }
    }
    return {
      stdout: outputs.join('\n'),
      stderr: '',
      exitCode: 0,
      nextSession,
      durationMs: 0,
      engineLabel: 'Shell',
    };
  }

  if (cmd === 'grep') {
    const cleanArgs = args.filter((a) => !a.startsWith('-'));
    const caseInsensitive = args.some((a) => a.startsWith('-') && a.includes('i'));
    if (cleanArgs.length < 2) {
      return {
        stdout: '',
        stderr: 'usage: grep [-i] <pattern> <file>',
        exitCode: 1,
        nextSession,
        durationMs: 0,
        engineLabel: 'Shell',
      };
    }
    const [pattern, fName] = cleanArgs;
    const content = resolveFileText(fName, ctx.files, nextSession);
    if (content === null) {
      return {
        stdout: '',
        stderr: `grep: ${fName}: No such file`,
        exitCode: 2,
        nextSession,
        durationMs: 0,
        engineLabel: 'Shell',
      };
    }
    const needle = caseInsensitive ? pattern.toLowerCase() : pattern;
    const matches = content
      .split('\n')
      .map((line, idx) => ({ line, num: idx + 1 }))
      .filter((r) => (caseInsensitive ? r.line.toLowerCase() : r.line).includes(needle))
      .map((r) => `${r.num}: ${r.line}`);
    return {
      stdout: matches.join('\n'),
      stderr: '',
      exitCode: matches.length > 0 ? 0 : 1,
      nextSession,
      durationMs: 0,
      engineLabel: 'Shell',
    };
  }

  if (cmd === 'rm') {
    const targets = args.filter((a) => !a.startsWith('-'));
    const errs: string[] = [];
    for (const t of targets) {
      const clean = t.replace(/^\.\//, '');
      if (ctx.files.some((f) => f.name === clean)) {
        errs.push(`rm: cannot remove workspace source file '${clean}' (edit or reset in editor)`);
      } else {
        delete nextSession.artifacts[clean];
        delete nextSession.binaries[clean];
      }
    }
    return {
      stdout: '',
      stderr: errs.join('\n'),
      exitCode: errs.length > 0 ? 1 : 0,
      nextSession,
      durationMs: 0,
      engineLabel: 'Shell',
    };
  }

  if (cmd === 'ar') {
    // Support: ar rcs libfoo.a foo.o ...
    const archiveName = args.find((a) => a.endsWith('.a'));
    const objs = args.filter((a) => a.endsWith('.o'));
    if (!archiveName || objs.length === 0) {
      return {
        stdout: '',
        stderr: 'usage: ar rcs libname.a file1.o [file2.o ...]',
        exitCode: 1,
        nextSession,
        durationMs: 0,
        engineLabel: 'Archive (ar)',
      };
    }
    const missing = objs.filter((o) => !nextSession.artifacts[o]);
    if (missing.length > 0) {
      return {
        stdout: '',
        stderr: `ar: ${missing.join(', ')}: No such object file (compile with gcc -c first)`,
        exitCode: 1,
        nextSession,
        durationMs: 0,
        engineLabel: 'Archive (ar)',
      };
    }
    const manifest = [
      `!<arch>  /* Static library archive: ${archiveName} */`,
      ...objs.map((o) => `\n=== member: ${o} ===\n${nextSession.artifacts[o]}`),
    ].join('\n');
    nextSession.artifacts[archiveName] = manifest;
    return {
      stdout: `Created static archive ${archiveName} containing ${objs.join(', ')} (inspect with: nm ${archiveName} or cat ${archiveName})`,
      stderr: '',
      exitCode: 0,
      nextSession,
      durationMs: Math.round(performance.now() - start),
      engineLabel: 'Archive (ar)',
    };
  }

  if (cmd === 'nm') {
    const target = args.find((a) => !a.startsWith('-'));
    if (!target) {
      return {
        stdout: '',
        stderr: 'usage: nm <file.o | lib.a>',
        exitCode: 1,
        nextSession,
        durationMs: 0,
        engineLabel: 'Symbol Table (nm)',
      };
    }
    const content = resolveFileText(target, ctx.files, nextSession);
    if (content === null) {
      return {
        stdout: '',
        stderr: `nm: '${target}': No such file (compile with gcc -c or ar rcs first)`,
        exitCode: 1,
        nextSession,
        durationMs: 0,
        engineLabel: 'Symbol Table (nm)',
      };
    }
    return {
      stdout: content,
      stderr: '',
      exitCode: 0,
      nextSession,
      durationMs: 0,
      engineLabel: 'Symbol Table (nm)',
    };
  }

  if (cmd === 'gcc' || cmd === 'cc') {
    const parsed = parseGccInvocation(args);
    const availableC = ctx.files.filter((f) => f.name.endsWith('.c')).map((f) => f.name);
    const targetCFiles = parsed.cFiles.length > 0 ? parsed.cFiles : availableC;

    // Validate requested .c files exist
    const missingC = targetCFiles.filter((cf) => !ctx.files.some((f) => f.name === cf));
    if (missingC.length > 0) {
      return {
        stdout: '',
        stderr: `gcc: error: ${missingC.join(', ')}: No such file or directory\nAvailable files: ${ctx.files.map((f) => f.name).join(', ')}`,
        exitCode: 1,
        nextSession,
        durationMs: Math.round(performance.now() - start),
        engineLabel: 'Wandbox Linux GCC',
      };
    }

    // Resolve any .o/.a inputs back to their source .c files when linking remotely
    const linkedC = new Set(targetCFiles);
    for (const o of parsed.oFiles) {
      const candidate = o.replace(/\.o$/, '.c');
      if (availableC.includes(candidate)) linkedC.add(candidate);
    }
    if (parsed.aFiles.length > 0) {
      for (const cf of availableC) linkedC.add(cf);
    }

    // Stage 1: Preprocess only (-E)
    if (parsed.preprocessOnly) {
      const entry = targetCFiles[0];
      const outName = parsed.outputFile || entry.replace(/\.c$/, '.i');
      const res = await runCProgram({
        files: ctx.files,
        entryFileName: entry,
        selectedCFiles: [entry],
        exactFlags: [...parsed.flags, '-o', '/dev/stdout'],
        enableAsan: false,
        endpoint: ctx.wandboxEndpoint,
      });

      let preprocessed = res.compilerMessage || res.programOutput;
      let note = '';
      if (!preprocessed.trim() || res.networkError) {
        preprocessed = localPreprocessFallback(entry, ctx.files, parsed.flags);
        note = res.networkError
          ? `/* Remote GCC unreachable (${res.networkError}); showing local #include/-D expansion */\n`
          : '';
      }
      const fullText = `${note}${preprocessed}`;
      if (parsed.outputFile) {
        nextSession.artifacts[outName] = fullText;
        return {
          stdout: `Preprocessed ${entry} -> ${outName} (${fullText.split('\n').length} lines). Inspect with: tail -n 30 ${outName} or cat ${outName}`,
          stderr: '',
          exitCode: 0,
          nextSession,
          durationMs: res.durationMs || Math.round(performance.now() - start),
          engineLabel: 'Wandbox Linux GCC (-E)',
        };
      }
      nextSession.artifacts[outName] = fullText;
      const lines = fullText.split('\n');
      const preview =
        lines.length > 80
          ? `${lines.slice(-80).join('\n')}\n... [saved full ${lines.length} lines to ${outName}; use grep/cat/head/tail]`
          : fullText;
      return {
        stdout: preview,
        stderr: '',
        exitCode: 0,
        nextSession,
        durationMs: res.durationMs || Math.round(performance.now() - start),
        engineLabel: 'Wandbox Linux GCC (-E)',
      };
    }

    // Stage 2: Compile to assembly (-S)
    if (parsed.assemblyOnly) {
      const entry = targetCFiles[0];
      const outName = parsed.outputFile || entry.replace(/\.c$/, '.s');
      const res = await runCProgram({
        files: ctx.files,
        entryFileName: entry,
        selectedCFiles: [entry],
        exactFlags: [...parsed.flags, '-o', '/dev/stdout'],
        enableAsan: false,
        endpoint: ctx.wandboxEndpoint,
      });

      const asmText = (res.compilerMessage || res.programOutput).trim();
      if (res.networkError) {
        return {
          stdout: '',
          stderr: res.networkError,
          exitCode: 1,
          nextSession,
          durationMs: res.durationMs,
          engineLabel: 'Wandbox Linux GCC (-S)',
        };
      }
      if (asmText.includes('error:')) {
        return {
          stdout: '',
          stderr: asmText,
          exitCode: 1,
          nextSession,
          durationMs: res.durationMs,
          engineLabel: 'Wandbox Linux GCC (-S)',
        };
      }
      nextSession.artifacts[outName] = asmText || '; (empty assembly output)';
      return {
        stdout: `Generated assembly ${outName} (${asmText.split('\n').length} lines). Inspect with: cat ${outName} or grep main ${outName}`,
        stderr: '',
        exitCode: 0,
        nextSession,
        durationMs: res.durationMs,
        engineLabel: 'Wandbox Linux GCC (-S)',
      };
    }

    // Stage 3: Compile to object file (-c)
    if (parsed.compileOnly) {
      const entry = targetCFiles[0];
      const outName = parsed.outputFile || entry.replace(/\.c$/, '.o');
      const res = await runCProgram({
        files: ctx.files,
        entryFileName: entry,
        selectedCFiles: [entry],
        exactFlags: [...parsed.flags.filter((f) => f !== '-c'), '-fsyntax-only'],
        enableAsan: false,
        endpoint: ctx.wandboxEndpoint,
      });
      if (res.networkError) {
        return {
          stdout: '',
          stderr: res.networkError,
          exitCode: 1,
          nextSession,
          durationMs: res.durationMs,
          engineLabel: 'Wandbox Linux GCC (-c)',
        };
      }
      if (res.compilerMessage.includes('error:')) {
        return {
          stdout: '',
          stderr: res.compilerMessage,
          exitCode: 1,
          nextSession,
          durationMs: res.durationMs,
          engineLabel: 'Wandbox Linux GCC (-c)',
        };
      }
      const srcCode = ctx.files.find((f) => f.name === entry)?.code ?? '';
      const syms = extractCDefinedSymbols(srcCode);
      nextSession.artifacts[outName] = [
        `/* Object file symbol table for ${outName} (compiled from ${entry}) */`,
        ...syms.map((s, idx) => `${String(idx * 16).padStart(16, '0')} T ${s}`),
      ].join('\n');
      return {
        stdout: `Compiled ${entry} -> ${outName} (${syms.length} exported function symbol${syms.length === 1 ? '' : 's'}). Inspect with: nm ${outName}`,
        stderr: res.compilerMessage,
        exitCode: 0,
        nextSession,
        durationMs: res.durationMs,
        engineLabel: 'Wandbox Linux GCC (-c)',
      };
    }

    // Stage 4: Full compile & link (respects exact user flags!)
    const binName = (parsed.outputFile || 'a.out').replace(/^\.\//, '');
    const selectedC = Array.from(linkedC);
    const compileFlags = parsed.flags.filter((f) => !f.startsWith('-fsanitize=address'));
    const res = await runCProgram({
      files: ctx.files,
      selectedCFiles: selectedC,
      exactFlags: compileFlags,
      enableAsan: parsed.hasAsan,
      stdin: '',
      endpoint: ctx.wandboxEndpoint,
    });

    if (res.networkError) {
      return {
        stdout: '',
        stderr: res.networkError,
        exitCode: 1,
        nextSession,
        durationMs: res.durationMs,
        engineLabel: 'Wandbox Linux GCC',
      };
    }

    const hasCompileError =
      res.compilerMessage.includes('error:') ||
      res.compilerMessage.includes('undefined reference') ||
      res.compilerMessage.includes('ld returned 1');

    if (hasCompileError) {
      return {
        stdout: '',
        stderr: res.compilerMessage,
        exitCode: 1,
        nextSession,
        durationMs: res.durationMs,
        engineLabel: 'Wandbox Linux GCC',
      };
    }

    nextSession.binaries[binName] = {
      name: binName,
      cFiles: selectedC,
      flags: parsed.flags,
      builtAt: Date.now(),
    };
    nextSession.lastCompiledBin = binName;

    const warnBlock = res.compilerMessage ? `${res.compilerMessage}\n` : '';
    const asanNote = res.asanFallbackNote ? `[note] ${res.asanFallbackNote}\n` : '';
    return {
      stdout: `${asanNote}Built ./${binName} (${res.compiler}, ${res.durationMs} ms). Run it with: ./${binName}`,
      stderr: warnBlock.trim(),
      exitCode: 0,
      nextSession,
      durationMs: res.durationMs,
      engineLabel: 'Wandbox Linux GCC',
    };
  }

  // Execute compiled binary: ./app [args...] [< input_file]
  if (cmd.startsWith('./') || nextSession.binaries[cmd]) {
    const binName = cmd.replace(/^\.\//, '');
    const bin = nextSession.binaries[binName];
    if (!bin) {
      const avail = Object.keys(nextSession.binaries);
      return {
        stdout: '',
        stderr: `bash: ${cmd}: No such file or directory. Compile first with gcc (e.g. gcc -Wall -Wextra main.c -o ${binName})${avail.length ? `. Available binaries: ${avail.map((b) => `./${b}`).join(', ')}` : ''}`,
        exitCode: 127,
        nextSession,
        durationMs: 0,
        engineLabel: 'Shell',
      };
    }

    // Parse optional `< file` stdin redirection and runtime args
    let effectiveStdin = ctx.stdin;
    const runtimeArgs: string[] = [];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '<' && i + 1 < args.length) {
        const redirectFile = args[++i];
        const fileText = resolveFileText(redirectFile, ctx.files, nextSession);
        if (fileText === null) {
          return {
            stdout: '',
            stderr: `bash: ${redirectFile}: No such file or directory`,
            exitCode: 1,
            nextSession,
            durationMs: 0,
            engineLabel: 'Shell',
          };
        }
        effectiveStdin = fileText;
      } else {
        runtimeArgs.push(args[i]);
      }
    }

    const hasAsan = bin.flags.some((f) => f.startsWith('-fsanitize=address'));
    const cleanFlags = bin.flags.filter((f) => !f.startsWith('-fsanitize=address'));
    const res = await runCProgram({
      files: ctx.files,
      selectedCFiles: bin.cFiles,
      exactFlags: cleanFlags,
      enableAsan: hasAsan,
      stdin: effectiveStdin,
      runtimeArgs,
      endpoint: ctx.wandboxEndpoint,
    });

    if (res.networkError) {
      return {
        stdout: '',
        stderr: res.networkError,
        exitCode: 1,
        nextSession,
        durationMs: res.durationMs,
        engineLabel: 'Wandbox Linux GCC',
      };
    }

    const errParts = [res.asanFallbackNote, res.programError].filter(Boolean).join('\n');
    return {
      stdout: res.programOutput,
      stderr: errParts,
      exitCode: res.status,
      nextSession,
      durationMs: res.durationMs,
      engineLabel: res.compiler,
    };
  }

  return {
    stdout: '',
    stderr: `bash: ${cmd}: command not found. Type "help" to see supported gcc & Linux file commands (or enable Local Bridge for full native shell).`,
    exitCode: 127,
    nextSession,
    durationMs: 0,
    engineLabel: 'Shell',
  };
}

export async function executeTerminalLine(
  rawLine: string,
  ctx: TerminalExecContext
): Promise<TerminalExecResult> {
  const trimmed = rawLine.trim();
  if (!trimmed) {
    return {
      stdout: '',
      stderr: '',
      exitCode: 0,
      nextSession: ctx.session,
      durationMs: 0,
      engineLabel: 'Shell',
    };
  }

  if (ctx.useLocalBridge && trimmed !== 'clear' && trimmed !== 'help') {
    return execViaLocalBridge(trimmed, ctx);
  }

  const chain = splitChainedCommands(trimmed);
  let curSession = ctx.session;
  const outChunks: string[] = [];
  const errChunks: string[] = [];
  let lastExit = 0;
  let totalMs = 0;
  let lastEngine = 'Shell';
  let clearScreen = false;

  for (const step of chain) {
    if (step.op === '&&' && lastExit !== 0) {
      break;
    }
    const res = await execSingleCommand(step.cmd, { ...ctx, session: curSession });
    curSession = res.nextSession;
    lastExit = res.exitCode;
    totalMs += res.durationMs;
    lastEngine = res.engineLabel;
    if (res.clearScreen) {
      clearScreen = true;
      outChunks.length = 0;
      errChunks.length = 0;
    } else {
      if (res.stdout) outChunks.push(res.stdout);
      if (res.stderr) errChunks.push(res.stderr);
    }
  }

  return {
    stdout: outChunks.join('\n'),
    stderr: errChunks.join('\n'),
    exitCode: lastExit,
    clearScreen,
    nextSession: curSession,
    durationMs: totalMs,
    engineLabel: lastEngine,
  };
}
