# 02 – Cài đặt lần đầu

Khoảng 45 phút. Làm lần lượt, không bỏ bước.

## Cần chuẩn bị
- **Một tài khoản Google** dùng lâu dài (tốt nhất là tài khoản công việc). App chạy dưới tên tài khoản này: nó đọc Sheet các lớp và ghi vào database.
- **Một tài khoản GitHub** (miễn phí, đăng ký ở github.com).
- **Python 3** trên máy tính (python.org → Download; khi cài nhớ tick "Add Python to PATH").
- **Node.js** (nodejs.org, bản LTS): chỉ cần khi chạy kiểm thử hoặc sửa code.

Cách mở "cửa sổ lệnh" trong thư mục gói (Windows): mở thư mục gói trong File Explorer → bấm vào thanh địa chỉ → gõ `powershell` → Enter.

## Bước 1. Dựng database và máy chủ
1. Chép cả thư mục gói vào Google Drive (hoặc để trên máy đều được).
2. Vào sheets.google.com → tạo bảng tính trống, đặt tên `DATABASE APP HỌC TẬP`.
3. Trong bảng tính: **Tiện ích mở rộng → Apps Script**. Bấm bánh răng (Cài đặt dự án) → Múi giờ: **(GMT+07:00) Hà Nội**.
4. Trở lại mục Trình chỉnh sửa (biểu tượng `< >`). Tệp `Code.gs` có sẵn: xoá hết nội dung, dán nội dung `ma-nguon/Code.gs`.
5. Bấm **+ → Tập lệnh** để tạo lần lượt 8 tệp, đặt **đúng tên** (không gõ đuôi `.gs`), dán nội dung tệp cùng tên trong `ma-nguon/`:
   `Api`, `QuanLy`, `ModChuoi`, `ModDe`, `ModDiem`, `ModHuyHieuAn`, `ModLinhVat`, `ModThuThach`, `ModTuDong`.
6. Bấm **+ → HTML**, đặt tên `index` (chữ thường), dán `ma-nguon/index.html`.
7. Bấm **Lưu** (biểu tượng đĩa). Kiểm: mỗi tệp trên Apps Script có số dòng bằng tệp gốc (dán bị cụt là lỗi hay gặp).
8. Tải lại trang bảng tính. Trên thanh menu xuất hiện **App Học Tập**. Chọn **1. Cài đặt các tab**.
   Lần đầu Google hỏi quyền: chọn tài khoản → **Nâng cao → Đi tới … (không an toàn) → Cho phép**. Đây là mã của chính bạn nên an toàn.
   Kết quả: các tab trống được tạo, tab `CauHinh` có sẵn cấu hình EXP mặc định. Khoá bí mật `TOKEN_SECRET` tự sinh trong Script Properties; không chép cho ai.

## Bước 2. Triển khai máy chủ và điền cấu hình
1. Trong Apps Script: **Triển khai → Tùy chọn triển khai mới** → bánh răng → **Ứng dụng web**.
   - Thực thi bằng: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
   Bấm Triển khai. Chép **Mã triển khai** (chuỗi dài bắt đầu bằng `AKfycb`).
2. Mở cửa sổ lệnh trong thư mục gói, chạy (thay 2 chỗ trong ngoặc nhọn):
   ```
   python cong-cu/dien_cau_hinh.py <MÃ_TRIỂN_KHAI> <TÊN_GITHUB>
   ```
   Ví dụ: `python cong-cu/dien_cau_hinh.py AKfycbx123abc nguyenvana`. Lệnh điền mã vào giao diện và link ảnh vào các đề.
3. Dán lại `ma-nguon/index.html` (đã được điền) vào tệp `index` trên Apps Script → Lưu.
4. **Triển khai → Quản lý triển khai → bút chì → Phiên bản: Mới → Triển khai.** (Từ giờ, mỗi lần sửa đều làm đúng cách này để link không đổi.)

## Bước 3. Đưa giao diện lên GitHub Pages
1. Đăng nhập GitHub → **New repository** → tên `hoc-tap`, chọn **Public** → Create.
2. Bấm **uploading an existing file** → kéo thả **toàn bộ nội dung bên trong** `phat-hanh/` (`index.html`, `sw.js`, `manifest.webmanifest`, 3 tệp PNG, thư mục `anh/`). Không kéo cả thư mục `phat-hanh`. Bấm Commit changes.
3. **Settings → Pages** → Source: Deploy from a branch → Branch `main`, thư mục `/ (root)` → Save.
4. Khoảng 1 phút sau, app ở `https://<TÊN_GITHUB>.github.io/hoc-tap/`. Mở thử trên điện thoại.
5. Về bảng tính, tab `CauHinh`: dòng `LINK_APP` điền link trên (link này in trên phiếu PIN).
6. Menu **4. Bật tự động (mỗi giờ + điểm lớp tự động)**: đồng bộ và cộng điểm lớp tự động mỗi giờ từ 7 đến 22 giờ (đổi ở `TUDONG_GIO_TU`, `TUDONG_GIO_DEN`) và lúc `GIO_DONG_BO`. Xem 09.

Lưu ý: kho `hoc-tap` công khai, ảnh trong `anh/` ai có link cũng xem được. Chỉ đặt ảnh đề bài ở đó.

## Bước 4. Nạp lớp và học sinh
Xem chi tiết ở [03-VAN-HANH-HANG-NGAY.md](03-VAN-HANH-HANG-NGAY.md), mục "Thêm lớp mới". Tóm tắt: tab `Lop` điền lớp → menu **2. Đồng bộ ngay** → xử lý tab `ChoGhep` → menu **3** → menu **5. Cấp PIN** → in phiếu.

## Bước 5. Giáo viên và đề
1. Menu **9. Đặt mật khẩu giáo viên** cho từng giáo viên.
2. Giáo viên mở app → nút **GV** ở màn đăng nhập → vào **📚 Kho đề** → dán chữ từng tệp `ngan-hang/de-hk1-ly10-kntt-de*.txt`.
   Đề 1: dùng `de1.mau.txt` (bản có thêm câu 4 và 14 có hình) thay cho `de1.txt`.
3. Câu trong `ngan-hang/KLT101.xlsx`: chép các dòng câu (bỏ dòng tiêu đề), dán vào tab `NganHangCau` từ ô A2.

## Kiểm sau khi cài
- Mở app → chọn lớp → chọn tên → nhập PIN → thấy màn **Tôi**.
- Làm một lượt luyện đề → EXP tăng; tab `LuotLuyen` có dòng mới.
- Đăng nhập GV → cộng 1 điểm cho một em → em đó thấy thông báo điểm mới ở màn **Lớp**.
- Nên tạo một tài khoản thử: mã `TN0001`, lớp `THỬ NGHIỆM` (mã TN không bị tính vào tổng kết lớp thật).
