import React, { useState } from 'react';
import { CheckCircle2, Clock, ShieldCheck } from 'lucide-react';

const PARTS = [
  {
    id: 'a',
    title: 'Part a · Read, Free & Min/Max (3.0 pts)',
    time: '0–15 min',
    ownership: 'matrix_read allocates Matrix + spine + rows; main.c calls matrix_free(m). On bad input, matrix_read MUST free partial rows before returning NULL!',
    complexity: 'O(R·C) time · 4 MB RAM at 1000×1000',
    checklist: [
      'Check fscanf(in, "%d %d", &r, &c) == 2 && r > 0 && c > 0',
      'Use calloc(cols, sizeof(int)) in matrix_new so all values start at 0',
      'In matrix_minmax, initialize best_min = best_max = m->a[0][0] and use strict < / > for first row-major tie!',
    ],
  },
  {
    id: 'b',
    title: 'Part b · Rotate 90° CW k Times (3.0 pts)',
    time: '15–30 min',
    ownership: 'Allocates a BRAND NEW Matrix (never mutates m); main.c frees both t and m.',
    complexity: 'O(R·C) time (must reduce k % 4 — NEVER loop k = 2,000,000,000 times!)',
    checklist: [
      'Compute steps = ((k % 4) + 4) % 4',
      'Swap output dimensions (cols × rows) when steps is 1 or 3',
      'Test non-square 3×4 matrix and k = 0, 1, 2, 3, 2000000000',
    ],
  },
  {
    id: 'c',
    title: 'Part c · Sub-Matrix Copy (2.0 pts)',
    time: '30–42 min',
    ownership: 'Allocates NEW (r2-r1+1)×(c2-c1+1) Matrix; returns NULL on invalid bounds.',
    complexity: 'O(sub_R · sub_C) using memcpy per row',
    checklist: [
      'Reject r1 < 0 || c1 < 0 || r2 >= m->rows || c2 >= m->cols || r1 > r2 || c1 > c2',
      'Copy each row with memcpy(sub->a[i], &m->a[r1 + i][c1], (size_t)sub_c * sizeof(int))',
    ],
  },
  {
    id: 'd',
    title: 'Part d · In-Place Row & Col Remove (2.0 pts)',
    time: '42–55 min',
    ownership: 'Mutates m IN PLACE: frees row r, shrinks spine and every remaining row with realloc.',
    complexity: 'O(R·C) time · O(1) extra space',
    checklist: [
      'Validate ALL bounds & rows > 1 & cols > 1 BEFORE touching any pointer!',
      'free(m->a[r]), memmove row pointers up, realloc spine',
      'For each remaining row, memmove ints left past col c, realloc row, then decrement rows & cols',
    ],
  },
];

export const DecompositionCanvas: React.FC = () => {
  const [active, setActive] = useState('a');
  const current = PARTS.find((p) => p.id === active) ?? PARTS[0];

  return (
    <div className="card p-4 sm:p-5 space-y-4">
      <div>
        <h4 className="font-display font-bold text-sm sm:text-base">
          VGU Exam Decomposition &amp; Ownership Blueprint (60-Min Pace)
        </h4>
        <p className="text-xs text-[var(--text-secondary)]">
          Inspect how a 4-part exam maps to time budgets, heap ownership contracts, and 1000×1000 performance constraints.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {PARTS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setActive(p.id)}
            className={`p-2.5 rounded-lg border text-left transition cursor-pointer ${
              active === p.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <div className="text-xs font-bold">Part {p.id}</div>
            <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1 mt-0.5">
              <Clock className="w-3 h-3" /> {p.time}
            </div>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 space-y-3 text-xs sm:text-sm">
        <div className="font-display font-bold text-sm">{current.title}</div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--violet)] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Memory Ownership Contract
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{current.ownership}</p>
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--pass)]">
              Complexity vs 1s / 256MB Limit
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{current.complexity}</p>
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[var(--text-secondary)]">Zero-Bug Verification Checklist</div>
          {current.checklist.map((item, i) => (
            <div key={i} className="flex items-start gap-2 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--pass)] shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
