# 00 – Đọc trước

## App này là gì
**App Học Tập** (Vật Lý Siêu Nhẩm, bản v0.8.0) là trang web học sinh mở trên điện thoại, cài được như app (PWA). Học sinh đăng nhập bằng lớp + tên + PIN 4 số để:
- xem tình hình học tập của mình theo tháng: điểm danh, bài tập về nhà, vở ghi, quiz, kiểm tra 15 phút/50 phút (đọc từ Google Sheet của từng lớp);
- luyện đề để nhận EXP, lên cấp, nuôi linh vật, giữ chuỗi ngày, làm thử thách, nhận huy hiệu, xem xếp hạng;
- xem điểm lớp: app tự cộng từ điểm danh, BTVN, vở ghi, quiz, kiểm tra, luyện đề và chat Zoom; giáo viên cộng/trừ thêm bằng tay khi cần.

Giáo viên có trang riêng trong cùng app: cộng/trừ điểm cho học sinh, nhập điểm buổi Zoom, xem lịch sử, quản lý **Kho đề** (dán đề bằng mẫu chữ).

Gói này **không có dữ liệu thật**: không có danh sách học sinh, PIN, link, ID hay mật khẩu của chủ cũ. Bạn dựng lại trên tài khoản Google và GitHub của mình.

## Chi phí
0 đồng. App dùng Google Sheet, Google Apps Script và GitHub Pages, cả ba đều miễn phí ở quy mô vài trăm đến khoảng 1000 học sinh.

## Đọc theo thứ tự nào

| Bạn cần | Đọc |
|---|---|
| Hiểu app có gì, chạy thế nào | [01-APP-CO-GI.md](01-APP-CO-GI.md) |
| Dựng app lần đầu (khoảng 45 phút) | [02-CAI-DAT.md](02-CAI-DAT.md) |
| Dùng hằng ngày: thêm lớp, cấp PIN, thêm đề… | [03-VAN-HANH-HANG-NGAY.md](03-VAN-HANH-HANG-NGAY.md) |
| Biết tệp nào làm gì | [04-BAN-DO-MA.md](04-BAN-DO-MA.md) |
| Cấu trúc dữ liệu và danh sách lệnh máy chủ | [05-DU-LIEU-VA-API.md](05-DU-LIEU-VA-API.md) |
| Sửa code (kể cả nhờ AI sửa) | [06-SUA-CODE.md](06-SUA-CODE.md) |
| Gắn app vào một trang web có sẵn | [07-TICH-HOP-WEB-CO-SAN.md](07-TICH-HOP-WEB-CO-SAN.md) |
| Gặp lỗi | [08-SU-CO-THUONG-GAP.md](08-SU-CO-THUONG-GAP.md) |
| Điểm lớp tự động, đếm chat bỏ spam (v0.8) | [09-DIEM-TU-DONG.md](09-DIEM-TU-DONG.md) |
| Kho đề KHTN 6–9, bộ đề, gửi file Word (v0.9) | [10-KHO-DE.md](10-KHO-DE.md) |

Muốn đọc tất cả trên một trang: mở `HUONG-DAN.html` (ở thư mục gốc của gói) bằng trình duyệt.

## Thư mục gói

| Thư mục/tệp | Là gì |
|---|---|
| `ma-nguon/` | Mã máy chủ: 10 tệp `.gs` + `index.html`, dán vào Apps Script |
| `phat-hanh/` | Giao diện đưa lên GitHub Pages: `index.html`, `sw.js`, `manifest.webmanifest`, biểu tượng, thư mục `anh/` (ảnh đề) |
| `cong-cu/` | Các script Python/Node: điền cấu hình, dựng giao diện, nhập câu từ Word, ghép học sinh… |
| `cong-cu/giao-dien-v05`, `v06`, `v07` | Mã nguồn giao diện chia mô-đun; `index.html` được **dựng** từ đây, không sửa thẳng |
| `index.pre06.html` | Bản nền của giao diện (đầu vào của bước dựng). Không xoá |
| `demo*.js` | Dữ liệu giả để xem thử giao diện không cần máy chủ |
| `test/` | Bộ kiểm thử tự động (Node.js) và dữ liệu giả |
| `ngan-hang/` | Câu hỏi có sẵn: `KLT101.xlsx`, 5 đề HK1 Lý 10 dạng chữ |
| `MAU-SHEET-LOP.xlsx` | Mẫu Google Sheet của một lớp |
| `TAI-LIEU/` | Bộ tài liệu này |
| `CLAUDE.md`, `NHAT-KY.md` | Quy tắc dự án và nhật ký, cho người sửa hoặc cho AI (Claude Code) đọc |
| `HUONG-DAN-NGUOI-NHAN.md` | Chỉ trỏ sang bộ tài liệu này |
| `KE-HOACH-GD1.md`, `cong-cu/giao-dien-v07/HOP-DONG.md` | Tài liệu thiết kế lúc làm app, đọc khi cần hiểu lý do |

## Ba điều cần nhớ
1. **Không tạo triển khai mới** trên Apps Script khi sửa mã. Luôn vào Quản lý triển khai → bút chì → Phiên bản mới, nếu không link app sẽ đổi và học sinh không vào được.
2. **Không sửa thẳng `index.html`**. Sửa tệp `mod_*.js/css` rồi chạy `python cong-cu/phat_hanh.py`.
3. **Chạy test trước khi dán mã** lên Apps Script (xem 06).
