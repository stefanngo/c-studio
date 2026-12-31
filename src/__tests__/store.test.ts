import { describe, expect, it } from 'vitest';
import { createDefaultState, validateBackupJson } from '../store/useAppStore';
import { decodeSyncCode, encodeSyncCode, mergeSyncPayload } from '../utils/syncCode';

describe('Persistence: Sync Code & JSON Backup', () => {
  it('encodes and decodes CSTUDIO1 Sync Codes with checksum verification', () => {
    const state = createDefaultState();
    state.completedChunks['m1-c1'] = true;
    state.blindMode = true;
    state.exerciseProgress['ex-01'] = {
      status: 'solved-blind',
      bestPassed: 5,
      totalTests: 5,
      bestScore: 100,
      maxScore: 100,
      usedHints: false,
      solvedBlind: true,
      attempts: 2,
      lastUpdated: 1000,
    };

    const token = encodeSyncCode(state);
    expect(token.startsWith('CSTUDIO1.')).toBe(true);

    const decoded = decodeSyncCode(token);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.data.completedChunks['m1-c1']).toBe(true);
      expect(decoded.data.blindMode).toBe(true);
      expect(decoded.data.exerciseProgress['ex-01'].status).toBe('solved-blind');
    }

    // Tampered token fails checksum
    const tampered = token.slice(0, -1) + (token.endsWith('A') ? 'B' : 'A');
    const bad = decodeSyncCode(tampered);
    expect(bad.ok).toBe(false);
  });

  it('merges Sync Payloads preserving best proficiency scores from both devices', () => {
    const local = createDefaultState();
    local.completedChunks['m1-c1'] = true;
    local.exerciseProgress['ex-01'] = {
      status: 'in-progress',
      bestPassed: 2,
      totalTests: 5,
      bestScore: 40,
      maxScore: 100,
      usedHints: true,
      solvedBlind: false,
      attempts: 1,
      lastUpdated: 100,
    };

    const remote = createDefaultState();
    remote.completedChunks['m2-c1'] = true;
    remote.exerciseProgress['ex-01'] = {
      status: 'solved-blind',
      bestPassed: 5,
      totalTests: 5,
      bestScore: 100,
      maxScore: 100,
      usedHints: false,
      solvedBlind: true,
      attempts: 3,
      lastUpdated: 200,
    };

    const decoded = decodeSyncCode(encodeSyncCode(remote));
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      const merged = mergeSyncPayload(local, decoded.data, 'merge');
      expect(merged.completedChunks['m1-c1']).toBe(true);
      expect(merged.completedChunks['m2-c1']).toBe(true);
      expect(merged.exerciseProgress['ex-01'].status).toBe('solved-blind');
      expect(merged.exerciseProgress['ex-01'].bestScore).toBe(100);
    }
  });

  it('validates JSON backup files cleanly and rejects corrupt inputs', () => {
    const state = createDefaultState();
    state.drafts['exam-e1'] = { 'q1.c': '/* saved draft */' };
    const res = validateBackupJson(JSON.stringify(state));
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.state.drafts['exam-e1']['q1.c']).toBe('/* saved draft */');
    }

    expect(validateBackupJson('{not valid json').ok).toBe(false);
    expect(validateBackupJson(JSON.stringify({ version: 99 })).ok).toBe(false);
  });
});
