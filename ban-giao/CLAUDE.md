# CLAUDE.md – APP HỌC TẬP

> Cách sửa và đẩy: theo `CLAUDE.md` ở thư mục gốc của kho. "Thư mục APP HOC TAP - SUPABASE" nhắc bên dưới nay là thư mục gốc.

## Đọc trước khi làm
- Tài liệu đầy đủ ở `TAI-LIEU/` (00 → 08). Bản đồ tệp: `TAI-LIEU/04-BAN-DO-MA.md`; dữ liệu + API: `05`; quy trình sửa: `06`; tích hợp web: `07`.
- Nhật ký: `NHAT-KY.md` – mỗi phiên ghi 1 dòng (đã xong / đang dở / bước tiếp).
- `KE-HOACH-GD1.md` và `cong-cu/giao-dien-v07/HOP-DONG.md` là tài liệu thiết kế cũ, có chỗ đã khác mã: mã là chuẩn.

## Lệnh hay dùng
- Kiểm thử toàn bộ: `python cong-cu/chay_test.py` (phải ra TẤT CẢ ĐẠT trước khi dựng bản Supabase).
- Dựng giao diện (thêm thẻ PWA): `python cong-cu/phat_hanh.py` → `phat-hanh/index.html`. Cờ beta dùng chung: `LA_BETA` trong `index.pre06.html`.
- Kiểm tệp đề Kho đề (nạp đủ 9 tệp .gs như máy chủ thật): `node cong-cu/kiem_de.js <tệp.txt>`.
- Sửa tài liệu xong: `python cong-cu/tao_huong_dan_html.py` để dựng lại `HUONG-DAN.html`.

## Kiến trúc (đã chốt)
- Máy chủ: mã `ma-nguon/*.gs` (viết theo kiểu Apps Script) chạy trên Supabase qua lớp giả lập ở thư mục `APP HOC TAP - SUPABASE` (bảng `bang_tab` thay Google Sheet). Bản Apps Script gắn Sheet đã bỏ từ 23/12/2026.
- Giao diện: `phat-hanh/index.html`, đưa lên GitHub Pages bằng `node cong-cu/dung.mjs` của thư mục Supabase (bản beta ở /beta/, UP=1 thay bản chính thức).
- Sheet lớp (1 file/lớp, 1 tab/tháng `T11_2026`, tiêu đề dòng 1–4, HS từ dòng 5) do người khác nhập: app CHỈ ĐỌC, không ghi. Cột đọc theo tên tiêu đề vì vị trí lệch giữa các tháng.
- Mã HS trên Sheet lớp đổi mỗi tháng → database tự cấp mã cố định, ghép theo lớp + họ tên + ngày vào lớp; ca không chắc vào tab ChoGhep chờ xác nhận.
- Nộp vở ghi / BTVN bằng ảnh (từ 26/12/2026, `ModNopVo.gs` + `supabase/functions/api/nopvo.mjs` + `mod_nopvo.js`): chỉ lớp trong CauHinh NOP_VO_LOP; ảnh ở kho riêng tư `anh-vo`; Gemini (secret GEMINI_API_KEY, gói miễn phí) so với ảnh bảng, hết lượt → chờ cô duyệt tay; bài đạt/chờ được cộng vào vở/BTVN khi đồng bộ nếu Sheet chưa ghi ngày đó.
- Điểm lớp tự động (v0.8, `ModTuDong.gs`): sinh dòng `DiemLop` Nguon=`tudong` theo tab `QuyTacDiem`, chống trùng bằng cột `KhoaTuDong`, chạy cuối `dongBo_` và sau `nopBai`. `dongBo_(lop)` = đồng bộ 1 lớp. Chi tiết: TAI-LIEU/09.
- Kho đề KHTN 6–9 (v0.9, `ModKhoDe.gs`): `CT_KHTN` mục lục SGK, NganHangCau cột Lop/Mon/Bai, tab BoDe, `gvKhoTim`, `gvBoDe*`, `docxXmlSangMau_` (Word → mẫu chữ), học sinh lọc theo khối (`nganHangHs_`). Chi tiết: TAI-LIEU/10.
- Quy mô ~100 HS, về sau ~1000.
- Sửa mã xong: chạy `python cong-cu/chay_test.py`, rồi dựng bản Supabase (xem README của thư mục Supabase).
- Giao diện dựng bằng `python cong-cu/phat_hanh.py` (gọi build_ui07 → build_ui06 → index.pre06.html); mỗi mô-đun một tệp `mod_*.js/.css`, không sửa thẳng index.html. Không xoá `index.pre06.html`.

## Chuyển đề sang Kho đề
- File đề để ở `ngan-hang/<tên-đề>.txt`, đúng mẫu `docMauDe_` (ma-nguon/ModDe.gs). Kiểm bằng `node cong-cu/kiem_de.js <tệp>` phải ra 0 lỗi (chỉ nạp ModDe.gs là chưa đủ: soTLN_ nằm ở Api.gs).
- Kiểu câu: [TN] (đáp án đúng có dấu *), [DS1] … => Đ/S, [DS] (4 ý a–d, mỗi ý => Đ/S), [TLN] … => số, [DIEN] (chỗ trống ___), [GHEP], [SAPXEP]. Mẫu đầy đủ: TAI-LIEU/03. Dòng phụ: `Lời giải: …`, `Ảnh: <link>`.
- Câu khó/nhiều ý thì tách thành nhiều câu ngắn, mỗi câu tự đủ dữ kiện. TLN: đáp án chỉ là số, câu kết thúc bằng "Đơn vị: … . Làm tròn tới hàng …".
- Mọi đáp án tính lại bằng Python. Đáp án gốc sai thì sửa theo kết quả tính và ghi vào NHAT-KY.
- Công thức MathType mất khi đọc bằng python-docx: xuất PDF bằng Word rồi đọc chữ bằng PyMuPDF.
- Câu có hình chưa làm: ghi vào `ngan-hang/CAU-CO-HINH-CHUA-LAM.md`, KHÔNG ghi dòng `BỎ QUA:` trong tệp đề (máy chủ gộp nó vào câu cuối và loại câu đó).
- Câu có hình: cắt hình từ PDF đề gốc thành PNG, đặt `phat-hanh/anh/<MÃ-ĐỀ>-C<số>.png`, đẩy kho TEN-GITHUB/hoc-tap, thêm dòng `Ảnh: https://TEN-GITHUB.github.io/hoc-tap/anh/…` dưới câu. Ảnh trên GitHub Pages ai có link cũng xem được.
- Câu GHEP: vế trái không được chứa " = "; tránh dùng "=" ở vế phải cho dễ đọc.
