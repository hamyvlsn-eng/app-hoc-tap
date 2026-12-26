# 05 – Dữ liệu và API

## Các tab trong Sheet database

Hàng 1 là tiêu đề. **Không đổi tên tab, không đổi thứ tự cột**: mã đọc theo vị trí.

### 12 tab do menu 1 tạo

| Tab | Chứa gì | Cột | Ai ghi |
|---|---|---|---|
| `Lop` | Danh sách lớp cần đồng bộ | TenLop, LinkHoacID, Bat, DongBoCuoi, GhiChu | Người quản trị; app ghi `DongBoCuoi` |
| `HocSinh` | Danh bạ, mã cố định `HS0001…` | Ma, HoTen, Lop, NgayVaoLop, PinBam, TrangThai, TaoLuc | Đồng bộ, menu 3/5/6/7/8 |
| `BiDanh` | Nhớ ghép (lớp, tên, ngày vào) → mã | Lop, KhoaTen, NgayVao, Ma, Nguon, TaoLuc | Đồng bộ, menu 3/7 |
| `ChoGhep` | Ca chưa chắc, chờ xác nhận | Lop, HoTen, NgayVao, KhoaTen, CacThang, LyDo, GoiY, GanMa | Đồng bộ (ghi lại toàn bộ); người quản trị điền `GanMa` |
| `HocTap` | Mỗi em mỗi tháng 1 dòng (JSON gọn) | Ma, Lop, Thang, HoTen, TomTat, ChiTiet, DongBoLuc | Đồng bộ (ghi lại toàn bộ, giữ dòng mã `TN…`) |
| `NganHangCau` | Ngân hàng câu luyện đề | MaCau, Chuong, Dang, DoKho, Loai, De, LuaChon, DapAn, LoiGiai, Anh, Nguon, Bat | Kho đề, hoặc dán tay |
| `LuotLuyen` | Mỗi lượt luyện 1 dòng | MaLuot, Ma, ThoiGian, De, SoCau, SoDung, GiayLam, Exp, ChiTiet | Nộp bài |
| `Exp` | EXP, cấp, chuỗi từng em | Ma, HoTen, Lop, ExpHocTap, ExpLuyen, TongExp, Cap, ExpThangNay, ChuoiNgay, NgayLuyenCuoi, CapNhat | Đồng bộ (tính lại từ đầu), mỗi lần nộp bài |
| `NhiemVu`, `HuyHieu` | Chưa dùng | – | – |
| `CauHinh` | Cấu hình | Khoa, GiaTri, GhiChu | Người quản trị |
| `TongQuan` | Bảng tổng quan cho giáo viên xem trên Sheet (chuyên cần, BTVN, vở thiếu, KT, cảnh báo) | Lop, Ma, HoTen, Thang, … , CanhBao | Đồng bộ |

### Tab tự tạo khi tính năng được dùng lần đầu

| Tab | Mô-đun | Cột |
|---|---|---|
| `LinhVat` | ModLinhVat | MaHS, LinhVat, NgayChon |
| `DongBang` | ModChuoi | MaHS, Ngay, TuanBatDau, ThoiGian |
| `ThuThach` | ModThuThach | Thang, Lop, TenThuThach, MucTieuCauDung, PhanThuongEXP, MoTa |
| `CoVu` | ModThuThach | TuMa, DenMa, Ngay, ThoiGian, DaXem |
| `LoaiDiem` | ModDiem | Ma, Ten, Icon, Diem, Bat (tự điền 8 loại mẫu) |
| `DiemLop` | ModDiem | MaLan, ThoiGian, Lop, MaHS, Diem, MaLoai, GhiChu, Nguon (`tay`/`zoom`/`tudong`), GiaoVien, Xoa, KhoaTuDong |
| `QuyTacDiem` | ModTuDong | Ma, Ten, Icon, Diem, Nguong, Bat, GhiChu (15 quy tắc mẫu, xem 09) |
| `GiaoVien` | ModDiem | Ten, Lop, MatKhauBam, TrangThai |
| `ZoomBiDanh` | ModDiem | Lop, TenZoom, MaHS |
| `ZoomDaNhap` | ModDiem | MaBam, Lop, ThoiGian, GiaoVien |

### Ngoài Sheet
- **Script Properties** (Apps Script → Cài đặt dự án): `TOKEN_SECRET` (khoá ký vé đăng nhập, **giữ bí mật**; xoá đi thì mọi người phải đăng nhập lại), `DATA_VER`, `DL_VER_<lớp>`, `DLX_<mã HS>` (mốc đệm, đã xem).
- **Bộ nhớ đệm** (CacheService): đếm sai PIN, dữ liệu đọc nhiều, đề đang làm (2 giờ). Tự hết hạn, không cần quản lý.

## Tab `CauHinh` – chỉnh không cần sửa mã

| Khoá | Mặc định | Ý nghĩa |
|---|---|---|
| EXP_CO_MAT / EXP_MUON / EXP_CO_PHEP / EXP_VANG | 20 / 10 / 0 / 0 | EXP mỗi buổi theo điểm danh `x` / `xm` / `p` / `v` |
| EXP_BTVN_HE_SO | 0.3 | EXP mỗi bài BTVN = % hoàn thành × hệ số |
| EXP_VO_DAY_DU / EXP_VO_SACH_DEP / EXP_VO_MUON | 10 / 15 / 3 | EXP vở ghi mỗi buổi |
| EXP_QUIZ_HE_SO | 2 | EXP quiz = điểm (thang 10) × hệ số |
| EXP_KT15_HE_SO / EXP_KT50_HE_SO | 5 / 10 | EXP kiểm tra (lấy điểm cao hơn nếu có kiểm tra lại) |
| EXP_THUONG_CHUYEN_CAN | 50 | Thưởng tháng: ≥ 4 buổi, không vắng không phép |
| EXP_THUONG_BTVN_DU | 50 | Thưởng tháng: ≥ 3 bài, bài nào cũng ≥ 80% |
| EXP_CAU_DUNG | 2 | EXP mỗi câu luyện đúng |
| EXP_LUYEN_TOI_DA_NGAY | 30 | Trần EXP luyện đề mỗi ngày |
| GIAY_TOI_THIEU_MOI_CAU | 5 | Nộp nhanh hơn (số câu × 5 giây) thì 0 EXP |
| CAP_HE_SO | 100 | Cấp n cần tổng EXP = 100 × n² |
| NGUONG_TEN_GIONG | 0.85 | Độ giống tên để đưa vào `ChoGhep` |
| GIO_DONG_BO | 22 | Giờ đồng bộ tự động hằng đêm (vẫn chạy kể cả ngoài khung mỗi giờ) |
| LINK_APP | (trống) | Link app, in trên phiếu PIN |
| LUYEN_DO_KHO_TOI_DA | 2 | Chỉ bốc câu có độ khó ≤ số này; 0 = mọi câu; còn < 10 câu thì bỏ lọc |
| ZOOM_DIEM_CO_TIN / ZOOM_DIEM_MOI_TIN / ZOOM_DIEM_TOI_DA | 0 / 1 / 5 | Điểm chat Zoom mỗi buổi (theo số lần trả lời hợp lệ) |
| CHAT_GIAY_GIUA_2_TIN, CHAT_TU_BO | 5 / trống | Lọc spam chat (xem 09) |
| TUDONG_TU_NGAY, TUDONG_GIO_TU, TUDONG_GIO_DEN, TUDONG_LUYEN_TOI_DA_NGAY | trống / 7 / 22 / 2 | Điểm lớp tự động (xem 09) |
| NGAY_THI | (tự thêm) | Ngày thi, linh vật nhắc trước 7 ngày |

Muốn đổi các số **viết cứng** (10 câu/đề, khoá 5 lần sai/30 phút, nhiệm vụ ngày, danh sách huy hiệu, 8 loài linh vật, tối đa 50 điểm/lần cộng…) thì phải sửa mã: `Api.gs`, `ModLinhVat.gs`, `ModDiem.gs`, `ModHuyHieuAn.gs` (xem 04).

## API – giao diện nói chuyện với máy chủ thế nào

### Cách gọi
```js
call('tenHam', [thamSo1, thamSo2, …])   // tham số là MẢNG, đúng thứ tự; trả về Promise
```
Hàm `call` trong `index.html`:
1. Chế độ thử `?demo=1` → dùng dữ liệu giả.
2. Nếu trang đang chạy **bên trong** Apps Script → `google.script.run.goi(fn, args)`.
3. Nếu chạy trên GitHub Pages (hoặc web khác) → `fetch` POST tới `https://script.google.com/macros/s/<EXEC_ID>/exec` với thân là chuỗi JSON `{"fn":"…","args":[…]}`, không đặt Content-Type (để trình duyệt gửi `text/plain`, tránh bước kiểm CORS).

Máy chủ trả `{ "ok": true, "v": <kết quả> }` hoặc `{ "ok": false, "error": "<thông báo tiếng Việt>" }`.

Gọi thử bằng PowerShell:
```powershell
Invoke-RestMethod -Method Post -Uri "https://script.google.com/macros/s/<EXEC_ID>/exec" -Body '{"fn":"dsLop","args":[]}'
```

### Vé đăng nhập (token)
- Học sinh: `call('dangNhap', [ma, pin])` → `{token, ma, hoTen}`. Vé dạng `HS0001.<chữ ký>`, không hết hạn theo thời gian; hết hiệu lực khi đổi PIN, nghỉ học/gộp mã, hoặc khi xoá `TOKEN_SECRET`.
- Giáo viên: `call('gvDangNhap', [ten, matKhau])` → `{token, ten, lop[]}`. Vé dạng `GV:<Tên>.<chữ ký>`.
- Mọi hàm còn lại nhận `token` là tham số **đầu tiên**.

### Danh sách hàm
CK = công khai; HS = cần vé học sinh; GV = cần vé giáo viên. Cột "Tham số" ghi đúng thứ tự trong mảng `args`.

| Hàm | Ai | Tham số | Làm gì |
|---|---|---|---|
| `dsLop` | CK | – | Danh sách lớp (chỉ lớp có học sinh đã cấp PIN) |
| `goiYTen` | CK | lop, chu | Gợi ý ≤ 5 tên khi gõ từ 2 chữ |
| `dangNhap` | CK | ma, pin | Đăng nhập học sinh |
| `layDuLieu` | HS | token | Toàn bộ dữ liệu màn hình (EXP, cấp, học tập, nhiệm vụ, huy hiệu, lịch sử, dữ liệu các mô-đun) |
| `layDe` | HS | token, chuong | Bốc 10 câu, giữ đề 2 giờ |
| `nopBai` | HS | token, maLuot, traLoi | Chấm, ghi `LuotLuyen`, cộng EXP |
| `xepHang` | HS | token, loai (tuan/thang/tong) | Top 20 lớp và toàn trung tâm |
| `modLinhVatChon` | HS | token, ma | Chọn/đổi linh vật |
| `modChuoiGiu` | HS | token | Dùng thẻ đóng băng |
| `modDiemLop` | HS | token, ky | Bảng điểm lớp |
| `modDiemDaXem` | HS | token | Đánh dấu đã xem điểm mới |
| `modThuThachHoSo` | HS | token, ma | Hồ sơ công khai của bạn |
| `modThuThachCoVu` | HS | token, denMa | Cổ vũ bạn (≤ 3 lần/ngày) |
| `modThuThachDaXem` | HS | token | Đánh dấu đã xem cổ vũ |
| `modThuThachCaiDat` | CK | – | Tạo tab `ThuThach`, `CoVu` nếu chưa có (vô hại) |
| `gvDangNhap` | CK | ten, matKhau | Đăng nhập giáo viên |
| `gvLop` | GV | token, lop, ky | Bảng điểm lớp + loại điểm |
| `gvCong` | GV | token, lop, dsMa, maLoai, diem, ghiChu | Cộng/trừ điểm (`*LOP*` = cả lớp; số nguyên ≠ 0, tối đa 50) |
| `gvHoanTac` | GV | token, maLan | Huỷ một lần cộng |
| `gvLichSu` | GV | token, lop | 30 lần cộng gần nhất |
| `gvZoomDoc` | GV | token, lop, noiDung | Đọc chat Zoom, đếm lần trả lời hợp lệ (`soTin`) và tin bỏ (`soBo`), ghép tên (chưa ghi) |
| `gvCapNhatNgay` | GV | token, lop | Đọc lại Sheet 1 lớp + cộng điểm tự động → `{moi, go, loi}` (1 lần/phút/lớp) |
| `gvQuyTac` | GV | token | Danh sách quy tắc điểm tự động |
| `gvZoomGhi` | GV | token, lop, maBam, dong | Ghi điểm Zoom |
| `gvDeDoc` | GV | token, chu | Đọc mẫu chữ → câu + lỗi (chưa ghi) |
| `gvDeLuu` | GV | token, cau, chuong, doKho | Lưu câu vào `NganHangCau` |
| `gvDeGanDay` | GV | token | 30 câu up gần đây |
| `gvDeTat` | GV | token, maCau, bat | Tắt/bật câu |

### Thêm một hàm API mới
1. Viết hàm trong một tệp `.gs`, tên bắt đầu bằng `mod` (cho học sinh) hoặc `gv` (cho giáo viên), **không** có `_` cuối; tham số đầu tiên là `token`.
2. Dòng đầu hàm kiểm vé: học sinh `var hs = auth_(token);` (trả về thông tin em: `hs.ma`, `hs.lop`…), giáo viên `var gv = gvAuth_(token);`. Làm theo hàm mẫu `modDiemLop` trong `ModDiem.gs`.
3. Ghi dữ liệu thì khoá như hàm mẫu `modChuoiGiu` (`ModChuoi.gs`): `var lock = LockService.getScriptLock(); lock.waitLock(20000); try { … } finally { lock.releaseLock(); }`.
4. Gọi từ giao diện: `call('modTenMoi', [S.token, …])` (`S.token` là vé của học sinh đang đăng nhập).
