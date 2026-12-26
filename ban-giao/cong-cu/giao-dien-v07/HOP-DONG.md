# Hợp đồng mô-đun App Học Tập v0.7.0

Đọc trước:
- `cong-cu/giao-dien-v06/HOP-DONG-MO-DUN.md`: luật chung, móc nối, ô trống, cách kiểm thử. Vẫn áp dụng hết.

v0.7 thêm 4 mô-đun. **Mỗi phiên chỉ tạo tệp của mình.** Không sửa:
- tệp chung: `index.html`, `Code.gs`, `Api.gs`, `QuanLy.gs`, `build_ui0*.py`, `demo.js`;
- tệp mô-đun cũ;
- tệp của phiên khác.

Cần lõi thêm gì: ghi vào "Đề nghị lõi" khi báo cáo.

## Dựng và xem thử
```
python cong-cu/giao-dien-v07/build_ui07.py "%TEMP%/thu_<x>.html"
```
- Bộ dựng lấy bản v0.6, thêm lõi v0.7, rồi ghép mọi `cong-cu/giao-dien-v07/mod_*.js/.css`. Không ghi đè index.html.
- **Demo:** chép tệp thử + `demo.js` + `demo_<x>.js` của mình vào scratchpad, mở bằng http server, thêm `?demo=1`.
  - Học sinh: HS0001 / PIN 1234.
  - Lõi tự nạp `demo.js`, `demo_diem.js`, `demo_gv.js`, `demo_de.js` (tệp nào thiếu thì bỏ qua).
  - `demo_<x>.js` để ở thư mục gốc APP HOC TAP, **không** phát hành. Mở rộng giả lập theo mẫu:
    `var cu = window.DEMO_CALL; window.DEMO_CALL = function (fn, a) { if (fn === 'modDiemLop') return Promise.resolve({...}); return cu(fn, a); };`

## Lõi v0.7 có sẵn (đã làm)
- Thanh dưới: `toi` (Tôi) · `lop` (Lớp) · `hoc` · `luyen`. Mở app vào `toi`.
- **Màn do mô-đun vẽ:** gán `MAN.<tab> = function () { ... }`.
  - `ve()` gọi nó thay cho màn mặc định.
  - Mô-đun tự đặt `$('app').dataset.v = '<tab>'`, tự vẽ `$('app').innerHTML`, rồi gọi `HOOK('sau_ve', '<tab>')`.
- **Bảng xếp hạng cũ:** `S.tab = 'hang'; ve();` vẫn mở `veXepHang()` (Toàn trung tâm: `S.xh.pham = 'tatCa'`).
- **Ô mới:** `slot-toi-dau`, ở đầu màn Tôi, trên thẻ cấp.
- **Linh vật:** em đổi được nhiều lần. Vẽ linh vật của 1 em:
  - `LVH.evo(ln, 'base', lvMuc(cap))` trả SVG;
  - `ln` thuộc `LV_DS`; tên con vật `LV_XUNG[ln]`;
  - chưa chọn thì dùng 🥚.
- **Hồ sơ bạn + cổ vũ** (mô-đun D v0.6): `ttMoHoSo(ma)`.
- **Hiệu ứng:** `fxPhao(lon)` (pháo hoa), `fxSfx(n)` (âm thanh). Thông báo toàn màn hình: `hienOver(html, xong)`.
- **Trang giáo viên:** trong `batDau()`, nếu `window.GV && GV.batDau()` trả `true` thì luồng học sinh không chạy.
- **Kiểu câu mới (giao diện):** `CAU_KIEU[loai] = { ten, ve(el, cau, traLoi, ghi), hien(cau, giaTri) }`.
  - `ten`: nhãn trên đầu câu.
  - `ve(el, cau, traLoi, ghi)`: vẽ phần trả lời vào `el`; mỗi lần em đổi đáp án thì gọi `ghi(chuoi)`.
  - `hien(cau, giaTri)`: trả HTML hiện đáp án hoặc câu trả lời ở màn kết quả.
- **Máy chủ:**
  - `goi()` nhận hàm tên `mod[A-Z]…` và `gv[A-Z]…`.
  - `MOD_DS` có thêm `'Diem'`, nên khai báo `modDuLieuDiem_(hs, d)` thì được `d.mod.Diem`.
  - Menu Sheet có mục 9 gọi `datMatKhauGV`; mô-đun A khai báo hàm này.
  - `chamCau_` gọi `CHAM_KIEU_[Loai](cau, traLoi)` (0..1) cho kiểu câu lạ.
  - `layDe` gọi `modDeGuiCau_(c, o)` (nếu có) để chỉnh câu gửi về, ví dụ trộn vế ghép.
  - `layDe` lọc `DoKho <= LUYEN_DO_KHO_TOI_DA` (CauHinh, nếu có và còn ≥ 10 câu).

---
## A. Điểm lớp + giáo viên (máy chủ): `ModDiem.gs`, `test/test_mod_diem.js`
Tab mới (tự tạo trong LockService, cột ngày/giờ dạng chữ):

| Tab | Cột |
|---|---|
| `LoaiDiem` | Ma, Ten, Icon, Diem, Bat |
| `DiemLop` | MaLan, ThoiGian, Lop, MaHS, Diem, MaLoai, GhiChu, Nguon, GiaoVien, Xoa |
| `GiaoVien` | Ten, Lop, MatKhauBam, TrangThai |
| `ZoomBiDanh` | Lop, TenZoom, MaHS |
| `ZoomDaNhap` | MaBam, Lop, ThoiGian, GiaoVien |

- **`LoaiDiem`:** điền 8 dòng mẫu, 5 cộng và 3 trừ (ví dụ: 🙋 Phát biểu +1, ⭐ Làm bài tốt +2, 🤝 Giúp bạn +1, 💡 Câu hỏi hay +1, ✅ Hoàn thành BTVN +1, 💤 Mất tập trung −1, 📵 Dùng điện thoại −1, ⏰ Vào muộn −1).
- **`GiaoVien.Lop`:** các lớp phẩy ngăn; `*` = mọi lớp.
- **`DiemLop`:**
  - `Diem` là số nguyên (có thể âm);
  - `Nguon`: `tay` hoặc `zoom`;
  - `Xoa`: `''` hoặc giờ xoá;
  - mã HS đặc biệt `*LOP*` = cộng cả lớp (mỗi em +Diem), ghi 1 dòng cho mỗi em.
- Điểm lớp **không** đụng EXP.

**Kỳ:** `tuan` (từ thứ 2, dùng `dauTuan_`), `thang` (yyyy-MM), `tong`. Dòng có `Xoa` thì bỏ qua.

**Học sinh:**
- `modDuLieuDiem_(hs, d)` → `{ tuan, thang, tong, hang, siSo, moi: [{maLan, diem, ten, icon, ghiChu, thoiGian}] }`.
  - `hang` là thứ hạng điểm tuần trong lớp (đồng hạng tính như nhau).
  - `siSo` = số em đang học trong lớp (dùng `hsDangHoc_()`).
  - `moi` = các lần cộng/trừ sau mốc đã xem (Script Property `DLX_<ma>`), tối đa 10.
- `modDiemLop(token, ky)` → `{ ky, lop, tongLop, ds: [{ma, ten, linhVat, cap, diem}] }`.
  - `ten` là 2 chữ cuối của họ tên; `linhVat` lấy từ `modLinhVatCongKhai_`; `cap` lấy từ `expCuaHs_`.
  - Xếp theo tên (bỏ dấu), không theo điểm.
  - Đệm 30 giây, khoá `dl:<ver>:<lop>:<ky>`.
- `modDiemDaXem(token)` → `{ ok: true }`: ghi mốc đã xem = giờ hiện tại.

**Giáo viên:**
- `gvDangNhap(ten, matKhau)` → `{ token, ten, lop: [...] }`.
  - Token = `'GV:' + ten + '.' + chữ ký` (HMAC qua `biMat_()`, giống `kyToken_`).
  - Khoá 1800 giây sau 5 lần sai (cache `gvsai:<ten>`).
- `gvAuth_(token)` → `{ ten, lop: [...] }`. Sai thì báo `Phiên đăng nhập giáo viên hết hạn.`. Kiểm `lop` ở mọi hàm gv.
- `gvLop(token, lop, ky)` → giống `modDiemLop` + `loai: [{ma, ten, icon, diem}]`.
- `gvCong(token, lop, dsMa, maLoai, diem, ghiChu)` → `{ maLan, so }`.
  - `dsMa` là mảng mã hoặc `['*LOP*']`.
  - `diem` trống thì lấy theo `LoaiDiem`.
  - Các dòng cùng một lần bấm chung `maLan`.
- `gvHoanTac(token, maLan)`: đánh dấu `Xoa` mọi dòng của lần đó. Chỉ người cộng hoặc GV có `*` mới được xoá.
- `gvLichSu(token, lop)` → 30 lần gần nhất: `[{maLan, thoiGian, giaoVien, nguon, ten, icon, diem, soEm, tenEm}]`.
- `gvZoomDoc(token, lop, noiDung)`: chỉ đọc. Trả:
  ```
  { maBam, daNhap: bool,
    dong: [{ tenZoom, soTin, ma, tenHs, diem, cachGhep: 'nho'|'ten'|'' }],
    dsHs: [{ma, ten}] }
  ```
  - `maBam` = SHA-256 nội dung đã chuẩn hoá.
  - `daNhap` = file này đã cộng rồi.
  - `cachGhep`: `nho` = theo ZoomBiDanh, `ten` = khớp tên bỏ dấu (họ tên đầy đủ, hoặc tên Zoom chứa 2 chữ cuối), `''` = chưa ghép.
  - `dsHs` dùng cho ô chọn tay.
- `gvZoomGhi(token, lop, maBam, dong: [{tenZoom, ma, diem}])`:
  - từ chối khi `maBam` đã nhập;
  - ghi `DiemLop` (Nguon `zoom`, MaLoai `ZOOM`);
  - nhớ ZoomBiDanh cho dòng ghép tay;
  - ghi `ZoomDaNhap`.
- **Đọc chat Zoom** (hàm thuần `docChatZoom_(noiDung)` → `[{ten, soTin}]`), 2 dạng:
  1. `10:02:33 From  Nguyễn Văn A  to  Everyone:` rồi dòng sau (có tab) là tin. Có thể có `to  Me (Direct Message)` / `(Privately)`: vẫn tính.
  2. `10:02:33	 From  Nguyễn Văn A : tin nhắn` (dạng cũ, cùng dòng).
  - Bỏ tin của giáo viên (tên trùng tab GiaoVien, hoặc chứa "thầy"/"cô"/"GV" ở đầu).
  - Điểm đề xuất: `min(ZOOM_DIEM_TOI_DA, ZOOM_DIEM_CO_TIN)` khi có ≥ 1 tin. CauHinh mặc định 1 và 3; thêm `ZOOM_DIEM_MOI_TIN` (mặc định 0) cộng thêm cho mỗi tin.
- `datMatKhauGV()`: menu Sheet, theo mẫu `datLaiPin` trong QuanLy.gs. Hỏi tên GV (tạo dòng nếu chưa có, hỏi lớp phụ trách) rồi hỏi mật khẩu (≥ 6 kí tự). Lưu `bam_(ten + ':' + mk)`.
- **Ghi xong:** xoá đệm `dl:` của lớp đó (đơn giản nhất: lưu `DL_VER_<lop>` trong Properties và đưa vào khoá).

**Test:**
- Zoom 2 dạng, tin GV bị bỏ, ghép có/không dấu, nhớ bí danh;
- chống trùng `maBam`;
- hoàn tác;
- GV không cộng được lớp khác;
- khoá sau 5 lần sai;
- hạng đồng điểm;
- `moi` + `modDiemDaXem`;
- `test_api.js` vẫn 62/62.

## B. Màn Lớp + điểm của em (giao diện): `mod_lop.js/.css`, `demo_diem.js`
- **`slot-toi-dau`:** thẻ lớn gồm linh vật của em, "⭐ **12** điểm tuần này", "Thứ **3**/28 trong lớp", và dòng nhỏ "Tháng: 30 · Tổng: 85". Lấy từ `S.data.mod.Diem`; thiếu dữ liệu thì không vẽ.
- **`MAN.lop`:**
  - nút Tuần / Tháng / Tổng;
  - lưới ô: ô đầu "Lớp" (🏫 + `tongLop`), mỗi em 1 ô gồm linh vật SVG (cỡ theo cấp), tên, huy hiệu điểm tròn ở góc (xanh `--mint` khi ≥ 0, đỏ khi < 0);
  - ô của em có viền `--primary`;
  - bấm ô thì `ttMoHoSo(ma)`;
  - cuối màn có nút nhỏ "🏫 Bảng toàn trung tâm" (→ `S.tab = 'hang'`, `S.xh.pham = 'tatCa'`).
  - Lưới: 3 cột ở 375px, 6–8 cột ở máy tính.
- **Tự làm mới:** khi đang ở màn Lớp, gọi lại `modDiemLop` mỗi 30 giây. Dừng khi rời màn hoặc khi tab ẩn (`document.hidden`).
- **Có điểm mới:** khi `d.mod.Diem.moi` có phần tử (hook `du_lieu`), hiện lần lượt bằng `hienOver`: icon to, "+2 Phát biểu", ghi chú, `fxPhao` nếu điểm dương. Đóng hết thì `call('modDiemDaXem', [S.token])`. Màn Lớp tự làm mới thì cũng gọi lại `layDuLieu` nền khi thấy điểm của em đổi.
- Ô điểm âm hiện số âm, không chế giễu. Trừ điểm: chỉ hiện "−1 Vào muộn" nhẹ nhàng, không pháo hoa.

## C. Trang giáo viên (giao diện): `mod_gv.js/.css`, `demo_gv.js`
- **Màn đăng nhập học sinh:** hook `sau_ve` 'dn' thêm nút nhỏ "👩‍🏫 Giáo viên đăng nhập" ở cuối thẻ. Màn GV có ô Tên và Mật khẩu.
  - Lưu `luu('gvToken')`, `luu('gvTen')`; ẩn ô `who`/`capChip` của học sinh.
- **`window.GV = { batDau: function () { … return true nếu có gvToken và đã vẽ trang GV } }`.**
  - Trang GV tự vẽ thanh dưới riêng (thay `#nav` innerHTML): 🐾 Lớp · 💬 Zoom · 🕘 Lịch sử · ➕ (các màn đăng ký thêm, xem dưới) · 🚪 Thoát.
  - Thoát thì xoá gvToken rồi `location.reload()`.
- **Màn Lớp:**
  - chọn lớp (nếu > 1), Tuần/Tháng/Tổng;
  - lưới giống B (có thể tự vẽ; không phụ thuộc mod_lop);
  - chế độ "Chọn nhiều" (bấm nhiều ô rồi "Cộng điểm"), ô "Cả lớp".
  - Bấm ô (khi không ở chế độ chọn nhiều) mở bảng: 2 cột **Cộng** / **Trừ** từ `loai`, ô ghi chú, ô số điểm tuỳ ý.
  - Bấm mục thì `gvCong`, toast "✅ +1 Phát biểu cho Minh Anh" kèm nút **Hoàn tác** 10 giây.
  - Lưới cập nhật ngay (cộng tại chỗ, rồi tải lại nền).
- **Màn Zoom:**
  - chọn lớp, nút chọn file .txt (`<input type=file accept=".txt">`, đọc bằng FileReader) hoặc dán vào ô;
  - "Đọc file" gọi `gvZoomDoc`, hiện bảng: Tên Zoom · Số tin · Học sinh (select từ `dsHs`, mặc định theo ghép) · Điểm (ô số);
  - `daNhap` thì cảnh báo và khoá nút;
  - "Cộng điểm" gọi `gvZoomGhi`.
- **Màn Lịch sử:** danh sách `gvLichSu`, nút Xoá (xác nhận) gọi `gvHoanTac`.
- **Màn đăng ký thêm:** `GV.man = [{ id, icon, ten, ve: function (el) {} }]`. Mô-đun D đăng ký "📚 Kho đề" qua đây. C vẽ nút cho mỗi mục.
- Giao diện cho máy tính trình chiếu: ô to, chữ to, ≥ 900px dùng 8 cột.

## D. Luyện đề mới (máy chủ + giao diện): `ModDe.gs`, `mod_de.js/.css`, `demo_de.js`, `test/test_mod_de.js`
Mục tiêu: luyện lấy thói quen, đề dễ, 10 câu ngẫu nhiên (đã có), thêm kiểu câu, thầy cô **up đề dễ** (dán chữ; thầy cô có AI hỗ trợ đổi đề về mẫu).

- **Kiểu câu mới**, cột `Loai` trong `NganHangCau`; `LuaChon` là JSON; `DapAn` là chữ:

  | Loai | Nghĩa | LuaChon | DapAn |
  |---|---|---|---|
  | `DS1` | Đúng hay Sai 1 ý | `[]` | `Đ` / `S` |
  | `GHEP` | ghép nối | `{"trai":[..],"phai":[..]}` (cặp đúng cùng chỉ số) | `"0-0,1-1,…"` |
  | `DIEN` | điền từ vào chỗ trống | `{"tu":[..]}` (từ gợi ý, có thể có từ nhiễu); `De` chứa `___` cho mỗi chỗ trống | các từ đúng nối bằng `|` |
  | `SAPXEP` | sắp xếp thứ tự | các bước theo thứ tự đúng | `"0,1,2,…"` |

  - `GHEP` và `SAPXEP`: `modDeGuiCau_` trộn vế phải / các bước trước khi gửi. Gửi kèm khoá trộn để chấm: lưu thứ tự trộn vào câu trong cache đề (`layDe` đã lưu `cau` vào cache; ghi đè được trong `modDeGuiCau_` bằng cách đặt `c._tron`), hoặc gửi nhãn gốc đã mã hoá. Chọn cách đơn giản, an toàn, ghi rõ trong báo cáo.
  - Chấm (`CHAM_KIEU_`): GHEP / DIEN / SAPXEP cho điểm phần (số cặp/chỗ/vị trí đúng ÷ tổng). DS1 là 0 hoặc 1.
- **Giao diện `CAU_KIEU`:**
  - Ghép: bấm trái rồi bấm phải để nối, đổi màu từng cặp, bấm lại thì gỡ.
  - Điền: bấm chỗ trống rồi bấm từ.
  - Sắp xếp: nút ▲▼ hoặc kéo (cần cả cảm ứng).
  - Tất cả chạy được ở 375px.
- **Up đề (đăng ký vào trang GV `GV.man`, id `de`, "📚 Kho đề"):**
  - Ô dán chữ theo **mẫu đơn giản**; nút "📋 Chép lệnh cho AI" chép sẵn câu lệnh mô tả mẫu, để thầy cô dán cùng đề gốc vào ChatGPT/Claude.
  - Chọn Chương (gợi ý từ chương có sẵn) và Độ khó mặc định (1).
  - "Đọc" gọi `gvDeDoc(token, chu)` → `{ cau: [...], loi: [{dong, lyDo}] }` (chỉ đọc), hiện xem trước từng câu như học sinh sẽ thấy.
  - "Lưu vào kho" gọi `gvDeLuu(token, cau, chuong, doKho)` → `{ them: n }`. Ghi `NganHangCau` (MaCau tự tăng `Q…`, Nguon = tên GV, Bat TRUE), xoá đệm ngân hàng (đặt lại `DATA_VER`).
  - Danh sách câu đã up gần đây kèm nút Tắt (Bat FALSE) qua `gvDeTat(token, maCau)`.
  - Dùng `gvAuth_` của mô-đun A. Test của D tự giả `gvAuth_` nếu chưa có ModDiem.gs.
- **Mẫu chữ (đề xuất, D chốt và ghi vào lệnh AI):**
  ```
  [TN] Đơn vị của lực là?
  A. kg
  *B. N
  C. J
  D. W

  [DS1] Vận tốc là đại lượng vectơ. => Đ

  [DS] Cho vật rơi tự do...
  a) ... => Đ
  b) ... => S
  c) ... => S
  d) ... => Đ

  [TLN] Một vật rơi 2 s, g = 10 m/s². Quãng đường là bao nhiêu mét? => 20

  [GHEP] Nối đại lượng với đơn vị
  Lực = N
  Công = J
  Công suất = W

  [DIEN] Đơn vị của lực là ___, của công là ___. => N | J ; nhiễu: W, kg

  [SAPXEP] Sắp xếp các bước đo gia tốc rơi tự do
  1. Lắp dụng cụ
  2. Thả vật
  3. Đọc thời gian
  4. Tính g
  ```
  Có thể thêm dòng `Lời giải: …` dưới câu, và `Ảnh: <link>`.

**Test D:**
- đọc mẫu chữ mọi kiểu, câu lỗi báo đúng dòng;
- chấm từng kiểu, điểm phần;
- trộn và chấm sau trộn;
- `layDe` + `nopBai` qua API với câu kiểu mới (dùng mock trong `test_api.js`);
- `test_api.js` vẫn 62/62.

---
## Xong việc (mỗi phiên)
- Chạy test của mình và `test_api.js`; chạy `node --check` các `_chk*.js`.
- Chụp demo ở 375px và 1280px, nền sáng và tối.
- Ghi 1 dòng vào `NHAT-KY.md`.
- Báo lại: danh sách tệp, kết quả test, tab mới, đề nghị lõi.
