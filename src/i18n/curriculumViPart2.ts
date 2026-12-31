import type { LessonViTranslation } from './curriculumVi';

/** Natural Vietnamese translations for Modules 3, 4, 5, and 6 (16 lessons) */
export const CURRICULUM_VI_PART2: Record<string, LessonViTranslation> = {
  'm3-c1': {
    title: 'Con trỏ cơ bản: Địa chỉ `&`, Giải tham chiếu `*` & `NULL`',
    whyItMatters:
      'Con trỏ (pointer) đơn giản là biến chứa địa chỉ bộ nhớ của một biến khác. Mọi đề thi VGU đều dùng con trỏ cho tham số đầu ra (`int *out_min, int *out_max`) và struct trên heap (`Matrix *m`).',
    beginnerIntro:
      '`&x` lấy địa chỉ của biến `x` trong RAM, còn `*p` mở chiếc tủ nằm tại địa chỉ mà `p` đang giữ.',
    pythonBridge:
      'Python trả nhiều kết quả bằng tuple (`lo, hi = minmax(a)`). C chỉ trả 1 giá trị, nên hàm muốn trả thêm kết quả phải nhận pointer (`&lo, &hi`) rồi ghi trực tiếp vào đó.',
    walkthrough: [
      'Phân biệt rõ `&` và `*`: `&x` trả về địa chỉ của `x` (như `0x7ffd1000`), còn `*p` truy cập vào ô nhớ tại địa chỉ `p`. Trong khai báo (`int *p`), dấu `*` nói `p` là con trỏ; trong câu lệnh (`*p = 20;`), dấu `*` đi theo địa chỉ để ghi giá trị.',
      'Viết `void swap(int a, int b)` không hoán đổi được biến trong `main` vì `a`, `b` chỉ là bản sao. Viết `void swap(int *a, int *b)` và gọi `swap(&x, &y)` đưa thẳng địa chỉ của `x`, `y` vào hàm để `*a = *b;` cập nhật trực tiếp biến gốc.',
      'Luôn khởi tạo pointer chưa dùng bằng `NULL` (`0x0`), và kiểm tra `if (p != NULL)` trước khi đọc hoặc ghi `*p`.',
    ],
    corePoints: [
      '`&x` = địa chỉ của `x`; `*p` = giá trị nằm tại địa chỉ `p`.',
      'Khai báo nhiều pointer phải đặt `*` sát từng tên: `int *a, *b;`.',
      'Mọi pointer đều 8 byte trên Linux 64-bit; kiểu của pointer quyết định độ rộng `*p` và bước nhảy `p + 1`.',
    ],
    hardwareNote:
      'Pointer không hề "thần bí" — trên máy 64-bit, nó chỉ là một số nguyên 8 byte lưu địa chỉ ô RAM. Lỗi segfault xảy ra khi CPU cố đọc địa chỉ không hợp lệ như `0x0` (`NULL`).',
    bugAnatomy: [
      {
        trap: '`int* a, b;` tưởng rằng cả `a` và `b` đều là pointer',
        whatBreaks: 'Trong C, dấu `*` chỉ gắn với tên đứng ngay sau nó, nên `b` là `int` thường chứ không phải `int *`.',
        fix: 'Đặt `*` sát từng biến: `int *a, *b;` (hoặc khai báo mỗi biến một dòng).',
      },
      {
        trap: 'Ghi vào pointer chưa khởi tạo: `int *p; *p = 5;`',
        whatBreaks: '`p` đang chứa địa chỉ rác ngẫu nhiên, nên `*p = 5` làm hỏng vùng nhớ lạ hoặc crash ngay.',
        fix: 'Cho `p` trỏ vào ô nhớ hợp lệ (`&x` hoặc `malloc`) trước khi dùng `*p`.',
      },
    ],
    goDeeper: {
      title: 'Vì sao mọi pointer đều 8 byte trên Linux 64-bit — nhưng kiểu dữ liệu vẫn tối quan trọng',
      paragraphs: [
        'Trên Linux 64-bit, `sizeof(char *)`, `sizeof(int *)`, `sizeof(double *)` và `sizeof(Matrix *)` đều bằng đúng `8` byte vì mọi địa chỉ RAM ảo đều dài 64 bit.',
        'Kiểu đi kèm pointer giúp `gcc` biết hai việc lúc biên dịch: (1) đọc/ghi mấy byte khi viết `*p` (`1`, `4`, hay `8` byte), và (2) nhảy thêm mấy byte khi viết `p + 1`.',
        'Đó cũng là lý do bạn không thể giải tham chiếu trực tiếp một `void *` (như kết quả từ `malloc` hoặc tham số `qsort`) trước khi ép nó sang một kiểu pointer cụ thể.',
      ],
    },
    cramSummary: [
      '`&x` lấy địa chỉ; `*p` đọc/ghi ô nhớ tại địa chỉ `p`.',
      'Viết `int *a, *b;` và khởi tạo `NULL` cho pointer chưa gán.',
      'Mọi pointer dài 8 byte; kiểu pointer quyết định kích thước `*p` và bước `p + 1`.',
    ],
    quickCheck: {
      question: 'Nếu `int x = 10; int *p = &x; *p = 25;`, giá trị của `x` sau đó là bao nhiêu?',
      options: ['`10`', '`25`', 'Địa chỉ của `x`', 'Lỗi biên dịch'],
      explanation: '`*p = 25;` ghi trực tiếp vào ô nhớ mà `p` trỏ tới — chính là biến `x`.',
    },
  },

  'm3-c2': {
    title: 'Phép toán con trỏ: `p + k`, `*(p++)`, `*(++p)` & `(*p)++`',
    whyItMatters:
      '`*(p++)`, `*(++p)` và `(*p)++` nhìn gần giống hệt nhau nhưng làm ba việc hoàn toàn khác: dịch pointer sau khi đọc, dịch trước khi đọc, và tăng giá trị tại chỗ mà không dịch pointer.',
    beginnerIntro:
      'Cộng `1` vào `int *p` tự động bước thêm `4` byte (1 phần tử `int`), không phải 1 byte.',
    pythonBridge:
      'Cắt lát `arr[2:]` trong Python cấp mảng mới và sao chép toàn bộ (`O(n)`). Trong C, `arr + 2` chỉ là một phép cộng địa chỉ `O(1)` dùng chung vùng nhớ gốc.',
    walkthrough: [
      'Phép cộng pointer tự nhân theo kích thước phần tử: nếu `int *p` là `0x1000`, thì `p + 1` là `0x1004` (`+4B` cho `int`, `+8B` cho `double`, `+1B` cho `char`).',
      'Phân biệt thật kỹ ba biểu thức kinh điển hay ra trong bài trắc nghiệm và lab:',
      '- `*(p++)` (giống `*p++`): đọc `*p` hiện tại trước, sau đó mới đẩy `p` sang ô kế tiếp.',
      '- `*(++p)`: đẩy `p` sang ô kế tiếp trước, sau đó mới đọc `*p` mới.',
      '- `(*p)++`: giữ nguyên vị trí `p`, chỉ cộng thêm `1` vào giá trị số nằm trong `*p`.',
      'Trừ hai pointer cùng nằm trong một mảng (`q - p`) trả về khoảng cách theo **số phần tử**, không phải số byte.',
    ],
    corePoints: [
      '`p + k` tiến thêm `k * sizeof(*p)` byte; `q - p` đếm số phần tử.',
      '`*(p++)` = đọc rồi tiến; `*(++p)` = tiến rồi đọc; `(*p)++` = chỉ tăng giá trị.',
      'Địa chỉ `a + n` hợp lệ để làm mốc dừng (`p < a + n`), nhưng cấm đọc `*(a + n)`.',
    ],
    hardwareNote:
      'CPU nhân chỉ số với độ rộng phần tử ngay trong câu lệnh nạp bộ nhớ (`[rdi + rsi*4]`), nên `p[i]` và `*(p + i)` có hiệu năng ngang nhau.',
    bugAnatomy: [
      {
        trap: 'Viết `*p++` khi thực ra muốn tăng giá trị tại `*p` lên 1',
        whatBreaks: 'Toán tử `++` ưu tiên cao hơn `*`, nên `*p++` được hiểu là `*(p++)` — nó dịch pointer sang ô khác thay vì cộng 1 vào giá trị.',
        fix: 'Thêm ngoặc tròn rõ ràng: `(*p)++` để tăng giá trị tại chỗ.',
      },
      {
        trap: 'Đọc `*(a + n)` (vượt quá cuối mảng 1 ô)',
        whatBreaks: 'Dùng `a + n` để so sánh `p < a + n` thì hợp lệ, nhưng giải tham chiếu `*(a + n)` là đọc tràn biên.',
        fix: 'Luôn dừng vòng lặp con trỏ ở `p < a + n`.',
      },
    ],
    goDeeper: {
      title: 'Vì sao chuẩn C cấm cộng trừ trên `void *` — và cách `memcpy` bước từng byte',
      paragraphs: [
        '`void *` chỉ chứa địa chỉ mà không biết phần tử rộng mấy byte, nên chuẩn C11 cấm viết `vp + 1` (GCC chỉ cho phép như phần mở rộng riêng).',
        'Khi cần viết hàm tổng quát xử lý mọi kiểu dữ liệu (như `swap_bytes` hay `lower_bound` tổng quát), hãy ép sang `unsigned char *` trước vì `sizeof(unsigned char)` luôn bằng đúng `1` byte trên mọi hệ máy.',
      ],
    },
    cramSummary: [
      '`p + k` nhảy `k * sizeof(*p)` byte.',
      '`*(p++)` đọc rồi dịch; `*(++p)` dịch rồi đọc; `(*p)++` tăng giá trị.',
      'Chỉ dùng `a + n` làm điều kiện dừng `p < a + n`.',
    ],
    quickCheck: {
      question: 'Với `int a[] = {10, 20, 30}; int *p = a;`, biểu thức nào tăng `a[0]` từ `10` thành `11` mà vẫn giữ `p` trỏ vào `a[0]`?',
      options: ['`*p++`', '`*(++p)`', '`(*p)++`', '`++*p++`'],
      explanation: 'Ngoặc tròn `(*p)++` giải tham chiếu trước rồi tăng chính giá trị `a[0]` lên `11` mà không dịch chuyển `p`.',
    },
  },

  'm3-c3': {
    title: 'Bộ nhớ động Heap: `malloc`, `calloc`, `free` & Dangling Pointer',
    whyItMatters:
      'Máy chấm VGU chạy `q1.c` dưới Valgrind hoặc AddressSanitizer. Mọi byte bạn xin bằng `malloc`/`calloc` bắt buộc phải được trả sạch bằng `free`, không leak và không Use-After-Free.',
    beginnerIntro:
      'Stack nhỏ (~8 MB) và tự hủy khi thoát hàm. Heap (`malloc`/`calloc`) xin được kích thước lúc chạy và sống cho tới khi bạn gọi `free(p)`.',
    pythonBridge:
      'Python có bộ dọn rác (GC) đếm tham chiếu và tự thu hồi. Trong C, làm mất con trỏ cuối cùng trỏ tới vùng heap sẽ làm vùng đó bị rò rỉ (leak) cho đến khi chương trình tắt.',
    walkthrough: [
      'Phân biệt rõ hai hàm cấp phát chính:',
      '- `malloc((size_t)n * sizeof(*p))`: cấp nhanh vùng nhớ **chưa xóa rác** — phù hợp khi bạn sắp chép đè toàn bộ ngay lập tức.',
      '- `calloc((size_t)n, sizeof(*p))`: cấp vùng nhớ **đã đặt sạch về 0** — rất tiện cho `matrix_new` hoặc mảng đếm tần suất.',
      'Rèn đủ 4 thói quen an toàn mọi lúc: luôn dùng `sizeof(*p)`, kiểm tra ngay `if (!p) return NULL;`, gọi `free(p)` trên mọi đường thoát, và gán `p = NULL;` ngay sau `free(p)` nếu `p` còn dùng tiếp trong hàm.',
    ],
    corePoints: [
      '`malloc(n * sizeof(*p))` chưa khởi tạo; `calloc(n, sizeof(*p))` đã xóa sạch về 0.',
      'Kiểm tra `if (!p)`, gọi `free(p)` trên mọi nhánh thoát, và đặt `p = NULL;` sau khi giải phóng.',
      '`free(NULL)` luôn an toàn, nhưng gọi `free(p)` hai lần trên cùng một địa chỉ là lỗi nghiêm trọng (Double Free).',
    ],
    hardwareNote:
      'Cấp phát heap tốn thời gian hơn biến stack vì bộ cấp phát `glibc` phải tìm khối trống phù hợp và ghi header quản lý kích thước ngay sát vùng nhớ của bạn.',
    bugAnatomy: [
      {
        trap: 'Gọi `free(p)` hai lần (Double Free) hoặc đọc `*p` sau khi `free(p)`',
        whatBreaks: 'Phá hỏng cấu trúc nội bộ của bộ cấp phát heap, làm chương trình abort (`SIGABRT`) hoặc lỗi ASan.',
        fix: 'Gán `p = NULL;` ngay sau `free(p);` (`free(NULL)` không làm gì cả).',
      },
      {
        trap: 'Gán đè `p = malloc(...)` mà quên `free(p)` cũ trước',
        whatBreaks: 'Mất địa chỉ khối nhớ cũ vĩnh viễn → leak ngay lập tức.',
        fix: 'Luôn gọi `free(p)` trước khi trỏ `p` sang vùng nhớ mới.',
      },
    ],
    goDeeper: {
      title: 'Header khối nhớ heap: vì sao ghi lố 1 byte thường chỉ nổ 50 dòng sau bên trong `free()`',
      paragraphs: [
        'Mỗi khi bạn gọi `malloc(16)`, bộ cấp phát `glibc` đặt một header 8 byte ẩn lưu kích thước khối ngay trước vùng đệm của bạn — và ngay trước khối kế tiếp.',
        'Nếu bạn quên `+ 1` cho `\'\\0\'` và ghi tràn đúng 1 byte sang header của khối bên cạnh, dòng `strcpy` vẫn chạy êm ru; nhưng vài chục dòng sau, khi một hàm khác gọi `free()`, `glibc` thấy header bị nát và lập tức báo `free(): invalid next size`!',
        'Bật `-fsanitize=address` đặt các byte canh gác (redzone) bao quanh từng mảng, giúp bắt chính xác dòng ghi tràn ngay lúc nó xảy ra.',
      ],
    },
    cramSummary: [
      '`malloc` giữ rác; `calloc` xóa về 0.',
      'Luôn check `if (!p)`, `free` mọi nhánh, gán `p = NULL;` sau `free`.',
      '`free(NULL)` an toàn; Double Free và Use-After-Free đều bị đánh rớt.',
    ],
    quickCheck: {
      question: 'Hàm nào dưới đây tự động đặt toàn bộ các byte vừa cấp phát trên heap về `0`?',
      options: ['`malloc`', '`calloc`', '`realloc`', '`free`'],
      explanation: '`calloc(count, elem_size)` khởi tạo toàn bộ bộ nhớ vừa cấp phát bằng `0`.',
    },
  },

  'm3-c4': {
    title: 'Đổi kích thước bằng `realloc` (Biến tạm) & Dịch vùng nhớ `memmove`',
    whyItMatters:
      'Xóa phần tử tại chỗ (`matrix_remove`) và thêm vào mảng động (`push_back`) gần như chắc chắn xuất hiện trong đề thi. Cả hai đều cần `memmove` cho vùng gối nhau và con trỏ tạm cho `realloc`.',
    beginnerIntro:
      '`memmove` dịch dữ liệu an toàn ngay cả khi nguồn và đích gối lên nhau; `realloc` mở rộng hoặc thu gọn khối heap.',
    pythonBridge:
      '`list.append()` và `del arr[idx]` của Python thực chất chạy đúng bộ đôi `realloc` nhân đôi dung lượng + `memmove` này ở bên dưới.',
    walkthrough: [
      'Khi xóa ô `idx` khỏi mảng, bạn phải kéo các phần tử `idx+1 .. n-1` lùi sang trái 1 vị trí đè lên `idx .. n-2`. Vì hai vùng nhớ gối lên nhau, `memcpy` là Undefined Behavior — bắt buộc dùng `memmove(dst, src, bytes)`.',
      '`realloc(ptr, new_bytes)` thay đổi kích thước khối heap (hoặc dời sang chỗ mới và tự `free` chỗ cũ). Tuyệt đối không viết `p = realloc(p, sz);` trực tiếp: nếu thất bại trả `NULL`, khối cũ vẫn sống nhưng bạn mất sạch địa chỉ để `free`.',
      'Luôn nhận qua biến tạm trước: `int *tmp = realloc(p, sz); if (!tmp) return 0; p = tmp;`.',
    ],
    corePoints: [
      'Vùng nhớ gối nhau dùng `memmove`; không gối dùng `memcpy`; tham số thứ 3 luôn là số **byte** (`count * sizeof(*p)`).',
      'Luôn gán kết quả `realloc` vào biến tạm `tmp` trước khi cập nhật `p`.',
      'Khi thu về 0 phần tử, gọi `free(p); p = NULL;` thay vì `realloc(p, 0)`.',
    ],
    hardwareNote:
      'Nhân đôi sức chứa (`4 → 8 → 16 → 32`) giúp trung bình mỗi lần `push_back` chỉ tốn `O(1)` thay vì `O(n)` khi tăng từng 1 ô.',
    bugAnatomy: [
      {
        trap: '`memmove(&a[idx], &a[idx + 1], n - 1 - idx)` (quên `* sizeof(*a)`)',
        whatBreaks: 'Chỉ dịch 2 byte thay vì 2 số `int` (8 byte), cắt đôi con số trong mảng.',
        fix: 'Luôn nhân số phần tử với `sizeof(*a)` khi gọi `memcpy`, `memmove`, `realloc`.',
      },
      {
        trap: '`p = realloc(p, new_size);` không có con trỏ tạm',
        whatBreaks: 'Nếu `realloc` trả `NULL`, gán đè lên `p` làm rò rỉ toàn bộ vùng nhớ cũ.',
        fix: 'Dùng `T *tmp = realloc(p, new_size); if (!tmp) { ... } p = tmp;`.',
      },
    ],
    goDeeper: {
      title: 'Độ phức tạp `O(1)` trung bình của `push_back` — và bẫy pointer treo sau `realloc`',
      paragraphs: [
        'Nếu mỗi lần thêm chỉ tăng sức chứa `+1`, thêm `N` phần tử phải chép lại `N(N+1)/2` lần (`O(N²)`). Nhân đôi dung lượng giữ tổng số lần chép dưới `2N` — tức trung bình `O(1)` cho mỗi phần tử.',
        'Một bẫy rất dễ dính: khi vùng trống kế bên đã kín, `realloc` sẽ dời cả mảng sang địa chỉ mới và giải phóng mảng cũ. Mọi pointer phụ trỏ vào phần tử cũ (`int *cur = &arr[2]`) lập tức trở thành dangling pointer! Hãy lưu chỉ số nguyên (`int idx = 2`) thay vì lưu địa chỉ trực tiếp khi mảng còn có thể `realloc`.',
      ],
    },
    cramSummary: [
      'Gối nhau → `memmove`; luôn truyền số byte (`count * sizeof(*a)`).',
      'Hứng `realloc` qua biến tạm `tmp` trước khi gán lại cho `p`.',
      'Nhân đôi sức chứa khi đầy để đạt `O(1)` trung bình.',
    ],
    quickCheck: {
      question: 'Vì sao không nên viết thẳng `arr = realloc(arr, new_bytes);`?',
      options: [
        'Sai cú pháp C11',
        'Nếu `realloc` thất bại và trả `NULL`, bạn mất luôn địa chỉ khối nhớ cũ đang cấp phát và gây leak',
        '`realloc` luôn xóa trắng toàn bộ dữ liệu cũ',
        '`realloc` không dùng được cho mảng `int`',
      ],
      explanation: 'Khi `realloc` trả `NULL`, khối nhớ cũ vẫn còn nguyên trên heap — nếu gán đè `arr = NULL` thì bạn không còn cách nào gọi `free` cho nó nữa.',
    },
  },

  'm3-c5': {
    title: 'Con trỏ cấp hai (`int **`), Ma trận 2D động & Giải phóng ngược',
    whyItMatters:
      'Đề thi mẫu VGU xoay quanh `struct Matrix { int rows, cols; int **a; };`. Cấp phát đúng lưới 2 tầng — thu hồi khi lỗi giữa chừng — và giải phóng theo đúng thứ tự ngược quyết định phần lớn điểm bài thi.',
    beginnerIntro:
      'Một ma trận `int **` gồm 3 tầng trên heap: (1) struct `Matrix`, (2) mảng trục `m->a` chứa `rows` con trỏ hàng (`int *`), và (3) từng mảng hàng `m->a[i]` chứa `cols` số `int`.',
    pythonBridge:
      'Cấu trúc `int **` giống list chứa các list hàng trong Python: xóa hàng `r` chỉ cần `free(m->a[r])` rồi dịch các con trỏ `int *` trên trục `m->a` (`O(rows)`) mà không phải chép từng ô số.',
    walkthrough: [
      'Một `Matrix` động luôn có đúng 3 lớp cấp phát trên heap:',
      '1. Lớp 1: `Matrix *m = malloc(sizeof(*m));` giữ `rows`, `cols` và con trỏ `a`.',
      '2. Lớp 2 (trục hàng): `m->a = malloc((size_t)rows * sizeof(*m->a));` — mỗi ô là một `int *` (**8 byte**, tuyệt đối không dùng `sizeof(int)`!).',
      '3. Lớp 3 (từng hàng): lặp `i = 0..rows-1`, cấp `m->a[i] = calloc((size_t)cols, sizeof(int));`. Nếu hàng `k` cấp phát lỗi, phải `free` ngược từ hàng `0..k-1`, `free(m->a)`, `free(m)` rồi mới `return NULL;`.',
      'Khi giải phóng (`matrix_free`), bắt buộc đi ngược hoàn toàn: `free` từng `m->a[i]` → `free(m->a)` → `free(m)`.',
    ],
    corePoints: [
      'Cấp phát trục hàng bằng `sizeof(*m->a)` (`sizeof(int *)` = 8B), không bao giờ dùng `sizeof(int)`.',
      'Giải phóng theo đúng thứ tự ngược: (1) từng hàng `m->a[i]`, (2) trục `m->a`, (3) struct `m`.',
      'Nếu đọc hoặc cấp phát thất bại giữa chừng, thu hồi toàn bộ những gì đã xin trước khi `return NULL`.',
    ],
    hardwareNote:
      'Vì mỗi hàng nằm ở một khối heap riêng, trục `m->a` chỉ lưu địa chỉ 8 byte của từng hàng — giúp xóa một hàng chỉ cần `free` hàng đó và `memmove` trục con trỏ.',
    bugAnatomy: [
      {
        trap: '`m->a = malloc(rows * sizeof(int));`',
        whatBreaks: 'Trên Linux 64-bit, `sizeof(int)` là 4 còn `sizeof(int *)` là 8 — cấp thiếu đúng một nửa dung lượng trục hàng và gây tràn heap tức thì.',
        fix: 'Viết `m->a = malloc((size_t)rows * sizeof(*m->a));`.',
      },
      {
        trap: '`free(m->a); for (int i = 0; i < m->rows; i++) free(m->a[i]);`',
        whatBreaks: 'Đọc `m->a[i]` sau khi đã giải phóng `m->a` (lỗi Use-After-Free).',
        fix: 'Luôn giải phóng con (`m->a[i]`) trước, rồi `m->a`, cuối cùng mới `m`.',
      },
    ],
    goDeeper: {
      title: 'Hai vai trò hoàn toàn khác nhau của con trỏ cấp hai (`T **`)',
      paragraphs: [
        'Cùng một kiểu `T **` trong C đảm nhận hai việc khác nhau: (1) **Mảng các con trỏ** như ma trận `int **` hoặc `char **argv`, nơi `m->a[r][c]` truy cập 2 tầng; và (2) **Tham số đầu ra để đổi chính con trỏ của bên gọi** như `void alloc_buf(int **out)` hay `Node **head` của danh sách liên kết.',
        'Nhớ quy tắc ngắn gọn: một dấu `*` sửa giá trị mà pointer trỏ tới; hai dấu `**` cho phép sửa chính bản thân biến pointer đó.',
      ],
    },
    cramSummary: [
      'Trục hàng dùng `sizeof(*m->a)` (`8B`), không dùng `sizeof(int)`.',
      'Thứ tự `free` ngược: từng `m->a[i]` → `m->a` → `m`.',
      'Thu hồi sạch nếu cấp phát hoặc `fscanf` lỗi giữa chừng.',
    ],
    quickCheck: {
      question: 'Thứ tự nào giải phóng một `Matrix *m` (với `int **a`) mà không bị rò rỉ hay Use-After-Free?',
      options: [
        '`free(m)` → `free(m->a)` → `free(m->a[i])`',
        '`free(m->a)` → `free(m->a[i])` → `free(m)`',
        'Từng `free(m->a[i])` → `free(m->a)` → `free(m)`',
        'Chỉ cần `free(m)` là đủ',
      ],
      explanation: 'Phải giải phóng từ lá ngược lên gốc: từng hàng `m->a[i]` trước khi thả trục `m->a`, rồi mới thả struct `m`.',
    },
  },

  'm4-c1': {
    title: 'Đọc/Phân tích Input an toàn: `fgets` + `sscanf` & Bẫy xuống dòng',
    whyItMatters:
      'Nhiều bài thi sập ngay từ khâu đọc input trước khi kịp chạy thuật toán. Trộn `scanf` với `fgets` bỏ sót `\'\\n\'` trong `stdin`, còn không kiểm tra giá trị trả về của `sscanf` sẽ dùng nhầm biến rác.',
    beginnerIntro:
      'Đọc trọn một dòng bằng `fgets(line, sizeof(line), stdin)`, rồi tách các giá trị từ `line` bằng `sscanf` kèm kiểm tra số lượng đọc được.',
    pythonBridge:
      'Python `input().split()` tự bỏ `\'\\n\'` và tự giãn chuỗi. C làm việc trên luồng byte thô nên phải tự cắt `\'\\n\'` và đặt giới hạn chiều rộng `%15s`.',
    walkthrough: [
      'Đi theo đúng 2 bước cho mọi bài đọc lệnh theo dòng:',
      '1. Đọc nguyên dòng vào buffer cố định: `fgets(line, sizeof(line), in)`. `fgets` giữ lại ký tự `\'\\n\'` ở cuối — cắt sạch bằng `line[strcspn(line, "\\r\\n")] = \'\\0\';`.',
      '2. Tách dữ liệu bằng `sscanf(line, "%15s %d %d", cmd, &a, &b)` và luôn kiểm tra giá trị trả về (`if (got != 3)`) trước khi tin vào `a`, `b`.',
      'Luôn giới hạn độ dài chuỗi (như `%15s` cho `char cmd[16]`) để chừa 1 byte cho `\'\\0\'` và không bao giờ tràn buffer.',
    ],
    corePoints: [
      'Ưu tiên bộ đôi `fgets` + `sscanf` thay vì trộn `scanf` với `fgets`.',
      'Luôn kiểm tra số mục trả về của `scanf`/`fscanf`/`sscanf`.',
      'Đặt giới hạn `%15s` cho `char buf[16]` và bỏ `\\r\\n` bằng `strcspn(line, "\\r\\n")`.',
    ],
    hardwareNote:
      'Luồng `stdin` được đệm (buffered) thành từng khối trong RAM. `scanf("%d")` dừng ngay trước ký tự `\'\\n\'` và để nguyên nó trong đệm cho lần đọc kế tiếp.',
    bugAnatomy: [
      {
        trap: '`scanf("%d", &n); fgets(name, sizeof(name), stdin);`',
        whatBreaks: '`scanf` để sót `\'\\n\'` trong `stdin`, nên `fgets` đọc ngay một dòng rỗng `""` và bỏ qua `name`.',
        fix: 'Đọc mọi dòng bằng `fgets`, sau đó tách `n` bằng `sscanf(line, "%d", &n)`.',
      },
      {
        trap: '`scanf("%d", x)` (quên `&` trước biến `int x`)',
        whatBreaks: '`scanf` lấy giá trị số trong `x` làm địa chỉ RAM rồi ghi vào đó → `SIGSEGV` ngay lập tức.',
        fix: 'Truyền `&x` cho biến đơn (`int`, `double`, `char`), và truyền thẳng tên mảng `buf` (không `&`) cho `%s`.',
      },
    ],
    goDeeper: {
      title: 'Vì sao `snprintf` luôn an toàn hơn `sprintf` — và cách đo độ dài chính xác',
      paragraphs: [
        '`sprintf(buf, ...)` không biết `buf` rộng bao nhiêu nên rất dễ ghi tràn stack. `snprintf(buf, sizeof(buf), ...)` luôn khóa trong dung lượng tối đa và tự chốt `\'\\0\'`.',
        'Hơn nữa, `snprintf` trả về độ dài thật nó muốn ghi: gọi `int need = snprintf(NULL, 0, "%s (%d)", name, score);` giúp bạn biết chính xác cần `malloc(need + 1)` byte mà không cần đoán mò.',
      ],
    },
    cramSummary: [
      'Đọc dòng bằng `fgets` + tách bằng `sscanf`, không trộn `scanf` với `fgets`.',
      'Kiểm tra giá trị trả về của `scanf`/`sscanf`.',
      'Đặt độ rộng `%15s` cho `char[16]` và cắt newline bằng `strcspn`.',
    ],
    quickCheck: {
      question: 'Với `char cmd[16];`, định dạng nào an toàn nhất trong `sscanf` để không bao giờ tràn mảng?',
      options: ['`"%s"`', '`"%16s"`', '`"%15s"`', '`"%17s"`'],
      explanation: '`%15s` đọc tối đa 15 ký tự để luôn còn dư đúng 1 byte cuối cho ký tự kết thúc `\'\\0\'`.',
    },
  },

  'm4-c2': {
    title: 'Đọc/Ghi File văn bản (`fopen`, `fgets`, `fclose`) & Bẫy `feof`',
    whyItMatters:
      'Các hàm thi như `matrix_read(FILE *in)` nhận trực tiếp luồng `FILE *` (có thể là `stdin` hoặc file mở từ `fopen`). Dùng vòng lặp `while (!feof(f))` sẽ đọc lặp dòng cuối hai lần và làm sai số hàng.',
    beginnerIntro:
      'Mở file bằng `fopen`, kiểm tra `if (!f)`, lặp ngay trên lệnh đọc `fgets`/`fscanf`, rồi đóng bằng `fclose(f)` trên mọi nhánh thoát.',
    pythonBridge:
      'Khối `with open(...)` của Python tự động đóng file dù có lỗi giữa chừng. Trong C, thoát sớm mà quên `fclose(f)` sẽ gây rò rỉ tài nguyên file và bộ đệm heap.',
    walkthrough: [
      'Mở file với `FILE *f = fopen(path, "r");` và kiểm tra ngay `if (!f) return NULL;` — truyền `NULL` vào `fgets` hay `fclose` sẽ crash ngay lập tức.',
      'Lặp trực tiếp trên kết quả đọc: `while (fgets(line, sizeof(line), f) != NULL)` hoặc `while (fscanf(f, "%d", &x) == 1)`. Không bao giờ viết `while (!feof(f))`, vì cờ `feof` chỉ bật lên **sau khi** một lệnh đọc đã thất bại ở cuối file.',
      'Gọi `fclose(f)` trên cả đường trả về bình thường lẫn đường báo lỗi sớm.',
    ],
    corePoints: [
      'Kiểm tra `if (!f)` ngay sau `fopen`; tuyệt đối không gọi `fclose(NULL)`.',
      'Lặp trên `fgets(...) != NULL` hoặc `fscanf(...) == k`, không dùng `while (!feof(f))`.',
      'Nhớ `fclose(f)` trên mọi nhánh thoát để không bị Valgrind báo leak.',
    ],
    hardwareNote:
      'Bên dưới, `fopen` cấp phát một cấu trúc `FILE` và bộ đệm 4 KB trên heap cùng một file descriptor của Linux — quên `fclose` sẽ bị Valgrind bắt lỗi rò rỉ bộ nhớ.',
    bugAnatomy: [
      {
        trap: 'Gọi `fclose(f)` khi `f == NULL`',
        whatBreaks: 'Khác với `free(NULL)` vốn an toàn, `fclose(NULL)` là Undefined Behavior và gây sập chương trình.',
        fix: 'Thoát sớm ngay nếu `!f` để `fclose` chỉ chạy khi file thực sự đã mở.',
      },
    ],
    goDeeper: {
      title: 'Tham số dòng lệnh `argc`/`argv` & tách số an toàn với `strtol`',
      paragraphs: [
        'Khi chạy `./prog input.txt 42`, hàm `main(int argc, char *argv[])` nhận `argc == 3`, `argv[1] == "input.txt"`, `argv[2] == "42"`. Luôn kiểm tra `if (argc < 3)` trước khi truy cập `argv[2]`.',
        'Nên dùng `strtol(arg, &end, 10)` thay cho `atoi(arg)`: `atoi("abc")` trả về `0` giống hệt `"0"`, còn `strtol` cho biết con trỏ `end` đã đi tới `\'\\0\'` chưa để phát hiện chuỗi rác.',
      ],
    },
    cramSummary: [
      'Kiểm tra `if (!f)` sau `fopen`; cấm gọi `fclose(NULL)`.',
      'Lặp trên `fgets != NULL` / `fscanf == k`, tránh `while (!feof(f))`.',
      'Đóng `fclose(f)` trên mọi đường thoát.',
    ],
    quickCheck: {
      question: 'Vì sao vòng lặp `while (!feof(f))` thường bị sai ở cuối file?',
      options: [
        '`feof` chỉ dùng cho file nhị phân',
        'Cờ `feof` chỉ bật SAU KHI một lần đọc đã chạm EOF thất bại, khiến thân vòng lặp chạy dư thêm 1 lần với dữ liệu cũ',
        '`feof` tự động đóng file',
        '`feof` không có trong `<stdio.h>`',
      ],
      explanation: 'Sau khi đọc xong dòng cuối cùng, `feof(f)` vẫn là `0`, nên vòng lặp vào thêm một lượt nữa mới đọc hụt.',
    },
  },

  'm4-c3': {
    title: '`struct`, toán tử `.` vs `->` & Căn lề bộ nhớ (Padding)',
    whyItMatters:
      'Mọi chương trình C thực tế đều gom dữ liệu vào `struct`. Biết khi nào dùng `.` vs `->` và hiểu vì sao sắp lại thứ tự 3 trường có thể giảm 1/3 dung lượng RAM giúp ăn trọn điểm Lab 4 và câu hỏi phần cứng.',
    beginnerIntro:
      '`struct` đặt các trường liên tiếp nhau trong RAM. Dùng dấu chấm `.` trên giá trị struct (`s.gpa`), và dấu mũi tên `->` trên con trỏ struct (`p->gpa`).',
    pythonBridge:
      'Một object `@dataclass` của Python tốn 56–150+ byte vì mang thêm thông tin lớp và GC. Một `struct` trong C chỉ chứa đúng các trường dữ liệu cộng thêm vài byte đệm căn lề.',
    walkthrough: [
      'Ghi nhớ ba quy tắc làm việc với `struct`:',
      '1. **Chấm `.` vs Mũi tên `->`**: Giá trị trực tiếp `Student s` dùng `s.gpa`; con trỏ `Student *p` dùng `p->gpa` (viết gọn của `(*p).gpa`).',
      '2. **Truyền bằng `const Student *`**: Truyền thẳng 64 byte struct theo giá trị sẽ chép toàn bộ 64 byte ở mỗi lần gọi; truyền `const Student *s` chỉ tốn 8 byte địa chỉ và chống sửa nhầm.',
      '3. **Byte đệm căn lề (Padding)**: CPU đọc nhanh nhất khi `int` (4B) nằm ở địa chỉ chia hết cho 4 và `double`/pointer (8B) ở địa chỉ chia hết cho 8. `gcc` tự chèn byte đệm ẩn giữa các trường. Xếp trường lớn trước, nhỏ sau giúp thu gọn `sizeof` đáng kể.',
    ],
    corePoints: [
      'Giá trị struct dùng `s.field`; con trỏ struct dùng `p->field`.',
      'Truyền struct lớn bằng `const MyStruct *p`.',
      'Sắp trường từ lớn xuống nhỏ để giảm padding; đừng dùng `memcmp` so sánh struct có padding.',
    ],
    hardwareNote:
      'Đọc một số `double` 8 byte vắt ngang hai dòng cache gây phạt tốc độ phần cứng, nên trình biên dịch luôn tự căn lề mọi trường và làm tròn `sizeof(struct)` theo bội số của trường rộng nhất.',
    bugAnatomy: [
      {
        trap: 'So sánh hai struct bằng `memcmp(&s1, &s2, sizeof(Student)) == 0`',
        whatBreaks: 'Các byte đệm padding ẩn có thể chứa rác ngẫu nhiên khác nhau, làm hai struct giống hệt trường dữ liệu lại bị báo khác nhau.',
        fix: 'So sánh từng trường rõ ràng (`s1.id == s2.id && ...`), hoặc xóa trắng bằng `Student s = {0};`.',
      },
      {
        trap: 'Viết `p.rows` trên `Matrix *p` (hoặc `s->gpa` trên giá trị `Student s`)',
        whatBreaks: 'Lỗi biên dịch vì `.` dành cho giá trị struct còn `->` dành cho con trỏ struct.',
        fix: 'Nhìn kiểu khai báo của biến: có `*` thì dùng `->`, không `*` thì dùng `.`.',
      },
    ],
    goDeeper: {
      title: 'Kiểm tra chính xác vị trí từng trường bằng `offsetof`',
      paragraphs: [
        'Compiler tuân theo 2 quy tắc cứng khi sắp xếp `struct`: (1) mỗi trường bắt đầu ở offset chia hết cho độ căn lề của nó (`char`=1, `int`=4, `double`/pointer=8), và (2) tổng `sizeof` làm tròn lên bội số của độ căn lề lớn nhất để mảng `Student arr[100]` giữ căn lề đều cho mọi phần tử.',
        'Include `<stddef.h>` và in `offsetof(struct Bad, b)` để xem tận mắt từng khoảng trống padding mà `gcc` chèn vào.',
      ],
    },
    cramSummary: [
      '`s.field` cho giá trị; `p->field` cho pointer.',
      'Truyền struct lớn bằng `const T *p`.',
      'Xếp trường lớn trước nhỏ sau để giảm padding; không `memcmp` struct có padding.',
    ],
    quickCheck: {
      question: 'Trên Linux 64-bit, `sizeof` của `struct { char a; double b; char c; }` là bao nhiêu byte?',
      options: ['`10` byte', '`16` byte', '`24` byte', '`32` byte'],
      explanation: '`a` ở byte 0 (+7B padding), `b` ở byte 8..15, `c` ở byte 16 (+7B padding cuối để chia hết cho 8) → tổng `24` byte.',
    },
  },

  'm4-c4': {
    title: 'Danh sách liên kết đơn & Kỹ thuật xóa sạch bằng `Node **`',
    whyItMatters:
      'Linked list kiểm tra đồng thời nối con trỏ, `->` và `free` không leak. Dùng con trỏ cấp hai `Node **pp = &head;` gom việc xóa nút đầu, nút giữa và nút cuối vào chung một vòng lặp gọn đẹp.',
    beginnerIntro:
      'Mỗi nút lưu dữ liệu và con trỏ `struct Node *next` trỏ tới nút tiếp theo (hoặc `NULL` ở cuối danh sách).',
    pythonBridge:
      'List của Python là mảng liên tục nên xóa đầu tốn `O(n)` dịch chuyển. Linked list đổi đúng 1 con trỏ trong `O(1)` khi đã đứng đúng chỗ, đổi lại phải tự `malloc`/`free` từng nút.',
    walkthrough: [
      'Thứ tự câu lệnh là sống còn trong linked list: ghi đè `cur->next` hoặc gọi `free(cur)` trước khi lưu `Node *nx = cur->next;` sẽ làm đứt mất phần còn lại của danh sách.',
      'Xóa theo cách truyền thống thường rắc rối vì xóa nút đầu phải cập nhật `head`, còn xóa nút giữa phải cập nhật `prev->next`.',
      'Dùng `Node **pp = &head;` xóa sạch trường hợp đặc biệt đó: `pp` trỏ vào ô chứa con trỏ hiện hành. Tiến bước bằng `pp = &(*pp)->next;`. Khi `*pp` khớp điều kiện, chỉ cần `Node *v = *pp; *pp = v->next; free(v);` — chạy chuẩn cho cả đầu, giữa và cuối!',
    ],
    corePoints: [
      'Luôn thử 4 ca: danh sách rỗng (`NULL`), 1 nút, xóa đầu, và xóa cuối.',
      'Khi giải phóng toàn bộ, luôn lưu `Node *nx = cur->next;` TRƯỚC khi `free(cur)`.',
      'Dùng `Node **pp = &head;` để thống nhất thao tác xóa đầu/giữa/cuối.',
    ],
    hardwareNote:
      'Các nút linked list nằm rải rác trên heap nên truy cập kém thân thiện với cache hơn mảng, nhưng chèn/xóa tại vị trí biết trước không cần sao chép dữ liệu.',
    bugAnatomy: [
      {
        trap: '`for (Node *p = head; p; p = p->next) free(p);`',
        whatBreaks: 'Bước cập nhật `p = p->next` đọc vào vùng nhớ `p` ngay sau khi `free(p)` vừa giải phóng nó (Use-After-Free).',
        fix: 'Dùng vòng `while (p)` và lưu `Node *nx = p->next;` trước khi gọi `free(p);`.',
      },
      {
        trap: 'Đảo ngược danh sách mà quên lưu `nx = cur->next` trước',
        whatBreaks: 'Gán `cur->next = prev` làm mất luôn đường đi tới các nút phía sau.',
        fix: 'Theo đúng 4 bước: `nx = cur->next; cur->next = prev; prev = cur; cur = nx;`.',
      },
    ],
    goDeeper: {
      title: 'Xóa MỌI nút khớp giá trị bằng `Node **pp` (tại sao không được tăng `pp` ngay sau khi xóa)',
      paragraphs: [
        'Giả sử danh sách là `5 → 5 → 9 → NULL` và bạn muốn xóa hết số `5`. Khi `*pp` trỏ tới nút `5` đầu tiên và bạn chạy `*pp = victim->next; free(victim);`, ô `*pp` LẬP TỨC trỏ sang nút `5` thứ hai!',
        'Nếu bạn vẫn chạy `pp = &(*pp)->next;` ngay sau đó, bạn sẽ nhảy bỏ qua nút `5` thứ hai! Chỉ cần đặt `pp = &(*pp)->next;` vào trong nhánh `else` là xử lý hoàn hảo mọi nút trùng liên tiếp.',
      ],
    },
    cramSummary: [
      'Thử 4 ca: rỗng, 1 nút, đầu, cuối.',
      'Giải phóng an toàn: lưu `nx = p->next` trước `free(p)`.',
      '`Node **pp = &head;` gom đầu/giữa/cuối thành một nhánh duy nhất.',
    ],
    quickCheck: {
      question: 'Tại sao `for (Node *p = head; p; p = p->next) free(p);` bị AddressSanitizer báo lỗi?',
      options: [
        '`free` không dùng được trong vòng `for`',
        'Biểu thức `p = p->next` đọc vùng nhớ `p` SAU KHI `free(p)` đã giải phóng nó (Use-After-Free)',
        'Nó bỏ sót nút cuối cùng',
        'Nó gây lỗi chia cho 0',
      ],
      explanation: 'Sau khi thân vòng lặp gọi `free(p)`, bước tăng `p = p->next` truy cập vào vùng heap đã bị thu hồi.',
    },
  },

  'm4-c5': {
    title: 'Cây Tìm kiếm Nhị phân (BST): Duyệt cây, Kiểm chứng biên & Giải phóng hậu tự',
    whyItMatters:
      'BST kết hợp đệ quy và con trỏ heap. Hai lỗi kinh điển hay gặp nhất là `free(root)` trước hai cây con (Use-After-Free) và chỉ kiểm tra nút con trực tiếp khi xác thực BST.',
    beginnerIntro:
      'Trong BST, MỌI nút trong cây con trái đều `< root->val` và MỌI nút trong cây con phải đều `> root->val`.',
    pythonBridge:
      'Trong Python, gán `root = None` là GC tự dọn cả cây. Trong C, gán `root = NULL` mà chưa gọi `bst_free` hậu tự sẽ làm leak toàn bộ các nút bên dưới.',
    walkthrough: [
      'Quy tắc BST áp dụng cho **toàn bộ cây con**, không chỉ hai con trực tiếp.',
      'Mỗi thứ tự duyệt đệ quy phục vụ một mục tiêu riêng:',
      '- **Trung tự (`Trái → Gốc → Phải`)**: in ra các khóa theo thứ tự tăng dần.',
      '- **Tiền tự (`Gốc → Trái → Phải`)**: thăm cha trước (dùng khi sao chép cấu trúc cây).',
      '- **Hậu tự (`Trái → Phải → Gốc`)**: thăm con trước rồi mới xử lý cha — **bắt buộc** dùng cho `bst_free(root)` để `root->left` và `root->right` còn hợp lệ lúc đọc.',
      'Khi xóa một nút có đủ 2 con, chép giá trị của nút nhỏ nhất bên cây con phải (in-order successor) lên thay thế, rồi đệ quy xóa nút thay thế đó khỏi `root->right`.',
    ],
    corePoints: [
      'Duyệt trung tự (`L, N, R`) ra dãy tăng dần; hậu tự (`L, R, N`) dùng để `bst_free`.',
      'Kiểm chứng BST phải truyền biên tổ tiên `(lo, hi)` xuống đệ quy.',
      'Xóa nút 2 con = chép nút trái nhất của nhánh phải rồi xóa nó ở nhánh phải.',
    ],
    hardwareNote:
      'Độ sâu ngăn xếp khi duyệt BST bằng chiều cao `h` của cây: cây cân bằng chỉ sâu `O(log n)`, nhưng cây lệch hẳn về một phía có thể sâu tới `O(n)`.',
    bugAnatomy: [
      {
        trap: '`free(r); bst_free(r->left); bst_free(r->right);` (giải phóng tiền tự)',
        whatBreaks: 'Đọc `r->left` và `r->right` sau khi đã `free(r)` → Use-After-Free ngay lập tức.',
        fix: 'Đặt `free(r);` ở dòng CUỐI CÙNG (hậu tự).',
      },
      {
        trap: 'Chỉ kiểm tra `r->left->val < r->val && r->right->val > r->val`',
        whatBreaks: 'Bỏ lọt cây sai kiểu gốc `10`, con trái `5`, nhưng con phải của `5` lại là `12` (`12 > 10`).',
        fix: 'Truyền biên `(lo, hi)` từ tổ tiên xuống: `is_bst(r->left, lo, r->val)` và `is_bst(r->right, r->val, hi)`.',
      },
    ],
    goDeeper: {
      title: 'Xử lý `INT_MIN` / `INT_MAX` trong kiểm chứng BST',
      paragraphs: [
        'Nếu cây có thể chứa khóa bằng đúng `INT_MIN` hoặc `INT_MAX`, truyền biên kiểu `int` sẽ đánh trượt nút hợp lệ đó! Cách xử lý chuẩn là truyền hai con trỏ nút tổ tiên `const TreeNode *lo, const TreeNode *hi` (khởi đầu bằng `NULL, NULL`) hoặc dùng biên `long` (`LONG_MIN`, `LONG_MAX`).',
      ],
    },
    cramSummary: [
      'Trung tự (`L-N-R`) = dãy đã sắp; Hậu tự (`L-R-N`) = `bst_free` an toàn.',
      'Kiểm chứng BST bằng biên `(lo, hi)` từ tổ tiên.',
      'Xóa nút 2 con = lấy nút trái nhất bên phải lên thay thế.',
    ],
    quickCheck: {
      question: 'Thứ tự duyệt nào bắt buộc dùng để giải phóng toàn bộ cây BST mà không bị Use-After-Free?',
      options: ['Tiền tự (Pre-order: Gốc → Trái → Phải)', 'Trung tự (In-order: Trái → Gốc → Phải)', 'Hậu tự (Post-order: Trái → Phải → Gốc)', 'Thứ tự nào cũng như nhau'],
      explanation: 'Hậu tự giải phóng cả hai cây con trước rồi mới `free(root)` ở bước cuối cùng.',
    },
  },

  'm5-c1': {
    title: 'Con trỏ hàm (Function Pointer), `typedef` & Bộ so sánh `qsort`',
    whyItMatters:
      'Viết đúng hàm so sánh cho `qsort` giúp lấy điểm rất nhanh, còn viết ẩu `return x->gpa - y->gpa;` sẽ cắt `0.4` về `0` khiến danh sách sắp xếp sai hoàn toàn.',
    beginnerIntro:
      'Tên hàm tự rã thành địa chỉ đoạn mã của nó. Dùng `typedef int (*BinOp)(int, int);` để đặt tên ngắn gọn và truyền hàm vào hàm khác hoặc vào `qsort`.',
    pythonBridge:
      'Python có `list.sort(key=lambda ...)`. C cung cấp `qsort(base, n, sizeof(base[0]), cmp)` làm việc trên từng khối byte thô và hỏi hàm `cmp(const void *a, const void *b)` phần tử nào đứng trước.',
    walkthrough: [
      'Ghi nhớ ba quy tắc vàng cho function pointer và `qsort`:',
      '1. **Dùng `typedef` cho sạch cú pháp**: `typedef int (*BinOp)(int, int);` giúp khai báo tham số ngắn gọn thay vì nhồi `int (*op)(int, int)` khắp nơi.',
      '2. **`a` và `b` trong `qsort` trỏ tới phần tử của mảng**: Nếu sắp mảng `Student arr[]`, `a` là `const Student *`. Nếu sắp mảng `char *words[]`, mỗi phần tử là một `char *`, nên `a` là `const char * const *` (phải giải tham chiếu 1 lần!).',
      '3. **Trả `< 0 / 0 / > 0` không dùng phép trừ**: Trừ số `int` lớn có thể tràn số, còn trừ hai `float`/`double` ép về `int` cắt mất phần thập phân. Dùng `(x > y) - (x < y)` hoặc các lệnh `if` rõ ràng.',
    ],
    corePoints: [
      'Đặt `typedef` cho kiểu con trỏ hàm: `typedef int (*Op)(int, int);`.',
      'Trong `qsort`, `a` và `b` là địa chỉ của phần tử trong mảng (với `char *arr[]`, chúng là `char **`).',
      'Không trừ hai `double`/`float` hay `int` lớn trong comparator — dùng so sánh `<` / `>`.',
    ],
    hardwareNote:
      'Con trỏ hàm lưu địa chỉ lệnh trong vùng `.text` của bộ nhớ; lời gọi `op(a, b)` thực thi một lệnh nhảy gián tiếp (`call rax`).',
    bugAnatomy: [
      {
        trap: 'Ép `(const char *)a` trực tiếp khi sắp mảng `char *words[]`',
        whatBreaks: 'Mỗi phần tử trong `words` là `char *`, nên `a` là `char **`. Ép thẳng sang `char *` sẽ đem 8 byte địa chỉ đi so sánh như chuỗi chữ cái!',
        fix: 'Giải tham chiếu một lần: `const char *sa = *(const char * const *)a;`.',
      },
      {
        trap: '`return (int)(y->gpa - x->gpa);` cho số thực',
        whatBreaks: '`3.8f - 3.4f = 0.4f` bị cắt thành `0`, đánh lừa `qsort` rằng hai sinh viên bằng điểm nhau.',
        fix: 'Dùng nhánh rõ ràng: `if (x->gpa < y->gpa) return 1; if (x->gpa > y->gpa) return -1;`.',
      },
    ],
    goDeeper: {
      title: 'Tái sử dụng bộ so sánh với `bsearch` — và lưu ý `qsort` không đảm bảo ổn định (unstable)',
      paragraphs: [
        'Ngay cạnh `qsort` trong `<stdlib.h>` là `bsearch(key_ptr, base, n, size, cmp)`, tìm kiếm nhị phân `O(log n)` trên mảng đã sắp bằng đúng hàm `cmp` đó.',
        'Lưu ý: chuẩn C không bắt `qsort` giữ nguyên thứ tự gốc của các phần tử bằng khóa. Nếu đề thi yêu cầu thứ tự xác định khi hòa điểm, luôn viết thêm tiêu chí phụ (như `id` hoặc `strcmp(name)`) ngay trong `cmp`.',
      ],
    },
    cramSummary: [
      'Dùng `typedef` cho function pointer.',
      'Mảng `char *[]` truyền `char **` vào `cmp` → nhớ `*`.',
      'Không trừ số thực trong `cmp`; dùng `<` và `>`.',
    ],
    quickCheck: {
      question: 'Tại sao `return (int)(b->gpa - a->gpa);` bị sai khi sắp xếp sinh viên theo `float gpa`?',
      options: [
        '`qsort` chỉ sắp xếp được số nguyên',
        'Hiệu nhỏ hơn 1 (như `3.9 - 3.4 = 0.5`) bị ép kiểu về `0`, khiến `qsort` tưởng chúng bằng nhau',
        '`float` không hỗ trợ phép trừ',
        'Sai thứ tự tham số `a` và `b`',
      ],
      explanation: 'Ép `(int)0.5f` cắt mất phần lẻ thành `0`, phá vỡ hoàn toàn thứ tự sắp xếp.',
    },
  },

  'm5-c2': {
    title: 'Tensor N chiều phẳng (Horner\'s Rule & Chuyển đổi tọa độ ngược)',
    whyItMatters:
      'NumPy và PyTorch đều cất mảng N chiều trong một mảng heap 1D phẳng duy nhất (`data`) đi kèm mảng kích thước `shape`. Hai vòng lặp ngắn đủ đổi xuôi và ngược tọa độ cho mọi số chiều.',
    beginnerIntro:
      'Hãy xem hình dạng 3D `(2, 3, 4)` như đồng hồ nhiều hàng số: mỗi bước ở chiều 0 nhảy `3 × 4 = 12` ô, chiều 1 nhảy `4` ô, chiều 2 nhảy `1` ô.',
    pythonBridge:
      'Hàm `reshape((6, 4))` của NumPy chạy trong `O(1)` không hề chép dữ liệu chính vì `data` bên dưới đã là một mảng C phẳng 1D — chỉ cần đổi mảng `shape[]`.',
    walkthrough: [
      'Ghi nhớ hai vòng lặp đối xứng cực gọn:',
      '1. **Chiều xuôi (Tọa độ → Chỉ số phẳng, quy tắc Horner)**: khởi tạo `flat = 0`, lặp `d = 0 .. ndim - 1`: `flat = flat * shape[d] + idx[d];`.',
      '2. **Chiều ngược (Chỉ số phẳng → Tọa độ)**: đi ngược từ chiều cuối `d = ndim - 1` về `0`: `idx[d] = flat % shape[d]; flat /= shape[d];` — giống hệt cách tách từng chữ số thập phân.',
    ],
    corePoints: [
      'Xuôi (Horner): `flat = flat * shape[d] + idx[d]` với `d = 0..ndim-1`.',
      'Ngược: `idx[d] = flat % shape[d]; flat /= shape[d];` với `d = ndim-1..0`.',
      'Chỉ cần 2 khối heap (`data` và `shape`) giúp giải phóng gọn nhẹ và tận dụng cache.',
    ],
    hardwareNote:
      'Một tensor phẳng tránh được hàng nghìn lần `malloc`/`free` phân mảnh như kiểu `int ***` và giữ dữ liệu liền mạch trên cache line.',
    bugAnatomy: [
      {
        trap: 'Nhân tổng kích thước chiều bằng `int` 32-bit (`int total = 1; total *= shape[d];`)',
        whatBreaks: 'Hình dạng lớn có thể tràn `int` trước khi gọi `malloc`.',
        fix: 'Tính tổng số phần tử bằng `size_t` và kiểm tra mọi `shape[d] > 0`.',
      },
    ],
    goDeeper: {
      title: 'Vì sao tensor phẳng 1D đánh bại `int ***` cả về tốc độ lẫn độ an toàn bộ nhớ',
      paragraphs: [
        'Một mảng 3D cỡ `(100, 100, 100)` viết bằng `double ***` cần tới `10.101` lệnh `malloc` và `10.101` lệnh `free`, nhảy qua 3 tầng con trỏ cho mỗi lần đọc phần tử.',
        'Đưa toàn bộ vào một khối `double *data` phẳng kèm `int *shape` chỉ cần đúng **2 lệnh `malloc`** và **2 lệnh `free`**, đọc liên tục trong L1 cache và đổi chiều (`reshape`) tức thì.',
      ],
    },
    cramSummary: [
      'Xuôi: `flat = flat * shape[d] + idx[d]`.',
      'Ngược: `idx[d] = flat % shape[d]; flat /= shape[d]`.',
      'Chỉ 2 vùng heap (`data` + `shape`), dùng `size_t` tính tổng phần tử.',
    ],
    quickCheck: {
      question: 'Với mảng 3D có `shape = {2, 3, 4}`, tọa độ `(1, 2, 1)` ứng với chỉ số phẳng nào?',
      options: ['`13`', '`17`', '`21` (`1*12 + 2*4 + 1`)', '`24`'],
      explanation: 'Theo Horner: `0*2 + 1 = 1` → `1*3 + 2 = 5` → `5*4 + 1 = 21`.',
    },
  },

  'm5-c3': {
    title: 'Bẫy Macro tiền xử lý & Phép toán Bit (`&`, `|`, `^`, `<<`, `>>`)',
    whyItMatters:
      'Macro chỉ là thay thế văn bản thô trước khi biên dịch: thiếu một cặp ngoặc biến `DOUBLE(3) * 2` thành kết quả sai, còn truyền `i++` làm tăng `i` hai lần liên tiếp.',
    beginnerIntro:
      '`#define` chạy giống Tìm-và-Thay thế trước lúc `gcc` kiểm tra toán học. Luôn bọc từng tham số và toàn bộ biểu thức bằng ngoặc tròn, và dùng hằng không dấu `1u` khi dịch bit.',
    pythonBridge:
      'Python không có macro văn bản và số nguyên không dấu tràn bit. Trong C, dịch `1 << 31` trên `int` có dấu là Undefined Behavior — luôn thêm hậu tố `u` (`1u << k`).',
    walkthrough: [
      'Hai nguyên tắc sống còn với Macro `#define`: bọc mọi tham số và toàn thân (`#define SQR(x) ((x) * (x))`), KHÔNG đặt `;` ở cuối hằng số, và dùng hàm `static inline` nếu đối số có thể chứa `i++`.',
      'Năm công thức bit cần nhớ (luôn dùng `1u` không dấu):',
      '- Kiểm tra bit `k`: `(x >> k) & 1u`',
      '- Bật bit `k` lên 1: `x | (1u << k)`',
      '- Tắt bit `k` về 0: `x & ~(1u << k)`',
      '- Đảo bit `k`: `x ^ (1u << k)`',
      '- Kiểm tra lũy thừa của 2: `n > 0 && (n & (n - 1)) == 0`.',
    ],
    corePoints: [
      'Bọc ngoặc tròn toàn diện `((a) * (b))`, bỏ dấu `;` ở `#define`, tránh truyền `i++` vào macro.',
      'Luôn ngoặc phép bit trước khi so sánh: `(x & 1u) == 0`, không viết `x & 1 == 0`.',
      'Dùng `1u << k` (unsigned) để tránh dịch vào bit dấu.',
    ],
    hardwareNote:
      'Mọi phép toán bit (`AND`, `OR`, `XOR`, `SHIFT`) chạy trực tiếp trên ALU trong đúng 1 chu kỳ xung nhịp và dùng rất nhiều trong driver phần cứng và nén dữ liệu.',
    bugAnatomy: [
      {
        trap: '`#define MAX 100;` (thừa dấu chấm phẩy)',
        whatBreaks: '`int a[MAX];` bung thành `int a[100;];` gây lỗi biên dịch khó hiểu.',
        fix: 'Không bao giờ đặt `;` ở cuối dòng `#define`.',
      },
      {
        trap: '`x & 1 == 0` với ý định kiểm tra số chẵn',
        whatBreaks: 'Toán tử `==` ưu tiên cao hơn `&`, nên C hiểu thành `x & (1 == 0)` tức `x & 0` — luôn bằng `0`!',
        fix: 'Luôn ngoặc phép bit: `if ((x & 1u) == 0)`.',
      },
    ],
    goDeeper: {
      title: 'Vì sao macro nhiều dòng phải bọc trong `do { ... } while (0)`',
      paragraphs: [
        'Nếu macro chỉ bọc `{ stmt1; stmt2; }`, khi dùng trong `if (ok) CHECK(x); else fail();` nó bung ra `{ ... }; else` — dấu `;` ngay sau `}` cắt đứt `if` làm nhánh `else` báo lỗi cú pháp.',
        'Bọc vào `do { stmt1; stmt2; } while (0)` (không có `;` bên trong macro) giúp nuốt gọn dấu `;` của người gọi và chạy đúng trong mọi nhánh `if/else`. Với hàm toán nhỏ, ưu tiên `static inline` hơn macro.',
      ],
    },
    cramSummary: [
      'Bọc ngoặc `((x) * (x))`, bỏ `;` cuối `#define`, cẩn thận `i++`.',
      'Ngoặc phép bit khi so sánh: `(x & 1u) == 0`; luôn dùng `1u << k`.',
      'Lũy thừa của 2: `n > 0 && (n & (n - 1)) == 0`.',
    ],
    quickCheck: {
      question: 'Với `#define SQR(x) x * x`, biểu thức `SQR(1 + 2)` cho giá trị nào?',
      options: ['`9`', '`5` (`1 + 2 * 1 + 2`)', '`6`', 'Lỗi biên dịch'],
      explanation: 'Macro thay thế văn bản thô thành `1 + 2 * 1 + 2`, nhân trước cộng sau nên ra `5` thay vì `9`.',
    },
  },

  'm6-c1': {
    title: 'Chiến thuật làm bài thi 60 phút: Nộp tăng dần từng câu a → d',
    whyItMatters:
      'Nhiều sinh viên giỏi mất điểm thi vì lỗi quy trình: sửa file `q1.h`, để câu d dang dở gây lỗi biên dịch ở phút 59 (rớt xuống 0/10), hoặc lặp `k = 2.000.000.000` lần thay vì lấy `k % 4`.',
    beginnerIntro:
      'Đọc kỹ `q1.h` và `main.c` trong 5 phút đầu; làm xong, biên dịch sạch và nộp từng phần `a → b → c → d` thay vì đợi làm hết mới nộp một lần.',
    pythonBridge:
      'Trong Python, lỗi cú pháp ở một nhánh chưa chạy đôi khi không chặn phần khác. Trong C, một dấu `;` thiếu ở câu `d` khiến cả file `q1.c` không biên dịch được → **0/10 toàn bài**.',
    walkthrough: [
      'Chia đồng hồ 60 phút theo đúng lộ trình an toàn:',
      '1. **Phút 00–05**: Đọc `q1.h` và `main.c` trước khi gõ dòng nào để nắm rõ chữ ký hàm, mã lỗi trả về và bên nào gọi `free()`.',
      '2. **Phút 05–18 (Câu a)**: Hoàn thiện tạo/đọc/in/giải phóng, biên dịch `gcc -Wall -Wextra -g main.c q1.c -o q1`, so khớp `samples/a.out` rồi **nộp ngay** (chắc túi 3/10 điểm).',
      '3. **Phút 18–57 (Câu b → c → d)**: Xong câu nào test và nộp ngay câu đó. Nhớ kiểm tra độ phức tạp `O(R × C)` cho ma trận `1000×1000` và rút gọn `k` lớn bằng `((k % 4) + 4) % 4`.',
      '4. **Phút 57–60**: Ngừng sửa logic lớn, xóa hết log debug, biên dịch lại và chạy lại tất cả test mẫu trước lần nộp cuối.',
    ],
    corePoints: [
      'Đọc `q1.h` và `main.c` đầu tiên; tuyệt đối không sửa chúng (chỉ `q1.c` được chấm).',
      'Nộp bài sau mỗi câu hoàn thiện để luôn có bản biên dịch sạch trên hệ thống.',
      'Giữ thuật toán ở `O(R × C)` cho giới hạn 1 giây và rút gọn số vòng xoay lớn bằng phép `%`.',
    ],
    hardwareNote:
      'Trong 1 giây trên CPU chấm thi Linux, vòng lặp C đơn giản chạy được khoảng `10^7–10^8` phép tính — `1000 × 1000` là `10^6` ô nên thuật toán `O(R × C)` chạy dưới 0.05 giây, còn `O(R² · C)` sẽ quá giờ.',
    bugAnatomy: [
      {
        trap: 'Thêm prototype phụ hoặc thêm trường vào `struct` trong `q1.h`',
        whatBreaks: 'Máy chấm ghi đè lại `q1.h` và `main.c` gốc, khiến `q1.c` của bạn không biên dịch được (0 điểm).',
        fix: 'Đặt mọi hàm phụ nội bộ là `static` ngay bên trong `q1.c`.',
      },
    ],
    goDeeper: {
      title: 'Danh sách kiểm tra 60 giây trên giấy nháp trước khi code câu b hoặc câu d',
      paragraphs: [
        'Trước khi gõ các câu khó (xoay ma trận, cắt ma trận con, xóa hàng/cột tại chỗ), dành đúng 60 giây trên giấy kiểm tra 3 điểm: (1) giá trị trả về khi đầu vào không hợp lệ (`NULL`, `0`, `-1`), (2) nháp trên ma trận chữ nhật `2×3` xem kích thước đầu ra và công thức tọa độ khớp chưa, và (3) danh sách các vùng nhớ cần `free` khi thành công lẫn khi lỗi giữa chừng.',
      ],
    },
    cramSummary: [
      'Không sửa `q1.h` và `main.c`; hàm phụ viết `static` trong `q1.c`.',
      'Biên dịch, test `-Wall -g` và nộp lần lượt từng câu a → b → c → d.',
      'Rút gọn `k` lớn bằng `%` và khóa sửa code 3 phút cuối.',
    ],
    quickCheck: {
      question: 'Trong quy chế thi thực hành VGU, điều gì xảy ra nếu lần nộp thứ 3 (lúc hết giờ) của `q1.c` bị thiếu một dấu `;` dù lần nộp thứ 2 trước đó đã đạt 7/10 điểm?',
      options: [
        'Hệ thống tự lấy điểm cao nhất (7/10)',
        'Chỉ tính lần nộp cuối cùng nên bài bị lỗi biên dịch và nhận 0/10',
        'Giám khảo tự thêm dấu `;` giúp',
        'Lần nộp lỗi bị bỏ qua tự động',
      ],
      explanation: 'Quy chế thi tính đúng lần nộp cuối cùng — luôn đảm bảo lần nộp cuối biên dịch sạch và chạy qua các test mẫu.',
    },
  },

  'm6-c2': {
    title: 'Kiểm tra Quyền sở hữu bộ nhớ, Thu hồi lỗi & 7 Ca biên ẩn',
    whyItMatters:
      'File mẫu (`samples/a.in`) chỉ kiểm tra trường hợp đẹp. Bộ test ẩn luôn đánh thẳng vào ma trận `1×1`, `1×5`, `5×1`, toàn số âm, giá trị hòa, chỉ số sai và file bị cắt cụt giữa chừng dưới công cụ bắt leak.',
    beginnerIntro:
      'Kiểm tra MỌI điều kiện hợp lệ trước khi sửa dữ liệu tại chỗ, và luôn giải phóng phần đã cấp phát nếu xảy ra lỗi giữa chừng.',
    pythonBridge:
      'Không có exception hay GC hỗ trợ, việc chặn đầu vào ở đầu hàm và `free` phần dở dang khi lỗi là lưới an toàn duy nhất của bạn trong C.',
    walkthrough: [
      'Trước khi viết bất kỳ hàm cấp phát hay sửa tại chỗ nào, luôn tự hỏi: *"Nếu lỗi ở giữa hàm, có vùng nhớ nào bị bỏ quên hoặc bị sửa dở dang không?"*',
      'Trong các hàm đọc như `matrix_read`, nếu `fscanf` thất bại ở ô `(2, 1)` sau khi đã cấp phát `m`, gọi ngay `matrix_free(m); return NULL;` thay vì để `m` leak trên heap.',
      'Trong hàm sửa tại chỗ như `matrix_remove`, kiểm tra **tất cả** điều kiện (`!m`, `rows <= 1`, `cols <= 1`, `r` hợp lệ, `c` hợp lệ) trước khi `free` hay `memmove` bất cứ thứ gì — đảm bảo khi bị từ chối thì `m` vẫn nguyên vẹn.',
    ],
    corePoints: [
      'Kiểm tra mọi điều kiện biên trước khi thay đổi dữ liệu gốc.',
      'Giải phóng các cấp phát dở dang trước mọi lệnh `return NULL;` sớm.',
      'Mở đầu mọi hàm `*_free(T *p)` bằng `if (!p) return;` và dùng `<` / `>` chặt khi lấy vị trí hòa đầu tiên.',
    ],
    hardwareNote:
      'Test ẩn thường chạy dưới Valgrind hoặc ASan: chỉ cần 1 nhánh thoát sớm quên `free` là bị trừ điểm leak dù kết quả `stdout` khớp 100%.',
    bugAnatomy: [
      {
        trap: 'Quên `if (!m) return;` ở đầu hàm `matrix_free(Matrix *m)`',
        whatBreaks: 'Gọi `matrix_free(NULL)` sẽ đọc `m->rows` trên con trỏ rỗng và crash `SIGSEGV`.',
        fix: 'Luôn bắt đầu mọi hàm giải phóng tự viết bằng `if (!m) return;`.',
      },
    ],
    goDeeper: {
      title: '7 ca biên ẩn gần như luôn có trong bộ chấm điểm VGU',
      paragraphs: [
        'Hãy kiểm tra nhanh 7 ca này trước khi nộp: (1) kích thước tối thiểu `1×1`, chuỗi rỗng `""`, danh sách `NULL`; (2) hình chữ nhật & dải mỏng `2×4`, `1×5`, `5×1`; (3) mảng toàn số âm `{-9, -2, -5}`; (4) các phần tử bằng nhau (hòa max/min/GPA).',
        '(5) số vòng xoay cực lớn `k = 2000000000` hoặc cỡ `1000×1000`; (6) dữ liệu bị cắt cụt EOF hoặc chỉ số vượt biên; (7) gọi `*_free(NULL)` hoặc xóa tiếp khi ma trận đã còn `1×1`.',
      ],
    },
    cramSummary: [
      'Kiểm tra hết điều kiện biên trước khi sửa tại chỗ.',
      'Thu hồi sạch heap trước mọi nhánh `return NULL;` sớm.',
      'Đầu hàm `*_free` luôn có `if (!p) return;`.',
    ],
    quickCheck: {
      question: 'Trong `matrix_remove(m, r, c)`, tại sao phải kiểm tra cả `r` lẫn `c` hợp lệ TRƯỚC khi `free(m->a[r])`?',
      options: [
        'Để code dài hơn',
        'Nếu `r` đúng nhưng `c` sai mà đã lỡ `free(m->a[r])`, ma trận `m` sẽ bị hỏng dở dang dù hàm trả về lỗi',
        '`free` chỉ chạy được sau câu `if`',
        'GCC cấm gọi `free` trên hàng đầu tiên',
      ],
      explanation: 'Khi hàm trả lỗi (`0`), cấu trúc dữ liệu gốc phải giữ nguyên trạng — kiểm tra toàn bộ điều kiện trước đảm bảo điều này.',
    },
  },

  'm6-c3': {
    title: 'Tra cứu `man 3` trong phòng thi & Quy trình chốt bài cuối giờ',
    whyItMatters:
      'Thi đóng tài liệu không có nghĩa phải học thuộc lòng mọi thứ tự tham số. Lệnh `man 3` trên Linux được phép mở trong phòng thi và ghi rõ `#include`, thứ tự tham số cũng như hành vi trả lỗi của `memmove`, `qsort`, `realloc`, `snprintf`.',
    beginnerIntro:
      'Mọi hàm `<string.h>` đều thống nhất một quy tắc: **đích (dest) đứng trước, nguồn (src) đứng sau**, giống phép gán `dst = src`.',
    pythonBridge:
      'Thay vì `help(fn)` trong Python, trên Linux bạn gõ `man 3 <tên_hàm>`, bấm `/` để tìm từ khóa và bấm `q` để thoát.',
    walkthrough: [
      'Ghi nhớ quy tắc nhất quán trên toàn bộ `<string.h>`: **đích luôn đứng đầu** (`memcpy(dst, src, n)`, `memmove(dst, src, n)`, `strcpy(dst, src)`, `snprintf(dst, sz, fmt, ...)`).',
      'Bất cứ lúc nào hơi phân vân thứ tự tham số hoặc giá trị trả về, mở ngay `man 3 realloc` trên Linux (hoặc ngăn `man 3` ngay trong Phòng Thi Thử).',
      'Quy trình chốt bài 3 phút cuối: bỏ hết lệnh in debug, biên dịch lại bằng `gcc -Wall -Wextra -g main.c q1.c -o q1`, chạy lại đủ tất cả test mẫu rồi nộp — tuyệt đối không sửa vội sau lần test xanh cuối cùng.',
    ],
    corePoints: [
      'Đích luôn đứng trước nguồn (`dst, src, n`); tham số có `const` là nguồn đọc.',
      'Tận dụng `man 3 <hàm>` để xem đúng header và prototype thay vì đoán mò.',
      'Khóa file sau lần biên dịch và chạy test mẫu sạch cuối cùng.',
    ],
    hardwareNote:
      'Mục số 3 của `man` (`man 3`) là tài liệu thư viện chuẩn C; mục số 2 (`man 2`) là lời gọi hệ thống (system calls) của nhân Linux.',
    bugAnatomy: [
      {
        trap: 'Sửa vội thêm một dòng cho "đẹp code" ở 20 giây cuối mà không biên dịch lại',
        whatBreaks: 'Chỉ một ký tự gõ nhầm làm lỗi biên dịch, kéo điểm toàn bài từ 8/10 về 0/10.',
        fix: 'Dừng gõ sau lần biên dịch sạch và chạy qua hết mẫu thử cuối cùng.',
      },
    ],
    goDeeper: {
      title: '5 file header nên gõ sẵn đầu `q1.c` — và phím tắt đọc `man 3` trong 5 giây',
      paragraphs: [
        'Mở đầu `q1.c` bằng `#include <stdio.h>`, `#include <stdlib.h>`, `#include <string.h>`, `#include <limits.h>` và `#include <ctype.h>` gần như phủ trọn mọi hàm thư viện chuẩn dùng trong Programming 1.',
        'Trong cửa sổ `man 3`, gõ `/RETURN` + Enter để nhảy thẳng xuống phần giá trị trả về (`n` để tới chỗ khớp tiếp theo), bấm `g` để lên lại phần Synopsis đầu trang, và `q` để thoát ngay.',
      ],
    },
    cramSummary: [
      'Đích đứng trước (`dst, src, n`); `const` đánh dấu nguồn.',
      'Dùng `man 3 <hàm>` tra chính xác header và kiểu trả về.',
      'Không bao giờ nộp một chỉnh sửa chưa biên dịch lại.',
    ],
    quickCheck: {
      question: 'Trong các hàm thư viện chuẩn C (`strcpy`, `memcpy`, `memmove`, `snprintf`), tham số nào luôn đứng ĐẦU TIÊN?',
      options: ['Vùng nguồn (source)', 'Vùng đích (destination)', 'Số byte cần chép', 'Tùy từng hàm, `memcpy` khác `strcpy`'],
      explanation: 'Toàn bộ thư viện chuẩn C giữ chung quy ước giống `dst = src`: vùng đích luôn là tham số đầu tiên.',
    },
  },
};
