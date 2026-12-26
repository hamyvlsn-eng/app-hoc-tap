# 06 – Sửa code

Bạn không cần biết lập trình sâu: cách dễ nhất là **nhờ AI sửa** (Claude Code, hoặc Claude/ChatGPT trên web) rồi làm đúng quy trình kiểm và đưa lên dưới đây.

## Chuẩn bị một lần
- Cài Python 3 và Node.js (xem 02).
- Nên cài **Claude Code** (claude.com/claude-code) và mở thư mục gói bằng nó: AI sẽ tự đọc `CLAUDE.md` và bộ `TAI-LIEU/` nên hiểu dự án ngay.
- Giữ một bản sao nguyên gói trước khi sửa lần đầu (ví dụ nén thành `goc.zip`).

## Quy trình mỗi lần sửa (7 bước)

1. **Sao lưu** tệp sắp sửa: chép thành tên có đuôi khác, ví dụ `Api.gs` → `Api.bak-2027-01-15.gs` để ngoài thư mục `ma-nguon/`, hoặc nén cả gói.
2. **Sửa** đúng tệp (xem bảng "Muốn sửa X thì mở tệp nào" ở 04):
   - Máy chủ: sửa `ma-nguon/*.gs`.
   - Giao diện: sửa `cong-cu/giao-dien-v07/mod_*.js/css` (hoặc `v06`, hoặc `index.pre06.html`). **Không sửa thẳng `ma-nguon/index.html` hay `phat-hanh/index.html`**: lần dựng sau sẽ ghi đè mất.
3. **Kiểm thử**:
   ```
   python cong-cu/chay_test.py
   ```
   Phải ra `TẤT CẢ ĐẠT`. Nếu thêm tính năng máy chủ, nhờ AI thêm cả test vào `test/`.
4. **Dựng giao diện** (chỉ khi có sửa giao diện):
   ```
   python cong-cu/phat_hanh.py
   ```
   Lệnh này ghi ra `ma-nguon/index.html` và `phat-hanh/index.html`, giữ nguyên mã triển khai.
   Xem thử trước: chép `ma-nguon/index.html` ra gốc gói, mở bằng trình duyệt với đuôi `?demo=1`.
5. **Đưa máy chủ lên**: mở Apps Script, dán đè nội dung từng tệp đã sửa (cả tệp `index` nếu có sửa giao diện) → Lưu. Kiểm số dòng khớp với tệp trên máy.
6. **Triển khai**: Triển khai → **Quản lý triển khai** → bút chì → Phiên bản: **Mới** → Triển khai. (KHÔNG chọn "Tùy chọn triển khai mới".)
7. **Đưa giao diện lên** (nếu sửa giao diện): trên kho GitHub `hoc-tap` → Add file → Upload files → kéo `phat-hanh/index.html` (và tệp khác nếu đổi) → Commit. Đổi số `CACHE` trong `phat-hanh/sw.js` (ví dụ `hoctap-0-7-3` → `hoctap-0-7-4`) rồi tải lên luôn `sw.js`, để điện thoại học sinh nhận bản mới.

Cuối cùng ghi một dòng vào `NHAT-KY.md`: ngày – đã sửa gì – test ra sao.

## Câu lệnh mẫu để nhờ AI

Mở thư mục gói bằng Claude Code rồi dán một trong các câu dưới (sửa phần trong ngoặc nhọn). Với AI trên web, đính kèm thêm các tệp được nêu trong câu.

**Luôn mở đầu bằng:**
> Đọc CLAUDE.md và TAI-LIEU/04-BAN-DO-MA.md, TAI-LIEU/06-SUA-CODE.md. Làm theo quy trình 7 bước ở 06. Sửa xong chạy `python cong-cu/chay_test.py` và (nếu sửa giao diện) `python cong-cu/phat_hanh.py`, báo cho tôi tệp nào cần dán lên Apps Script và tệp nào cần tải lên GitHub.

Rồi thêm yêu cầu cụ thể:

1. **Đổi màu:** "Đổi màu chủ đạo của app sang <màu, ví dụ xanh dương #1E6FD9> cho cả chế độ sáng và tối, sửa trong `mod_zmau.css`."
2. **Đổi tên/biểu tượng:** "Đổi tên app thành <tên mới> ở thanh trên, tiêu đề trang và `manifest.webmanifest`; thay 3 tệp biểu tượng bằng ảnh <đường dẫn ảnh> (cắt vuông, đủ cỡ 192, 512, 180)."
3. **Đổi số câu mỗi đề:** "Đổi số câu mỗi lượt luyện đề từ 10 thành <15>, sửa trong `Api.gs` hàm layDe, cập nhật test liên quan."
4. **Thêm loại điểm:** (không cần AI) thêm dòng ở tab `LoaiDiem`.
5. **Thêm nhiệm vụ ngày:** "Thêm nhiệm vụ ngày '<Luyện 2 đề>' thưởng <10> EXP, viết ở `Api.gs` (layDuLieu), hiện ở màn Tôi."
6. **Thêm huy hiệu:** "Thêm huy hiệu ẩn '<tên>' đạt khi <điều kiện>, sửa `ModHuyHieuAn.gs` và lời thoại trong `mod_hieuung.js`, thêm test."
7. **Thêm kiểu câu mới:** "Thêm kiểu câu <[CHON2] chọn 2 đáp án đúng>: mẫu chữ trong `docMauDe_`, chấm ở máy chủ (`ModDe.gs`), hiển thị cảm ứng trong `mod_de.js`, thêm test vào `test_mod_de.js`, cập nhật mẫu chữ ở TAI-LIEU/03."
8. **Thêm cột đọc từ Sheet lớp:** "Sheet lớp có thêm nhóm cột '<TÊN NHÓM>'. Đọc nhóm này trong `docTabThang_` (Code.gs), tính EXP <cách tính>, hiển thị ở màn Học tập. Dùng `test/du-lieu/test.json` để test."
9. **Sửa lỗi:** "Học sinh báo: <mô tả hiện tượng, dán nguyên dòng lỗi nếu có>. Tìm nguyên nhân, sửa, thêm test bắt lỗi này."
10. **Đổi đề Word sang Kho đề:** "Chuyển đề <tệp .docx/.pdf> sang mẫu chữ Kho đề (xem TAI-LIEU/03), tính lại mọi đáp án bằng Python, câu có hình thì cắt ảnh vào `phat-hanh/anh/`. Kiểm bằng `node cong-cu/kiem_de.js`."

## Quy tắc khi sửa (nhắc AI nếu nó quên)
- Không đặt hai hàm trùng tên trong các tệp `.gs`.
- Hàm giao diện được gọi: tên `mod…`/`gv…`, không `_` cuối, tham số đầu là `token`, dòng đầu kiểm vé (`auth_`/`gvAuth_`).
- Ghi Sheet thì khoá `LockService`.
- Trong giao diện: không dùng chú thích `//` trong `<script>`; không sửa thẳng `index.html`; tệp sao lưu đuôi `.bak`.
- Mỗi đáp án/số liệu trong đề tính lại bằng Python.
- Không đưa dữ liệu học sinh vào kho GitHub (kho công khai).

## Quay về bản cũ khi sửa hỏng
- **Máy chủ:** Apps Script → Quản lý triển khai → bút chì → Phiên bản: chọn **số phiên bản cũ** → Triển khai. Học sinh dùng lại bản cũ ngay, link không đổi. Sau đó dán lại tệp sao lưu vào trình chỉnh sửa.
- **Giao diện:** trên GitHub mở `index.html` → History → chọn lần trước → nút "…" → Revert, hoặc tải lại tệp sao lưu lên.
- **Dữ liệu Sheet:** Tệp → Lịch sử phiên bản.

## Nâng cấp lớn về sau (gợi ý)
- **Hơn ~1000 học sinh, hoặc cần nhanh hơn:** chuyển máy chủ từ Apps Script + Sheet sang một nền tảng có cơ sở dữ liệu thật (ví dụ Supabase: Postgres + hàm máy chủ). Giao diện gần như giữ nguyên, chỉ đổi hàm `call()` sang địa chỉ mới; mỗi tab Sheet thành một bảng (xem bảng cột ở 05). Đây là việc cho lập trình viên, ước vài ngày công.
- **Đưa vào web có sẵn:** xem 07.
