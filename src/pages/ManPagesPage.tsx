import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { SectionGuide } from '../components/layout/SectionGuide';
import { RichText } from '../components/ui/RichText';
import { MAN_PAGES } from '../data/manPages';
import { useAppStore } from '../store/useAppStore';

export const ManPagesPage: React.FC = () => {
  const { state } = useAppStore();
  const isVi = state.language === 'vi';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');

  const categories = ['All', 'Memory', 'Strings', 'I/O', 'Algorithms & Conversion'];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MAN_PAGES.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.header.toLowerCase().includes(q) ||
        m.prototype.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.examGotcha.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div className="space-y-5">
      <div className="border-b border-[var(--border)] pb-4 space-y-1.5">
        <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)] leading-tight m-0">
          {isVi ? (
            <>
              Tra cứu Thư viện Chuẩn <code className="inline-code text-2xl">man 3</code>
            </>
          ) : (
            <>
              Linux <code className="inline-code text-2xl">man 3</code> Standard Library Reference
            </>
          )}
        </h1>
        <p className="prose-copy-sm text-[var(--text-secondary)] m-0 max-w-3xl">
          {isVi
            ? '20 hàm thư viện chuẩn C được phép tra cứu trong phòng thi Linux — có sẵn nguyên mẫu hàm, giá trị trả về và lỗi bẫy thường gặp.'
            : 'Look up any of the 20 library functions available during the exam. Each entry shows how to call the function, what it returns, and a common mistake.'}
        </p>
      </div>

      <SectionGuide section="man" />

      <div className="card p-3.5 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by function name, header (<string.h>), or keyword..."
            className="w-full pl-9 pr-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-2.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer ${
                category === cat
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--border-strong)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {filtered.map((m) => (
          <div key={m.name} className="card p-5 space-y-3 text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="font-mono font-semibold text-base m-0">{m.name}(3)</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-muted)]">
                  {m.category}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-mono text-xs">
                #include {m.header}
              </span>
            </div>

            <pre className="p-2.5 rounded-md bg-[var(--code-bg)] border border-[var(--border)] font-mono text-xs overflow-x-auto m-0">
              {m.prototype}
            </pre>

            <p className="text-[var(--text-secondary)] m-0">
              <RichText text={m.summary} />
            </p>
            <div className="text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Returns: </strong>
              <RichText text={m.returns} />
            </div>

            <div className="p-2.5 rounded-md bg-[var(--warn-soft)] border border-[var(--warn)]/40 text-xs">
              <strong className="text-[var(--warn)]">Exam Gotcha: </strong>
              <RichText text={m.examGotcha} />
            </div>

            <pre className="p-2.5 rounded-md bg-[var(--code-bg)] border border-[var(--border)] font-mono text-xs overflow-x-auto m-0">
              {m.example}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
};
