import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  HardDrive,
  RefreshCw,
  Server,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DEFAULT_WANDBOX_ENDPOINT } from '../../services/gccRunner';
import { useAppStore } from '../../store/useAppStore';
import { downloadTextFile } from '../../utils/exporter';
import { decodeSyncCode } from '../../utils/syncCode';

interface SyncModalProps {
  open: boolean;
  onClose: () => void;
}

export const SyncModal: React.FC<SyncModalProps> = ({ open, onClose }) => {
  const {
    state,
    getSyncCode,
    applySyncCode,
    exportJsonBackup,
    importJsonBackup,
    setWandboxEndpoint,
    resetAllProgress,
  } = useAppStore();

  const [copied, setCopied] = useState(false);
  const [pasteToken, setPasteToken] = useState('');
  const [syncMsg, setSyncMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [endpointInput, setEndpointInput] = useState(state.wandboxEndpoint);
  const [confirmReset, setConfirmReset] = useState(false);

  const currentSyncCode = useMemo(() => (open ? getSyncCode() : ''), [open, getSyncCode]);

  const tokenPreview = useMemo(() => {
    if (!pasteToken.trim()) return null;
    return decodeSyncCode(pasteToken);
  }, [pasteToken]);

  if (!open) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(currentSyncCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setSyncMsg({ ok: false, text: 'Clipboard blocked — select and copy the Sync Code manually.' });
    }
  };

  const handleApplyToken = (mode: 'merge' | 'replace') => {
    const res = applySyncCode(pasteToken, mode);
    if (res.ok) {
      setSyncMsg({
        ok: true,
        text: mode === 'merge' ? 'Merged incoming progress (kept best scores)!' : 'Replaced progress from Sync Code!',
      });
      setPasteToken('');
    } else {
      setSyncMsg({ ok: false, text: res.error ?? 'Failed to apply sync code.' });
    }
  };

  const handleDownloadJson = () => {
    const today = new Date().toISOString().slice(0, 10);
    downloadTextFile(`c-studio-backup-${today}.json`, exportJsonBackup());
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importJsonBackup(String(reader.result ?? ''));
      setSyncMsg({
        ok: res.ok,
        text: res.ok ? 'Full JSON backup restored (including code drafts)!' : res.error ?? 'Invalid JSON file.',
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-lg shadow-xl">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)] bg-[var(--bg-subtle)]">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="font-display font-bold text-base">Progress Persistence, Sync Code &amp; Settings</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md hover:bg-[var(--bg-surface)] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-sm">
          {/* Auto-save note */}
          <div className="p-3 rounded-xl bg-[var(--pass-soft)] border border-[var(--pass)]/40 flex items-start gap-2.5 text-xs">
            <HardDrive className="w-4 h-4 text-[var(--pass)] shrink-0 mt-0.5" />
            <div>
              <strong>Auto-Saved in Browser (<code className="inline-code">localStorage</code>):</strong> All exercise proficiency scores, solved-blind badges, code drafts, lesson progress, and study planner settings stay saved even when you close the tab or restart your computer.
            </div>
          </div>

          {syncMsg && (
            <div
              className={`p-3 rounded-lg text-xs border ${
                syncMsg.ok
                  ? 'bg-[var(--pass-soft)] border-[var(--pass)] text-[var(--pass)]'
                  : 'bg-[var(--fail-soft)] border-[var(--fail)] text-[var(--fail)]'
              }`}
            >
              {syncMsg.text}
            </div>
          )}

          {/* 1-Click Copyable Sync Code */}
          <div className="space-y-2.5">
            <h4 className="font-display font-bold text-sm">1. Cross-Device Sync Code (5-Second Transfer)</h4>
            <p className="text-xs text-[var(--text-secondary)]">
              Copy this compact checksummed code and paste it on your laptop, lab PC, or another browser to sync all progress, Elo scores, and planner settings without downloading a file.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={currentSyncCode}
                className="flex-1 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--code-bg)] font-mono text-xs"
              />
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] cursor-pointer shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy Sync Code'}
              </button>
            </div>

            <div className="pt-2 space-y-2">
              <label className="text-xs font-medium text-[var(--text-secondary)] block">
                Paste Sync Code from another device:
              </label>
              <textarea
                rows={2}
                value={pasteToken}
                onChange={(e) => setPasteToken(e.target.value)}
                placeholder="CSTUDIO1.a1b2c3d4.eyJ2Ijox..."
                className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-canvas)] font-mono text-xs focus:outline-none focus:border-[var(--accent)]"
              />
              {tokenPreview && (
                <div className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-xs space-y-2">
                  {tokenPreview.ok ? (
                    <>
                      <div className="text-[var(--pass)] font-semibold">
                        Valid Sync Code detected:
                      </div>
                      <div className="text-[var(--text-secondary)]">
                        {Object.keys(tokenPreview.data.completedChunks).length} lessons ·{' '}
                        {Object.keys(tokenPreview.data.labProgress).length} labs ·{' '}
                        {Object.keys(tokenPreview.data.exerciseProgress).length} exercises ·{' '}
                        {Object.keys(tokenPreview.data.examProgress).length} exams
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleApplyToken('merge')}
                          className="px-3 py-1 rounded-md bg-[var(--pass)] text-white font-semibold cursor-pointer"
                        >
                          Merge (Keep Best Scores)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyToken('replace')}
                          className="px-3 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] cursor-pointer"
                        >
                          Replace Everything
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-[var(--fail)]">{tokenPreview.error}</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Full JSON File Backup */}
          <div className="pt-3 border-t border-[var(--border)] space-y-2">
            <h4 className="font-display font-bold text-sm">2. Full JSON Backup (Includes All Saved C Code Drafts)</h4>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:border-[var(--accent)] text-xs font-medium cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download JSON Backup
              </button>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:border-[var(--accent)] text-xs font-medium cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Restore JSON File
                <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          {/* Compiler API Endpoint */}
          <div className="pt-3 border-t border-[var(--border)] space-y-2">
            <h4 className="font-display font-bold text-sm flex items-center gap-1.5">
              <Server className="w-4 h-4 text-[var(--text-muted)]" /> 3. GCC Compiler API Endpoint
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                value={endpointInput}
                onChange={(e) => setEndpointInput(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-canvas)] font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  setWandboxEndpoint(endpointInput);
                  setSyncMsg({ ok: true, text: 'Updated compiler API endpoint.' });
                }}
                className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-xs font-medium cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setEndpointInput(DEFAULT_WANDBOX_ENDPOINT);
                  setWandboxEndpoint(DEFAULT_WANDBOX_ENDPOINT);
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Default
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-muted)]">Need a fresh start?</span>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-[var(--fail)] hover:bg-[var(--fail-soft)] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Reset All Progress
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--fail)] font-semibold">Are you sure?</span>
                <button
                  type="button"
                  onClick={() => {
                    resetAllProgress();
                    setConfirmReset(false);
                    setSyncMsg({ ok: true, text: 'All progress reset cleanly.' });
                  }}
                  className="px-2.5 py-1 rounded-md bg-[var(--fail)] text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1 rounded-md border border-[var(--border)] text-xs cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
