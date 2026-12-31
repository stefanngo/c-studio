import type { LanguageMode, NavSection } from '../types';

export interface SectionGuideContent {
  title: string;
  summary: string;
  features: string[];
  howToStudy: string[];
}

export const NAV_LABELS: Record<
  LanguageMode,
  Record<NavSection, { label: string; shortHint: string }>
> = {
  en: {
    dashboard: { label: 'Dashboard & Planner', shortHint: 'Schedule & readiness' },
    curriculum: { label: 'Curriculum', shortHint: '0A/0B + M1–M6 lessons' },
    visualizers: { label: 'Hardware Visualizers', shortHint: '6 code-synced SVGs' },
    drills: { label: 'Mindset Drills', shortHint: 'Blocks, memory, bugs' },
    labs: { label: 'Official Labs', shortHint: 'cse-lab 1–4 + debug' },
    exercises: { label: 'Exercise Bank', shortHint: '60 rated exercises' },
    exams: { label: 'Exam Arena', shortHint: '6 timed mock exams' },
    man: { label: 'Linux man 3', shortHint: '20 stdlib references' },
    rosetta: { label: 'Python → C Rosetta', shortHint: 'Quick syntax dictionary' },
  },
  vi: {
    dashboard: { label: 'Tổng quan & Lộ trình', shortHint: 'Lịch học & tiến độ' },
    curriculum: { label: 'Bài giảng C', shortHint: '0A/0B + M1–M6 từng bước' },
    visualizers: { label: 'Mô phỏng Phần cứng', shortHint: '6 sơ đồ khớp dòng code' },
    drills: { label: 'Luyện Tư duy', shortHint: 'Khối lệnh, RAM, bắt lỗi' },
    labs: { label: 'Bài Lab Chính thức', shortHint: 'cse-lab 1–4 + debug' },
    exercises: { label: 'Ngân hàng Bài tập', shortHint: '60 bài theo mức Elo' },
    exams: { label: 'Phòng Thi Thử', shortHint: '6 đề thi tính giờ' },
    man: { label: 'Tra cứu man 3', shortHint: '20 hàm thư viện chuẩn' },
    rosetta: { label: 'Từ điển Python → C', shortHint: 'Bảng quy đổi nhanh' },
  },
};

export const SECTION_GUIDES: Record<LanguageMode, Record<NavSection, SectionGuideContent>> = {
  en: {
    dashboard: {
      title: 'How to use Dashboard & Planner',
      summary: 'Your daily home base. It turns your exam date and study hours into a realistic plan and shows which topics need attention next.',
      features: [
        'Topic Readiness bars track all 13 VGU exam areas across lessons, labs, exercises, and mocks.',
        'Weak Spots to Review collects every lesson check or drill you missed until you answer it right.',
        'Planner settings adjust automatically when you change your exam date, daily hours, or Beginner / Python track.',
      ],
      howToStudy: [
        'Start every session by clearing 2–3 items in Weak Spots to Review before learning new material.',
        'Follow the "Next up" card instead of jumping straight into mock exams on Day 1.',
      ],
    },
    curriculum: {
      title: 'How to use Curriculum',
      summary: 'Step-by-step C lessons from hardware basics up to structs, linked lists, and function pointers. Beginners start in Module 0A; Python learners start in Module 0B.',
      features: [
        'Collapse the lesson list on the left whenever you want wider, distraction-free reading.',
        'Inline "Write C Yourself" boxes let you practice typing key C lines right inside the lesson.',
        'Expand "Go Deeper" for hardware/compiler details and "2-Minute Exam Summary" for quick review.',
      ],
      howToStudy: [
        'Read one lesson, trace the Worked Example by hand, and answer the Quick Check before moving on.',
        'If a topic feels vague, open its matching Hardware Visualizer or Block Lab right after reading.',
      ],
    },
    visualizers: {
      title: 'How to use Hardware Visualizers',
      summary: 'Six interactive diagrams synced line by line with real C code so you can watch bytes, stack frames, and heap pointers change in RAM.',
      features: [
        'Step forward and backward through each C line to inspect addresses, padding, and dangling pointers.',
        'Hands-on verification tasks under every diagram test whether your mental model matches real memory.',
      ],
      howToStudy: [
        'Predict what changes in RAM before clicking Step — guessing first makes pointer rules stick faster.',
        'Complete all mini-tasks under Stack/Heap, 2D Arrays, and Struct Padding before attempting Labs 3 and 4.',
      ],
    },
    drills: {
      title: 'How to use Mindset Drills',
      summary: 'Short active drills that bridge reading code and writing C from scratch: visual C blocks + live RAM, Python-to-C bug hunts, memory cleanup order, and line-by-line bug tracing.',
      features: [
        'Block + Hardware Lab lets you snap nested C blocks (for, if, malloc, free) and watch live Stack/Heap faults.',
        'Python → C Bugs trains you to catch silent C traps caused by Python habits.',
        'Missed drills enter your Review Queue automatically so weak habits disappear before exam day.',
      ],
      howToStudy: [
        'Spend 10–15 minutes here daily as a warm-up before opening the Exercise Bank.',
        'In Block Lab, inspect why a fault triggers (leak, out-of-bounds, use-after-free) before fixing it.',
      ],
    },
    labs: {
      title: 'How to use Official Labs',
      summary: 'All 7 VGU cse-lab assignments with their original starter files, structured task briefs, interactive GCC terminal, and automated CHECK grading.',
      features: [
        'Every lab includes a clear brief explaining its goal, what each starter file provides, and what to implement.',
        'Use the interactive GCC terminal to compile manually with custom flags (-Wall, -DDEBUG, -E, -S, -fsanitize=address).',
        'Switch between Full Scroll and Tabbed layouts or open Plan & Sketch to map logic before coding.',
      ],
      howToStudy: [
        'Read the starter files (`cat` in terminal or file tabs) so you know which functions already exist.',
        'Compile manually in the terminal first to read GCC warnings, then run the full test suite.',
      ],
    },
    exercises: {
      title: 'How to use Exercise Bank',
      summary: '60 Elo-rated C problems (800–2000 Elo) framed with real-world scenarios and a subtle catch in each problem so you build problem-solving habits.',
      features: [
        'Filter by difficulty tier, Elo range, or syllabus topic — or turn on Blind Mode to hide topic tags and use Shuffle.',
        'Toggle Full Scroll or Tabbed workspace view and open Plan & Sketch (with blurred C preview) to plan before coding.',
        'Run custom GCC flags or inspect preprocessed/assembly output directly from the interactive terminal.',
      ],
      howToStudy: [
        'Solve 2–3 problems around your current Elo band, then flip Blind Mode ON so you practice picking the right C pattern without spoilers.',
        'After solving, always read "The Catch" to lock in the edge case the problem was designed to test.',
      ],
    },
    exams: {
      title: 'How to use Exam Arena',
      summary: 'Six 60-minute mock exams matching VGU’s Linux GCC format: read-only q1.h and main.c, only q1.c is graded, last submission counts, and man 3 is allowed.',
      features: [
        'Three tiers — Baseline (E1–E2), Step-Up (E3–E4), and Mixed (E5–E6) — with a guide on which to take first.',
        'Closed-Book mode locks hints and Python Rosetta while keeping Linux man 3 and a blank Paper Scratchpad available.',
        'Type real gcc commands in the terminal to test individual parts before submitting.',
      ],
      howToStudy: [
        'Follow the exam strategy: get Part a compiling and submitted cleanly first, then build Parts b → c → d incrementally.',
        'Never leave a broken last submission on the clock — always keep your last submitted q1.c compiling cleanly.',
      ],
    },
    man: {
      title: 'How to use Linux man 3 Reference',
      summary: 'Offline lookup for the 20 standard library functions you can legally check with `man 3` during the Linux exam.',
      features: [
        'Filter by category (Memory, Strings, I/O, Algorithms) or search by header/function name.',
        'Every card highlights exact header `#include`, return value contract, and the most common exam mistake.',
      ],
      howToStudy: [
        'Practice checking return types and parameter order here instead of memorizing blindly — during the exam you have `man 3` right in Linux.',
      ],
    },
    rosetta: {
      title: 'How to use Python → C Rosetta Appendix',
      summary: 'A complete side-by-side dictionary showing how familiar Python patterns map to safe, exam-ready C — plus the exact traps where Python habits fail.',
      features: [
        'Covers the full picture: types, strings, lists/arrays, slicing, structs, loops, functions, files, sorting, and heap memory.',
        'Search by Python syntax (`len`, `append`, `split`, `f-string`, `with open`, `lambda`) or filter by category.',
      ],
      howToStudy: [
        'Skim one category before starting its matching module so C syntax stops feeling foreign.',
        'Remember: this Rosetta is automatically locked inside Exam Arena, so use it to learn patterns now, not as a crutch.',
      ],
    },
  },
  vi: {
    dashboard: {
      title: 'Cách dùng Tổng quan & Lộ trình',
      summary: 'Trang chính cho mỗi buổi học. Hệ thống tự chia lịch theo ngày thi và số giờ học mỗi ngày, đồng thời chỉ rõ chủ đề nào bạn cần ôn tiếp.',
      features: [
        'Thanh mức độ sẵn sàng theo dõi đủ 13 chủ đề thi của môn qua bài giảng, lab, bài tập và đề thi thử.',
        'Mục Cần ôn lại tự động gom các câu kiểm tra và bài drill bạn làm sai cho đến khi trả lời đúng.',
        'Lộ trình tự cập nhật ngay khi bạn đổi ngày thi, số giờ học hoặc chuyển nhánh Người mới / Từ Python.',
      ],
      howToStudy: [
        'Đầu mỗi buổi, hãy giải quyết trước 2–3 mục trong phần Cần ôn lại rồi mới học bài mới.',
        'Đi theo thẻ "Bước tiếp theo" thay vì nhảy thẳng vào đề thi thử ngay ngày đầu.',
      ],
    },
    curriculum: {
      title: 'Cách dùng Bài giảng C',
      summary: 'Bài học từng bước từ nguyên lý bộ nhớ cơ bản đến struct, linked list và function pointer. Người mới bắt đầu từ Module 0A; bạn biết Python bắt đầu từ Module 0B.',
      features: [
        'Bấm nút thu gọn danh sách bài bên trái khi cần không gian đọc rộng và thoáng mắt hơn.',
        'Khung "Tự viết dòng C" ngay trong bài giúp bạn quen tay gõ cú pháp trước khi làm bài lớn.',
        'Mở phần "Tìm hiểu sâu hơn" để hiểu cơ chế compiler/phần cứng và "Tóm tắt 2 phút" để ôn nhanh trước giờ thi.',
      ],
      howToStudy: [
        'Đọc từng bài ngắn, tự nhẩm theo bảng Ví dụ từng bước rồi làm câu Kiểm tra nhanh ở cuối bài.',
        'Nếu thấy pointer hoặc bộ nhớ hơi trừu tượng, mở ngay Mô phỏng Phần cứng tương ứng để nhìn tận mắt.',
      ],
    },
    visualizers: {
      title: 'Cách dùng Mô phỏng Phần cứng',
      summary: '6 sơ đồ tương tác chạy khớp từng dòng code C giúp bạn thấy rõ byte, stack frame, địa chỉ và vùng nhớ heap thay đổi ra sao trong RAM.',
      features: [
        'Bấm tiến/lùi từng dòng lệnh để quan sát địa chỉ bộ nhớ, struct padding và lỗi dangling pointer.',
        'Các nhiệm vụ thực hành nhỏ bên dưới giúp kiểm chứng bạn đã hiểu đúng mô hình bộ nhớ chưa.',
      ],
      howToStudy: [
        'Hãy tự đoán RAM sẽ đổi thế nào trước khi bấm Bước tiếp — đoán trước giúp nhớ quy tắc pointer rất lâu.',
        'Hoàn thành các nhiệm vụ ở mục Stack/Heap, Mảng 2D và Struct Padding trước khi làm Lab 3 và Lab 4.',
      ],
    },
    drills: {
      title: 'Cách dùng Luyện Tư duy',
      summary: 'Các bài luyện ngắn nối từ việc đọc hiểu sang tự thiết kế thuật toán C: ghép khối lệnh kèm RAM trực tiếp, săn lỗi do thói quen Python, thứ tự giải phóng heap và tìm dòng bug.',
      features: [
        'Phòng Khối lệnh + Phần cứng cho phép ghép khối for/if/malloc/free và nhìn lỗi bộ nhớ phát sinh ngay lập tức.',
        'Mục Lỗi Python → C giúp bạn nhận diện nhanh những chỗ C không báo lỗi nhưng chạy sai âm thầm.',
        'Mọi câu làm sai đều tự vào hàng đợi ôn tập để bạn sửa dứt điểm trước ngày thi.',
      ],
      howToStudy: [
        'Dành 10–15 phút khởi động ở đây mỗi ngày trước khi vào Ngân hàng Bài tập.',
        'Trong Khối lệnh + Phần cứng, hãy đọc kỹ lý do gây leak/out-of-bounds trước khi sửa.',
      ],
    },
    labs: {
      title: 'Cách dùng Bài Lab Chính thức',
      summary: 'Đầy đủ 7 bài lab gốc `cse-lab` của trường kèm phần mô tả nhiệm vụ rõ ràng, terminal GCC tương tác và chấm tự động bằng CHECK.',
      features: [
        'Mỗi bài lab đều nêu rõ mục tiêu, từng file có sẵn dùng làm gì và danh sách hàm cần hoàn thiện.',
        'Terminal GCC cho phép tự gõ lệnh biên dịch với các cờ bạn muốn (`-Wall`, `-DDEBUG`, `-E`, `-S`, `-fsanitize=address`).',
        'Đổi linh hoạt giữa chế độ Cuộn đầy đủ hoặc Chia tab và mở Lập kế hoạch khối lệnh nếu cần phác thảo.',
      ],
      howToStudy: [
        'Đọc các file cho sẵn (dùng tab file hoặc gõ `cat` trong terminal) để hiểu phần khung test gọi hàm thế nào.',
        'Tập thói quen tự gõ lệnh `gcc` trong terminal để đọc cảnh báo rồi mới bấm Chấm tất cả test.',
      ],
    },
    exercises: {
      title: 'Cách dùng Ngân hàng Bài tập',
      summary: '60 bài tập C xếp hạng Elo (800–2000) có bối cảnh thực tế rõ ràng và mỗi bài đều cài một điểm gài tư duy để bạn rèn phản xạ lập trình.',
      features: [
        'Lọc theo độ khó, mức Elo, chủ đề — hoặc bật Chế độ Ẩn chủ đề (Blind Mode) kèm Chọn ngẫu nhiên để tự nhận diện dạng bài.',
        'Chuyển đổi chế độ Xem theo Tab / Cuộn đầy đủ và dùng Lập kế hoạch khối lệnh (code C được làm mờ sẵn để tránh nhìn đáp án).',
        'Tự biên dịch với các cờ GCC tùy chọn và kiểm tra file `.i`, `.s`, `.h` ngay trong terminal.',
      ],
      howToStudy: [
        'Làm 2–3 bài quanh mức Elo hiện tại, sau đó bật Ẩn chủ đề để luyện chọn đúng kỹ thuật C mà không cần gợi ý.',
        'Giải xong nhớ đọc mục "Điểm mấu chốt" để ghi nhớ trường hợp biên mà bài muốn kiểm tra.',
      ],
    },
    exams: {
      title: 'Cách dùng Phòng Thi Thử',
      summary: '6 đề thi thử 60 phút đúng chuẩn thi thực hành Linux tại VGU: `q1.h` và `main.c` chỉ đọc, chỉ chấm `q1.c`, tính lần nộp cuối cùng và được tra `man 3`.',
      features: [
        'Chia 3 nhóm độ khó — Chuẩn đề mẫu (E1–E2), Nâng cao (E3–E4) và Tổng hợp (E5–E6) kèm hướng dẫn thứ tự làm.',
        'Chế độ Thi kín khóa gợi ý và Từ điển Python, chỉ giữ lại `man 3` và giấy nháp trắng.',
        'Tập gõ lệnh `gcc` thật trong terminal để kiểm tra từng câu a, b, c, d trước khi nộp.',
      ],
      howToStudy: [
        'Chiến thuật làm bài: hoàn thiện và nộp câu a chạy sạch trước, rồi mở rộng dần sang b → c → d.',
        'Không bao giờ để bài nộp cuối cùng bị lỗi biên dịch khi hết giờ.',
      ],
    },
    man: {
      title: 'Cách dùng Tra cứu Linux man 3',
      summary: 'Tài liệu ngoại tuyến cho 20 hàm thư viện chuẩn C được phép tra cứu bằng lệnh `man 3` ngay trong phòng thi Linux.',
      features: [
        'Lọc theo nhóm (Bộ nhớ, Chuỗi, Nhập/Xuất, Thuật toán) hoặc tìm nhanh theo tên hàm/header.',
        'Mỗi thẻ ghi rõ `#include`, giá trị trả về và lỗi phổ biến nhất dễ mất điểm trong bài thi.',
      ],
      howToStudy: [
        'Tập thói quen tra đúng thứ tự tham số và kiểu trả về ở đây thay vì học vẹt, vì khi thi thật bạn có sẵn `man 3`.',
      ],
    },
    rosetta: {
      title: 'Cách dùng Từ điển Python → C',
      summary: 'Bảng tra cứu toàn cảnh giúp người học từ Python nhìn ngay cách viết tương ứng bằng C an toàn, kèm các bẫy dễ dính khi bê thói quen Python sang C.',
      features: [
        'Bao quát đủ các nhóm: kiểu dữ liệu, chuỗi, mảng/list, cắt lát, struct, vòng lặp, hàm, đọc file, sắp xếp và cấp phát heap.',
        'Tìm nhanh theo cú pháp Python (`len`, `append`, `split`, `with open`, `lambda`) hoặc lọc theo nhóm.',
      ],
      howToStudy: [
        'Xem lướt nhóm tương ứng trước khi học từng module để hết bỡ ngỡ với cú pháp C.',
        'Lưu ý: bảng này bị khóa tự động trong Phòng Thi Thử, nên hãy dùng để hiểu bản chất ngay từ bây giờ.',
      ],
    },
  },
};

export const UI_TEXT = {
  en: {
    brandSub: 'VGU Programming 1',
    trackBeginner: 'Beginner',
    trackPython: 'From Python',
    ready: 'Ready',
    guide: 'Guide',
    sync: 'Sync',
    switchToLight: 'Switch to Botanical Paper Light Mode',
    switchToDark: 'Switch to Pine Charcoal Dark Mode',
    switchLangTitle: 'Switch language (English / Vietnamese)',
    sidebarExamCountdown: 'Exam Countdown',
    sidebarDaysLeft: (d: number) => (d === 1 ? '1 day left' : `${d} days left`),
    sidebarBudget: (h: number) => `${h.toFixed(1)}h/day`,
    sidebarReviewQueue: (n: number) => `${n} weak spot${n === 1 ? '' : 's'} to review`,
    sidebarExamContract: 'Final Exam Contract',
    sidebarExamContractBody: 'Linux GCC · `q1.c` only · zero leaks · `man 3` allowed.',
    howToUseToggle: 'How to use this section',
    featuresLabel: 'What you can do here',
    howToStudyLabel: 'Study tip',
    // Curriculum controls
    hideLessons: 'Hide lesson list',
    showLessons: 'Show lesson list',
    beginnerLessons: 'Beginner Lessons',
    pythonLessons: 'Python → C Lessons',
    completeOf: (done: number, total: number) => `${done}/${total} complete`,
    // Workspace layout & terminal
    layoutScroll: 'Full Scroll',
    layoutTabbed: 'Tabbed View',
    tabProblem: '1. Problem',
    tabPlan: '2. Plan & Sketch',
    tabScratchpad: '2. Scratchpad',
    tabCode: '3. Code & Terminal',
    tabResults: '4. Results & Hints',
    problemQuickPeek: 'Problem summary',
    showPrompt: 'Show prompt',
    hidePrompt: 'Hide prompt',
    terminalTitle: 'Interactive Linux GCC Terminal',
    terminalPlaceholder: 'Type a command (e.g. gcc -Wall -Wextra main.c -o app && ./app, gcc -E main.c, cat header.h, ls)',
    terminalRun: 'Run',
    terminalClear: 'Clear',
    terminalHelp: 'help',
    terminalEngineWandbox: 'Wandbox Linux GCC',
    terminalEngineLocal: 'Local WSL/GCC Bridge',
    realLifeContextTitle: 'Scenario & Context',
    labPurposeTitle: 'Why this lab matters',
    labProvidedTitle: 'Files provided',
    labTasksTitle: 'What you need to do',
    labCheckTitle: 'How it is checked',
    // Common headings in lessons
    corePicture: 'Core Picture',
    comingFromPython: 'Coming From Python',
    seePythonNote: 'See Python note',
    seeBeginnerNote: 'See Beginner note',
    hideOtherView: 'Hide other view',
    howItWorks: 'How It Works',
    keyRules: 'Key Rules',
    workedExample: 'Worked Example',
    practiceItNow: 'Practice It Now',
    underTheHood: 'Under the Hood',
    commonExamTraps: 'Common Exam Traps',
    goDeeperOptional: 'Go Deeper (Optional)',
    quickCheck: 'Quick Check',
    twoMinSummary: '2-Minute Exam Summary',
    markComplete: 'Mark Complete',
    markCompleteAnyway: 'Mark Complete Anyway',
    completed: 'Completed',
    flag: 'Flag',
    flagged: 'Flagged',
    trapLabel: 'Trap:',
    whatBreaksLabel: 'What breaks:',
    fixLabel: 'Fix:',
  },
  vi: {
    brandSub: 'VGU Programming 1',
    trackBeginner: 'Người mới',
    trackPython: 'Từ Python',
    ready: 'Sẵn sàng',
    guide: 'Hướng dẫn',
    sync: 'Đồng bộ',
    switchToLight: 'Chuyển sang Giao diện Sáng (Giấy Xanh Nhạt)',
    switchToDark: 'Chuyển sang Giao diện Tối (Than Thông Dịu Mắt)',
    switchLangTitle: 'Đổi ngôn ngữ (Tiếng Anh / Tiếng Việt)',
    sidebarExamCountdown: 'Đếm ngược ngày thi',
    sidebarDaysLeft: (d: number) => `Còn ${d} ngày`,
    sidebarBudget: (h: number) => `${h.toFixed(1)} giờ/ngày`,
    sidebarReviewQueue: (n: number) => `${n} lỗi cần ôn lại`,
    sidebarExamContract: 'Quy định Thi cuối kỳ',
    sidebarExamContractBody: 'Linux GCC · chỉ chấm `q1.c` · không leak RAM · được dùng `man 3`.',
    howToUseToggle: 'Hướng dẫn dùng mục này',
    featuresLabel: 'Tính năng chính',
    howToStudyLabel: 'Cách học hiệu quả',
    // Curriculum controls
    hideLessons: 'Thu gọn mục lục',
    showLessons: 'Mở mục lục bài học',
    beginnerLessons: 'Bài giảng cho Người mới',
    pythonLessons: 'Bài giảng Python → C',
    completeOf: (done: number, total: number) => `Xong ${done}/${total} bài`,
    // Workspace layout & terminal
    layoutScroll: 'Cuộn đầy đủ',
    layoutTabbed: 'Chia từng tab',
    tabProblem: '1. Đề bài',
    tabPlan: '2. Phác thảo khối',
    tabScratchpad: '2. Giấy nháp',
    tabCode: '3. Code & Terminal',
    tabResults: '4. Kết quả & Gợi ý',
    problemQuickPeek: 'Xem nhanh đề bài',
    showPrompt: 'Mở đề bài',
    hidePrompt: 'Thu gọn đề',
    terminalTitle: 'Terminal Linux GCC Tương tác',
    terminalPlaceholder: 'Gõ lệnh (vd: gcc -Wall -Wextra main.c -o app && ./app, gcc -E main.c, cat header.h, ls)',
    terminalRun: 'Chạy',
    terminalClear: 'Xóa',
    terminalHelp: 'help',
    terminalEngineWandbox: 'Wandbox Linux GCC',
    terminalEngineLocal: 'Cầu nối WSL/GCC cục bộ',
    realLifeContextTitle: 'Bối cảnh thực tế',
    labPurposeTitle: 'Mục tiêu bài Lab',
    labProvidedTitle: 'Các file được cung cấp sẵn',
    labTasksTitle: 'Nhiệm vụ cần hoàn thành',
    labCheckTitle: 'Cách hệ thống chấm bài',
    // Common headings in lessons
    corePicture: 'Ý tưởng cốt lõi',
    comingFromPython: 'Góc nhìn từ Python',
    seePythonNote: 'Xem ghi chú Python',
    seeBeginnerNote: 'Xem ghi chú Người mới',
    hideOtherView: 'Ẩn góc nhìn kia',
    howItWorks: 'Cách hoạt động',
    keyRules: 'Quy tắc cốt lõi',
    workedExample: 'Ví dụ chạy từng bước',
    practiceItNow: 'Thực hành ngay',
    underTheHood: 'Bên dưới phần cứng',
    commonExamTraps: 'Bẫy thi phổ biến',
    goDeeperOptional: 'Tìm hiểu sâu hơn (Tùy chọn)',
    quickCheck: 'Kiểm tra nhanh',
    twoMinSummary: 'Tóm tắt 2 phút trước giờ thi',
    markComplete: 'Đánh dấu đã học',
    markCompleteAnyway: 'Vẫn đánh dấu đã học',
    completed: 'Đã hoàn thành',
    flag: 'Đánh dấu',
    flagged: 'Đã gắn cờ',
    trapLabel: 'Lỗi bẫy:',
    whatBreaksLabel: 'Chuyện gì xảy ra:',
    fixLabel: 'Cách sửa:',
  },
} as const;

export function getUiText(lang: LanguageMode) {
  return UI_TEXT[lang];
}
