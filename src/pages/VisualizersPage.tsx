import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { VisualizerRenderer } from '../components/visualizers/VisualizerRenderer';
import { SectionGuide } from '../components/layout/SectionGuide';
import { useAppStore } from '../store/useAppStore';
import type { VisualizerId } from '../types';

const VIZ_ITEMS: {
  id: VisualizerId;
  title: string;
  subtitle: string;
  moduleTag: string;
  taskIds: string[];
}[] = [
  {
    id: 'build-pipeline',
    title: 'GCC Build Pipeline',
    subtitle: 'Preprocess → .o symbol tables → Link ./q1 & linker errors',
    moduleTag: 'Module 1',
    taskIds: ['viz-build-undef', 'viz-build-dup', 'viz-build-ok'],
  },
  {
    id: 'bits-types',
    title: 'Bits, Two’s Complement & ASCII',
    subtitle: '8-bit overflow cliff (+127 → -128), hex, ASCII & 64-bit sizeof',
    moduleTag: 'Module 1',
    taskIds: ['viz-bits-overflow', 'viz-bits-neg1', 'viz-bits-ascii7'],
  },
  {
    id: 'memory-pointers',
    title: 'Stack vs Heap & Pointers',
    subtitle: 'Step *(p++), *(++p), (*p)++, malloc, free & dangling pointers',
    moduleTag: 'Module 3',
    taskIds: ['viz-mem-valinc', 'viz-mem-dangling', 'viz-mem-null'],
  },
  {
    id: 'array-memory',
    title: '2D Row-Major vs int ** Matrix',
    subtitle: 'Contiguous RAM offsets vs dynamic heap spine & row removal',
    moduleTag: 'Module 2 & 3',
    taskIds: ['viz-arr-flat12', 'viz-arr-remove'],
  },
  {
    id: 'struct-list',
    title: 'Struct Padding, Node ** & BST',
    subtitle: 'Pack fields from 24B → 16B, head deletion & post-order free',
    moduleTag: 'Module 4',
    taskIds: ['viz-struct-pack16', 'viz-struct-nodepp', 'viz-struct-bst'],
  },
  {
    id: 'call-stack',
    title: 'Call Stack & Recursion Frames',
    subtitle: 'Pass-by-value vs pass-by-pointer (&x) and fact(3) frame unwind',
    moduleTag: 'Module 1 & 3',
    taskIds: ['viz-stack-bad', 'viz-stack-ok', 'viz-stack-rec'],
  },
];

export const VisualizersPage: React.FC = () => {
  const { state } = useAppStore();
  const [active, setActive] = useState<VisualizerId>('memory-pointers');
  const [showAll, setShowAll] = useState(false);

  const totalTasks = VIZ_ITEMS.reduce((s, v) => s + v.taskIds.length, 0);
  const doneTasks = VIZ_ITEMS.reduce(
    (s, v) => s + v.taskIds.filter((id) => state.completedVizTasks[id]).length,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)] leading-tight m-0">
            {state.language === 'vi'
              ? 'Mô phỏng Phần cứng & Bộ nhớ RAM'
              : 'Hardware & Memory Visualizers'}
          </h1>
          <p className="prose-copy-sm text-[var(--text-secondary)] m-0 max-w-2xl">
            {state.language === 'vi'
              ? '6 sơ đồ chạy khớp từng dòng code C. Bấm từng bước bên trái để xem stack, heap và địa chỉ đổi ra sao bên phải, rồi hoàn thành các câu thực hành bên dưới.'
              : 'Six interactive C diagrams synced line by line with real code. Step through lines on the left, watch RAM and pointers update on the right, and check your model with the short tasks below.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono tnum text-[var(--text-secondary)] px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-subtle)]">
            Tasks: <strong className="text-[var(--text-primary)]">{doneTasks}/{totalTasks}</strong>
          </span>
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-xs font-medium cursor-pointer"
          >
            {showAll ? 'Focus One Machine' : 'Show All 6'}
          </button>
        </div>
      </div>

      <SectionGuide section="visualizers" />

      {!showAll && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {VIZ_ITEMS.map((item) => {
            const doneHere = item.taskIds.filter((id) => state.completedVizTasks[id]).length;
            const allDone = doneHere === item.taskIds.length;
            const isSelected = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActive(item.id)}
                className={`p-3.5 rounded-lg border text-left transition cursor-pointer ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-semibold text-sm text-[var(--text-primary)]">
                    {item.title}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono tnum text-[var(--text-muted)] shrink-0">
                    {allDone && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--pass)]" />}
                    {doneHere}/{item.taskIds.length}
                  </span>
                </div>
                <div className="text-xs text-[var(--text-secondary)] mt-1 leading-snug">
                  {item.subtitle}
                </div>
                <div className="text-[10px] font-mono text-[var(--text-muted)] mt-2">
                  {item.moduleTag}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {showAll ? (
        <div className="space-y-6">
          {VIZ_ITEMS.map((item) => (
            <VisualizerRenderer key={item.id} id={item.id} />
          ))}
        </div>
      ) : (
        <VisualizerRenderer id={active} />
      )}
    </div>
  );
};
