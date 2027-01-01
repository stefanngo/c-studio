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
    curriculum: { label: 'Curriculum', shortHint: 'Learn C step by step' },
    visualizers: { label: 'Hardware Visualizers', shortHint: 'Watch code run line by line' },
    drills: { label: 'Mindset Drills', shortHint: 'Blocks, memory, bugs' },
    labs: { label: 'Official Labs', shortHint: 'Write and test C programs' },
    exercises: { label: 'Exercise Bank', shortHint: '60 rated exercises' },
    exams: { label: 'Exam Arena', shortHint: '6 timed mock exams' },
    man: { label: 'Linux man 3', shortHint: 'Look up C library functions' },
    rosetta: { label: 'Python → C Rosetta', shortHint: 'Compare Python and C code' },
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
      summary: 'Set your exam date and daily study time to see today’s tasks and the topics to review.',
      features: [
        'Use the progress bars to see which of the 13 exam topics need practice.',
        'Missed questions appear in Weak Spots to Review. Answer one correctly to clear it.',
        'Change your exam date, study hours, or track to update your plan.',
      ],
      howToStudy: [
        'Start by trying two or three missed questions again.',
        'Select “Next up” to open your next task.',
      ],
    },
    curriculum: {
      title: 'How to use Curriculum',
      summary: 'New to programming? Start with Module 0A. If you know Python, start with 0B. Each lesson explains a C concept and gives you a short exercise.',
      features: [
        'Hide the lesson list on the left for more reading space.',
        'Type the missing lines in “Write C Yourself.”',
        'Open “Go Deeper” for more detail or “2-Minute Exam Summary” for a review.',
      ],
      howToStudy: [
        'Follow the worked example on paper. Then try the Quick Check.',
        'If a step is unclear, try the matching diagram or Block Lab.',
      ],
    },
    visualizers: {
      title: 'How to use Hardware Visualizers',
      summary: 'Step through the code one line at a time. Watch the diagram to see what changes in memory.',
      features: [
        'Move forward or back one line to see which addresses and values change.',
        'Use the questions below each diagram to check what you saw.',
      ],
      howToStudy: [
        'Before you select Step, predict which value or address will change.',
        'Before Labs 3 and 4, try the tasks on stack and heap memory, 2D arrays, and struct padding.',
      ],
    },
    drills: {
      title: 'How to use Mindset Drills',
      summary: 'Arrange blocks of C code, follow values in memory, and find the line that causes a bug.',
      features: [
        'In Block Lab, arrange C blocks and watch what happens in memory.',
        'Try Python → C Bugs to see where similar-looking code behaves differently.',
        'Find missed drills in your Review Queue.',
      ],
      howToStudy: [
        'Try a drill for 10–15 minutes before starting an exercise.',
        'If a block causes an error, find the first step that uses the wrong memory.',
      ],
    },
    labs: {
      title: 'How to use Official Labs',
      summary: 'Open a lab, read the task, and edit the starter files. Compile your code with GCC, then run the tests.',
      features: [
        'Read the lab brief to see what is supplied and which functions to write.',
        'Use the terminal to compile with GCC. For example, add `-Wall` to see common warnings.',
        'Choose Full Scroll or Tabbed view. Open Plan & Sketch to work out the steps before coding.',
      ],
      howToStudy: [
        'Open the file tabs or use `cat` in the terminal to read the starter code.',
        'Compile your code, read the warnings, then run the tests.',
      ],
    },
    exercises: {
      title: 'How to use Exercise Bank',
      summary: 'Choose from 60 C problems. The rating shows difficulty: higher numbers mean harder problems.',
      features: [
        'Filter by topic or difficulty. Blind Mode hides topic labels, and Shuffle picks a problem.',
        'Choose Full Scroll or Tabbed view. Use Plan & Sketch to plan your solution.',
        'Use the terminal to try GCC options or view the assembly code.',
      ],
      howToStudy: [
        'Try two or three problems near your rating. Then try Blind Mode and choose an approach yourself.',
        'After solving a problem, read “The Catch” to see which cases are easy to miss.',
      ],
    },
    exams: {
      title: 'How to use Exam Arena',
      summary: 'Practice exams last 60 to 120 minutes. Read `q1.h` and `main.c`, then write your answer in `q1.c`. Your last submission is graded. You can use `man 3` during the exam.',
      features: [
        'Start with Baseline (E1–E2), then try Step-Up (E3–E4) and Mixed (E5–E6).',
        'In Closed-Book mode, you can still use the scratchpad and Linux man 3. Hints and the Python reference are locked.',
        'Test each part with `gcc` in the terminal before submitting.',
      ],
      howToStudy: [
        'Get part a working and submit it. Add and test parts b, c, and d one at a time.',
        'Compile before each submission. Only your last submitted `q1.c` is graded.',
      ],
    },
    man: {
      title: 'How to use Linux man 3 Reference',
      summary: 'Use `man 3` to look up 20 C library functions offline.',
      features: [
        'Search by function or header name, or choose a category such as Strings.',
        'Each card shows the `#include` line, what the function returns, and one common mistake.',
      ],
      howToStudy: [
        'Use `man 3` to check the argument order before calling a function.',
      ],
    },
    rosetta: {
      title: 'How to use Python → C Rosetta Appendix',
      summary: 'Find a Python pattern you know and see how to write it in C. Each entry explains what works differently.',
      features: [
        'Compare types, text, arrays, loops, functions, files, sorting, and memory allocation.',
        'Search for `len`, `append`, `split`, `f-string`, `with open`, or `lambda`. You can also browse by category.',
      ],
      howToStudy: [
        'Read the entry for the topic you are about to study.',
        'Practice using the C version before a mock exam. This reference is locked in Exam Arena.',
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
      summary: '6 đề thi thử từ 60 đến 120 phút đúng chuẩn thi thực hành Linux tại VGU: `q1.h` và `main.c` chỉ đọc, chỉ chấm `q1.c`, tính lần nộp cuối cùng và được tra `man 3`.',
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
