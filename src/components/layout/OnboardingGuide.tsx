import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar, Clock, Compass, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { LanguageMode, NavSection } from '../../types';
import { RichText } from '../ui/RichText';
import { SVG_TOKENS, SvgMarkerDefs, buildOrthoPath } from '../visualizers/svgTheme';

interface OnboardingGuideProps {
  open: boolean;
  startAtTour?: boolean;
  onClose: () => void;
  onNavigate: (nav: NavSection) => void;
}

interface TourStop {
  anchor: string;
  nav?: NavSection;
  title: string;
  whatItIs: string;
  whenToUse: string;
  examLink: string;
}

const TOUR_STOPS: Record<LanguageMode, TourStop[]> = {
  en: [
    {
      anchor: 'nav-dashboard',
      nav: 'dashboard',
      title: '1. Dashboard & Planner',
      whatItIs:
        'Shows your readiness across all 13 exam topics, your daily schedule, and any missed questions waiting in your Review Queue.',
      whenToUse:
        'Open this at the start of a session and click Next up to pick up where you left off.',
      examLink:
        'Updates right away when you change your exam date, daily study hours, or Beginner / Python track.',
    },
    {
      anchor: 'nav-curriculum',
      nav: 'curriculum',
      title: '2. Curriculum',
      whatItIs:
        'Scrollable lessons with worked traces, inline C fill-in exercises, and a collapsible lesson list. Beginners start at Module 0A; Python learners start at Module 0B.',
      whenToUse:
        'Read one lesson before opening its matching lab or drill.',
      examLink:
        'Every lesson ends with common exam traps, a 2-Minute Summary, and a quick check that logs misses to your Review Queue.',
    },
    {
      anchor: 'nav-visualizers',
      nav: 'visualizers',
      title: '3. Hardware Visualizers',
      whatItIs:
        'Six diagrams (GCC build, bits, pointers, 2D arrays, structs/lists/BST, call stack) synced line by line with C code.',
      whenToUse:
        'Open whenever pointers, `int **`, struct padding, or recursion feel abstract.',
      examLink:
        'Complete the short tasks under each diagram to check your mental model of RAM.',
    },
    {
      anchor: 'nav-drills',
      nav: 'drills',
      title: '4. Mindset Drills',
      whatItIs:
        'Snap nested C blocks (`for`, `if`, `malloc`, `free`) to watch live Stack/Heap RAM, catch Python-to-C bugs, and drill heap cleanup order.',
      whenToUse:
        'Spend 10–15 minutes here daily before writing code from a blank editor.',
      examLink:
        'Trains the bounds checks, loop guards, and leak-free cleanup graded in `q1.c`.',
    },
    {
      anchor: 'nav-exercises',
      nav: 'exercises',
      title: '5. Official Labs & Exercise Bank',
      whatItIs:
        'All 7 VGU labs and 60 rated exercises with an interactive Linux GCC terminal, Tabbed or Full Scroll layouts, and Plan & Sketch blocks.',
      whenToUse:
        'Your main coding space. Compile manually with flags in the terminal, then run all tests to verify edge cases.',
      examLink:
        'Builds speed, terminal command habits, and problem recognition without hints.',
    },
    {
      anchor: 'nav-exams',
      nav: 'exams',
      title: '6. Exam Arena, man 3 & Rosetta',
      whatItIs:
        'Six timed 60-minute mocks (Baseline, Step-Up, Mixed) with read-only `q1.h`/`main.c`, blank scratch paper, and `man 3` only. Use the Rosetta Appendix outside exams to look up Python-to-C equivalents.',
      whenToUse:
        'Take E1 after Module 4, then work through E2 → E6 under the 60-minute clock.',
      examLink:
        'Matches the real Linux exam: only `q1.c` is graded, your last submission counts, and zero memory leaks.',
    },
  ],
  vi: [
    {
      anchor: 'nav-dashboard',
      nav: 'dashboard',
      title: '1. Tổng quan & Lộ trình',
      whatItIs:
        'Theo dõi tiến độ trên đủ 13 chủ đề thi, lịch học từng ngày và các câu làm sai đang nằm trong danh sách Cần ôn lại.',
      whenToUse:
        'Mở đầu mỗi buổi học và bấm Tiếp theo để đi đúng tiến độ mà không phải tự tìm bài.',
      examLink:
        'Tự động tính lại lịch ngay khi bạn đổi ngày thi, số giờ học mỗi ngày hoặc chuyển nhánh Người mới / Từ Python.',
    },
    {
      anchor: 'nav-curriculum',
      nav: 'curriculum',
      title: '2. Bài giảng C',
      whatItIs:
        'Bài học trình bày mạch lạc kèm bảng ví dụ chạy từng dòng, bài tập điền code C ngắn và mục lục thu gọn được. Người mới bắt đầu từ 0A; bạn biết Python bắt đầu từ 0B.',
      whenToUse:
        'Đọc xong một bài ngắn trước khi chuyển sang bài Lab hoặc bài tập tương ứng.',
      examLink:
        'Cuối mỗi bài có phần Bẫy thi phổ biến, Tóm tắt 2 phút và câu kiểm tra nhanh tự ghi nhận lỗi sai để ôn lại.',
    },
    {
      anchor: 'nav-visualizers',
      nav: 'visualizers',
      title: '3. Mô phỏng Phần cứng',
      whatItIs:
        '6 sơ đồ trực quan (quy trình GCC, bit/tràn số, pointer/heap, mảng 2D, struct/list/BST, call stack) chạy khớp từng dòng code C.',
      whenToUse:
        'Mở ngay khi thấy pointer, `int **`, struct padding hoặc đệ quy khó hình dung.',
      examLink:
        'Làm 2–3 nhiệm vụ nhỏ dưới mỗi sơ đồ để kiểm tra mình đã hiểu đúng cách RAM vận hành chưa.',
    },
    {
      anchor: 'nav-drills',
      nav: 'drills',
      title: '4. Luyện Tư duy',
      whatItIs:
        'Ghép khối lệnh C (`for`, `if`, `malloc`, `free`) xem RAM trực tiếp, săn lỗi do thói quen Python và luyện thứ tự giải phóng bộ nhớ.',
      whenToUse:
        'Khởi động 10–15 phút mỗi ngày trước khi tự viết code từ trang trắng.',
      examLink:
        'Rèn đúng phản xạ kiểm tra biên mảng, điều kiện vòng lặp và tránh leak RAM cho bài `q1.c`.',
    },
    {
      anchor: 'nav-exercises',
      nav: 'exercises',
      title: '5. Lab Chính thức & Ngân hàng Bài tập',
      whatItIs:
        'Đủ 7 bài lab VGU và 60 bài tập xếp hạng Elo kèm terminal Linux GCC tương tác, chế độ Xem theo Tab / Cuộn đầy đủ và khung phác thảo khối.',
      whenToUse:
        'Khu vực luyện code chính. Tập gõ lệnh `gcc` và cờ debug trên terminal rồi mới bấm chạy bộ test.',
      examLink:
        'Tạo thói quen dùng dòng lệnh Linux và nhận diện dạng bài nhanh khi không có gợi ý.',
    },
    {
      anchor: 'nav-exams',
      nav: 'exams',
      title: '6. Phòng Thi Thử, man 3 & Từ điển Python',
      whatItIs:
        '6 đề thi thử 60 phút đúng chuẩn VGU (`q1.h`/`main.c` chỉ đọc, giấy nháp trắng, chỉ cho tra `man 3`). Ngoài giờ thi bạn có thể mở mục Từ điển Python → C ở thanh bên.',
      whenToUse:
        'Làm thử E1 sau khi xong Module 4, sau đó luyện lần lượt E2 → E6 bấm giờ nghiêm túc.',
      examLink:
        'Giống hệt phòng thi thật: chỉ chấm `q1.c`, tính lần nộp cuối cùng và yêu cầu không rò rỉ bộ nhớ.',
    },
  ],
};

export const OnboardingGuide: React.FC<OnboardingGuideProps> = ({
  open,
  startAtTour = false,
  onClose,
  onNavigate,
}) => {
  const { state, setLens, updatePlanner, setOnboardingCompleted } = useAppStore();
  const [phase, setPhase] = useState<'welcome-1' | 'welcome-2' | 'tour'>(
    startAtTour ? 'tour' : 'welcome-1'
  );
  const [tourIdx, setTourIdx] = useState(0);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);

  const isVi = state.language === 'vi';
  const stops = TOUR_STOPS[state.language];

  useEffect(() => {
    if (open) {
      setPhase(startAtTour ? 'tour' : 'welcome-1');
      setTourIdx(0);
    }
  }, [open, startAtTour]);

  useEffect(() => {
    if (!open || phase !== 'tour') {
      setAnchorRect(null);
      return;
    }
    const stop = stops[tourIdx];
    const measure = () => {
      const el = document.querySelector(`[data-tour="${stop.anchor}"]`);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setAnchorRect(rect);
          return;
        }
      }
      setAnchorRect(null);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [open, phase, tourIdx, stops]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOnboardingCompleted(true);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, setOnboardingCompleted]);

  if (!open) return null;

  const finish = (goTo?: NavSection) => {
    setOnboardingCompleted(true);
    onClose();
    if (goTo) onNavigate(goTo);
  };

  if (phase === 'tour') {
    const stop = stops[tourIdx];
    const isLast = tourIdx === stops.length - 1;
    const popoverStyle: React.CSSProperties =
      anchorRect && window.innerWidth >= 1024
        ? {
            position: 'fixed',
            top: Math.max(20, Math.min(window.innerHeight - 360, anchorRect.top - 16)),
            left: anchorRect.right + 20,
            width: 420,
          }
        : {
            position: 'fixed',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'min(92vw, 420px)',
          };

    return (
      <div className="fixed inset-0 z-50">
        <div className="fixed inset-0 bg-black/45" onClick={() => finish()} />

        {anchorRect && (
          <div
            style={{
              position: 'fixed',
              top: anchorRect.top - 4,
              left: anchorRect.left - 4,
              width: anchorRect.width + 8,
              height: anchorRect.height + 8,
              boxShadow: '0 0 0 2px var(--accent), 0 0 0 9999px rgba(16, 22, 19, 0.45)',
              borderRadius: 8,
              pointerEvents: 'none',
            }}
          />
        )}

        <div
          style={popoverStyle}
          className="z-10 bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-lg p-6 shadow-xl space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[11px] font-mono text-[var(--accent)] font-semibold tracking-wide">
                {isVi
                  ? `HƯỚNG DẪN NHANH · BƯỚC ${tourIdx + 1} / ${stops.length}`
                  : `GUIDED TOUR · STOP ${tourIdx + 1} OF ${stops.length}`}
              </div>
              <h3 className="font-display font-semibold text-lg text-[var(--text-primary)] m-0 leading-snug">
                {stop.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => finish()}
              className="p-1.5 rounded hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] cursor-pointer"
              aria-label="Close tour"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3.5 prose-copy-sm text-[var(--text-secondary)]">
            <p className="m-0 text-[var(--text-primary)] leading-[1.72]">
              <RichText text={stop.whatItIs} />
            </p>
            <p className="m-0 leading-[1.72]">
              <strong className="text-[var(--text-primary)]">
                {isVi ? 'Khi nào dùng: ' : 'When to use: '}
              </strong>
              <RichText text={stop.whenToUse} />
            </p>
            <p className="m-0 leading-[1.72]">
              <strong className="text-[var(--accent)]">
                {isVi ? 'Liên hệ bài thi: ' : 'Exam link: '}
              </strong>
              <RichText text={stop.examLink} />
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={() => finish()}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {isVi ? 'Bỏ qua' : 'Skip tour'}
            </button>
            <div className="flex items-center gap-2">
              {tourIdx > 0 && (
                <button
                  type="button"
                  onClick={() => setTourIdx((i) => i - 1)}
                  className="px-3 py-1.5 rounded-md border border-[var(--border)] text-xs font-medium cursor-pointer"
                >
                  {isVi ? 'Quay lại' : 'Back'}
                </button>
              )}
              {!isLast ? (
                <button
                  type="button"
                  onClick={() => setTourIdx((i) => i + 1)}
                  className="px-3.5 py-1.5 rounded-md bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  {isVi ? 'Bước tiếp →' : 'Next Stop →'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => finish('curriculum')}
                  className="px-3.5 py-1.5 rounded-md bg-[var(--pass)] text-white text-xs font-semibold hover:opacity-95 cursor-pointer"
                >
                  {isVi ? 'Vào bài học đầu tiên →' : 'Start First Lesson →'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-lg shadow-xl">
        <div className="px-6 py-4 border-b border-[var(--border)] bg-[var(--bg-subtle)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[var(--accent)]" />
            <span className="text-xs font-mono font-semibold text-[var(--text-secondary)]">
              {isVi
                ? `CHÀO MỪNG ĐẾN C STUDIO · BƯỚC ${phase === 'welcome-1' ? '1' : '2'} / 2`
                : `WELCOME TO C STUDIO · STEP ${phase === 'welcome-1' ? '1' : '2'} OF 2`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => finish()}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
          >
            {isVi ? 'Bỏ qua thiết lập' : 'Skip setup'} <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {phase === 'welcome-1' ? (
          <div className="p-6 space-y-6">
            <div className="space-y-2">
              <h2 className="font-editorial text-3xl text-[var(--text-primary)] m-0">
                {isVi
                  ? 'Chọn lộ trình ôn thi C phù hợp với bạn'
                  : 'Choose your starting path to the VGU C Final Exam'}
              </h2>
              <p className="prose-copy-sm text-[var(--text-secondary)] m-0">
                {isVi
                  ? 'Cả hai lộ trình đều dẫn đến cùng mục tiêu làm chủ bài thi Linux GCC, nhưng bài mở đầu, cách giải thích và tốc độ lịch học sẽ tự điều chỉnh theo nền tảng của bạn.'
                  : 'Both paths prepare you for the closed-book Linux GCC exam. Your opening module, examples, and schedule adjust to your background.'}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => setLens('beginner')}
                className={`p-4 rounded-lg border text-left transition space-y-2 cursor-pointer ${
                  state.lens === 'beginner'
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="font-display font-semibold text-sm text-[var(--text-primary)]">
                  {isVi ? 'Mới bắt đầu học C' : 'Complete Beginner in C'}
                </div>
                <p className="prose-copy-xs text-[var(--text-secondary)] m-0">
                  {isVi ? (
                    <>
                      Bắt đầu từ <strong>Module 0A</strong>: biến, vòng lặp, hàm và bài tập điền code C ngắn — không yêu cầu biết Python trước.
                    </>
                  ) : (
                    <>
                      Starts with <strong>Module 0A</strong>: variables, loops, functions, and short inline C blanks — no Python background assumed.
                    </>
                  )}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setLens('python')}
                className={`p-4 rounded-lg border text-left transition space-y-2 cursor-pointer ${
                  state.lens === 'python'
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="font-display font-semibold text-sm text-[var(--text-primary)]">
                  {isVi ? 'Đã biết Python' : 'Coming from Python'}
                </div>
                <p className="prose-copy-xs text-[var(--text-secondary)] m-0">
                  {isVi ? (
                    <>
                      Bắt đầu từ <strong>Module 0B</strong>: so sánh Python ↔ C đầu mỗi bài, bài săn lỗi thói quen Python, Từ điển Rosetta và lối tắt cho phần cú pháp cơ bản.
                    </>
                  ) : (
                    <>
                      Starts with <strong>Module 0B</strong>: side-by-side Python ↔ C diffs, Python-habit bug drills, the Rosetta appendix, and fast-track notes on basics.
                    </>
                  )}
                </p>
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--border)]">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />{' '}
                  {isVi ? 'Ngày thi cuối kỳ dự kiến' : 'Target Final Exam Date'}
                </label>
                <input
                  type="date"
                  value={state.planner.examDate}
                  onChange={(e) => updatePlanner({ examDate: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-sm font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />{' '}
                    {isVi ? 'Thời gian học mỗi ngày' : 'Daily Study Budget'}
                  </span>
                  <strong className="font-mono tnum text-[var(--accent)]">
                    {state.planner.hoursPerDay.toFixed(1)} {isVi ? 'giờ/ngày' : 'hrs/day'}
                  </strong>
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  step={0.5}
                  value={state.planner.hoursPerDay}
                  onChange={(e) => updatePlanner({ hoursPerDay: Number(e.target.value) })}
                  className="w-full accent-[var(--accent)]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPhase('welcome-2')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                {isVi ? 'Tiếp: Cách dùng C Studio' : 'Next: How C Studio Works'}{' '}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            <div className="space-y-1.5">
              <h2 className="font-editorial text-3xl text-[var(--text-primary)] m-0">
                {isVi ? 'Chu trình 4 bước ôn thi hiệu quả' : 'The 4-Stage Study Loop'}
              </h2>
              <p className="prose-copy-sm text-[var(--text-secondary)] m-0">
                {isVi
                  ? 'Đừng nhảy thẳng vào đề thi thử từ ngày đầu. Đi theo vòng lặp này cho từng module để biến kiến thức thành phản xạ thật.'
                  : 'Skip jumping straight into mock exams on Day 1. Work through these four stages per module so C habits stick.'}
              </p>
            </div>

            <div className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-3 overflow-x-auto">
              <svg
                role="img"
                aria-labelledby="loop-guide-title loop-guide-desc"
                viewBox="0 0 644 136"
                className="w-full min-w-[540px] h-auto block"
              >
                <title id="loop-guide-title">C Studio 4-Stage Study Loop</title>
                <desc id="loop-guide-desc">
                  Four sequential stages: Learn via Curriculum and Visualizers, Think via Mindset Drills, Build via Labs and Exercise Bank, and Simulate via Exam Arena.
                </desc>
                <SvgMarkerDefs prefix="lg" />

                <path d={buildOrthoPath([[152, 56], [172, 56]])} fill="none" stroke={SVG_TOKENS.muted} strokeWidth={1.3} markerEnd="url(#lg-arrow)" />
                <path d={buildOrthoPath([[312, 56], [332, 56]])} fill="none" stroke={SVG_TOKENS.muted} strokeWidth={1.3} markerEnd="url(#lg-arrow)" />
                <path d={buildOrthoPath([[472, 56], [492, 56]])} fill="none" stroke={SVG_TOKENS.accent} strokeWidth={1.5} markerEnd="url(#lg-arrow-accent)" />
                <path
                  d={buildOrthoPath([[562, 92], [562, 120], [82, 120], [82, 92]])}
                  fill="none"
                  stroke={SVG_TOKENS.ruleStrong}
                  strokeWidth={1.1}
                  strokeDasharray="4 3"
                  markerEnd="url(#lg-arrow)"
                />

                {(isVi
                  ? [
                      { x: 12, tag: '1. HỌC', title: 'Bài giảng + RAM', sub: 'Đọc & điền code C', focal: false },
                      { x: 172, tag: '2. TƯ DUY', title: 'Khối lệnh + Drill', sub: 'RAM trực tiếp & lỗi', focal: false },
                      { x: 332, tag: '3. CODE', title: 'Lab + 60 Bài tập', sub: 'GCC terminal thật', focal: false },
                      { x: 492, tag: '4. THI THỬ', title: 'Phòng Thi Thử', sub: '60 phút + man 3', focal: true },
                    ]
                  : [
                      { x: 12, tag: '1. LEARN', title: 'Curriculum + Viz', sub: 'Lessons & C blanks', focal: false },
                      { x: 172, tag: '2. THINK', title: 'Blocks + Drills', sub: 'Live RAM & Py bugs', focal: false },
                      { x: 332, tag: '3. BUILD', title: 'Labs + 60 Bank', sub: 'GCC terminal + tests', focal: false },
                      { x: 492, tag: '4. SIMULATE', title: 'Exam Arena', sub: '60m timed + man 3', focal: true },
                    ]
                ).map((s) => (
                  <g key={s.tag}>
                    <rect x={s.x} y={20} width={140} height={72} rx={6} fill={SVG_TOKENS.paper} />
                    <rect
                      x={s.x}
                      y={20}
                      width={140}
                      height={72}
                      rx={6}
                      fill={s.focal ? SVG_TOKENS.accentTint : SVG_TOKENS.paper}
                      stroke={s.focal ? SVG_TOKENS.accent : SVG_TOKENS.ink}
                      strokeWidth={s.focal ? 1.4 : 1}
                    />
                    <text x={s.x + 10} y={38} fontFamily={SVG_TOKENS.mono} fontSize={8.5} fontWeight={600} fill={s.focal ? SVG_TOKENS.accent : SVG_TOKENS.soft}>
                      {s.tag}
                    </text>
                    <text x={s.x + 10} y={58} fontFamily={SVG_TOKENS.sans} fontSize={11.5} fontWeight={600} fill={SVG_TOKENS.ink}>
                      {s.title}
                    </text>
                    <text x={s.x + 10} y={76} fontFamily={SVG_TOKENS.mono} fontSize={8.5} fill={SVG_TOKENS.muted}>
                      {s.sub}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPhase('welcome-1')}
                className="px-3 py-1.5 rounded-md border border-[var(--border)] text-xs font-medium cursor-pointer"
              >
                {isVi ? '← Quay lại' : '← Back'}
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => finish('dashboard')}
                  className="px-3.5 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium hover:border-[var(--accent)] cursor-pointer"
                >
                  {isVi ? 'Bắt đầu ngay' : 'Jump Straight In'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTourIdx(0);
                    setPhase('tour');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  {isVi ? 'Xem hướng dẫn 6 mục thanh bên →' : 'Take 6-Stop Sidebar Tour →'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
