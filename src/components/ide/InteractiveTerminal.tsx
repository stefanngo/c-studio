import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eraser,
  FileCode2,
  Loader2,
  Play,
  Server,
  Terminal as TerminalIcon,
} from 'lucide-react';
import { getUiText } from '../../i18n/ui';
import {
  createEmptyTerminalSession,
  executeTerminalLine,
  type TerminalSessionState,
} from '../../services/terminalEngine';
import { useAppStore } from '../../store/useAppStore';
import type { VirtualFile } from '../../types';

interface LogEntry {
  id: string;
  command: string;
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  engineLabel: string;
}

interface InteractiveTerminalProps {
  problemId: string;
  files: VirtualFile[];
  stdin: string;
  extraFlags?: string[];
  closedBook?: boolean;
}

export const InteractiveTerminal: React.FC<InteractiveTerminalProps> = ({
  problemId,
  files,
  stdin,
  extraFlags = [],
  closedBook = false,
}) => {
  const { state, setUseLocalBridge } = useAppStore();
  const t = getUiText(state.language);
  const isVi = state.language === 'vi';

  const cFiles = useMemo(
    () => files.filter((f) => f.name.endsWith('.c')).map((f) => f.name),
    [files]
  );
  const headerFile = useMemo(
    () => files.find((f) => f.name.endsWith('.h'))?.name ?? null,
    [files]
  );
  const primaryC = cFiles[0] ?? 'main.c';
  const defaultOut = cFiles.includes('main.c')
    ? 'q1'
    : primaryC.replace(/\.c$/, '') || 'app';
  const extraFlagStr = extraFlags.length > 0 ? ` ${extraFlags.join(' ')}` : '';
  const defaultCompileRun = `gcc -Wall -Wextra -g${extraFlagStr} ${cFiles.join(' ')} -o ${defaultOut} && ./${defaultOut}`;

  const [session, setSession] = useState<TerminalSessionState>(() =>
    createEmptyTerminalSession()
  );
  const [commandInput, setCommandInput] = useState<string>(defaultCompileRun);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [busy, setBusy] = useState<boolean>(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSession(createEmptyTerminalSession());
    setLogs([]);
    setHistoryIdx(-1);
    setCommandInput(defaultCompileRun);
  }, [problemId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, busy]);

  const runLine = async (raw: string) => {
    const line = raw.trim();
    if (!line || busy) return;
    setBusy(true);
    setHistory((prev) => (prev[prev.length - 1] === line ? prev : [...prev.slice(-49), line]));
    setHistoryIdx(-1);

    const res = await executeTerminalLine(line, {
      problemId,
      files,
      stdin,
      wandboxEndpoint: state.wandboxEndpoint,
      useLocalBridge: state.useLocalBridge,
      localBridgeUrl: state.localBridgeUrl,
      session,
    });

    setSession(res.nextSession);
    if (res.clearScreen) {
      setLogs([]);
    } else {
      setLogs((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          command: line,
          stdout: res.stdout,
          stderr: res.stderr,
          exitCode: res.exitCode,
          durationMs: res.durationMs,
          engineLabel: res.engineLabel,
        },
      ]);
    }
    setCommandInput('');
    setBusy(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      void runLine(commandInput);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setCommandInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx === -1) return;
      if (historyIdx >= history.length - 1) {
        setHistoryIdx(-1);
        setCommandInput('');
      } else {
        const nextIdx = historyIdx + 1;
        setHistoryIdx(nextIdx);
        setCommandInput(history[nextIdx]);
      }
    }
  };

  const artifactNames = Object.keys(session.artifacts);
  const quickPresets = useMemo(
    () => [
      { label: 'Compile & Run', cmd: defaultCompileRun },
      {
        label: '+ ASan',
        cmd: `gcc -Wall -Wextra -g -fsanitize=address${extraFlagStr} ${cFiles.join(' ')} -o ${defaultOut} && ./${defaultOut}`,
      },
      {
        label: 'No Warnings (raw)',
        cmd: `gcc ${cFiles.join(' ')} -o ${defaultOut} && ./${defaultOut}`,
      },
      {
        label: '-E (.i preprocess)',
        cmd: `gcc -E ${primaryC} -o ${primaryC.replace(/\.c$/, '.i')}`,
      },
      {
        label: '-S (.s assembly)',
        cmd: `gcc -S -O1 ${primaryC} -o ${primaryC.replace(/\.c$/, '.s')}`,
      },
      {
        label: '-c + ar (.a lib)',
        cmd: `gcc -c ${primaryC} && ar rcs libmod.a ${primaryC.replace(/\.c$/, '.o')} && nm libmod.a`,
      },
      ...(headerFile ? [{ label: `cat ${headerFile}`, cmd: `cat ${headerFile}` }] : []),
      { label: 'ls -la', cmd: 'ls -la' },
    ],
    [defaultCompileRun, extraFlagStr, cFiles, defaultOut, primaryC, headerFile]
  );

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--code-bg)] overflow-hidden flex flex-col">
      {/* Terminal Header Bar */}
      <div className="px-3 py-2 bg-[var(--bg-subtle)] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <TerminalIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span className="font-mono font-semibold text-[var(--text-primary)]">
            {t.terminalTitle}
          </span>
          <span className="text-[11px] font-mono text-[var(--text-muted)] hidden sm:inline">
            ({cFiles.join(', ')})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {/* Engine Toggle: Wandbox vs Optional Local WSL/GCC Bridge */}
          <button
            type="button"
            onClick={() => setUseLocalBridge(!state.useLocalBridge)}
            title={
              state.useLocalBridge
                ? 'Using local WSL/GCC bridge (npm run bridge). Click to switch back to Wandbox Linux GCC.'
                : 'Using remote Wandbox Linux GCC (works with zero setup). Click to switch to local WSL/GCC bridge (npm run bridge).'
            }
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-mono cursor-pointer transition ${
              state.useLocalBridge
                ? 'border-[var(--pass)] bg-[var(--pass-soft)] text-[var(--pass)] font-semibold'
                : 'border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
            }`}
          >
            <Server className="w-3 h-3" />
            <span>
              {state.useLocalBridge ? t.terminalEngineLocal : t.terminalEngineWandbox}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void runLine('help')}
            className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] font-mono cursor-pointer"
          >
            {t.terminalHelp}
          </button>

          <button
            type="button"
            onClick={() => setLogs([])}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-mono cursor-pointer"
            title="Clear terminal output"
          >
            <Eraser className="w-3 h-3" /> {t.terminalClear}
          </button>
        </div>
      </div>

      {/* Quick Command Chips (hidden in Closed-Book Exam Arena so students type commands from scratch) */}
      {!closedBook && (
        <div className="px-3 py-1.5 bg-[var(--bg-surface)] border-b border-[var(--border)] flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] mr-1">
            {isVi ? 'Lệnh mẫu:' : 'Presets:'}
          </span>
          {quickPresets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setCommandInput(p.cmd);
                inputRef.current?.focus();
              }}
              className="px-2 py-0.5 rounded text-[11px] font-mono border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition cursor-pointer"
              title={`Fill command: ${p.cmd}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {/* Generated Artifacts Strip (.i, .s, .o, .a) */}
      {artifactNames.length > 0 && (
        <div className="px-3 py-1.5 bg-[var(--accent-soft)] border-b border-[var(--border)] flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
          <span className="text-[var(--accent)] font-semibold">
            {isVi ? 'File đã tạo:' : 'Artifacts:'}
          </span>
          {artifactNames.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() =>
                void runLine(
                  name.endsWith('.o') || name.endsWith('.a')
                    ? `nm ${name}`
                    : `tail -n 35 ${name}`
                )
              }
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--accent-border)] text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
              title={`Inspect ${name}`}
            >
              <FileCode2 className="w-3 h-3 text-[var(--accent)]" />
              {name}
            </button>
          ))}
        </div>
      )}

      {/* Scrollback Log Area */}
      <div
        ref={scrollRef}
        onClick={() => inputRef.current?.focus()}
        className="p-3 min-h-[150px] max-h-[280px] overflow-y-auto font-mono text-xs space-y-3 cursor-text"
      >
        {logs.length === 0 && (
          <div className="text-[var(--text-muted)] leading-relaxed space-y-1">
            <div>
              {isVi
                ? 'Gõ lệnh Linux GCC bên dưới (hoặc bấm lệnh mẫu) rồi nhấn Enter. Dùng phím ↑ / ↓ để xem lại lịch sử lệnh.'
                : 'Type any Linux GCC command below (or click a preset) and press Enter. Use ↑ / ↓ arrows for command history.'}
            </div>
            <div className="text-[11px] opacity-85">
              {isVi
                ? 'Ví dụ: gcc -Wall -Wextra -g main.c -o app && ./app  |  gcc -E main.c -o main.i  |  gcc -S main.c  |  cat header.h'
                : 'Examples: gcc -Wall -Wextra -g main.c -o app && ./app  |  gcc -E main.c -o main.i  |  gcc -S main.c  |  cat header.h'}
            </div>
          </div>
        )}

        {logs.map((entry) => (
          <div key={entry.id} className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[var(--text-primary)] break-all">
                <span className="text-[var(--accent)] font-semibold">student@vgu</span>
                <span className="text-[var(--text-muted)]">:~/work$ </span>
                <span>{entry.command}</span>
              </div>
              <span
                className={`text-[10px] shrink-0 ${
                  entry.exitCode === 0 ? 'text-[var(--pass)]' : 'text-[var(--fail)]'
                }`}
              >
                exit {entry.exitCode}
                {entry.durationMs > 0 ? ` · ${entry.durationMs}ms` : ''}
              </span>
            </div>

            {entry.stderr && (
              <pre className="m-0 pl-3 border-l-2 border-[var(--warn)] text-[var(--fail)] whitespace-pre-wrap break-words leading-relaxed text-[11.5px]">
                {entry.stderr}
              </pre>
            )}
            {entry.stdout && (
              <pre className="m-0 pl-3 border-l-2 border-[var(--border-strong)] text-[var(--text-primary)] whitespace-pre-wrap break-words leading-relaxed text-[11.5px]">
                {entry.stdout}
              </pre>
            )}
          </div>
        ))}

        {busy && (
          <div className="flex items-center gap-2 text-[var(--accent)] text-xs">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{isVi ? 'Đang chạy trên Linux GCC...' : 'Running on Linux GCC...'}</span>
          </div>
        )}
      </div>

      {/* Interactive Prompt Input Bar */}
      <div className="px-3 py-2 bg-[var(--bg-surface)] border-t border-[var(--border)] flex items-center gap-2">
        <span className="font-mono text-xs text-[var(--accent)] font-semibold shrink-0 select-none">
          $
        </span>
        <input
          ref={inputRef}
          type="text"
          value={commandInput}
          disabled={busy}
          onChange={(e) => setCommandInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t.terminalPlaceholder}
          spellCheck={false}
          autoComplete="off"
          className="flex-1 min-w-0 bg-transparent border-0 text-xs font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />
        <button
          type="button"
          disabled={busy || !commandInput.trim()}
          onClick={() => void runLine(commandInput)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-45 cursor-pointer shrink-0"
        >
          <Play className="w-3 h-3" /> {t.terminalRun}
        </button>
      </div>
    </div>
  );
};
