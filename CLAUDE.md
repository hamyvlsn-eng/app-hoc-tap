# App Học Tập – đọc trước khi sửa

Kho này là **nơi duy nhất** chứa mã nguồn (từ 27/12/2026). Kho CÔNG KHAI: không đưa lên dữ liệu học sinh, khoá, PIN, đề có đáp án.

## Sửa mã
1. Lấy bản mới nhất: `git pull --no-rebase origin main` (hoặc clone mới).
2. Lần đầu trong máy làm việc: giải nén dữ liệu thử (đã nằm trong .gitignore). Đọc Project doc `claude/app/rieng-tu.b64` lấy local_file rồi `base64 -d "<local_file>" > /tmp/rt.zip && unzip -qo /tmp/rt.zip -d .`
3. Sửa trong:
   - `ban-giao/cong-cu/giao-dien-v07/mod_*.js|css` – giao diện (không chứa `//`; ghép theo thứ tự tên tệp)
   - `ban-giao/ma-nguon/*.gs`, `supabase/functions/api/*.mjs` – máy chủ (chạy cho cả hai bản ngay)
   - `ban-giao/demo*.js` – dữ liệu minh hoạ; ảnh đặt thẳng trong `docs/anh/`
   - KHÔNG sửa tay `docs/beta/index.html`, `docs/index.html`, `docs/gs.js`, `docs/may-chu.js`, `docs/demo*.js`: máy dựng ra.
4. Đẩy **chỉ bằng** `bash cong-cu/day.sh "Beta: mô tả"`: tự dựng, kiểm thử, ghép với bản mới nhất, đẩy. Chạy khoảng 1–3 phút.
   - Không `git push` tay, không `--force`, không chép đè cả thư mục từ bản cũ.
   - Báo "hai cuộc sửa cùng một chỗ": mở tệp, giữ cả hai ý, `git add`, `git commit --no-edit`, chạy lại day.sh.
5. Bản chính thức chỉ thay khi cô nhắn "up": `UP=1 bash cong-cu/day.sh "x.y.z: mô tả"` (các bước ở Project doc `claude/app/dung-va-up.md`).

Thêm tệp `.gs` mới: thêm tên vào `THU_TU` trong `ban-giao/cong-cu/chay_test.py`. Chi tiết mã: `ban-giao/CLAUDE.md`, `ban-giao/TAI-LIEU/`.
