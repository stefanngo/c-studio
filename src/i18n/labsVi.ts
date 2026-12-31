import type { LabBriefing } from '../types';

export interface LabViBriefing extends LabBriefing {
  title: string;
}

export const LAB_BRIEFINGS_VI: Record<string, LabViBriefing> = {
  lab01: {
    title: 'Nền tảng C cơ bản',
    purpose:
      'Luyện chắc nền tảng C từ Bài giảng 1–2: chọn `long` (64-bit) thay vì `int` để tránh tràn số âm thầm, so sánh vòng lặp với đệ quy, và gom nhóm `case` trong `switch`.',
    providedFiles: [
      {
        name: 'lab01.c',
        role: 'File chỉnh sửa được, đã viết sẵn macro `CHECK`, 8 khung hàm `TODO` (1.1–1.8) và hàm `main()` tự động chạy toàn bộ test ở cuối file.',
      },
    ],
    tasks: [
      '1.1–1.2 `add(a, b)` & `sum_digits(n)`: làm nóng tay và xử lý đúng số âm (`sum_digits(-12) == 3`).',
      '1.3–1.4 `factorial(n)`, `fib_recursive(n)`, `fib_loop(n)`: dùng biến tích lũy `long` để `15!` và `fib_loop(80)` không tràn `int` 32-bit.',
      '1.5–1.6 `is_prime(n)` & `gcd(a, b)`: chặn `n < 2`, dừng vòng kiểm tra ước tại `i <= n / i` và dùng thuật toán Euclid.',
      '1.7–1.8 `is_leap_year(y)` & `days_in_month(m, y)`: gom các tháng 31 ngày và 30 ngày trong `switch`, trả `0` nếu tháng không hợp lệ.',
    ],
    verificationNote: '29 câu kiểm tra `CHECK(...)` tích hợp sẵn. Tự gõ `gcc -Wall -Wextra lab01.c -o lab01 && ./lab01` trên terminal hoặc bấm Chấm tất cả test.',
  },
  lab02: {
    title: 'Mảng 1D/2D & Chuỗi C',
    purpose:
      'Làm chủ thao tác mảng 1 chiều, mảng 2 chiều lưu theo hàng (`a[][COLS]`), quy tắc truyền thêm kích thước `n`, và tự viết các hàm xử lý chuỗi kết thúc bằng `\'\\0\'`.',
    providedFiles: [
      {
        name: 'lab02.c',
        role: 'File chỉnh sửa được gồm macro `CHECK`, `#define COLS 3`, 10 hàm `TODO` (2.1–2.10) và `main()` kiểm thử tự động.',
      },
    ],
    tasks: [
      '2.1–2.4 `array_max`, `array_mean`, `reverse_array`, `count_value`: khởi tạo max từ `a[0]` (không dùng `0`), ép kiểu thực trước khi chia, đảo mảng dừng ở `i < n / 2`.',
      '2.5–2.6 `max_2d` & `matmul`: tìm max theo cột (`axis = 0`) hoặc theo hàng (`axis = 1`), nhân ma trận `A[2][3] × B[3][2]` vào ô đã khởi tạo `0`.',
      '2.7–2.8 `my_strlen` & `to_upper`: tự duyệt đến `\'\\0\'` không dùng `<string.h>`, đổi chữ thường `\'a\'..\'z\'` sang chữ hoa bằng hiệu mã ASCII.',
      '2.9–2.10 `is_palindrome` & `count_words`: so sánh hai đầu vào giữa và đếm từ đúng kể cả khi có nhiều khoảng trắng đầu/cuối/giữa.',
    ],
    verificationNote: '24 câu `CHECK(...)` kiểm tra cả mảng toàn số âm và chuỗi nhiều khoảng trắng liên tiếp.',
  },
  'lab02-buggy': {
    title: 'Săn 4 lỗi logic: buggy.c',
    purpose:
      'Rèn kỹ năng tìm lỗi trên chương trình biên dịch sạch không cảnh báo nhưng vẫn in ra kết quả sai — kiểu bug khó chịu nhất khi đi thi.',
    providedFiles: [
      {
        name: 'buggy.c',
        role: 'File chỉnh sửa được gồm 4 hàm nhỏ (`sum_array`, `average`, `find_max`, `reverse_string`) và `main()`. Mỗi hàm giấu đúng 1 lỗi kinh điển của C.',
      },
    ],
    tasks: [
      'Xem hàm `sum_array` và sửa chỉ số bắt đầu (mảng C bắt đầu từ `0`) để tổng bằng `151`.',
      'Xem hàm `average` và sửa lỗi chia nguyên để kết quả là `30.20` (thay vì `30.00`).',
      'Xem hàm `find_max` để dãy nhiệt độ toàn số âm `{-5, -3, -8, -1, -9}` trả về `-1` (thay vì `0`).',
      'Xem hàm `reverse_string` để `"hello"` chỉ đảo một lần thành `olleh` thay vì đổi chéo 2 lần quay về như cũ.',
    ],
    verificationNote: 'So khớp chính xác 5 dòng `stdout` (`sum = 151`, `average = 30.20`, `max = 51`, `max temp = -1`, `reversed: olleh`). Giữ nguyên `main()`.',
  },
  lab03: {
    title: 'Con trỏ & Bộ nhớ động Heap',
    purpose:
      'Làm chủ con trỏ, tham số đầu ra qua địa chỉ, cấp phát động (`malloc`, `calloc`, `realloc`, `free`), ma trận 2D `int **` và cấp phát qua con trỏ cấp hai — trọng tâm của đề thi cuối kỳ VGU.',
    providedFiles: [
      {
        name: 'lab03.c',
        role: 'File chỉnh sửa được gồm 9 hàm `TODO` (3.1–3.9) và bộ test `main()` kiểm tra kết quả đồng thời gọi `free()` cho các vùng nhớ bạn trả về.',
      },
    ],
    tasks: [
      '3.1–3.3 `swap`, `min_max`, `sum_pointer`: sửa biến bên ngoài qua pointer và tính tổng mảng chỉ bằng phép cộng pointer (không dùng `[]`).',
      '3.4–3.6 `copy_array`, `filter_even`, `my_strdup`: cấp phát bản sao trên heap (nhớ `strlen(s) + 1` cho `\'\\0\'`) và ghi độ dài vào `*returnSize`.',
      '3.7 `push_back`: nhân đôi `*capacity` bằng `realloc` khi mảng đầy, thêm `value` và trả về địa chỉ mảng mới.',
      '3.8–3.9 `alloc_matrix` / `free_matrix` & `allocate_int(int **p, int value)`: cấp phát/giải phóng ngược ma trận `int **` và cấp phát qua `int **`.',
    ],
    verificationNote: '13 câu `CHECK(...)` — hãy chạy kèm `-fsanitize=address` trong terminal (hoặc bật ASan) để chắc chắn không leak hay đọc tràn RAM.',
  },
  'lab03-leaky': {
    title: 'Săn 4 lỗi bộ nhớ: leaky.c',
    purpose:
      'Tập phát hiện 4 lỗi bộ nhớ nguy hiểm mà chạy thường tưởng như "vẫn đúng" nhưng bị Valgrind / AddressSanitizer đánh rớt ngay lập tức.',
    providedFiles: [
      {
        name: 'leaky.c',
        role: 'File chỉnh sửa được cài sẵn 4 lỗi heap kinh điển: ghi tràn 1 byte, đọc ô chưa khởi tạo, quên `free` (leak) và đọc sau khi `free` (Use-After-Free).',
      },
    ],
    tasks: [
      'Gõ `gcc -Wall -g -fsanitize=address leaky.c -o leaky && ./leaky` trên terminal để thấy ASan chỉ đích danh lỗi đầu tiên.',
      'Sửa Lỗi 1 (Tràn buffer heap): cấp phát `strlen(s) + 1` byte để vừa ký tự `\'\\0\'`.',
      'Sửa Lỗi 2 (Đọc rác chưa khởi tạo): cho vòng lặp `make_squares` bắt đầu từ `i = 0` thay vì `1`.',
      'Sửa Lỗi 3 & 4 (Leak + Use-After-Free): gọi `free(name)` trước khi thoát, và dời `free(squares)` xuống SAU dòng `printf` đọc `squares[1]`.',
    ],
    verificationNote: 'Phải khớp chính xác 3 dòng `stdout` VÀ chạy sạch với AddressSanitizer (0 leak, 0 lỗi bộ nhớ).',
  },
  'lab03-io': {
    title: 'Đọc/Ghi File & Vẽ nét chữ viết tay',
    purpose:
      'Áp dụng định dạng `<stdio.h>`, tách dữ liệu an toàn (`fgets` + `sscanf`), thao tác file (`fopen`/`fprintf`/`fclose`) và mảng động `realloc` trên dữ liệu bảng vẽ viết tay thật (`18_em_1.txt` — 81 điểm nét chữ √48).',
    providedFiles: [
      {
        name: 'lab03_io.c',
        role: 'File chỉnh sửa được định nghĩa `Point`, 6 hàm `TODO` (3.10–3.15) và `main()` vừa chấm `CHECK` vừa vẽ hình từ `18_em_1.txt`.',
      },
      {
        name: '18_em_1.txt',
        role: 'File dữ liệu chỉ đọc: dòng đầu chứa nhãn `[\\sqrt 4 8]`, theo sau là 81 dòng tọa độ `attr x y` cách nhau bằng tab.',
      },
    ],
    tasks: [
      '3.10–3.12 `sprint_time`, `sprint_date`, `parse_time`: định dạng `"hh:mm:ss"`, `"Wed, 18/11/2026"` (`tm_mon + 1`, `tm_year + 1900`), và kiểm tra giá trị trả về của `sscanf`.',
      '3.13 `read_ink`: mở file, tách nhãn `[...]` không tràn `label_size`, đọc các dòng `attr x y` vào mảng `Point *` mở rộng bằng `realloc`, đóng file và gán `*count`.',
      '3.14 `render_ink` & `free_canvas`: quy đổi tọa độ `(x, y)` lên lưới ký tự `rows × (cols + 1)` có đánh dấu `*`, tránh chia cho `0` khi `max == min`.',
      '3.15 `save_canvas`: ghi từng dòng lưới ra file bằng `fprintf`, trả `-1` nếu `fopen` lỗi.',
    ],
    verificationNote: '26 câu `CHECK(...)` kèm bản vẽ ASCII trực tiếp từ `18_em_1.txt`. Gõ `cat 18_em_1.txt` trong terminal để xem định dạng file gốc.',
  },
  lab04: {
    title: 'Module Quản lý Sinh viên (Đa file)',
    purpose:
      'Luyện đúng kiến trúc đề thi cuối kỳ VGU: file header `.h` khóa chỉ đọc, file test `test_student.c` khóa chỉ đọc, và bạn chỉ hoàn thiện `student.c` kết hợp `struct`, linked list, `qsort`, function pointer và `#ifdef DEBUG`.',
    providedFiles: [
      {
        name: 'student.h',
        role: 'Header chỉ đọc khai báo `Student`, `Node`, kiểu function pointer `StudentCompare`/`StudentPredicate`, macro `DEBUG_PRINT` và toàn bộ prototype.',
      },
      {
        name: 'student.c',
        role: 'File cài đặt bạn cần viết lời giải cho các mục `TODO` 4.1–4.3.',
      },
      {
        name: 'test_student.c',
        role: 'File test chỉ đọc chứa `main()` và 19 câu kiểm tra `CHECK(...)` (giữ nguyên khi chấm).',
      },
    ],
    tasks: [
      '4.1 Struct: viết `make_student(id, name, gpa)`, cắt chuỗi tên an toàn nếu quá dài và luôn kết thúc bằng `\'\\0\'`.',
      '4.2 Linked list: viết `list_push_front`, `list_push_back`, `list_length`, `list_find` (trả `Student *` để sửa trực tiếp), `list_remove` (đủ 3 trường hợp đầu/giữa/cuối + `free`), và `list_free`.',
      '4.3 Function pointer: viết `compare_by_name`, `compare_by_gpa_desc` (không trừ hai `float`!), `list_to_array`, `sort_students` (dùng `qsort`), `is_excellent` (`gpa >= 3.6f`), và `count_if`.',
      '4.4 Bản debug: thử gõ `gcc -Wall -Wextra -g -DDEBUG student.c test_student.c -o test_student && ./test_student` trên terminal để xem log `DEBUG_PRINT` in ra `stderr`.',
    ],
    verificationNote: '19 câu `CHECK(...)` biên dịch đa file (`student.c` + `test_student.c`). Hãy gõ `cat student.h` trên terminal để đọc kỹ hợp đồng hàm trước khi code.',
  },
};

export function getLabBriefingVi(labId: string): LabViBriefing | null {
  return LAB_BRIEFINGS_VI[labId] ?? null;
}
