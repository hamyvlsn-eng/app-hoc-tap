# 08 – Sự cố thường gặp

Các lỗi dưới đây đều đã từng xảy ra khi làm app.

## Học sinh và giao diện

| Hiện tượng | Nguyên nhân hay gặp | Cách xử lý |
|---|---|---|
| Mở app báo không kết nối được máy chủ | `EXEC_ID` trong `index.html` sai, hoặc ai đó đã tạo **triển khai mới** nên mã đổi | Lấy mã ở Apps Script → Triển khai → Quản lý triển khai; điền lại bằng `cong-cu/dien_cau_hinh.py` (lần đầu) hoặc sửa dòng `var EXEC_ID = '…'` trong `ma-nguon/index.html` rồi chạy `python cong-cu/phat_hanh.py` |
| Đã sửa mà học sinh vẫn thấy bản cũ | Chưa triển khai Phiên bản mới; hoặc điện thoại còn giữ bản đệm | Triển khai Phiên bản mới. Với GitHub Pages: đợi 1–2 phút, tăng số `CACHE` trong `phat-hanh/sw.js` (ví dụ `hoctap-0-7-4`), học sinh mở lại app 2 lần |
| Giao diện mất một tính năng sau khi dựng lại | Bước dựng ghép nhầm tệp sao lưu `mod_*.pre*.js` (bản cũ ghi đè bản mới) | Tệp sao lưu đặt đuôi `.bak`, không để tên bắt đầu `mod_` mà có `.pre`. Script dựng đã tự bỏ qua `.pre` |
| Trang trắng, bảng điều khiển trình duyệt báo lỗi cú pháp | Trong `<script>` có chú thích `//` (bị gộp dòng thì làm hỏng mã) hoặc thiếu dấu ngoặc | Dùng `/* … */` thay `//`. Script dựng tự báo nếu còn `//` |
| Học sinh nhập sai PIN không vào được nữa | Sai 5 lần thì khoá 30 phút (chống dò PIN) | Đợi 30 phút, hoặc dùng menu **6. Đặt lại PIN** |
| Học sinh không thấy mình trong danh sách lớp | Chưa đồng bộ; hoặc em nằm ở tab `ChoGhep` chờ xác nhận | Menu **2. Đồng bộ ngay**, xử lý tab `ChoGhep`, menu **3** |
| Cài app trên iPhone không thấy nút cài | Safari không có nút cài tự động | Hướng dẫn em: Chia sẻ → Thêm vào MH chính. App có thẻ "📲 Cài app" chỉ cách |

## Máy chủ Apps Script

| Hiện tượng | Nguyên nhân hay gặp | Cách xử lý |
|---|---|---|
| Lỗi "… has already been declared" khi lưu | Hai tệp `.gs` có cùng tên hàm (từng gặp với `boDau_`) | Mọi tệp `.gs` dùng chung một không gian tên: đổi tên hoặc bỏ bản trùng |
| Chạy menu báo thiếu hàm | Dán thiếu một tệp, hoặc dán bị cụt (bộ nhớ tạm bị ghi đè giữa chừng) | So số dòng tệp trên Apps Script với tệp trong `ma-nguon/` trước khi Lưu |
| Đồng bộ báo không mở được Sheet lớp | Tài khoản chạy app chưa có quyền xem Sheet lớp, hoặc link ở tab `Lop` sai | Chia sẻ quyền xem cho tài khoản đó; dán lại link |
| Điểm/cột của một tháng không hiện | Tiêu đề cột trên Sheet lớp bị đổi chữ | App đọc cột theo **tên tiêu đề**: giữ đúng chữ như `MAU-SHEET-LOP.xlsx` |
| Đồng bộ tự động không chạy | Chưa bật trình kích hoạt, hoặc đã xoá | Menu **4. Bật tự động (mỗi giờ + điểm lớp tự động)**; xem ở Apps Script → Trình kích hoạt (đồng hồ) |
| Điểm lớp tự động không lên | Chưa dán `ModTuDong.gs`; quy tắc tắt (`Bat`) hoặc `Diem` = 0; sự kiện trước `TUDONG_TU_NGAY` | Kiểm tab `QuyTacDiem`, `CauHinh`; bấm **🔄 Cập nhật điểm tự động** và đọc thông báo |
| Điểm tự động bị cộng dồn nhiều buổi cũ một lúc | `TUDONG_TU_NGAY` đặt quá sớm | Xoá các lần đó ở 🕘 Lịch sử (không bị cộng lại), đặt lại ngày |
| Báo vượt hạn mức thời gian chạy | Chạy mỗi giờ với nhiều lớp | Thu hẹp `TUDONG_GIO_TU`–`TUDONG_GIO_DEN` |
| Báo "Bạn đã vượt quá giới hạn" | Hạn mức Apps Script miễn phí (thời gian chạy, số lần đọc Sheet) | Giảm số lớp đồng bộ cùng lúc; đồng bộ ban đêm |

## Kho đề

| Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|
| Dán đề báo lỗi dòng | Sai mẫu chữ (thiếu `=>`, thiếu dấu `*` ở đáp án TN, vế phải câu GHEP có dấu `=`) | Kiểm trước bằng lệnh `docMauDe_` trong 06; sửa đúng dòng được báo |
| Ảnh câu hỏi không hiện | Chưa tải ảnh lên kho GitHub, hoặc link `Ảnh:` còn chữ `TEN-GITHUB` | Tải ảnh vào thư mục `anh/` trên kho; chạy `cong-cu/dien_cau_hinh.py` |
| Học sinh thấy câu quá khó/quá dễ | Mức lọc độ khó | Hằng `LUYEN_DO_KHO_TOI_DA` (xem 05) |

## Khi bí
- Mở `NHAT-KY.md` xem lần sửa gần nhất là gì.
- Mỗi lần sửa mã đều giữ bản cũ (ví dụ `Api.pre08.gs`) để dán lại khi cần quay về.
- Nhờ AI: mở thư mục gói bằng Claude Code, kể hiện tượng và dán dòng lỗi (xem câu lệnh mẫu trong 06).
