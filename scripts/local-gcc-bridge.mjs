#!/usr/bin/env node
/**
 * Optional Local Linux / WSL GCC Bridge for C Studio.
 * Run: npm run bridge
 * Listens on http://127.0.0.1:4174 and executes typed shell/gcc commands
 * inside a temporary workspace folder using your local gcc/wsl toolchain.
 */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';

const PORT = Number(process.env.CSTUDIO_BRIDGE_PORT || 4174);
const workDirs = new Map();

function getWorkDir(problemId) {
  const safe = String(problemId || 'default').replace(/[^a-zA-Z0-9_-]/g, '_');
  if (!workDirs.has(safe)) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), `cstudio-${safe}-`));
    workDirs.set(safe, dir);
  }
  return workDirs.get(safe);
}

function runCommand(dir, command, stdinText) {
  return new Promise((resolve) => {
    const isWin = process.platform === 'win32';
    const bin = isWin ? 'wsl' : 'bash';
    const args = isWin
      ? ['bash', '-lc', command]
      : ['-lc', command];

    const child = execFile(
      bin,
      args,
      { cwd: dir, timeout: 15000, maxBuffer: 2 * 1024 * 1024 },
      (error, stdout, stderr) => {
        const exitCode = error && typeof error.code === 'number' ? error.code : error ? 1 : 0;
        resolve({ stdout: stdout || '', stderr: stderr || (error ? error.message : ''), exitCode });
      }
    );
    if (stdinText && child.stdin) {
      child.stdin.write(stdinText);
    }
    if (child.stdin) child.stdin.end();
  });
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, platform: process.platform }));
    return;
  }

  if (req.method === 'POST' && req.url === '/exec') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const dir = getWorkDir(payload.problemId);
        for (const f of payload.files || []) {
          const safeName = path.basename(f.name);
          fs.writeFileSync(path.join(dir, safeName), String(f.code || ''), 'utf8');
        }
        const result = await runCommand(dir, String(payload.command || ''), String(payload.stdin || ''));
        const artifacts = {};
        for (const entry of fs.readdirSync(dir)) {
          if (/\.(i|s|txt|log)$/.test(entry)) {
            try {
              artifacts[entry] = fs.readFileSync(path.join(dir, entry), 'utf8').slice(0, 60000);
            } catch {
              // ignore binary/unreadable
            }
          }
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ...result, artifacts }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ stdout: '', stderr: String(err), exitCode: 1 }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`C Studio Local GCC Bridge listening on http://127.0.0.1:${PORT}`);
});
