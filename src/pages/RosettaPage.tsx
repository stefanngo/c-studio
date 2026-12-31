import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Search } from 'lucide-react';
import { SectionGuide } from '../components/layout/SectionGuide';
import { RichText } from '../components/ui/RichText';
import {
  PYTHON_TO_C_ROSETTA,
  ROSETTA_GRAND_SCHEME,
  type RosettaCategory,
} from '../data/pythonRosetta';
import {
  ROSETTA_CATEGORY_VI,
  ROSETTA_ENTRIES_VI,
  ROSETTA_GRAND_SCHEME_VI,
} from '../i18n/rosettaVi';
import { useAppStore } from '../store/useAppStore';

const CATEGORIES: ('All' | RosettaCategory)[] = [
  'All',
  'Types & Functions',
  'Math & Control',
  'Arrays & Strings',
  'Memory & Structs',
  'I/O & Sorting',
];

export const RosettaPage: React.FC = () => {
  const { state } = useAppStore();
  const isVi = state.language === 'vi';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | RosettaCategory>('All');

  const grandScheme = isVi ? ROSETTA_GRAND_SCHEME_VI : ROSETTA_GRAND_SCHEME;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PYTHON_TO_C_ROSETTA.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      const vi = ROSETTA_ENTRIES_VI[item.id];
      return (
        item.task.toLowerCase().includes(q) ||
        (vi?.task.toLowerCase().includes(q) ?? false) ||
        item.category.toLowerCase().includes(q) ||
        item.python.toLowerCase().includes(q) ||
        item.c.toLowerCase().includes(q) ||
        item.watchOut.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border)] pb-4 space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent)] font-semibold">
          <ArrowRightLeft className="w-4 h-4" />
          <span>{isVi ? 'PHỤ LỤC TRA CỨU NHANH' : 'APPENDIX · QUICK DICTIONARY'}</span>
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)] leading-tight m-0">
          {isVi ? 'Từ điển Quy đổi Python → C' : 'Python → C Rosetta Appendix'}
        </h1>
        <p className="prose-copy-sm text-[var(--text-secondary)] m-0 max-w-3xl">
          {isVi
            ? 'Bức tranh tổng thể và 20 mẫu chuyển đổi phổ biến nhất giúp người đã biết Python nhìn ngay cách viết C an toàn, kèm bẫy bộ nhớ cần tránh.'
            : 'The big-picture mental shift plus 20 side-by-side patterns translating everyday Python into safe, exam-ready C — with the exact trap to avoid in each case.'}
        </p>
      </div>

      <SectionGuide section="rosetta" />

      {/* Grand Scheme Mental Model Table */}
      <section className="card p-5 space-y-3.5">
        <div className="space-y-1">
          <h2 className="lesson-h2 m-0">
            {isVi ? 'Bức tranh tổng thể: Python vs C' : 'Grand Scheme: How Python Maps to C'}
          </h2>
          <p className="prose-copy-xs text-[var(--text-secondary)] m-0">
            {isVi
              ? 'Nắm 6 khác biệt gốc này trước khi tra từng đoạn cú pháp bên dưới.'
              : 'Keep these 6 core shifts in mind before translating individual syntax snippets below.'}
          </p>
        </div>

        <div className="overflow-x-auto rounded-md border border-[var(--border)]">
          <table className="w-full text-left border-collapse prose-copy-xs">
            <thead>
              <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border)] text-[var(--text-muted)] font-mono text-[11px]">
                <th className="py-2.5 px-3 w-36">{isVi ? 'Khái niệm' : 'Concept'}</th>
                <th className="py-2.5 px-3">Python</th>
                <th className="py-2.5 px-3">C</th>
                <th className="py-2.5 px-3 text-[var(--accent)]">
                  {isVi ? 'Quy tắc đi thi' : 'Exam Rule'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {grandScheme.map((row) => (
                <tr key={row.concept} className="bg-[var(--bg-surface)] align-top">
                  <td className="py-3 px-3 font-semibold text-[var(--text-primary)]">
                    {row.concept}
                  </td>
                  <td className="py-3 px-3 text-[var(--text-secondary)]">
                    <RichText text={row.pythonModel} />
                  </td>
                  <td className="py-3 px-3 text-[var(--text-primary)]">
                    <RichText text={row.cModel} />
                  </td>
                  <td className="py-3 px-3 text-[var(--text-primary)]">
                    <RichText text={row.examRule} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Search & Category Filter */}
      <div className="card p-3.5 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isVi
                ? 'Tìm theo cú pháp Python (len, append, split, slice, sort, with open...)'
                : 'Search Python or C syntax (len, append, split, slice, sort, malloc...)'
            }
            className="w-full pl-9 pr-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-2.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer transition ${
                category === cat
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--border-strong)]'
              }`}
            >
              {isVi ? ROSETTA_CATEGORY_VI[cat] ?? cat : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Dictionary Cards */}
      {filtered.length === 0 ? (
        <div className="card p-8 text-center prose-copy-sm text-[var(--text-muted)]">
          {isVi ? 'Không tìm thấy mẫu quy đổi khớp từ khóa.' : 'No matching Python → C entries found.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 2xl:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const vi = isVi ? ROSETTA_ENTRIES_VI[item.id] : null;
            return (
              <div key={item.id} className="card p-5 space-y-3.5 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-semibold text-base text-[var(--text-primary)] m-0 leading-snug">
                      <RichText text={vi?.task ?? item.task} />
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-muted)] shrink-0">
                      {isVi ? ROSETTA_CATEGORY_VI[item.category] ?? item.category : item.category}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1 min-w-0">
                      <div className="font-mono text-[10px] uppercase text-[var(--text-muted)]">
                        Python
                      </div>
                      <pre className="p-3 rounded-md bg-[var(--code-bg)] border border-[var(--border)] font-mono text-xs leading-relaxed overflow-x-auto m-0">
                        {item.python}
                      </pre>
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="font-mono text-[10px] uppercase text-[var(--accent)] font-semibold">
                        C
                      </div>
                      <pre className="p-3 rounded-md bg-[var(--code-bg)] border border-[var(--accent-border)] font-mono text-xs leading-relaxed overflow-x-auto m-0">
                        {item.c}
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-md bg-[var(--warn-soft)] border border-[var(--warn)]/35 prose-copy-xs text-[var(--text-primary)]">
                  <strong className="text-[var(--warn)]">
                    {isVi ? 'Cẩn thận: ' : 'Watch out: '}
                  </strong>
                  <RichText text={vi?.watchOut ?? item.watchOut} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
