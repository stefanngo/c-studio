import type { LessonViTranslation } from './curriculumVi';

/** Natural Vietnamese translations for Modules 0A, 0B, 1, and 2 (17 lessons) */
export const CURRICULUM_VI_PART1: Record<string, LessonViTranslation> = {
  'm0-c1': {
    title: 'File `.c` biến thành chương trình chạy được như thế nào',
    whyItMatters:
      'Máy tính không hiểu trực tiếp tiếng Anh hay code C — nó chỉ chạy mã máy gồm các bit 0 và 1. Trình biên dịch `gcc` đọc file `.c`, kiểm tra lỗi cú pháp rồi dịch thành file chạy thực thụ.',
    beginnerIntro:
      'Bạn viết lệnh vào một file văn bản đuôi `.c`. Khi chạy `gcc`, toàn bộ file được dịch một lần thành chương trình chạy được. Mọi chương trình C đều bắt đầu từ hàm `main`.',
    pythonBridge:
      'Python chạy từng dòng qua trình thông dịch. C dịch cả file `.c` sang mã máy trước khi bất kỳ dòng nào thực thi.',
    walkthrough: [
      'Mọi file C chạy được đều gồm ba phần cố định:',
      '1. `#include <stdio.h>` ở đầu file nạp khai báo các công cụ in/nhập như `printf` và `scanf`.',
      '2. `int main(void) { ... }` đánh dấu điểm khởi chạy đầu tiên của chương trình. Mỗi câu lệnh bên trong kết thúc bằng dấu `;`, còn ngoặc nhọn `{ ... }` gom các dòng thành một khối.',
      '3. `return 0;` ở cuối báo về hệ điều hành Linux rằng chương trình đã chạy xong gọn gàng, không có lỗi. Trong `printf("Hello!\\n");`, ký tự `\\n` xuống dòng mới.',
    ],
    corePoints: [
      'Chương trình luôn bắt đầu từ dòng đầu tiên bên trong `int main(void)`.',
      'Kết thúc mọi câu lệnh bằng `;` và bọc khối lệnh bằng `{ ... }`.',
      '`printf` không tự thêm khoảng trắng hay xuống dòng trừ khi bạn ghi rõ (`\\n`).',
      '`return 0;` nghĩa là chương trình kết thúc thành công.',
    ],
    hardwareNote:
      'CPU thực thi trực tiếp các lệnh nhị phân từ RAM. Vì `gcc` dịch thẳng C ra mã máy mà không cần trình thông dịch ở giữa, vòng lặp C chạy cực nhanh.',
    bugAnatomy: [
      {
        trap: 'Thiếu dấu `;` sau dòng `printf("Hi\\n")`',
        whatBreaks: '`gcc` dừng biên dịch và thường chỉ mũi tên lỗi xuống dòng bên dưới (`return 0;`) khiến người mới dễ tìm nhầm chỗ.',
        fix: 'Khi `gcc` báo lỗi cú pháp lạ ở một dòng trông có vẻ đúng, hãy nhìn ngược lên dòng ngay phía trên xem có thiếu `;` không.',
      },
      {
        trap: 'Quên `\\n` giữa hai lần in',
        whatBreaks: 'Hai số bị dính liền vào nhau (ví dụ `1020` thay vì `10` và `20`), khiến bộ chấm tự động báo sai toàn bộ.',
        fix: 'Luôn thêm `\\n` ở cuối mỗi dòng kết quả.',
      },
    ],
    goDeeper: {
      title: 'Vì sao `main` trả về một số nguyên cho Linux — và cách nối lệnh bằng `&&`',
      paragraphs: [
        'Trên Linux, mỗi tiến trình khi kết thúc đều trả về một mã thoát (exit code) từ `0` đến `255`. Quy ước chuẩn: `0` là thành công, khác `0` là có lỗi. Ngay sau khi chạy `./app`, gõ `echo $?` trên terminal sẽ in đúng con số này.',
        'Toán tử `&&` trên shell dựa thẳng vào mã thoát này: lệnh `gcc main.c -o app && ./app` chỉ chạy `./app` nếu `gcc` biên dịch thành công (exit `0`).',
        'Hệ thống chấm thi VGU kiểm tra cả `stdout` lẫn mã thoát. Nếu chương trình sập do lỗi bộ nhớ (segfault), Linux trả mã `139` và bài test lập tức bị tính rớt kể cả khi đã kịp in đúng vài dòng trước đó.',
      ],
    },
    cramSummary: [
      'Mọi chương trình C bắt đầu tại `int main(void)` và kết thúc bằng `return 0;`.',
      'Kết thúc lệnh bằng `;`, gom khối bằng `{ ... }`, nhớ `#include <stdio.h>` khi dùng `printf`.',
      '`printf` chỉ xuống dòng khi có `\\n`.',
    ],
    quickCheck: {
      question: 'Câu lệnh `return 0;` ở cuối hàm `main()` báo điều gì cho Linux?',
      options: [
        'In số 0 ra màn hình',
        'Chương trình kết thúc gọn gàng, không có lỗi',
        'Chương trình dùng 0 byte RAM',
        'Bỏ qua biên dịch phần còn lại của file',
      ],
      explanation: 'Trên Linux, mã thoát `0` nghĩa là thành công; mọi số khác `0` báo hiệu lỗi.',
    },
  },

  'm0-c2': {
    title: 'Biến là những ô nhớ có nhãn và kích thước cố định',
    whyItMatters:
      'Biến trong C không chỉ là chữ cái đại số trừu tượng — nó là một ô nhớ vật lý có số byte cố định trong RAM. Hiểu rõ kích thước từng ô giúp bạn tránh giá trị rác và lỗi hiển thị.',
    beginnerIntro:
      'Hãy tưởng tượng RAM là một dãy tủ có đánh số. Viết `int score = 10;` là giữ một tủ 4 byte, dán nhãn `score` và bỏ số `10` vào. Viết `int copy = score;` sẽ chép số `10` sang tủ thứ hai, nên sau này sửa `score` không ảnh hưởng gì tới `copy`.',
    pythonBridge:
      'Biến Python chỉ là nhãn tên trỏ sang object linh hoạt trên heap. Biến C chính là ô nhớ cố định trên stack.',
    walkthrough: [
      'Ghi nhớ ba nguyên tắc cốt lõi mỗi khi khai báo biến trong C:',
      '1. **Chọn kiểu trước khi dùng**: `int` chứa số nguyên (4 byte), `double` chứa số thực (8 byte), `char` chứa một ký tự/byte (1 byte). Kiểu dữ liệu của biến không bao giờ đổi được sau khi khai báo.',
      '2. **Luôn khởi tạo biến cục bộ**: Viết `int total;` chỉ giữ 4 byte trên stack mà không dọn sạch dữ liệu cũ còn sót lại. Luôn viết `int total = 0;`.',
      '3. **Phân biệt `=` và `==`**: Một dấu `=` là gán giá trị vào ô bên trái (`a = 20;`); hai dấu `==` là so sánh bằng (`a == 20`), trả về `1` (đúng) hoặc `0` (sai).',
    ],
    corePoints: [
      'Mỗi biến chỉ có một kiểu cố định: `int`, `double`, hoặc `char`.',
      'Luôn khởi tạo biến cục bộ (`int sum = 0;`) — C không tự đặt về 0 giúp bạn.',
      'Gán `b = a;` chỉ sao chép giá trị sang ô nhớ mới; sửa `a` sau đó không làm đổi `b`.',
    ],
    hardwareNote:
      'Biến cục bộ nằm trên **stack** — vùng làm việc tạm của mỗi hàm và tự thu hồi khi thoát hàm. C bỏ qua bước xóa trắng stack để lời gọi hàm chạy nhanh tối đa.',
    bugAnatomy: [
      {
        trap: '`int sum; for (int i = 0; i < 3; i++) sum += i;`',
        whatBreaks: '`sum` bắt đầu bằng con số rác còn sót lại trên stack (ví dụ `32764`), nên tổng cuối cùng hoàn toàn sai.',
        fix: 'Luôn gán giá trị ban đầu cho biến đếm và biến tổng: `int sum = 0;`.',
      },
      {
        trap: 'In biến `double` bằng `%d` thay vì `%f`',
        whatBreaks: '`printf` đọc nhầm 8 byte số thực thành số nguyên 4 byte và in ra một con số vô nghĩa.',
        fix: 'Khớp đúng mã định dạng: `%d` cho `int`, `%ld` cho `long`, `%f` hoặc `%.2f` cho `double`, `%c` cho `char`.',
      },
    ],
    goDeeper: {
      title: 'Mỗi ô nhớ đều có "số nhà" (địa chỉ RAM)',
      paragraphs: [
        'Từng byte trong RAM đều có một số thứ tự địa chỉ như `0x7ffd1000`, `0x7ffd1001`, `0x7ffd1002`, `0x7ffd1003`. Khi bạn khai báo `int a = 5;`, biến `a` chiếm 4 byte liên tiếp đó và địa chỉ của nó (`&a`) chính là địa chỉ của byte đầu tiên.',
        'Hãy tách bạch hai khái niệm cho mọi biến: **giá trị** (thứ nằm bên trong: `5`) và **địa chỉ** (nơi nó nằm: `&a`). Sang Module 3, pointer `int *p = &a;` đơn giản chỉ là một ô nhớ 8 byte cất con số địa chỉ đó.',
        'Trên Linux x86-64 (little-endian), byte thấp nhất của số nguyên được lưu ở địa chỉ nhỏ nhất — ví dụ `0x12345678` nằm trong RAM theo thứ tự `78 56 34 12`.',
      ],
    },
    cramSummary: [
      'Kích thước hay gặp: `char` = 1B, `int` = 4B, `double` = 8B.',
      'Luôn khởi tạo biến cục bộ (`int sum = 0;`); biến chưa khởi tạo chứa rác.',
      '`=` là gán giá trị; `==` là so sánh bằng.',
    ],
    quickCheck: {
      question: 'Ngay sau dòng `int total;` bên trong `main()`, biến `total` đang chứa gì?',
      options: [
        'Luôn bằng `0`',
        '`NULL`',
        'Giá trị rác không đoán trước được còn sót lại trên stack',
        'Lỗi biên dịch trong chuẩn C11',
      ],
      explanation: 'C không bao giờ tự đặt biến cục bộ trên stack về 0. Hãy luôn viết `int total = 0;`.',
    },
  },

  'm0-c3': {
    title: 'Rẽ nhánh, Vòng lặp & Nhẩm từng bước bằng tay',
    whyItMatters:
      'Phần lớn lỗi vòng lặp đến từ sai lệch một bước (off-by-one): chạy thừa 1 vòng hoặc dừng sớm 1 vòng. Tự nhẩm 3 vòng đầu và vòng cuối trên giấy sẽ bắt được ngay.',
    beginnerIntro:
      'C rẽ nhánh bằng `if (...) { ... } else { ... }` và lặp bằng `for` hoặc `while`. Khi kiểm tra điều kiện, C xem `0` là **sai (false)** và mọi số khác `0` (`1`, `42`, kể cả `-3`) là **đúng (true)**.',
    pythonBridge:
      'Điều kiện trong C phải nằm trong ngoặc tròn (`if (x > 0)`) và gom khối bằng `{ ... }`. Thụt lề bằng phím cách không có tác dụng gom lệnh trong C.',
    walkthrough: [
      'Hãy tách mọi vòng lặp `for` thành ba pha rõ ràng:',
      '1. **Khởi tạo (`int i = 0`)**: chạy duy nhất một lần trước khi vào vòng lặp.',
      '2. **Điều kiện (`i < 4`)**: kiểm tra **trước** mỗi lượt. Nếu bằng `0` (sai), thoát vòng lặp ngay lập tức.',
      '3. **Bước nhảy (`i++`)**: chạy **sau** khi thân vòng lặp xong một lượt, rồi quay ngược lại bước 2.',
      'Với `i = 0; i < 4; i++`, biến `i` đi qua `0, 1, 2, 3` (4 lượt). Đổi `<` thành `<=` sẽ chạy thêm lượt thứ 5 (`i = 4`), rất dễ đọc tràn cuối mảng. Luôn đặt `{ ... }` quanh thân `if` và vòng lặp.',
    ],
    corePoints: [
      'Trong C, `0` là sai; mọi số nguyên khác `0` (kể cả số âm) là đúng.',
      '`for (init; cond; step)` kiểm tra `cond` trước mỗi lượt và chạy `step` sau mỗi lượt.',
      'Nhẩm 2–3 lượt đầu và lượt cuối để chắc chắn chọn đúng `<` hay `<=`.',
    ],
    hardwareNote:
      'Mỗi câu `if` hay điều kiện lặp đều được dịch thành hai lệnh CPU cơ bản: so sánh (`CMP`) rồi nhảy tới dòng lệnh khác nếu điều kiện sai.',
    bugAnatomy: [
      {
        trap: '`if (0 <= x <= 10)`',
        whatBreaks:
          'C không hỗ trợ so sánh bắc cầu kiểu toán học. Các phép so sánh (`<`, `<=`, `>`, `>=`) đọc **từ trái sang phải**, nên C gom nhóm thành `(0 <= x) <= 10`. Bước 1: tính `0 <= x` trước, kết quả luôn là số nguyên `1` (đúng) hoặc `0` (sai) — với `x = 999`, `(0 <= 999)` ra `1`. Bước 2: đem số đó so tiếp với `10`: `1 <= 10` ra `1` (đúng). Kể cả với `x = -500`, `(0 <= -500)` ra `0`, rồi `0 <= 10` VẪN ra `1` (đúng)! Điều kiện này luôn đúng với MỌI số nguyên.',
        fix: 'Tách thành hai phép so sánh nối bằng phép VÀ logic (`&&`): `if (0 <= x && x <= 10)`.',
      },
      {
        trap: '`for (int i = 0; i < 5; i++); printf("hi");`',
        whatBreaks:
          'Dấu `;` đứng trơ trọi là một câu lệnh rỗng hợp lệ. Đặt ngay sau đầu `for (...)` làm vòng lặp quay rỗng 5 lần chẳng làm gì, xong xuôi rồi mới in `"hi"` đúng một lần.',
        fix: 'Không bao giờ đặt `;` ngay sau `if (...)`, `for (...)` hoặc `while (...)` — mở ngoặc `{` ngay.',
      },
    ],
    goDeeper: {
      title: 'Chọn đúng giữa `for`, `while`, và `do-while`',
      paragraphs: [
        'Cả ba vòng lặp đều dịch ra cùng một kiểu lệnh nhảy trên CPU, vì vậy hãy chọn kiểu diễn đạt điều kiện dừng rõ ràng nhất:',
        'Dùng `for (int i = 0; i < n; i++)` khi biết rõ biến đếm và bước nhảy; khai báo `int i` trong đầu `for` giúp `i` chỉ sống trong vòng lặp đó. Dùng `while (cond)` khi lặp đến lúc một sự kiện xảy ra (như đọc từng dòng file tới EOF).',
        'Dùng `do { ... } while (cond);` (nhớ dấu `;` ở cuối) khi thân vòng lặp bắt buộc chạy ít nhất 1 lần trước khi kiểm tra — ví dụ đếm chữ số để số `0` vẫn được tính là `1` chữ số.',
      ],
    },
    cramSummary: [
      '`0` là sai; mọi số khác `0` (kể cả số âm) là đúng.',
      'Không viết `0 <= x <= 10` — phải tách thành `0 <= x && x <= 10`.',
      'Luôn dùng `{ ... }` và tránh dấu `;` thừa ngay sau đầu `for`/`if`.',
    ],
    quickCheck: {
      question: 'Trong C, điều kiện `if (-3)` được đánh giá là gì?',
      options: [
        'Sai, vì số âm mang giá trị false',
        'Đúng, vì mọi giá trị khác 0 đều là true',
        'Lỗi biên dịch vì `-3` không phải boolean',
        'Undefined behavior',
      ],
      explanation: 'Trong C, chỉ có `0` là sai; mọi số nguyên khác `0` — kể cả `-3` — đều là đúng.',
    },
  },

  'm0-c4': {
    title: 'Chia chương trình thành các hàm nhỏ',
    whyItMatters:
      'Trong bài thi cuối kỳ VGU, bạn không viết tất cả vào một hàm `main()` khổng lồ mà phải cài đặt 4–6 hàm độc lập trong `q1.c`. Chia hàm gọn gàng giúp kiểm thử từng phần dễ dàng.',
    beginnerIntro:
      'Hàm giống như một cỗ máy nhỏ có đầu vào và một đầu ra. Bạn đưa tham số vào, hàm tính toán bằng các biến cục bộ riêng rồi trả kết quả bằng `return`.',
    pythonBridge:
      'C yêu cầu khai báo rõ kiểu trả về và kiểu của từng tham số ngay đầu hàm (`int clamp(int val, int lo, int hi)`), và mỗi lần gọi sẽ truyền bản sao giá trị.',
    walkthrough: [
      'Đọc `int clamp(int val, int lo, int hi)` từ trái sang phải: `int` đầu tiên là kiểu trả về; `clamp` là tên hàm; bên trong `(...)` là ba ô tham số đầu vào.',
      'Tham số nhận **bản sao** từ bên gọi. Khi `main` gọi `clamp(score, 0, 100)`, việc sửa `val` bên trong `clamp` không hề làm đổi biến `score` trong `main`.',
      'C đọc file từ trên xuống dưới. Hãy viết hàm phụ ở phía trên `main`, hoặc đặt dòng khai báo prototype ở đầu file để `gcc` biết trước chữ ký hàm.',
    ],
    corePoints: [
      'Mỗi hàm phụ chỉ nên làm một việc rõ ràng (`is_prime`, `clamp`, `gcd`).',
      'Mọi nhánh trong hàm có kiểu trả về khác `void` đều phải đi tới lệnh `return`.',
      'Biến cục bộ chỉ tồn tại khi hàm đang chạy và biến mất ngay lúc `return`.',
    ],
    hardwareNote:
      'Mỗi lần gọi hàm sẽ cấp một lát bộ nhớ mới trên stack cho tham số và biến cục bộ, sau đó trả lại ngay khi gặp `return`.',
    bugAnatomy: [
      {
        trap: 'Quên `return` ở nhánh `else` của một hàm kiểu `int`',
        whatBreaks: '`gcc -Wall` cảnh báo `control reaches end of non-void function`, và chương trình trả về dữ liệu rác trong thanh ghi.',
        fix: 'Đảm bảo mọi nhánh rẽ đều kết thúc bằng một câu `return` hợp lệ.',
      },
    ],
    goDeeper: {
      title: 'Hai ý nghĩa của `void` — và khác biệt giữa `int f()` với `int f(void)`',
      paragraphs: [
        'Trong `void print_line(void)`, từ `void` ở đầu nghĩa là "không trả về giá trị", còn `(void)` bên trong ngoặc báo cho `gcc` biết hàm nhận **chính xác 0 tham số**.',
        'Trong chuẩn C11, viết ngoặc rỗng `int f();` lại mang nghĩa "chưa xác định số tham số", nên `gcc` có thể không báo lỗi nếu bạn lỡ gọi `f(1, 2, 3)`. Viết rõ `int f(void)` giúp trình biên dịch bắt lỗi truyền thừa tham số ngay lập tức.',
        'Đó cũng là lý do file header `.h` đặt prototype ở đầu file: `gcc` kiểm tra khớp kiểu đối số giữa `main.c` và `q1.c` trước khi liên kết.',
      ],
    },
    cramSummary: [
      'Cú pháp: `KiểuTrảVề tên_hàm(Kiểu1 p1, Kiểu2 p2) { ... }`.',
      'Tham số truyền theo giá trị (bản sao); sửa tham số không đổi biến gốc bên ngoài.',
      'Đặt hàm phụ trên `main` hoặc khai báo prototype ở đầu file.',
    ],
    quickCheck: {
      question: 'Với `void double_it(int x) { x = x * 2; }`, sau khi chạy `int a = 6; double_it(a);`, giá trị của `a` là bao nhiêu?',
      options: ['`12`', '`6`', '`0`', 'Lỗi biên dịch'],
      explanation: '`x` chỉ là bản sao cục bộ của `6`. Muốn đổi `a`, phải trả về `int` mới hoặc truyền pointer `int *x`.',
    },
  },

  'm0b-c1': {
    title: 'Biến C là ô nhớ cố định, không phải nhãn trỏ object',
    whyItMatters:
      'Trong Python, `a = 10` gắn nhãn vào một object trên heap do Python tự quản lý. Trong C, `int a = 10;` là 4 byte trần nằm thẳng trên stack. Nắm rõ khác biệt này ngay đầu sẽ làm pointer và `malloc` dễ hiểu hơn hẳn.',
    beginnerIntro:
      'Khai báo `int x = 10;` giữ 4 byte trong RAM chứa số nhị phân `10`. Phép gán sao chép các bit đó sang một ô khác.',
    pythonBridge:
      'Trong Python, `x = 10; x = "hi"` chỉ chuyển nhãn sang object mới. Trong C, `int x = 10;` khóa chặt 4 byte số nguyên, còn viết `int x;` không gán sẽ chứa rác cũ trên stack.',
    walkthrough: [
      'Hãy bỏ ngay ba thói quen Python khi khai báo và truyền biến C:',
      '- **Phép gán sao chép byte chứ không tạo bí danh (alias)**: Trong Python, `b = a` trên list làm hai tên trỏ chung một list. Trong C, `b = a` trên `int`, `double` hay `struct` chép nguyên bản sang một ô độc lập.',
      '- **Không có lưới an toàn `NameError`**: Python báo lỗi ngay khi đọc biến chưa gán. C vẫn biên dịch `int sum; sum += 5;` và lặng lẽ cộng `5` vào dữ liệu rác trên stack.',
      '- **Mảng cục bộ biến mất khi `return`**: List Python nằm trên heap nên trả về từ hàm vẫn sống. Mảng C `int buf[10]` nằm trên stack và bị thu hồi ngay lúc thoát hàm, nên `return buf;` trả về địa chỉ hỏng.',
    ],
    corePoints: [
      'Biến C là ô nhớ định kiểu cố định, không phải nhãn trỏ đổi kiểu tùy ý.',
      'Biến cục bộ chưa khởi tạo (`int x;`) chứa rác — không bao giờ mặc định bằng `0`.',
      'Muốn sửa biến của bên gọi từ trong hàm, phải truyền địa chỉ bằng `&x` và `int *p`.',
    ],
    hardwareNote:
      'Một số nguyên Python tốn khoảng 28 byte trên heap (`PyLongObject`). Một biến `int` trong C chỉ tốn đúng 4 byte trần trên stack, không có bộ đếm tham chiếu hay header kiểu.',
    bugAnatomy: [
      {
        trap: 'Trả về pointer trỏ tới mảng cục bộ (`int buf[10]; return buf;`)',
        whatBreaks: 'Stack frame của hàm bị thu hồi ngay khi `return`, khiến bên gọi đọc phải dữ liệu hỏng hoặc sập chương trình.',
        fix: 'Cấp phát trên heap bằng `malloc` (bên gọi nhớ `free`) hoặc nhận mảng đầu ra do bên gọi truyền vào.',
      },
    ],
    goDeeper: {
      title: 'Bên dưới `x = 10` trong CPython thực ra được viết bằng C như thế nào',
      paragraphs: [
        'Trình thông dịch Python chuẩn (CPython) được viết bằng C. Khi bạn gõ `x = 10`, biến `x` thực chất là một pointer `PyObject *` trỏ tới struct `PyLongObject` trên heap gồm: bộ đếm tham chiếu (8B), con trỏ kiểu (8B), kích thước (8B) và mảng chữ số — tốn tối thiểu **28 byte**.',
        'Lớp bọc đó giúp Python đổi kiểu tự do (`x = "hello"`), nhưng cũng khiến vòng lặp tính toán trên Python chậm hơn C khoảng 30–80 lần.',
        'C tháo sạch lớp bọc ấy đi: `int x = 10;` nằm gọn trong 4 byte RAM hoặc trực tiếp trên thanh ghi CPU.',
      ],
    },
    cramSummary: [
      'Biến C là ô nhớ RAM cố định kiểu, không phải nhãn động.',
      'Luôn khởi tạo mọi biến cục bộ (`int sum = 0;`).',
      'Tuyệt đối không trả về địa chỉ của biến hoặc mảng cục bộ trên stack.',
    ],
    quickCheck: {
      question: 'Vì sao trả về `int arr[5]` từ một hàm C bị lỗi trong khi trả về `[1, 2, 3, 4, 5]` ở Python lại bình thường?',
      options: [
        'Hàm C không được phép trả về pointer',
        'Mảng cục bộ trong C nằm trên stack và bị giải phóng ngay khi hàm kết thúc',
        'Mảng C chỉ chứa được kiểu `char`',
        'Python lưu mảng vào thanh ghi CPU',
      ],
      explanation: 'Python cấp phát list trên heap (GC quản lý). Mảng cục bộ C nằm trên stack nên biến mất ngay sau lệnh `return`.',
    },
  },

  'm0b-c2': {
    title: 'Số nguyên cố định bit, phép chia `/` & dấu của `%`',
    whyItMatters:
      'Biểu thức toán C nhìn giống hệt Python, biên dịch không một dòng cảnh báo, nhưng vẫn sai nửa bộ test vì 4 quy tắc khác biệt: giới hạn bit, `/`, `%` số âm và so sánh có dấu với không dấu.',
    beginnerIntro:
      'Số trong C có kích thước byte cố định, và phép chia hai số nguyên tự cắt bỏ phần thập phân.',
    pythonBridge:
      'Cẩn thận 4 điểm khác Python: `int` tràn sau `2,147,483,647`, `5 / 2` ra `2`, `-1 % 4` ra `-1`, và `-1 < strlen("hi")` cho ra **sai**.',
    walkthrough: [
      'Bốn quy tắc toán học khác âm thầm giữa Python và C (cả bốn đều biên dịch không cảnh báo):',
      '- **Giới hạn số nguyên**: `int` 32-bit dừng ở `2,147,483,647` nên chỉ cần `13!` đã tràn. Hãy dùng `long` 64-bit (lên tới `~9.2 × 10^18`) cho giai thừa, Fibonacci và tổng lớn.',
      '- **Phép `/` cắt phần lẻ**: C không có toán tử `//`. Khi hai vế là số nguyên, `5 / 2` cho `2`. Muốn chia số thực, ép kiểu trước khi chia: `(double)5 / 2`.',
      '- **Phép `%` giữ dấu âm**: Python cho `-1 % 4 == 3`, còn C cho `-1 % 4 == -1` (gây lỗi nếu dùng làm chỉ số mảng!). Hãy quấn vòng an toàn bằng `((k % n) + n) % n`.',
      '- **Bẫy so sánh với `size_t`**: `strlen(s)` và `sizeof` trả về số không dấu `size_t`. Khi viết `-1 < strlen("abc")`, C biến `-1` thành số dương khổng lồ `18446744073709551615`, làm phép so sánh sai hoàn toàn.',
    ],
    corePoints: [
      'Dùng `long` mỗi khi tổng hoặc tích có thể vượt `2 × 10^9`.',
      'Ép kiểu trước khi chia: `(double)sum / n`, đừng viết `(double)(sum / n)`.',
      'Quấn chỉ số âm bằng `((k % n) + n) % n`.',
      'Không so sánh trực tiếp `int` âm với `strlen(s)` không dấu.',
    ],
    hardwareNote:
      'Lệnh chia nguyên của CPU (`IDIV`) sinh ra đồng thời thương và số dư theo kiểu cắt về phía 0. C phản ánh thẳng hành vi phần cứng này.',
    bugAnatomy: [
      {
        trap: '`int mid = (lo + hi) / 2;` với chỉ số lớn',
        whatBreaks: 'Nếu `lo + hi` vượt `2,147,483,647`, phép cộng bị tràn sang số âm trước khi chia 2.',
        fix: 'Viết `int mid = lo + (hi - lo) / 2;` để giá trị trung gian không bao giờ vượt `hi`.',
      },
      {
        trap: '`if (idx < strlen(s))` khi `idx` có thể bằng `-1`',
        whatBreaks: '`-1` bị đổi sang `size_t` thành `18446744073709551615`, khiến điều kiện trở thành sai và bỏ qua nhánh `if`.',
        fix: 'Kiểm tra dấu trước: `if (idx >= 0 && (size_t)idx < strlen(s))`.',
      },
    ],
    goDeeper: {
      title: 'Vì sao tràn số có dấu là Undefined Behavior còn số không dấu lại quay vòng đều',
      paragraphs: [
        'Chuẩn C bảo đảm kiểu không dấu (`unsigned int`, `size_t`) luôn quay vòng theo modulo 2^N. Ngược lại, tràn số có dấu (`int`, `long`) là Undefined Behavior (UB).',
        'Khi biên dịch với `gcc -O2`, trình tối ưu được phép giả định UB không bao giờ xảy ra — nên câu lệnh kiểu `if (x + 1 < x)` thậm chí có thể bị `gcc -O2` xóa thẳng khỏi chương trình!',
        'Luôn kiểm tra ngưỡng trước khi tính toán vượt trần: dùng `i <= n / i` thay vì `i * i <= n`, và `lo + (hi - lo) / 2` thay vì `(lo + hi) / 2`.',
      ],
    },
    cramSummary: [
      '`int` 32-bit tối đa ~2.14 × 10^9; dùng `long` 64-bit cho tổng lớn và giai thừa.',
      'Ép kiểu trước `/`: `(double)sum / n`. Quấn `%` âm: `((k % n) + n) % n`.',
      'Cảnh giác khi so sánh `int` có dấu với `size_t` (`strlen`, `sizeof`).',
    ],
    quickCheck: {
      question: 'Trong C, đoạn lệnh `int x = 5 / 2; int y = -1 % 4;` gán `x` và `y` bằng bao nhiêu?',
      options: ['`x = 2.5`, `y = 3`', '`x = 2`, `y = 3`', '`x = 2`, `y = -1`', '`x = 3`, `y = -1`'],
      explanation: 'Chia nguyên cho `5 / 2 = 2`, còn phép `%` của C giữ dấu của `-1` nên cho `-1`.',
    },
  },

  'm0b-c3': {
    title: 'Mảng thô & Chuỗi kết thúc bằng `\'\\0\'`',
    whyItMatters:
      'List và chuỗi Python tự lưu độ dài, tự kiểm tra biên và hỗ trợ `==`, `a[-1]`. Mảng C chỉ là dải byte trần nằm cạnh nhau trong RAM và không có bất kỳ cơ chế bảo vệ nào.',
    beginnerIntro:
      'Mảng C xếp các phần tử sát nhau trong RAM. Chuỗi C là mảng `char` kết thúc bởi byte đánh dấu `\'\\0\'`.',
    pythonBridge:
      'Cần bỏ 5 thói quen Python: luôn truyền thêm `int n` kèm mảng, so sánh chuỗi bằng `strcmp(s1, s2) == 0`, cấp phát `strlen(s) + 1` byte cho `\'\\0\'`, không dùng `a[-1]` và tự kiểm tra biên chỉ số.',
    walkthrough: [
      'Ghi nhớ ba quy tắc bộ nhớ khi chuyển từ list/str Python sang mảng C:',
      '- **Byte `\'\\0\'` ẩn cuối mọi chuỗi**: `char word[] = "cat";` chiếm **4 byte** (`\'c\'`, `\'a\'`, `\'t\'`, `\'\\0\'`), không phải 3. Các hàm `printf("%s")`, `strlen`, `strcmp` cứ đọc tới trước cho tới khi đụng byte 0 đó.',
      '- **Hàm không tự biết độ dài mảng**: Truyền `nums` vào `int sum(int a[], int n)` chỉ gửi mỗi địa chỉ `&nums[0]`. Bên trong hàm, `sizeof(a)` bằng `8` (kích thước pointer) nên bắt buộc phải truyền `int n`.',
      '- **Không có chỉ số âm hay kiểm tra biên**: `a[-1]` KHÔNG lấy phần tử cuối mà lùi ngược 4 byte trước `a[0]` vào vùng stack kế cận. Phần tử cuối luôn là `a[n - 1]`.',
    ],
    corePoints: [
      'Luôn truyền cặp `(int a[], int n)` vì hàm không biết độ dài mảng.',
      'So sánh chuỗi bằng `strcmp(s1, s2) == 0`, tuyệt đối không dùng `s1 == s2`.',
      'Khi sao chép chuỗi, luôn chừa `strlen(s) + 1` byte cho ký tự `\'\\0\'`.',
      'Không dùng `a[-1]`; hãy viết `a[n - 1]` cho phần tử cuối.',
    ],
    hardwareNote:
      'Vì chuỗi C không lưu trường độ dài, gọi `strlen(s)` ngay trong điều kiện `for (int i = 0; i < strlen(s); i++)` sẽ quét lại cả chuỗi ở mỗi vòng, biến `O(n)` thành `O(n²)`. Hãy kiểm tra `s[i] != \'\\0\'` hoặc lưu `size_t len = strlen(s);` trước vòng lặp.',
    bugAnatomy: [
      {
        trap: '`if (cmd == "ROTATE")`',
        whatBreaks: '`cmd` nằm trên stack còn `"ROTATE"` nằm ở vùng hằng chỉ đọc, nên hai địa chỉ khác nhau và biểu thức luôn sai.',
        fix: 'Dùng `if (strcmp(cmd, "ROTATE") == 0)`.',
      },
      {
        trap: '`char *s = "hello"; s[0] = \'H\';`',
        whatBreaks: 'Chuỗi hằng nằm trong vùng nhớ chỉ đọc (rodata), nên ghi đè vào `s[0]` sẽ gây sập chương trình (`SIGSEGV`).',
        fix: 'Chép sang mảng ghi được trên stack: `char s[] = "hello";`.',
      },
    ],
    goDeeper: {
      title: 'Vì sao `a[i]` và `*(a + i)` dịch ra đúng một lệnh máy giống hệt nhau',
      paragraphs: [
        'Chuẩn C định nghĩa `a[i]` chỉ là cách viết gọn của `*(a + i)`: lấy địa chỉ gốc `a`, cộng thêm `i * sizeof(*a)` byte rồi đọc giá trị tại ô đó.',
        'Chính vì phép cộng có tính giao hoán, `a[i]` đơn thuần là phép cộng địa chỉ chứ không hề có lớp object bọc hay kiểm tra biên như Python — giúp truy cập mảng chỉ tốn đúng 1 chu kỳ CPU.',
      ],
    },
    cramSummary: [
      'Luôn truyền `int n` cùng mảng `int a[]` (`sizeof(a)` trong hàm bằng `8`).',
      'Chuỗi kết thúc bằng `\'\\0\'`; cấp phát phải là `strlen(s) + 1` byte.',
      'So sánh chuỗi dùng `strcmp(a, b) == 0`; không dùng `a == b` hay `a[-1]`.',
    ],
    quickCheck: {
      question: 'Câu lệnh nào kiểm tra đúng chuỗi `char cmd[16]` có bằng `"SUB"` hay không?',
      options: ['`if (cmd == "SUB")`', '`if (strcmp(cmd, "SUB") == 0)`', '`if (strcmp(cmd, "SUB"))`', '`if (cmd.equals("SUB"))`'],
      explanation: '`strcmp` trả về `0` khi hai chuỗi giống nhau. Viết `if (strcmp(cmd, "SUB"))` lại chỉ đúng khi chúng KHÁC nhau.',
    },
  },

  'm0b-c4': {
    title: 'Bộ nhớ Heap thủ công & Địa chỉ `&` trong `scanf`',
    whyItMatters:
      'Python tự lo đọc input, mở rộng list và dọn rác bộ nhớ. Trong C, bạn phải truyền `&x` cho `scanf`, tự xin mảng động bằng `malloc`/`calloc`, và tự giải phóng sạch sẽ bằng `free`.',
    beginnerIntro:
      'Khi kích thước mảng chỉ biết lúc chương trình đang chạy, C xin bộ nhớ từ vùng heap bằng `malloc` hoặc `calloc` và trả lại bằng `free`.',
    pythonBridge:
      '`n = int(input())` trong Python trả về giá trị và `arr = [0] * n` tự được GC dọn. Trong C, `scanf("%d", &n)` cần địa chỉ `&n`, `calloc(n, sizeof(int))` xin mảng 0 hóa trên heap, và bạn phải gọi `free(arr)` trước khi thoát.',
    walkthrough: [
      'Mỗi khi chuyển từ `input()`, list động và GC của Python sang C, hãy đi theo đúng 3 bước:',
      '1. **Truyền `&x` cho `scanf` và kiểm tra số mục đọc được**: Vì C truyền bản sao, `scanf("%d", n)` không sửa được `n`. Truyền `&n` và kiểm tra `if (scanf("%d", &n) != 1) return 1;`.',
      '2. **Nhân số phần tử với `sizeof(*arr)` trên heap**: Xin mảng theo kích thước runtime bằng `int *arr = calloc((size_t)n, sizeof(*arr));` và kiểm tra `if (!arr) return 1;`.',
      '3. **Gọi `free()` trên MỌI nhánh thoát**: Mọi `malloc`/`calloc` phải có đúng một `free(arr)` tương ứng — kể cả ở các lệnh `return` báo lỗi sớm giữa vòng lặp.',
    ],
    corePoints: [
      'Truyền `&x` cho `scanf` với biến đơn (`int`, `double`, `char`) và kiểm tra giá trị trả về.',
      'Cấp phát mảng động bằng `calloc((size_t)n, sizeof(*arr))` hoặc `malloc((size_t)n * sizeof(*arr))` và kiểm tra `NULL`.',
      'Giải phóng `free()` trên cả nhánh thành công lẫn nhánh thoát lỗi sớm.',
    ],
    hardwareNote:
      '`list.append()` của Python chạy nhanh chính vì bên dưới CPython dùng mảng C kèm `size`, `capacity` và gọi `realloc()` nhân đôi dung lượng khi đầy — đúng bài bạn sẽ tự viết ở Lab 3.',
    bugAnatomy: [
      {
        trap: '`int *a = malloc(n);` (thiếu `* sizeof(*a)`)',
        whatBreaks: 'Chỉ cấp phát `n` byte thay vì `n` số nguyên (nhỏ hơn 4 lần), gây lỗi tràn bộ nhớ heap ngay khi ghi `a[3]..a[n-1]`.',
        fix: 'Luôn nhân kích thước phần tử: `malloc((size_t)n * sizeof(*a))` hoặc dùng `calloc((size_t)n, sizeof(*a))`.',
      },
      {
        trap: 'Quên `free(arr)` ở nhánh `return` báo lỗi sớm',
        whatBreaks: 'Các test bình thường vẫn qua, nhưng test dữ liệu lỗi sẽ bị chấm rớt vì rò rỉ bộ nhớ (memory leak).',
        fix: 'Rà soát từng lệnh `return` trong mọi hàm có gọi `malloc`, `calloc` hoặc `fopen`.',
      },
    ],
    goDeeper: {
      title: 'Cách phân bổ thời gian cho Module 1–6 & cách Valgrind bắt leak',
      paragraphs: [
        'Ở Module 1 và 2, các bài cú pháp cơ bản có sẵn thanh **Lối tắt cho người biết Python** để bạn đọc nhanh phần khác biệt rồi làm câu kiểm tra.',
        'Hãy dồn 70% thời gian cho Module 3–6: pointer (`&`, `*`), ma trận động `int **`, `realloc`/`memmove`, struct, linked list `Node **` và luyện đề bấm giờ trong Phòng Thi Thử.',
        'Khi chấm bài bằng Valgrind (`valgrind --leak-check=full ./q1`), hệ thống theo dõi mọi `malloc`/`free` và yêu cầu 0 byte rò rỉ. Chạy kèm `-fsanitize=address` ngay trên terminal của C Studio sẽ bắt cùng loại lỗi đó tức thì.',
      ],
    },
    cramSummary: [
      '`scanf("%d", &x)` cần `&` và kiểm tra `== 1`.',
      'Cấp phát với `calloc((size_t)n, sizeof(*p))` hoặc `malloc((size_t)n * sizeof(*p))` và kiểm tra `NULL`.',
      'Mọi cấp phát heap đều phải có `free()` trên cả nhánh thường và nhánh lỗi.',
    ],
    quickCheck: {
      question: 'Bạn viết `int *p = malloc(10);` với ý định lưu 10 số `int` trên Linux 64-bit. Chuyện gì xảy ra?',
      options: [
        'Cấp phát an toàn đủ 10 số `int` (40 byte)',
        'Chỉ cấp 10 byte (chứa chưa tới 3 số `int`), gây tràn heap khi ghi `p[3]..p[9]`',
        'Cấp phát 10 con trỏ (80 byte)',
        'Lỗi biên dịch vì `malloc` bắt buộc có `sizeof`',
      ],
      explanation: '`malloc` tính theo số byte, không tính theo số phần tử. Cần viết `malloc(10 * sizeof(*p))` (40 byte).',
    },
  },

  'm1-c1': {
    title: 'Tiền xử lý → Biên dịch → Liên kết & File Header `.h`',
    whyItMatters:
      'Khi thi thực hành VGU, máy chấm biên dịch file `main.c` của đề cùng với file `q1.c` của bạn thông qua `q1.h`. Biết rõ giai đoạn nào đang báo lỗi (`undefined reference` hay lỗi cú pháp) giúp tiết kiệm 15–20 phút mò mẫm.',
    beginnerIntro:
      'Chạy `gcc -Wall -g main.c q1.c -o q1` đi qua 3 bước: tiền xử lý dán `#include`, trình biên dịch tạo `.o`, rồi trình liên kết ghép các `.o` thành file chạy `./q1`.',
    pythonBridge:
      'Python `import` nạp module lúc chạy. C tách riêng file khai báo (`.h`) và file cài đặt (`.c`) để `gcc` kiểm tra chặt kiểu dữ liệu trước khi chạy.',
    walkthrough: [
      'Lệnh `gcc -Wall -g main.c q1.c -o q1` chạy qua đúng ba giai đoạn nối tiếp:',
      '1. **Tiền xử lý (`gcc -E`)**: Xử lý mọi dòng `#` — dán thẳng nội dung `q1.h` vào cả hai file `.c` và thay thế macro `#define` thành file `.i`.',
      '2. **Biên dịch (`gcc -c`)**: Dịch riêng `main.c` → `main.o` và `q1.c` → `q1.o`. Lúc dịch `main.c`, `gcc` tin vào prototype trong `q1.h` và đánh dấu `matrix_new` là hàm ngoài (`U`).',
      '3. **Liên kết (`gcc main.o q1.o -o q1`)**: Ghép mọi file `.o` và thư viện chuẩn thành `./q1`. Quên liệt kê `q1.c` sẽ gây lỗi linker `undefined reference to matrix_new`.',
    ],
    corePoints: [
      'File header (`.h`) chỉ chứa prototype, định nghĩa `struct` và `#define` — không viết thân hàm thường trong `.h`.',
      'Dùng header guard (`#ifndef Q1_H` / `#define Q1_H` / `#endif`) để tránh lỗi định nghĩa trùng khi include nhiều lần.',
      'Khi thi, chỉ `q1.c` được chấm; không bao giờ để dư hàm `main()` bên trong `q1.c`.',
    ],
    hardwareNote:
      'Mỗi file `.o` chứa mã máy thật cùng bảng ký hiệu (symbol table) ghi rõ hàm nó định nghĩa (`T`) và hàm nó cần đi mượn (`U`). `undefined reference` là lỗi ở bước Linker, không phải lỗi cú pháp.',
    bugAnatomy: [
      {
        trap: 'Để sót một hàm `main()` thử nghiệm trong `q1.c`',
        whatBreaks: 'Khi chấm ghép với `main.c` của đề, Linker báo lỗi `multiple definition of \'main\'` và bài bị 0 điểm.',
        fix: 'Chỉ giữ `main()` trong `main.c`. Luôn thử biên dịch ghép: `gcc -Wall -g main.c q1.c -o q1`.',
      },
      {
        trap: 'Thiếu header guard (`#ifndef ... #define ... #endif`)',
        whatBreaks: 'Include cùng một header hai lần làm `gcc` báo `redefinition of struct`.',
        fix: 'Bọc mọi file `.h` bằng cặp `#ifndef NAME_H` ... `#endif`.',
      },
    ],
    goDeeper: {
      title: 'Tự kiểm tra `.i`, `.s`, `.o` và thư viện tĩnh `.a` ngay trên terminal',
      paragraphs: [
        'Chạy `gcc -c q1.c` tạo ra file object `q1.o`, rồi gõ `nm q1.o` để xem bảng ký hiệu: `T` là hàm do file cung cấp, `U` là hàm cần linker đi tìm (`malloc`, `printf`).',
        'Bạn có thể đóng gói nhiều file `.o` thành thư viện tĩnh bằng `ar rcs libq1.a q1.o` rồi liên kết vào chương trình — đó chính là cách thư viện toán `-lm` (`libm.a`) vận hành.',
        'Đặt từ khóa `static` trước các hàm phụ nội bộ trong `q1.c` giúp ẩn tên hàm khỏi các file khác, không bao giờ đụng tên với `main.c` của giám khảo.',
      ],
    },
    cramSummary: [
      '3 bước: Tiền xử lý (`-E`) → Biên dịch (`-c`) → Liên kết (`-o`).',
      '`undefined reference` = thiếu file `.c` hoặc `-lm`; `multiple definition` = trùng `main()` hoặc đặt thân hàm trong `.h`.',
      'Đặt `static` cho mọi hàm phụ tự thêm trong `q1.c`.',
    ],
    quickCheck: {
      question: 'Bạn gõ `gcc main.c -o q1` (quên `q1.c`) và nhận lỗi `undefined reference to matrix_new`. Giai đoạn nào bị lỗi?',
      options: ['Tiền xử lý (Preprocessor)', 'Biên dịch cú pháp (Compiler)', 'Liên kết (Linker)', 'Trình nạp chạy (Runtime)'],
      explanation: 'Compiler đã thấy khai báo `matrix_new` trong `q1.h` nên dịch `main.c` thành công; Linker thất bại vì không có file `.o` nào chứa thân hàm đó.',
    },
  },

  'm1-c2': {
    title: 'Kiểu số nguyên, `sizeof`, Bù hai & Tràn số',
    whyItMatters:
      'Mọi con số trong C nằm trong thanh ghi kích thước cố định. Nếu giai thừa, tổng hay chỉ số vượt trần, C không báo lỗi mà âm thầm lật sang số âm hoặc lặp vô hạn.',
    beginnerIntro:
      'Mỗi kiểu số C chiếm số byte cố định (`char`=1, `short`=2, `int`=4, `long`=8 trên Linux 64-bit). Vượt giới hạn là tràn số.',
    pythonBridge:
      'Số nguyên Python tự phình to vô hạn. `int` trong C dừng ở `2,147,483,647`, nên `15!` bị tràn nếu không chuyển sang `long`.',
    walkthrough: [
      'Trên Linux 64-bit (môi trường thi VGU), nhớ bảng kích thước: `char` = 1B, `short` = 2B, `int` = 4B (`-2.14e9 .. +2.14e9`), `long` = 8B (`~9.2e18`), `double` = 8B và mọi con trỏ đều 8B.',
      'Số có dấu dùng biểu diễn **Bù hai (Two\'s Complement)**: bit trái nhất mang trọng số âm (`-128` với 8-bit, `-2^31` với 32-bit). Cộng thêm `1` vào `127` (`01111111`) sẽ lật thành `10000000`, tức `-128`.',
      'Số không dấu (`unsigned int`, `size_t`) không có bit dấu, nên `0u - 1u` quay vòng lên số lớn nhất (`SIZE_MAX`). Đừng bao giờ đếm lùi bằng `for (size_t i = n - 1; i >= 0; i--)`.',
    ],
    corePoints: [
      'Linux 64-bit: `char`=1B, `short`=2B, `int`=4B, `long`=8B, `double`=8B, mọi pointer=8B.',
      'Dùng `lo + (hi - lo) / 2` thay vì `(lo + hi) / 2` để tính trung điểm không bị tràn.',
      'Tràn số có dấu là Undefined Behavior; tràn số không dấu quay vòng theo modulo 2^N.',
    ],
    hardwareNote:
      'Bộ ALU trên CPU cộng trực tiếp trên thanh ghi 32/64-bit. Khi `0x7FFFFFFF + 1` lật bit dấu thành `0x80000000`, mẫu bit đó biến thành `-2147483648`. Hãy dùng `i <= n / i` thay cho `i * i <= n`.',
    bugAnatomy: [
      {
        trap: '`for (size_t i = n - 1; i >= 0; i--)`',
        whatBreaks: 'Khi `i == 0`, phép `i--` quay vòng lên `18446744073709551615`, nên `i >= 0` luôn đúng và lặp vô tận.',
        fix: 'Dùng `int` có dấu (`for (int i = n - 1; i >= 0; i--)`) hoặc `for (size_t i = n; i-- > 0; )`.',
      },
      {
        trap: '`int idx = -1; if (idx < strlen(s))`',
        whatBreaks: 'C ép `-1` sang `size_t` không dấu thành `SIZE_MAX`, khiến `-1 < 5` trả về sai.',
        fix: 'Kiểm tra `idx >= 0 && (size_t)idx < strlen(s)`.',
      },
    ],
    goDeeper: {
      title: 'Vì sao `-INT_MIN` bị tràn trong biểu diễn Bù hai',
      paragraphs: [
        'Kiểu `int` 32-bit có `2,147,483,648` số âm nhưng chỉ có `2,147,483,647` số dương vì số `0` chiếm mất một tổ hợp bit dương. Do đó không tồn tại số `+2,147,483,648` trong `int`.',
        'Khi đổi dấu bằng quy tắc đảo bit cộng 1 (`~x + 1`), `INT_MIN` (`1000...0000`) quay ngược về chính nó! Vì vậy `-INT_MIN` và `abs(INT_MIN)` là Undefined Behavior.',
        'Khi cần lấy trị tuyệt đối an toàn với mọi `int`, ép sang `long` trước: `long mag = (x < 0) ? -(long)x : (long)x;`.',
      ],
    },
    cramSummary: [
      'Kích thước Linux 64-bit: `char`=1B, `short`=2B, `int`=4B, `long`=8B, `double`=8B, pointer=8B.',
      'Trung điểm an toàn: `lo + (hi - lo) / 2`. Kiểm tra bình phương: `i <= n / i`.',
      'Không đếm ngược về `>= 0` bằng biến không dấu `size_t` / `unsigned`.',
    ],
    quickCheck: {
      question: 'Vì sao vòng lặp `for (unsigned int i = 3; i >= 0; i--)` bị chạy vô hạn?',
      options: [
        'C cấm giảm biến không dấu',
        'Khi `i` bằng 0, `i--` quay vòng thành `UINT_MAX`, vẫn thỏa `>= 0`',
        'Trình biên dịch xóa mất điều kiện dừng',
        'Biến không dấu không dùng được trong `for`',
      ],
      explanation: 'Số không dấu không bao giờ âm — `0u - 1u` quay vòng thành `4294967295u`, nên `i >= 0` mãi mãi đúng.',
    },
  },

  'm1-c3': {
    title: 'Mã ASCII của `char`, Chia nguyên & Ép kiểu tường minh',
    whyItMatters:
      'Mọi ký tự `char` trong C bản chất chỉ là một số nguyên 1 byte (`\'0\'` = 48, `\'A\'` = 65, `\'a\'` = 97), giúp viết chuyển đổi chữ số và chữ hoa/thường rất gọn.',
    beginnerIntro:
      'Chữ số `\'0\'..\'9\'` và chữ cái `\'a\'..\'z\'` nằm liên tiếp nhau trong bảng ASCII, nên có thể cộng trừ trực tiếp trên `char`.',
    pythonBridge:
      'C không cần `ord()` để đổi ký tự ra số (`\'7\' - \'0\' == 7`), nhưng cần ép kiểu `(double)` trước dấu `/` để tránh mất phần lẻ.',
    walkthrough: [
      'Các chữ số `\'0\'` đến `\'9\'` nằm liền kề nhau (`48..57`). Lấy `c - \'0\'` sẽ đổi ký tự chữ số thành giá trị số nguyên (`\'7\' - \'0\' == 7`).',
      'Chữ hoa (`\'A\'..\'Z\'`) và chữ thường (`\'a\'..\'z\'`) cũng nằm liên tiếp. Đổi chữ thường sang chữ hoa bằng `c - \'a\' + \'A\'` thay vì nhớ mẹo số `32`.',
      'Về phép toán: `7 / 2` cho `3`, `-7 / 2` cho `-3`, `-12 % 10` cho `-2`. Muốn tính trung bình số thực, ép kiểu một vế trước khi chia: `(double)sum / n`.',
    ],
    corePoints: [
      'Ngoặc đơn `\'A\'` là số nguyên 1 byte (`65`); ngoặc kép `"A"` là chuỗi 2 byte `{\'A\', \'\\0\'}`.',
      'Đổi chữ số: `c - \'0\'`; đổi chữ thường sang hoa: `c - \'a\' + \'A\'`.',
      'Chia số thực: `(double)sum / n`; chia dư vòng: `((k % n) + n) % n`.',
    ],
    hardwareNote:
      'Bộ nhớ máy tính chỉ lưu số nhị phân — bảng ASCII chỉ là quy ước hiển thị byte `65` thành chữ `A`.',
    bugAnatomy: [
      {
        trap: 'Nhầm ký tự `\'0\'` (mã 48) với số `0` (byte kết thúc chuỗi `\'\\0\'`)',
        whatBreaks: 'Viết `if (c == 0)` là đang kiểm tra hết chuỗi chứ không phải kiểm tra chữ số không.',
        fix: 'Dùng `\'0\'` cho ký tự số không và `\'\\0\'` cho byte kết thúc chuỗi.',
      },
      {
        trap: '`double avg = (double)(sum / n);`',
        whatBreaks: 'Ngoặc tròn ép chia nguyên xong trước (`5 / 2 = 2`) rồi mới đổi `2` thành `2.0`.',
        fix: 'Ép kiểu một toán hạng trước dấu chia: `double avg = (double)sum / n;`.',
      },
    ],
    goDeeper: {
      title: 'Vì sao các hàm `<ctype.h>` cần ép `(unsigned char)c`',
      paragraphs: [
        'Các hàm như `isdigit(c)` hay `tolower(c)` tra bảng nội bộ theo chỉ số `0..255` hoặc `EOF (-1)`. Trên Linux x86-64, kiểu `char` mặc định có dấu (`-128..127`), nên ký tự UTF-8 có thể mang giá trị âm và truy cập ra ngoài bảng tra!',
        'Gọi `isdigit((unsigned char)c)` luôn an toàn tuyệt đối đúng chuẩn `man 3`. Với chữ số ASCII thuần, viết `\'0\' <= c && c <= \'9\'` cũng hoàn toàn an toàn.',
      ],
    },
    cramSummary: [
      '`\'A\'` là 1 byte (`65`); `"A"` là 2 byte `{\'A\', \'\\0\'}`.',
      'Chữ số → số: `c - \'0\'`; thường → hoa: `c - \'a\' + \'A\'`.',
      'Chia thực: `(double)sum / n`; quấn `%` âm: `((k % n) + n) % n`.',
    ],
    quickCheck: {
      question: 'Biểu thức `\'5\' - \'0\'` và `(double)(5 / 2)` lần lượt cho kết quả nào?',
      options: ['`5` và `2.5`', '`5` và `2.0`', '`53` và `2.5`', '`53` và `2.0`'],
      explanation: '`\'5\' - \'0\'` bằng `53 - 48 = 5`, còn `(double)(5 / 2)` chia nguyên trước ra `2` rồi mới chuyển thành `2.0`.',
    },
  },

  'm1-c4': {
    title: 'Luồng điều khiển: `switch` rơi xuống, `break`, `continue` & Ngắn mạch `&&`',
    whyItMatters:
      'Hai lỗi điều khiển nhỏ dễ làm chương trình thi sập ngay lập tức: quên `break;` trong `switch` chạy tràn sang nhánh dưới, và viết ngược thứ tự `p != NULL && *p > 0` làm đọc con trỏ rỗng trước khi kiểm tra.',
    beginnerIntro:
      '`switch` nhảy thẳng tới `case` khớp rồi chạy xuyên xuống cho tới khi gặp `break;` hoặc `return;`. Toán tử `&&` dừng ngay nếu vế trái đã sai.',
    pythonBridge:
      'Khác với `match/case` của Python, `switch` trong C tự rơi xuyên qua các `case` kế tiếp nếu không có `break;`.',
    walkthrough: [
      'Khi `switch (m)` khớp một nhãn `case`, chương trình chạy thẳng xuống dưới qua các nhánh tiếp theo cho đến khi gặp `break;` hoặc `return;`. Bạn có thể tận dụng để gom các tháng 30 ngày: `case 4: case 6: case 9: case 11: return 30;`.',
      'Toán tử `&&` và `||` đánh giá **từ trái sang phải** và dừng ngắn mạch ngay khi biết kết quả. Trong `if (p != NULL && p->val > 0)`, nếu `p` bằng `NULL`, C sẽ không bao giờ chạm vào `p->val`.',
      'Trong vòng lặp lồng nhau, `break` chỉ thoát vòng lặp gần nhất chứa nó; `continue` nhảy ngay sang vòng lặp kế tiếp.',
    ],
    corePoints: [
      '`switch` chạy xuyên xuống cho tới khi gặp `break;` hoặc `return;`.',
      'Luôn đặt điều kiện bảo vệ (`p != NULL`, `i < n`) ở **bên trái** dấu `&&`.',
      '`break` chỉ thoát một tầng vòng lặp hoặc `switch` trong cùng.',
    ],
    hardwareNote:
      'Trình biên dịch thường chuyển `switch` liên tục thành một bảng nhảy (jump table) trong bộ nhớ nên rẽ nhánh chỉ mất `O(1)`.',
    bugAnatomy: [
      {
        trap: '`if (*p > 0 && p != NULL)` (đặt bảo vệ sang bên phải)',
        whatBreaks: 'C tính `*p` trước khi kiểm tra `p != NULL`, gây sập `SIGSEGV` ngay khi `p` là `NULL`.',
        fix: 'Luôn đặt kiểm tra `NULL` và biên mảng sang bên trái: `if (p != NULL && *p > 0)` và `if (i < n && a[i] == key)`.',
      },
    ],
    goDeeper: {
      title: 'Quy tắc đặt vế bảo vệ bên trái cho cả pointer, mảng và phép chia',
      paragraphs: [
        'C bảo đảm `&&` là điểm tuần tự: vế trái luôn xong hẳn trước khi vế phải được chạm tới. Nhờ đó một nguyên tắc duy nhất bảo vệ cả ba bẫy thi hay gặp:',
        '1. Pointer: `if (p != NULL && p->next != NULL && p->next->val == key)`. 2. Mảng: `while (i < n && a[i] != key)` (đảo ngược sẽ đọc lố `a[n]` ở lượt cuối). 3. Chia cho 0: `if (n > 0 && sum / n >= 50)`.',
      ],
    },
    cramSummary: [
      '`switch` rơi xuyên nhánh đến khi gặp `break;` hoặc `return;`.',
      'Đặt `p != NULL`, `i < n`, `n > 0` ở vế TRÁI của `&&`.',
      '`break` chỉ thoát vòng lặp gần nhất.',
    ],
    quickCheck: {
      question: 'Biểu thức nào an toàn khi `p` có thể bằng `NULL`?',
      options: ['`if (*p > 0 && p != NULL)`', '`if (p != NULL && *p > 0)`', '`if (p != NULL || *p > 0)`', '`if (*p != 0)`'],
      explanation: 'Nhờ ngắn mạch từ trái sang phải, khi `p == NULL`, vế trái của `p != NULL && *p > 0` sai nên `*p` không bao giờ chạy.',
    },
  },

  'm1-c5': {
    title: 'Hàm, Khung ngăn xếp (Call Stack) & Đệ quy vs Vòng lặp',
    whyItMatters:
      'Hiểu Call Stack giải thích đồng thời hai chuyện: vì sao `swap(int a, int b)` không đổi được biến trong `main`, và vì sao `fib_recursive(80)` treo máy còn `fib_loop(80)` chạy trong tích tắc.',
    beginnerIntro:
      'Mỗi lần gọi hàm sẽ xếp thêm một khung (stack frame) lên Call Stack chứa tham số, biến cục bộ và địa chỉ quay về; gặp `return` thì gỡ khung đó xuống.',
    pythonBridge:
      'Python đếm độ sâu đệ quy và báo `RecursionError` êm ái. C dùng stack phần cứng ~8 MB nên đệ quy quá sâu sẽ sập thẳng `SIGSEGV`.',
    walkthrough: [
      'Mỗi lời gọi hàm đẩy một **stack frame** mới lên Call Stack. Khi hàm `return`, khung đó bị rút ra và các ô biến cục bộ biến mất.',
      'Hàm đệ quy gọi lại chính nó với đầu vào nhỏ hơn cho đến khi chạm **điều kiện dừng (base case)**.',
      'Chú ý độ phức tạp: `fact(n)` gọi tuyến tính `n` lần, còn `fib_recursive(n)` tách nhánh đôi liên tục tốn `O(2^n)`. Chuyển sang vòng lặp giảm xuống `O(n)` thời gian và `O(1)` bộ nhớ stack.',
    ],
    corePoints: [
      'Mỗi lời gọi hàm tạo một stack frame riêng và thu hồi khi `return`.',
      'Đệ quy bắt buộc có base case rõ ràng và luôn tiến dần về base case.',
      'Ưu tiên vòng lặp thay cho đệ quy rẽ nhánh lặp lại (`fib_loop(80)`).',
    ],
    hardwareNote:
      'Trên Linux, giới hạn stack mặc định khoảng 8 MB. Mỗi frame tốn 16–48 byte, nên đệ quy sâu vài trăm nghìn tầng sẽ tràn stack và crash.',
    bugAnatomy: [
      {
        trap: 'Gọi `fib_recursive(50)` hoặc `fib_recursive(80)`',
        whatBreaks: 'Tính lặp đi lặp lại cùng một nhánh con hàng tỷ lần (`O(2^n)`), vượt xa giới hạn 1 giây của bài thi.',
        fix: 'Dùng vòng lặp với hai biến `a = 0, b = 1` (`O(n)` thời gian, `O(1)` RAM).',
      },
      {
        trap: 'Quên base case hoặc gọi `fact(-1)` khi chỉ chặn `n == 0`',
        whatBreaks: 'Không bao giờ chạm `0` nên tràn Call Stack (`SIGSEGV`).',
        fix: 'Chặn an toàn bằng `if (n <= 1) return 1;`.',
      },
    ],
    goDeeper: {
      title: 'Khung stack, đệ quy đuôi và `gcd(a, b)` an toàn với số âm',
      paragraphs: [
        'Mỗi lần gọi đệ quy chiếm ít nhất 16–48 byte trên stack (địa chỉ trả về, thanh ghi lưu, căn lề 16 byte). Khi chấm thi chạy với `-g -O0`, trình biên dịch không tự khử đệ quy đuôi, nên với đầu vào sâu hãy viết bằng vòng lặp.',
        'Với thuật toán Euclid `gcd(a, b)`, nhớ đổi `a`, `b` sang `long` không âm trước khi lấy `%` để tránh dấu âm của `%` và tránh tràn `-INT_MIN`.',
      ],
    },
    cramSummary: [
      'Mỗi lời gọi hàm đẩy 1 stack frame; `return` gỡ frame đó ra.',
      'Tham số thường truyền theo giá trị (bản sao).',
      'Tránh đệ quy rẽ nhánh lặp (`fib`); ưu tiên vòng lặp `O(n)`.',
    ],
    quickCheck: {
      question: 'Vì sao `fib_loop(80)` chạy dưới 1 mili-giây còn `fib_recursive(80)` gần như không bao giờ chạy xong?',
      options: [
        'Hàm đệ quy không dùng được kiểu `long`',
        '`fib_recursive` tính trùng các bài toán con theo cấp số mũ `O(2^n)`, còn `fib_loop` chỉ mất `O(n)`',
        '`gcc` cấm gọi đệ quy quá 20 lần',
        'Vòng lặp chạy trên GPU',
      ],
      explanation: 'Đệ quy ngây thơ tính lại cùng một giá trị hàng tỷ lần (`O(2^n)`), còn vòng lặp chỉ đi đúng 80 bước (`O(n)`).',
    },
  },

  'm2-c1': {
    title: 'Mảng 1D, Rã thành Pointer & Bẫy lệch 1 bước',
    whyItMatters:
      'Hai lỗi mảng xuất hiện ở hầu hết bài làm mới học: gọi `sizeof(a)` bên trong hàm (chỉ ra `8` thay vì độ dài mảng) và truy cập quá `a[n - 1]`.',
    beginnerIntro:
      'Mảng `int a[5]` đặt 5 số nguyên liên tiếp trong 20 byte RAM. Truy cập `a[i]` nhảy thẳng tới `base + i * 4` mà không kiểm tra vượt biên.',
    pythonBridge:
      'List Python tự biết `len(a)` và báo `IndexError`. Mảng C truyền vào hàm bị rã thành `int *`, nên bạn phải truyền thêm `int n`.',
    walkthrough: [
      'Khai báo `int a[5] = {10, 20, 30, 40, 50};` xếp 5 số `int` liền nhau trên 20 byte RAM. Đọc `a[i]` nhảy thẳng tới `base + i * 4` không hề kiểm tra biên.',
      'Trong hàm khai báo `nums[5]`, `sizeof(nums)` là `20`. Nhưng khi truyền vào `void inspect(int a[], int n)`, `a` bị rã thành pointer `int *` nên `sizeof(a)` chỉ còn `8`. Luôn truyền `int n` đi kèm.',
      'Khi tìm max/min, đừng khởi tạo `mx = 0`. Với mảng toàn số âm `{-9, -4, -12}`, `mx = 0` trả về `0` sai hoàn toàn. Hãy khởi tạo `int mx = a[0];` (sau khi chắc `n > 0`).',
    ],
    corePoints: [
      '`a[i]` tương đương `*(a + i)` và không tự kiểm tra biên.',
      'Mảng truyền vào hàm bị rã thành `T *` (`sizeof(a) == 8`); luôn truyền thêm `int n`.',
      'Khởi tạo `min`/`max` bằng `a[0]`; đảo ngược mảng tại chỗ dừng tại `i < n / 2`.',
    ],
    hardwareNote:
      'Vì các phần tử mảng nằm sát nhau liên tục trong RAM, duyệt tuần tự `i = 0..n-1` tận dụng tối đa bộ nhớ đệm L1 cache của CPU.',
    bugAnatomy: [
      {
        trap: '`int mx = 0;` trước khi tìm giá trị lớn nhất',
        whatBreaks: 'Với mảng toàn số âm `{-10, -3, -7}`, số `0` lớn hơn mọi phần tử nên hàm trả sai `0`.',
        fix: 'Khởi tạo `int mx = a[0];` và bắt đầu vòng lặp từ `i = 1`.',
      },
      {
        trap: 'Dùng `sizeof(a) / sizeof(a[0])` bên trong `void f(int a[])`',
        whatBreaks: '`a` đã rã thành `int *` (8 byte), nên `8 / 4` luôn trả về `2` bất kể mảng dài bao nhiêu.',
        fix: 'Truyền tham số độ dài `int n` riêng vào hàm.',
      },
    ],
    goDeeper: {
      title: 'Dùng `const int a[]` để nhờ `gcc` bảo vệ dữ liệu khỏi sửa nhầm',
      paragraphs: [
        'Viết `int sum(const int a[], int n)` báo cho cả người đọc lẫn `gcc` biết hàm chỉ đọc chứ không sửa mảng `a`. Nếu lỡ gõ `a[i] = 0` thay vì `a[i] == 0`, trình biên dịch chặn ngay lúc biên dịch.',
        'Cách đọc khai báo `const` với pointer từ phải sang trái: `const int *p` là pointer đổi chỗ được nhưng không sửa được `*p`; `int * const p` là pointer cố định địa chỉ nhưng sửa được `*p`.',
      ],
    },
    cramSummary: [
      '`a[i]` là `*(a + i)`, không có kiểm tra biên.',
      'Trong hàm, `sizeof(a)` là `8` — luôn truyền `int n`.',
      'Khởi tạo `max = a[0]`; đảo mảng chỉ chạy đến `i < n / 2`.',
    ],
    quickCheck: {
      question: 'Bên trong hàm `void f(int a[])` trên Linux 64-bit, `sizeof(a)` trả về bao nhiêu khi gọi với `int nums[100]`?',
      options: ['`400`', '`100`', '`8` (kích thước của pointer `int *`)', '`4`'],
      explanation: 'Tham số mảng luôn rã thành pointer (`int *`), mà mọi pointer trên Linux 64-bit đều chiếm `8` byte.',
    },
  },

  'm2-c2': {
    title: 'Mảng 2D lưu theo hàng (Row-Major) & Tốc độ Cache',
    whyItMatters:
      'RAM chỉ là một dải 1 chiều phẳng, không phải lưới 2 chiều. Hiểu công thức `offset = r * COLS + c` giải thích vì sao C bắt ghi rõ `COLS` trong `int m[][COLS]` và vì sao duyệt theo hàng chạy nhanh gấp nhiều lần.',
    beginnerIntro:
      'Khai báo `int m[3][4]` xếp hàng 0 (4 số), rồi hàng 1 (4 số), rồi hàng 2 (4 số) liên tiếp nhau thành 12 số `int` phẳng.',
    pythonBridge:
      'List lồng nhau của Python (`[[0]*4 for _ in range(3)]`) giống ma trận động `int **` của C hơn là mảng phẳng `int m[3][4]`.',
    walkthrough: [
      'Với `int m[3][4]`, ô `m[r][c]` nằm tại chỉ số phẳng `r * 4 + c`.',
      'Trong `void f(int m[][4], int rows)`, trình biên dịch bắt buộc cần biết số cột (`4`) để tính bước nhảy `r * 4 + c`, nên dấu ngoặc thứ hai không được bỏ trống.',
      'Luôn nháp trên ma trận hình chữ nhật (`2×3` hoặc `3×4`): xoay `3×4` theo chiều kim đồng hồ 90° tạo ra ma trận `4×3`, đưa ô `(r, c)` sang `(c, rows - 1 - r)`.',
    ],
    corePoints: [
      'Công thức lưu theo hàng (row-major): `index = r * COLS + c`.',
      '`axis = 0` gom theo từng cột (kết quả dài `COLS`); `axis = 1` gom theo từng hàng (kết quả dài `ROWS`).',
      'Luôn kiểm tra công thức trên ma trận hình chữ nhật (`2×3`) để tránh nhầm `rows` với `cols`.',
    ],
    hardwareNote:
      'CPU nạp từng dòng cache 64 byte (16 số `int` kề nhau). Duyệt theo hàng tận dụng trúng cache 15/16 lần, còn duyệt theo cột nhảy cóc từng hàng gây trượt cache liên tục.',
    bugAnatomy: [
      {
        trap: 'Quên đặt `C[i][j] = 0` trước khi cộng `C[i][j] += A[i][k] * B[k][j]`',
        whatBreaks: 'Cộng dồn lên dữ liệu rác có sẵn trong mảng `C`.',
        fix: 'Tính vào biến `int acc = 0;` cho từng ô `(i, j)` rồi gán `C[i][j] = acc;`.',
      },
      {
        trap: 'Dùng nhầm `rows` và `cols` cũ sau khi xoay 90°',
        whatBreaks: 'Qua hết test mẫu ma trận vuông `3×3` nhưng crash trên test ẩn hình chữ nhật `3×4`.',
        fix: 'Kiểm tra trên ví dụ `2×3`: `out_rows = m->cols`, `out_cols = m->rows`.',
      },
    ],
    goDeeper: {
      title: 'Dòng cache 64 byte: vì sao duyệt theo hàng thắng duyệt theo cột 5–10 lần ở cỡ `1000×1000`',
      paragraphs: [
        'Mỗi lần đọc RAM, CPU kéo hẳn một cache line 64 byte (16 số `int` liền nhau) vào L1 cache (~1 ns so với ~90 ns từ RAM chính).',
        'Khi vòng trong chạy theo cột (`m[r][c]` tăng `c`), 15 lần đọc sau trúng ngay L1 cache. Khi chạy theo hàng (`m[r][c]` tăng `r`), mỗi bước nhảy 4.000 byte (ở cỡ 1000 cột) làm trượt cache mọi lượt đọc.',
        'Trong nhân ma trận, đổi thứ tự vòng lặp thành `i → k → j` giúp cả `B[k][j]` và `C[i][j]` đều truy cập liên tục từng 4 byte, tăng tốc rõ rệt.',
      ],
    },
    cramSummary: [
      'Chỉ số phẳng: `r * COLS + c`.',
      '`axis = 0` theo cột, `axis = 1` theo hàng.',
      'Kiểm tra ma trận chữ nhật `2×3` và duyệt hàng trước cột sau.',
    ],
    quickCheck: {
      question: 'Trong `int m[3][4]`, phần tử `m[2][1]` nằm ở vị trí thứ mấy (tính từ 0) trong vùng nhớ phẳng?',
      options: ['`6`', '`7`', '`9` (`2 * 4 + 1`)', '`10`'],
      explanation: 'Mỗi hàng có `COLS = 4` phần tử, nên `m[2][1]` bỏ qua 2 hàng đầy (`8`) cộng thêm `1` = vị trí `9`.',
    },
  },

  'm2-c3': {
    title: 'Chuỗi C, Ký tự kết thúc `\'\\0\'` & Thư viện `<string.h>`',
    whyItMatters:
      'Quên ký tự `\'\\0\'` hoặc chỉ cấp `malloc(strlen(s))` thiếu `+ 1` là nguyên nhân hàng đầu gây tràn bộ nhớ và sập bài thi C.',
    beginnerIntro:
      'Chuỗi C là mảng `char` kết thúc bởi byte `\'\\0\'`. Chuỗi `"hello"` có `strlen == 5` nhưng cần **6 byte** để chứa cả `\'\\0\'`.',
    pythonBridge:
      'Python lưu độ dài sẵn trong `str` và tạo chuỗi mới mỗi lần sửa. Chuỗi C quét tìm `\'\\0\'` và sửa trực tiếp trên mảng.',
    walkthrough: [
      'Mọi chuỗi C hợp lệ phải có byte `\'\\0\'` chốt đuôi. Nếu mất `\'\\0\'`, `printf("%s")` và `strlen` sẽ đọc tràn sang các biến kế bên trên stack hoặc heap.',
      'Dùng `strcmp(a, b) == 0` để so sánh, `strlen(s)` để lấy độ dài, và `snprintf(dst, sizeof(dst), "%s", src)` để sao chép có giới hạn an toàn.',
      'Cẩn thận với `strncpy(dst, src, n)`: nếu `src` dài từ `n` ký tự trở lên, `strncpy` **không** tự thêm `\'\\0\'` ở cuối! Phải tự gán `dst[n - 1] = \'\\0\';` hoặc dùng `snprintf`.',
    ],
    corePoints: [
      'Mọi chuỗi C cần `strlen(s) + 1` byte để chứa ký tự `\'\\0\'`.',
      'So sánh bằng `strcmp(a, b) == 0`; sao chép giới hạn an toàn bằng `snprintf`.',
      'Không gọi `strlen(s)` lặp lại trong điều kiện vòng `for`.',
    ],
    hardwareNote:
      'Chuỗi hằng `"abc"` nằm trong vùng nhớ chỉ đọc (`.rodata`), còn `char s[] = "abc";` tạo bản sao sửa được trên stack.',
    bugAnatomy: [
      {
        trap: '`char *copy = malloc(strlen(s)); strcpy(copy, s);`',
        whatBreaks: 'Ghi đè `\'\\0\'` vượt quá 1 byte khỏi vùng heap vừa xin, bị AddressSanitizer bắt lỗi ngay.',
        fix: 'Luôn cấp phát `strlen(s) + 1` byte.',
      },
      {
        trap: '`for (int i = 0; i < (int)strlen(s); i++)` trên chuỗi 100.000 ký tự',
        whatBreaks: 'Gọi `strlen(s)` 100.000 lần làm độ phức tạp phình thành `O(n²)` và quá giờ (TLE).',
        fix: 'Kiểm tra `s[i] != \'\\0\'` hoặc lưu `size_t len = strlen(s);` một lần trước vòng lặp.',
      },
    ],
    goDeeper: {
      title: 'Vì sao `strcmp` trả về `< 0`, `0`, `> 0` (chứ không chỉ `-1` / `+1`)',
      paragraphs: [
        '`strcmp` trừ cặp byte không dấu đầu tiên khác nhau, nên `strcmp("a", "d")` có thể trả về `-3` thay vì `-1`. Do đó đừng bao giờ so sánh `strcmp(a, b) == -1`; hãy luôn so với `0` (`< 0`, `== 0`, `> 0`).',
        'Tương tự, gọi `strcat` liên tục trong vòng lặp khiến mỗi lần nối phải quét lại từ đầu chuỗi (`O(n²)`). Giữ con trỏ độ dài hiện tại `pos` và ghi bằng `snprintf(buf + pos, cap - pos, ...)` giữ tốc độ ở `O(n)`.',
      ],
    },
    cramSummary: [
      'Cấp phát chuỗi luôn là `strlen(s) + 1` byte.',
      'So sánh bằng `strcmp(a, b) == 0`; chép an toàn bằng `snprintf`.',
      'Tránh gọi `strlen(s)` trong điều kiện lặp.',
    ],
    quickCheck: {
      question: 'Cần cấp phát tối thiểu bao nhiêu byte trên heap để chứa bản sao của chuỗi `s` có `strlen(s) == 12`?',
      options: ['`12` byte', '`13` byte (gồm cả `\'\\0\'`)', '`16` byte', '`24` byte'],
      explanation: 'Luôn cộng thêm 1 byte cho ký tự kết thúc chuỗi `\'\\0\'`: `12 + 1 = 13` byte.',
    },
  },

  'm2-c4': {
    title: 'Gỡ lỗi nhanh: `-Wall`, `#ifdef DEBUG`, ASan & `gdb`',
    whyItMatters:
      'Ngồi nhìn chằm chằm vào 80 dòng code C rất tốn giờ thi. Ba công cụ gọn nhẹ (`-Wall -Wextra`, log qua `stderr`, và ASan/`gdb`) giúp tìm hầu hết lỗi chỉ trong 1–2 phút.',
    beginnerIntro:
      'Bật `-Wall -Wextra -g` để `gcc` chỉ lỗi ngay khi biên dịch; đặt lệnh in gỡ lỗi trong `#ifdef DEBUG` ghi ra `stderr`; dùng `-fsanitize=address` hoặc `gdb` để tìm dòng bị crash.',
    pythonBridge:
      'Python luôn in traceback chỉ đúng dòng lỗi. C chạy thẳng mã máy nên bạn cần tự bật `-g` và `-fsanitize=address` lúc kiểm thử.',
    walkthrough: [
      'Luôn biên dịch với `gcc -Wall -Wextra -g` và sửa sạch mọi dòng cảnh báo (biến chưa khởi tạo, gõ nhầm `if (x = 5)`, sai `%d`/`%ld`, thiếu `return`).',
      'Tuyệt đối không để sót `printf` gỡ lỗi ra `stdout` vì hệ thống chấm dùng `diff` so sánh `stdout`. Hãy đưa log tạm vào `fprintf(stderr, ...)` bọc trong `#ifdef DEBUG`.',
      'Khi gặp `Segmentation fault`, biên dịch thêm `-fsanitize=address` (hoặc mở `gdb` gõ `bt`) để lấy chính xác tên file và số dòng gây sập.',
    ],
    corePoints: [
      'Biên dịch với `-Wall -Wextra -g` và đọc kỹ mọi cảnh báo.',
      'In log gỡ lỗi sang `stderr` trong `#ifdef DEBUG`, tuyệt đối không trộn vào `stdout`.',
      'Dùng `-fsanitize=address` hoặc `gdb` (`bt`, `print`) để định vị crash tức thì.',
    ],
    hardwareNote:
      '`stdout` và `stderr` là hai luồng độc lập của hệ điều hành (fd 1 và fd 2), nên `diff` kiểm tra `stdout` không bị ảnh hưởng bởi `stderr` — nhưng vẫn nên tắt `-DDEBUG` trước khi nộp.',
    bugAnatomy: [
      {
        trap: 'Bỏ qua cảnh báo `-Wall`: `format \'%d\' expects \'int\', got \'long\'`',
        whatBreaks: 'Số vượt quá `INT_MAX` bị cắt mất 32 bit cao và in sai hoàn toàn.',
        fix: 'Dùng `%ld` cho `long`, `%zu` cho `size_t`, và `%p` cho địa chỉ pointer.',
      },
    ],
    goDeeper: {
      title: '5 lệnh `gdb` + cờ AddressSanitizer giải quyết 95% lỗi trong phòng thi',
      paragraphs: [
        'Biên dịch bằng `gcc -Wall -Wextra -g -O0 main.c q1.c -o q1` rồi mở `gdb ./q1`: (1) `break matrix_rotate` đặt điểm dừng, (2) `run < samples/b.in` chạy kèm file input, (3) `next` / `step` đi từng dòng, (4) `print *m->a[0]@4` in 4 phần tử hàng 0, và (5) `bt` xem dấu vết hàm ngay sau crash.',
        'Thêm `-fsanitize=address,undefined` (ASan + UBSan) sẽ đặt vùng rào quanh mọi mảng stack/heap để chặn ngay cả lỗi ghi lố 1 byte trên đúng dòng code gây lỗi.',
      ],
    },
    cramSummary: [
      'Luôn biên dịch với `-Wall -Wextra -g`.',
      'Đặt log gỡ lỗi vào `stderr` trong `#ifdef DEBUG`.',
      'Dùng `-fsanitize=address` hoặc `gdb` (`bt`) bắt segfault.',
    ],
    quickCheck: {
      question: 'Vì sao log gỡ lỗi nên gửi tới `stderr` (trong `#ifdef DEBUG`) thay vì `printf` ra `stdout`?',
      options: [
        '`stdout` không in được số nguyên',
        'Hệ thống chấm thi dùng `diff` so sánh `stdout`; in thừa vào `stdout` làm trượt mọi test',
        '`stderr` chạy nhanh hơn 100 lần',
        '`gcc` cấm dùng `printf` trong `q1.c`',
      ],
      explanation: 'Bộ chấm so sánh chính xác `stdout` với file mẫu; bất kỳ dòng debug nào lọt vào `stdout` đều khiến `diff` báo sai.',
    },
  },
};
