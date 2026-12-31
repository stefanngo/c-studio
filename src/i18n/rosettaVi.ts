export interface RosettaViText {
  task: string;
  watchOut: string;
}

export const ROSETTA_CATEGORY_VI: Record<string, string> = {
  All: 'Tất cả',
  'Types & Functions': 'Kiểu dữ liệu & Hàm',
  'Math & Control': 'Toán & Điều khiển',
  'Arrays & Strings': 'Mảng & Chuỗi',
  'Memory & Structs': 'Bộ nhớ & Struct',
  'I/O & Sorting': 'Nhập/Xuất & Sắp xếp',
};

export const ROSETTA_GRAND_SCHEME_VI = [
  {
    concept: 'Biến (Variables)',
    pythonModel: 'Nhãn tên trỏ tới object trên heap; đổi kiểu dữ liệu bất cứ lúc nào',
    cModel: 'Ô nhớ cố định byte tại một địa chỉ cụ thể; kiểu bị khóa khi biên dịch',
    examRule: 'Luôn gán giá trị đầu cho biến cục bộ (`int sum = 0;`) — đừng mặc định nó bằng 0.',
  },
  {
    concept: 'List & Mảng (Arrays)',
    pythonModel: 'List tự co giãn, tự nhớ `len(a)` và dùng được chỉ số âm `a[-1]`',
    cModel: 'Khối ô nhớ liền nhau; truyền vào hàm bị rã thành pointer nên hàm không biết độ dài',
    examRule: 'Luôn truyền thêm `int n` đi kèm `int *a`, và kiểm tra `0 <= i && i < n`.',
  },
  {
    concept: 'Chuỗi (Strings)',
    pythonModel: 'Kiểu `str` bất biến, so sánh trực tiếp bằng `==` và nối bằng `+`',
    cModel: 'Mảng `char` kết thúc bởi `\'\\0\'`; phải dùng `strcmp`, `strcpy`, `snprintf`',
    examRule: 'Khi cấp phát chuỗi nhớ chừa `strlen(s) + 1` byte để đủ chỗ cho ký tự kết thúc `\'\\0\'`.',
  },
  {
    concept: 'Bộ nhớ (Memory)',
    pythonModel: 'Bộ dọn rác (GC) tự cấp phát và tự thu hồi khi hết dùng',
    cModel: 'Stack tự giải phóng khi thoát hàm; Heap phải tự gọi `malloc`/`realloc`/`free`',
    examRule: 'Mỗi lệnh `malloc`/`calloc` phải có đúng một `free`; luôn kiểm tra `NULL` sau khi xin RAM.',
  },
  {
    concept: 'Sửa dữ liệu trong hàm',
    pythonModel: 'Sửa list trong hàm làm đổi list bên ngoài; `return a, b` trả về tuple',
    cModel: 'Tham số thường chỉ truyền bản sao; muốn sửa biến ngoài phải truyền `&x` vào `int *p`',
    examRule: 'Muốn thay đổi chính pointer của bên gọi (như `head` của linked list), hãy truyền `Node **head`.',
  },
  {
    concept: 'Lỗi & Giá trị rỗng',
    pythonModel: 'Ném exception (`IndexError`, `ValueError`); dùng `None` khi chưa có giá trị',
    cModel: 'Trả mã lỗi (`-1`, `0`, `NULL`); truy cập sai bộ nhớ gây Undefined Behavior âm thầm',
    examRule: 'Kiểm tra kết quả trả về của `malloc`, `fopen`, `fgets` và `scanf` trước khi dùng.',
  },
];

export const ROSETTA_ENTRIES_VI: Record<string, RosettaViText> = {
  'ros-types': {
    task: 'Khai báo biến, kiểu dữ liệu & giá trị khởi tạo',
    watchOut: 'Viết `int count;` mà quên `= 0` sẽ để lại dữ liệu rác cũ trên stack trong biến `count`.',
  },
  'ros-none': {
    task: 'Kiểm tra pointer rỗng (`None` → `NULL`)',
    watchOut: 'Truy cập `node->val` khi `node == NULL` làm chương trình sập ngay (Segmentation Fault).',
  },
  'ros-outparam': {
    task: 'Sửa biến bên ngoài từ trong hàm (hoặc trả 2 kết quả)',
    watchOut: 'Truyền `x, y` mà không có `&` chỉ sao chép giá trị vào hàm, biến gốc bên ngoài không hề đổi.',
  },
  'ros-div': {
    task: 'Chia số thực & phép chia dư vòng cho số âm',
    watchOut: '`5 / 2` trong C ra `2`, còn `-1 % 4` ra `-1` (số âm). Cần ép kiểu `(double)` trước `/` và cộng `n` trước `% n` lần hai.',
  },
  'ros-range': {
    task: 'Kiểm tra khoảng giá trị & vòng lặp đếm',
    watchOut: 'Tuyệt đối không viết `0 <= x < n` trong C — máy tính sẽ tính `(0 <= x)` thành `0` hoặc `1` rồi mới đem so với `n`.',
  },
  'ros-switch': {
    task: 'Rẽ nhiều nhánh (`elif` / `match` → `switch`)',
    watchOut: 'Quên `break;` khiến luồng chạy rơi thẳng xuống `case` kế tiếp mà không báo lỗi.',
  },
  'ros-len': {
    task: 'Độ dài mảng & phần tử cuối cùng',
    watchOut: '`a[-1]` đọc vùng nhớ trước `a[0]` (Undefined Behavior), còn `sizeof(a)` trong hàm chỉ trả về `8` (kích thước pointer).',
  },
  'ros-strcmp': {
    task: 'So sánh nội dung hai chuỗi',
    watchOut: '`s1 == s2` chỉ so sánh hai địa chỉ bộ nhớ chứ không so từng ký tự. `strcmp` trả về `0` khi hai chuỗi giống nhau.',
  },
  'ros-strcopy': {
    task: 'Định dạng chuỗi (`f-string`) hoặc nhân bản chuỗi an toàn',
    watchOut: 'Luôn cấp phát `strlen(s) + 1` byte để chừa 1 byte cho ký tự kết thúc `\'\\0\'`.',
  },
  'ros-slice': {
    task: 'Cắt chuỗi con (`s[start:end]`)',
    watchOut: '`memcpy` không tự thêm `\'\\0\'` — quên gán `sub[len] = \'\\0\'` sẽ làm `printf("%s", sub)` đọc tràn bộ nhớ.',
  },
  'ros-ctype': {
    task: 'Kiểm tra & đổi kiểu ký tự (`isdigit`, `lower`)',
    watchOut: 'Nên ép kiểu `(unsigned char)c` trước khi đưa vào các hàm `<ctype.h>` để tránh lỗi với ký tự có giá trị âm.',
  },
  'ros-append': {
    task: 'Mảng động tự tăng kích thước (`list.append`)',
    watchOut: 'Không gán thẳng `arr = realloc(arr, ...)` vì nếu cấp phát thất bại trả `NULL`, bạn mất luôn địa chỉ vùng nhớ cũ và bị leak.',
  },
  'ros-del': {
    task: 'Xóa một phần tử tại vị trí `idx` (`del arr[idx]`)',
    watchOut: 'Phải dùng `memmove` (không dùng `memcpy`) khi hai vùng nhớ gối lên nhau, và nhớ nhân số phần tử với `sizeof(*arr)`.',
  },
  'ros-2d': {
    task: 'Mảng 2 chiều động (`R × C`)',
    watchOut: 'Mảng trục hàng cấp phát theo `sizeof(*a)` (`sizeof(int *)` = 8 byte trên Linux 64-bit), không phải `sizeof(int)`.',
  },
  'ros-dataclass': {
    task: 'Bản ghi dữ liệu (`@dataclass` → `struct`)',
    watchOut: 'Với `struct` lớn, nên truyền `const Student *p` thay vì truyền nguyên giá trị để tránh sao chép toàn bộ byte mỗi lần gọi.',
  },
  'ros-listfree': {
    task: 'Giải phóng toàn bộ danh sách liên kết (Linked List)',
    watchOut: 'Phải lưu `head->next` TRƯỚC khi gọi `free(head)` — đọc `head->next` sau khi `free` là lỗi Use-After-Free.',
  },
  'ros-input': {
    task: 'Đọc nguyên dòng và tách từ (`input().split()`)',
    watchOut: 'Tránh trộn `scanf("%d")` trực tiếp với `fgets` vì `scanf` bỏ sót ký tự `\'\\n\'` trong luồng `stdin`.',
  },
  'ros-file': {
    task: 'Mở file, đọc từng dòng rồi đóng (`with open`)',
    watchOut: 'Luôn kiểm tra `if (!f)`, không lặp kiểu `while (!feof(f))`, và nhớ gọi `fclose(f)` trên mọi nhánh thoát.',
  },
  'ros-sort': {
    task: 'Sắp xếp mảng `struct` nhiều tiêu chí (`sort(key=...)`)',
    watchOut: 'Đừng bao giờ viết `return x->gpa - y->gpa;` — trừ hai số thực rồi ép về `int` làm `0.4` bị cắt thành `0`, phá hỏng thứ tự sắp xếp.',
  },
  'ros-fnptr': {
    task: 'Truyền hàm làm tham số (Callback / Function Pointer)',
    watchOut: 'Cặp ngoặc `(*fn)` là bắt buộc — bỏ ngoặc thành `int *fn(int)` sẽ bị hiểu là hàm trả về `int *`.',
  },
};
