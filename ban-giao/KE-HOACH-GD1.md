# Kế hoạch giai đoạn 1 – App Học Tập (Vật Lý Siêu Nhẩm)

## Bối cảnh
App cho học sinh xem tình hình học tập của mình (điểm danh, BTVN, vở ghi, thái độ, quiz, KT 15p/50p) và luyện đề để nhận EXP, cấp, huy hiệu, xếp hạng.
- Dữ liệu học tập nằm trên **Google Sheet từng lớp** do người khác nhập; thầy chỉ có quyền xem → app **chỉ đọc**, không ghi vào.
- Mỗi file lớp: 1 tab/tháng (`T11_2026`…), tiêu đề dòng 1–4, học sinh từ dòng 5; vị trí cột lệch giữa các tháng; **mã HS bị đánh lại mỗi tháng**.
- Phần thầy toàn quyền: **database trò chơi** (Sheet mới trong `thư mục dự án`).
- Quy mô: 100 học sinh → 1000. Làm theo cách của app 90 Days (skill `lam-web-app-vlsn`).
- Đã chốt: đăng nhập bằng **mã cố định + PIN**; câu hỏi **nhập từ file Word có sẵn** (trắc nghiệm + đúng/sai); `p` = **vắng có phép**.
- Đã chạy thử việc ghép HS trên TEST.xlsx: 280 dòng → 165 tự ghép, 94 mã mới, 21 chờ (10 ca) → `APP HOC TAP\THU-GHEP-HOC-SINH.xlsx`.

## Kiến trúc
- Giao diện `index.html` trên GitHub Pages (PWA, cài được lên điện thoại); máy chủ `Code.gs` (Apps Script gắn với Sheet database, chạy bằng tài khoản thầy nên đọc được Sheet lớp).
- Dùng lại khung của app 90 Days: hàm `call()` dùng chung, `doPost {fn,args}`, `auth_(token)`, LockService khi ghi, CacheService, `APP_VER`, bước "xoá ghi chú + `node --check`".
- Kho mới đề xuất: `TEN-GITHUB/hoc-tap` (công khai, Pages) + `TEN-GITHUB/hoc-tap-code` (Private) — thầy xác nhận tên khi duyệt.

## Database trò chơi (1 Sheet trong APP HOC TAP)
| Tab | Nội dung |
|---|---|
| `Lop` | tên lớp, ID file Sheet lớp, bật/tắt |
| `HocSinh` | mã cố định (HS0001), họ tên, lớp hiện tại, ngày vào lớp, PIN (băm), trạng thái |
| `BiDanh` | (lớp, họ tên đã chuẩn hoá) → mã cố định; thầy xác nhận 1 lần, app nhớ mãi |
| `ChoGhep` | các dòng chưa ghép chắc (gần giống, trùng tên) chờ thầy bấm |
| `HocTap` | mỗi HS mỗi tháng 1 dòng: điểm danh, BTVN, vở ghi, thái độ, quiz, KT (JSON gọn) — 1000 HS × 12 tháng = 12.000 dòng |
| `NganHangCau` | mã câu, chương, dạng, độ khó, loại (TN/ĐS), đề, lựa chọn, đáp án, ảnh |
| `LuotLuyen` | mỗi lượt 1 dòng: HS, đề, số câu đúng, thời gian, EXP |
| `Exp` | HS: tổng EXP, cấp, chuỗi ngày, EXP tuần/mùa |
| `NhiemVu`, `HuyHieu` | định nghĩa + ai đã đạt |
| `CauHinh` | mức EXP, giới hạn EXP/ngày, mùa giải — thầy sửa được |

## Các bước
1. **Database + đồng bộ Sheet lớp** (Sonnet)
   - Tạo Sheet database, các tab trên.
   - `Code.gs`: đọc từng file lớp → tìm nhóm cột theo **tên tiêu đề** (dòng 2–4) → chuẩn hoá → ghép HS (luật đã chạy thử: chuẩn hoá dấu cách/hoa thường, tên gần giống ≥ 0,85, thiếu/thêm họ → chờ; trùng tên → chờ) → ghi `HocTap`. Trigger đồng bộ mỗi tối + nút "Đồng bộ ngay".
   - Đọc cột "Ngày vào lớp" để nhận chuyển lớp ("sang o4"), giữ EXP khi chuyển.
2. **Luật EXP** (Opus chốt số với thầy, ghi vào `CauHinh`) — dự kiến:
   - Có mặt +10, muộn +5, có phép 0, vắng 0; BTVN +%÷10; vở ghi Đầy đủ +5, sạch đẹp +8; KT: điểm × 3; luyện đề: mỗi câu đúng +2, tối đa 200 EXP/ngày từ luyện đề.
   - EXP học tập tính lại từ `HocTap` sau mỗi lần đồng bộ (không cộng trùng).
3. **Nhập ngân hàng câu từ Word** (Sonnet): script Python đọc .docx → `NganHangCau`; công thức chuyển sang LaTeX (hiện bằng KaTeX), câu có hình lưu ảnh lên Drive. Làm thử 1 file cho thầy duyệt trước.
4. **App học sinh** (Opus thiết kế màn hình mẫu → Sonnet làm): thanh dưới 4 mục
   - **Học tập**: thẻ tháng (chuyên cần %, BTVN %, vở ghi, điểm KT), biểu đồ điểm theo tháng, cảnh báo thiếu bài.
   - **Luyện đề**: chọn chương → đề 10 câu ngẫu nhiên, chấm ngay, xem lời giải, +EXP; sổ câu sai.
   - **Xếp hạng**: tuần / mùa / tiến bộ nhiều nhất, theo lớp và toàn trung tâm.
   - **Tôi**: cấp, EXP, chuỗi ngày, huy hiệu, nhiệm vụ ngày.
   - Lên cấp, nhận huy hiệu: hiện toàn màn hình.
5. **Trang quản lý của thầy**: danh sách lớp (dán link Sheet lớp), xác nhận `ChoGhep` + gộp 2 mã, cấp/in PIN, sửa `CauHinh`, xem lớp (ai tụt, ai thiếu bài).
6. **Kiểm thử + phát hành** (Sonnet): bộ mô phỏng `gasmock` như app 90 Days, chạy đồng bộ trên TEST.xlsx, Playwright chụp màn hình 430px; thầy dán Code.gs + Triển khai; em đẩy index.html.

## Mức tốn (ước lượng)
- Bước 1–2: 1 phiên Sonnet vừa. Bước 3: 1 phiên nhỏ + duyệt 1 file mẫu. Bước 4–5: phiên lớn nhất (giao diện). Bước 6: 1 phiên Sonnet.
- Mỗi bước làm trong phiên riêng, chuyển giao bằng NHAT-KY.md.

## Kiểm tra
- Đồng bộ TEST.xlsx: số dòng `HocTap` = số HS × tháng; đối chiếu 5 em bất kỳ giữa Sheet lớp và app (điểm danh, BTVN %, điểm KT) bằng script.
- EXP: test node cho hàm tính EXP (thuần) với dữ liệu mẫu, đồng bộ 2 lần không cộng trùng.
- Luyện đề: làm 1 đề trên app giả lập, kiểm `LuotLuyen` và giới hạn EXP/ngày.
- Giao diện: ảnh chụp 430px, nền sáng/tối, `node --check` sau khi xoá ghi chú.

## Thầy cần làm
- Gửi danh sách link Sheet các lớp (chỉ cần quyền xem cho tài khoản chạy Apps Script).
- Tạo project Apps Script, dán Code.gs, cấp quyền, Triển khai (em gửi link và mã).
- Duyệt: luật EXP, 1 file Word câu hỏi mẫu, màn hình mẫu.
