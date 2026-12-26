# Hợp đồng mô-đun App Học Tập v0.6.0

App: Apps Script (Code.gs, Api.gs, QuanLy.gs) + Google Sheet + giao diện `index.html` (GitHub Pages).
Mỗi tính năng là 1 mô-đun. **Chỉ tạo tệp của mô-đun mình**, không sửa tệp chung.

## Tệp của mỗi mô-đun (thay `<x>` / `<X>`)
- `cong-cu/giao-dien-v06/mod_<x>.js`: mã giao diện (thường, không bọc `<script>`)
- `cong-cu/giao-dien-v06/mod_<x>.css`
- `Mod<X>.gs`: mã máy chủ
- `test/test_mod_<x>.js`: kiểm thử bằng node

KHÔNG sửa: `index.html`, `index.pre*.html`, `Code.gs`, `Api.gs`, `QuanLy.gs`, `build_ui06.py`, tệp của mô-đun khác.
Cần lõi thêm gì: ghi vào phần "Đề nghị lõi" khi báo cáo, phiên điều phối sẽ thêm.

## Dựng và xem thử
- Dựng ra tệp thử (KHÔNG ghi đè index.html):
  ```
  python cong-cu/giao-dien-v06/build_ui06.py "%TEMP%/thu_<x>.html"
  ```
  Bộ dựng ghép mọi `mod_*.js` (chèn trước `function khoiDong`) và `mod_*.css` (cuối `<style>`), rồi tự kiểm tra không có `//` trong script.
- Xem demo: chép tệp thử vào scratchpad của mình cùng `demo.js`, mở bằng http server, thêm `?demo=1`, đăng nhập HS0001 / PIN 1234.
  - demo.js là dữ liệu mẫu, không có `d.mod`: mô-đun phải chạy được khi thiếu dữ liệu.
  - Có thể giả `S.data.mod` trong console để xem.
- Kiểm cú pháp: `node --check` trên các tệp `cong-cu/giao-dien-v06/_chk*.js` mà bộ dựng sinh ra.

## Giao diện: móc nối có sẵn
Biến và hàm dùng chung:
- `S` là trạng thái: `S.data` là dữ liệu `layDuLieu`, `S.token`, `S.tab`.
- `$`, `esc`, `call`, `toast`, `so`, `luu(k,v)`, `doc(k)` (localStorage).

Gắn vào sự kiện bằng `onHook(ten, f)`:
| Sự kiện | Tham số | Lúc nào |
|---|---|---|
| `khoi_dong` | không có | đầu `batDau()` |
| `du_lieu` | `d` (dữ liệu mới, có `d.mod`) | sau mỗi lần tải dữ liệu |
| `sau_ve` | tên màn: `hoc`, `luyen`, `de`, `hang`, `toi`, `dn` | sau mỗi lần vẽ màn |
| `nop_bai` | `kq` (`soCau`, `soDung`, `exp`, `lenCap`, `cap`, `ketQua`) | vừa chấm xong |
| `len_cap` | `cap` | trước khi hiện màn lên cấp |
| `xep_hang` | `{r, loai, pham}` | đã vẽ bảng xếp hạng; mỗi bạn có `[data-hs="<mã>"]` |

Ô trống để điền nội dung (tìm bằng `$('slot-…')` trong `sau_ve`; luôn kiểm tra có tồn tại):
| Ô | Vị trí |
|---|---|
| `slot-brand` | trên thanh logo, cạnh nút sáng/tối (nút nhỏ, ví dụ tắt tiếng) |
| `slot-hoc-top` | đầu màn Học tập |
| `slot-luyen-top` | đầu màn Luyện đề |
| `slot-kq` | dưới khung điểm khi xem kết quả |
| `slot-hang-top` | đầu màn Xếp hạng |
| `slot-toi-top` | dưới thẻ cấp, màn Tôi |
| `slot-toi-giua` | dưới 3 ô số liệu, màn Tôi |
| `slot-toi-cuoi` | dưới Huy hiệu, màn Tôi |

Phân chia ô:
- A. Linh vật: `slot-toi-top`, `slot-hoc-top` (lời chào ngắn).
- B. Hiệu ứng: `slot-brand`, `slot-toi-cuoi`.
- C. Chuỗi: `slot-toi-giua`.
- D. Thử thách: `slot-luyen-top`, `slot-hang-top`; hồ sơ bạn qua `xep_hang`.

Màn hình toàn phần dùng `hienOver(html, xong)`:
- Có hàng chờ, nên báo lần lượt.
- Nút có `data-dong="..."` sẽ đóng màn và gọi `xong(giá_trị)`.
- Không tự ghi vào `$('over')`.

## Máy chủ: móc nối có sẵn
- **Gọi từ giao diện:** `call('mod<Ten>', [S.token, ...])`.
  - `goi()` nhận mọi hàm toàn cục tên `mod[A-Z]…` (chữ, số).
  - Dòng đầu luôn là `var hs = auth_(token);` (hs có `ma`, `hoTen`, `lop`).
- **Gắn dữ liệu vào `layDuLieu`:** khai báo `function modDuLieu<Ten>_(hs, d) { return {...}; }`.
  - `<Ten>` thuộc `LinhVat`, `HuyHieuAn`, `Chuoi`, `ThuThach`.
  - Kết quả nằm ở `d.mod.<Ten>`; lỗi thì thành `{loi}`.
  - Phải nhanh, không ghi Sheet.
- **Hàm có sẵn:**
  - `luotCuaHs_(ma)`: mọi lượt luyện `{thoiGian 'yyyy-MM-dd HH:mm:ss', soCau, soDung, exp}`;
  - `expCuaHs_(ma)`, `homNay_()`, `gioNay_()`, `docBang_(tab)`, `docCauHinh_()`;
  - hằng `TAB`; `d.huyHieu`, `d.exp` (`chuoi`, `tong`, `cap`…).
- **Tab mới:** mô-đun tự tạo khi cần (`getSheetByName || insertSheet`, viết hàng tiêu đề). Ghi trong `LockService.getScriptLock()`. Cột ngày để dạng chữ.
- **Sheet lớp của thầy chỉ ĐỌC**, không bao giờ ghi.

## Luật bắt buộc
- Trong mã giao diện **không có `//`** (Apps Script cắt mất). Ghi chú dùng `/* */`, link viết tách `'https:' + '/' + '/...'`.
- ES5 cho giao diện (`var`, `function`), giống mã hiện có.
- Màu dùng biến CSS có sẵn: `--primary`, `--mint`, `--sky`, `--gold`, `--peach`, `--pink`, `*-soft`, `--card`, `--ink`, `--muted`, `--line`.
  - Kiểm cả nền tối (mặc định) và sáng (`html[data-theme=light]`).
  - Kiểm cả khổ 375px và máy tính ≥900px (`#app[data-v=...]` có bố cục cột).
- Tên lớp CSS có tiền tố riêng của mô-đun (ví dụ `lv-`, `fx-`, `ch-`, `tt-`) để không trùng.
- Không vẽ nhân vật có bản quyền. Tiếng Việt, xưng "em" với học sinh, ngắn gọn.
- Hiệu ứng tôn trọng `prefers-reduced-motion`.

## Kiểm thử máy chủ
Theo mẫu `test/test_api.js`: ghép rồi chạy.
```
cat Code.gs Api.gs QuanLy.gs Mod<X>.gs > <scratch>/Code.js
node test/test_mod_<x>.js <scratch>/Code.js test/du-lieu/test.json test/du-lieu/bank.json
```
`test/test_api.js` cũng phải vẫn 51/51.

## Xong việc
- Ghi 1 dòng vào `NHAT-KY.md` (cuối tệp).
- Báo lại: danh sách tệp, kết quả test, tab Sheet mới (tên, cột), đề nghị lõi nếu có.
