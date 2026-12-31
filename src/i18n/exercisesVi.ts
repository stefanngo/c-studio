/**
 * Natural Vietnamese real-world problem contexts for all 60 exercises (EX01–EX60).
 */
export const EXERCISE_CONTEXTS_VI: Record<string, string> = {
  'ex-01':
    'Hệ thống máy POS ngân hàng tính mã kiểm tra nhanh bằng cách cộng các chữ số thập phân của khoản điều chỉnh có dấu. Hôm qua hệ thống bị sập khi gặp giá trị nhỏ nhất của `int` 32-bit (`INT_MIN`) vì đổi dấu trực tiếp làm tràn số.',
  'ex-02':
    'Trình phát nhạc lưu danh sách `len` bài hát theo vòng tròn. Khi người dùng bấm "Bài trước" từ vị trí `0` (truyền `-1` hoặc lùi `-15` bài), chương trình phải quy đổi về đúng chỉ số hợp lệ mà không truy cập mảng âm.',
  'ex-03':
    'Trạm khí tượng ghi nhận lượng mưa tích lũy mỗi ngày có thể vượt một tỷ micromet. Đoạn code cũ cộng dồn bằng `int` 32-bit nên bị tràn sang số âm khiến kết quả trung bình sai hoàn toàn.',
  'ex-04':
    'Trò chơi giải mật thư trong khuôn viên trường mã hóa thông điệp bằng cách dịch các chữ cái tiếng Anh tiến hoặc lùi theo bảng chữ cái, giữ nguyên hoa/thường và không đụng vào khoảng trắng hay dấu câu.',
  'ex-05':
    'Robot sắp kho cần đảo ngược thứ tự một đoạn kiện hàng `[lo..hi]` nằm ngay trên cùng một kệ mà không được dùng thêm kệ phụ.',
  'ex-06':
    'Giải nhảy cầu cần tìm điểm số nhận huy chương bạc (lớn thứ nhì phân biệt), kể cả khi hai vận động viên đồng hạng nhất hoặc mọi điểm đều âm do bị trừ lỗi.',
  'ex-07':
    'Hệ thống đăng ký thi nhận tên sinh viên dán từ bảng tính nên dính đầy khoảng trắng, tab và ký tự xuống dòng Windows (`\\r\\n`) ở hai đầu. Cần làm sạch ngay trên chuỗi gốc trước khi lưu.',
  'ex-08':
    'Bộ lọc gói tin quét ngược mảng từ cuối lên đầu để tìm mã gói mới nhất. Phiên bản cũ dùng vòng lặp giảm với `size_t` không dấu nên bị lặp vô hạn mỗi khi không tìm thấy.',
  'ex-09':
    'Bộ sinh khóa mật mã cần kiểm tra số nguyên tố cho các số lớn tới `INT_MAX` (`2,147,483,647` — một số nguyên tố Mersenne). Cách viết `i * i <= n` bằng `int` sẽ tràn số trước khi chạm căn bậc hai.',
  'ex-10':
    'Vi điều khiển nhúng nén trạng thái bật/tắt của 32 cảm biến vào đúng một thanh ghi `uint32_t` để tiết kiệm RAM. Driver cần các hàm thao tác từng bit an toàn và đếm số cảm biến đang bật.',
  'ex-11':
    'Máy quét fax trắng đen truyền các dải ký tự lặp dài liên tiếp. Nén `"AAABBC"` thành `"A3B2C1"` giúp giảm đáng kể băng thông trước khi gửi qua đường truyền chậm.',
  'ex-12':
    'Bộ điều phối hàng đợi máy in gom toàn bộ mã lệnh chẵn lên trước mã lệnh lẻ ngay trong cùng một mảng RAM cố định để hai máy in xử lý song song mà không cần cấp phát thêm bộ nhớ.',
  'ex-13':
    'Mô-đun ghi log mạng nối thêm thẻ trạng thái vào một buffer cố định trên stack. Dùng `strcat` thường gây tràn bộ nhớ với thẻ dài, nên cần hàm nối có kiểm soát dung lượng tối đa.',
  'ex-14':
    'Trình đọc file cấu hình cần chuyển chuỗi thành số cổng và giới hạn kết nối. Hàm `atoi()` trả `0` âm thầm khi gặp `"abc"` và tràn số không báo lỗi, nên cần viết bộ phân tích chặt chẽ.',
  'ex-15':
    'Đội an ninh lắp cảm biến chuyển động dọc đúng đường viền ngoài cùng của mặt bằng tầng hình chữ nhật — kể cả hành lang 1 hàng hoặc chốt bảo vệ `1×1`. Cần tính tổng các ô viền mà không cộng trùng góc.',
  'ex-16':
    'Bộ đệm âm thanh thời gian thực cần dịch phải `k` mẫu (`k` có thể rất lớn hoặc âm) ngay trên vùng RAM hạn hẹp của vi điều khiển nên không được cấp phát mảng phụ.',
  'ex-17':
    'Hàm nén chỉ mục cơ sở dữ liệu hoán đổi bản ghi qua pointer và lọc trùng trên mảng đã sắp xếp. Khi hai pointer trỏ cùng một ô (`a == b`), mẹo đổi chỗ XOR kinh điển đã xóa sạch mã khách hàng về `0`.',
  'ex-18':
    'Công cụ kế toán đọc bảng chi tiêu CSV có khoảng trắng lộn xộn và dòng trống xen kẽ. Chương trình cần tính tổng từng dòng hợp lệ và bỏ qua dòng rỗng.',
  'ex-19':
    'Bảng giám sát cảm biến lưu số đo trong mảng động. Kỹ thuật viên cần chèn điểm hiệu chuẩn vào vị trí bất kỳ hoặc xóa điểm nhiễu mà không làm hỏng dữ liệu gối nhau hay rò rỉ RAM.',
  'ex-20':
    'Trong ma trận lợi ích của trò chơi hai người, "điểm yên ngựa" là phương án an toàn nhất: nhỏ nhất trong hàng của mình đồng thời lớn nhất trong cột của đối thủ.',
  'ex-21':
    'Một bạn trong nhóm viết 3 macro tiền xử lý để tính nhanh và kiểm tra debug, nhưng biểu thức như `MUL_ADD(1 + 2, 3, 4)` và `MAX(i++, j++)` lại ra kết quả sai và tăng biến đếm hai lần.',
  'ex-22':
    'Một shell Linux mini cần tách dòng lệnh có nhiều khoảng trắng thành mảng chuỗi `char **` giống `argv`, sau đó giải phóng sạch toàn bộ bộ nhớ khi lệnh chạy xong.',
  'ex-23':
    'Bảng xếp hạng cờ vua và thể thao điện tử sắp xếp người chơi theo điểm Elo số thực (có khi chỉ hơn nhau `0.05` điểm), nếu bằng nhau thì ưu tiên ít lỗi phạt hơn rồi đến tên theo thứ tự bảng chữ cái.',
  'ex-24':
    'Thuật toán mã hóa khóa công khai cần tính `(base^exp) % mod` với số mũ lên tới `10^18`. Nhân từng bước trong vòng lặp sẽ quá giờ ngay lập tức nên phải dùng lũy thừa nhị phân `O(log exp)`.',
  'ex-25':
    'Hệ thống kiểm định chất lượng lọc ra các mức điện áp nằm trong ngưỡng an toàn `[lo, hi]` từ lô đo cảm biến, trả về mảng kết quả mới trên heap cùng độ dài thông qua tham số con trỏ.',
  'ex-26':
    'Hàng đợi phân loại cấp cứu lưu phiếu ưu tiên bệnh nhân trong danh sách liên kết tăng dần. Mỗi phiếu mới phải chèn đúng thứ tự ngay khi tới — kể cả khi ưu tiên cao hơn phần tử đầu danh sách.',
  'ex-27':
    'Drone khảo sát mảnh đất hình chữ nhật bay theo đường xoắn ốc thuận chiều kim đồng hồ từ ngoài viền vào tâm để chụp phủ kín bản đồ mà không bỏ sót ô nào.',
  'ex-28':
    'Thư viện xử lý dữ liệu bằng C muốn cung cấp hai hàm `reduce` và `filter` linh hoạt như Python, cho phép người gọi truyền bất kỳ phép toán nào qua function pointer.',
  'ex-29':
    'Bộ định tuyến tin nhắn cần xóa sạch mọi gói tin hết hạn khớp mã phiên trong danh sách liên kết. Các nút khớp đứng sát nhau hoặc nằm ngay đầu danh sách đều phải tháo liên kết và `free` triệt để.',
  'ex-30':
    'Kỹ sư xử lý sự cố cần lọc hàng nghìn dòng log Linux có dấu thời gian (`HH:MM:SS LEVEL MESSAGE`) để giữ lại đúng các sự kiện xảy ra trong khung giờ nghẽn mạng.',
  'ex-31':
    'Công cụ sinh cấu hình cần thay thế toàn bộ chuỗi mẫu xuất hiện trong văn bản bằng chuỗi mới có độ dài khác nhau. Phải tính chính xác dung lượng cấp phát để không tràn bộ nhớ hay lãng phí heap.',
  'ex-32':
    'Trình sửa danh sách phát cho phép đảo ngược riêng một đoạn bài hát `[left..right]` ngay trên danh sách liên kết mà không sao chép dữ liệu hay gây leak.',
  'ex-33':
    'Công cụ xử lý ảnh xám lưu lưới pixel bằng ma trận động `int **`, cần hỗ trợ cả phép chuyển vị tạo ma trận mới và phép lật gương ngang tại chỗ.',
  'ex-34':
    'Hệ thống thư viện sắp xếp danh sách tên sách lưu trong mảng `char *words[]` theo bảng chữ cái không phân biệt hoa thường (`"apple"` đứng trước `"Banana"`) bằng `qsort`.',
  'ex-35':
    'Engine suy luận nhẹ bằng C lưu lô ảnh 3D `(depth, height, width)` trong một mảng phẳng 1D giống NumPy, cần hàm tính chỉ số phẳng và cắt lát 2D nhanh.',
  'ex-36':
    'Mô-đun xuất JSON ghép dần các chuỗi và số nguyên thành văn bản lớn. Gọi `strcat` lặp lại biến bài toán thành `O(n²)` gây quá giờ, nên cần cấu trúc `StringBuilder` tăng trưởng `O(n)`.',
  'ex-37':
    'Bộ lập lịch gói mạng đẩy các gói ưu tiên độ trễ thấp (`val < x`) lên trước gói thường (`val >= x`) trong danh sách liên kết mà vẫn giữ nguyên thứ tự đến ban đầu trong mỗi nhóm.',
  'ex-38':
    'Hệ thống thu thập log cần đọc trọn vẹn các dòng văn bản dài bất kỳ (như chuỗi JSON nén dài hàng chục nghìn ký tự) mà không bị cắt cụt ở giới hạn buffer cố định.',
  'ex-39':
    'Thiết bị IoT bộ nhớ cực nhỏ cần đếm số nguyên tố đến `N` chỉ với vài kilobyte RAM bằng cách nén 8 cờ đúng/sai vào mỗi byte (bitset sieve) thay vì dùng mảng `char` tốn gấp 8 lần.',
  'ex-40':
    'Hệ thống phân tích bản đồ vệ tinh đo đồng thời diện tích và chu vi đường bờ của một hồ nước hoặc vùng rừng liên thông trên lưới 2D bắt đầu từ tọa độ được chọn.',
  'ex-41':
    'Bảng tính dữ liệu thưa cần loại bỏ tại chỗ các hàng toàn số `0` khỏi ma trận động `int **`, giải phóng các hàng bị bỏ và dồn gọn mảng con trỏ trục hàng.',
  'ex-42':
    'Chỉ mục cơ sở dữ liệu trong RAM dùng cây tìm kiếm nhị phân (BST). Trước khi tin tưởng một cây đọc lên, hệ thống phải kiểm chứng tính hợp lệ BST trên toàn bộ biên tổ tiên và giải phóng cây an toàn.',
  'ex-43':
    'Thư viện C tổng quát cần hàm tương đương `std::lower_bound` của C++ hoạt động với mọi kiểu phần tử (`int`, `double`, `struct`) thông qua `void *`, `elem_size` và hàm so sánh.',
  'ex-44':
    'Hai máy chủ phân tán cùng xuất ra danh sách liên kết ID người dùng đang hoạt động đã sắp xếp. Cần gộp thành một danh sách tăng dần duy nhất, loại bỏ ID trùng và giải phóng sạch mọi nút thừa.',
  'ex-45':
    'Máy tính kỹ thuật kiểu HP tính biểu thức hậu tố (Reverse Polish Notation) từng dòng, hỗ trợ số âm và báo lỗi gọn gàng khi gặp phép chia cho 0 hoặc thiếu toán hạng.',
  'ex-46':
    'Bộ lập lịch nhân hệ điều hành cần sắp xếp danh sách liên kết tác vụ theo độ ưu tiên trong `O(n log n)` mà tuyệt đối không gọi `malloc` (vì trình xử lý ngắt không được cấp phát heap).',
  'ex-47':
    'Nhà quy hoạch đô thị quét bản đồ bức xạ mặt trời `R × C` để tìm khu vuông `k × k` có tổng năng lượng lớn nhất. Cộng lại từng ô vuông sẽ quá chậm, nên cần mảng cộng dồn 2D `O(R · C)`.',
  'ex-48':
    'Bảng ký hiệu dùng cây BST cần hỗ trợ xóa khóa cũ an toàn ở cả 3 tình huống: nút lá, nút có 1 con và nút trong có 2 cây con — tuyệt đối không rò rỉ bộ nhớ.',
  'ex-49':
    'Bộ công cụ lập trình hệ thống cần mảng động tổng quát (`GenVec`, giống `std::vector<T>`) chứa được mọi kiểu `struct` kích thước cố định và tự gọi hàm hủy tùy chọn khi giải phóng.',
  'ex-50':
    'Trình nhập bảng tính cần tách các dòng CSV chuẩn RFC nơi ô có thể rỗng, chứa dấu phẩy bên trong ngoặc kép (`"Smith, Jr."`), hoặc chứa cặp ngoặc kép thoát (`""`).',
  'ex-51':
    'Thư viện học máy cần phép thu gọn tensor N chiều dọc theo một trục bất kỳ (như `np.sum(x, axis=k)` hay `np.max(x, axis=k)`) với phép gộp truyền vào qua function pointer.',
  'ex-52':
    'Một lỗi hỏng bộ nhớ vô tình nối đuôi danh sách liên kết ngược về một nút phía trước gây vòng lặp vô tận. Công cụ khôi phục cần tìm đúng điểm bắt đầu chu trình với bộ nhớ phụ `O(1)` rồi cắt đứt vòng.',
  'ex-53':
    'Bộ lọc thị giác máy tính áp nhân chập `K × K` (làm mờ hoặc tách cạnh) lên ảnh xám 2D, hỗ trợ cả chế độ đệm biên bằng `0` và chế độ kẹp biên theo pixel sát cạnh.',
  'ex-54':
    'Bài kiểm chuẩn bộ giải ràng buộc đếm số cách đặt `n` quân hậu không ăn nhau trên bàn cờ `n × n`. Dùng 3 bitmask số nguyên (cột và hai đường chéo) thay thế quét bàn cờ bằng phép bit siêu nhanh.',
  'ex-55':
    'Bảng ký hiệu trình biên dịch ánh xạ tên biến sang mã số trong `O(1)` trung bình bằng bảng băm dò tuyến tính, trong đó phép xóa phải để lại bia mộ (tombstone) để không cắt đứt chuỗi dò tìm.',
  'ex-56':
    'Cây phân quyền lưu dạng BST thường xuyên nhận hai truy vấn: tìm mã nhỏ thứ `k` và tìm nút cha chung gần nhất (LCA) của hai khóa hợp lệ trong cây.',
  'ex-57':
    'Mô phỏng vật lý xử lý ma trận khổng lồ với 99% ô bằng `0`. Lưu các ô khác `0` theo chuẩn Compressed Sparse Row (CSR) giúp nhân ma trận với vector chạy nhanh `O(nnz)` và tiết kiệm tối đa RAM.',
  'ex-58':
    'Trình soạn thảo dòng lệnh nhẹ hỗ trợ thêm dòng, xóa dòng theo chỉ số và bấm `UNDO` nhiều lần liên tiếp để hoàn tác — đồng thời quản lý sạch toàn bộ chuỗi trên heap không leak.',
  'ex-59':
    'Game engine 60 FPS tránh gọi `malloc`/`free` hàng nghìn lần mỗi khung hình bằng cách cấp phát căn lề 8 byte từ một bộ đệm Arena duy nhất rồi đặt lại toàn bộ trong đúng 1 thao tác.',
  'ex-60':
    'Bộ đánh giá cấu hình tự tính các biểu thức số học người dùng nhập (`-3 + 4 * (2 - 5)`) đúng độ ưu tiên phép toán, ngoặc lồng nhau, dấu trừ một ngôi và bắt lỗi chia cho 0 bằng đệ quy phân tích cú pháp.',
};

export function getExerciseContextVi(id: string): string | null {
  return EXERCISE_CONTEXTS_VI[id] ?? null;
}
