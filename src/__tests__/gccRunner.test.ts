import { describe, expect, it } from 'vitest';
import { buildWandboxPayload, selectBestGccCCompiler } from '../services/gccRunner';

describe('gccRunner Wandbox multi-file & data-file serialization', () => {
  it('selects active gcc C compiler preferring gcc-head-c', () => {
    const pick = selectBestGccCCompiler([
      { name: 'gcc-13.2.0-c', language: 'C' },
      { name: 'gcc-head-c', language: 'C' },
      { name: 'gcc-head', language: 'C++' },
    ]);
    expect(pick).toBe('gcc-head-c');

    const fallback = selectBestGccCCompiler([{ name: 'gcc-13.2.0-c', language: 'C' }]);
    expect(fallback).toBe('gcc-13.2.0-c');
  });

  it('serializes multi-file exam projects with newline flags and optional ASan', () => {
    const payload = buildWandboxPayload(
      {
        files: [
          { name: 'q1.c', code: 'int f(void){return 1;}' },
          { name: 'q1.h', readOnly: true, code: 'int f(void);' },
          { name: 'main.c', readOnly: true, isEntry: true, code: '#include "q1.h"\nint main(void){return f();}' },
        ],
        stdin: 'STATS\n',
        extraFlags: ['-DDEBUG'],
      },
      'gcc-head-c',
      true
    );

    expect(payload.compiler).toBe('gcc-head-c');
    expect(payload.codes).toHaveLength(2);
    expect(payload['compiler-option-raw']).toContain('-Wall');
    expect(payload['compiler-option-raw']).toContain('-DDEBUG');
    expect(payload['compiler-option-raw']).toContain('-fsanitize=address');
    expect(payload['compiler-option-raw']).toContain('q1.c');
    expect(payload.stdin).toBe('STATS\n');
  });

  it('injects virtual data file constructor for lab03_io 18_em_1.txt', () => {
    const payload = buildWandboxPayload(
      {
        files: [
          { name: 'lab03_io.c', isEntry: true, code: 'int main(void){return 0;}' },
          { name: '18_em_1.txt', isDataFile: true, readOnly: true, code: '[\\sqrt 4 8]\n2\t0\t119\n' },
        ],
      },
      'gcc-head-c',
      false
    );

    expect(payload.codes).toBeUndefined();
    expect(payload.code).toContain('__attribute__((constructor))');
    expect(payload.code).toContain('fopen("18_em_1.txt", "wb")');
  });
});
