# 03 – Vận hành hằng ngày

Mọi việc dưới đây làm trên **Google Sheet database**, menu **App Học Tập** (nếu không thấy menu: tải lại trang).

## Menu App Học Tập

| Mục | Làm gì | Khi nào dùng |
|---|---|---|
| 1. Cài đặt các tab | Tạo 12 tab chính, thêm cấu hình còn thiếu vào `CauHinh` | Lần đầu; chạy lại không mất dữ liệu |
| 2. Đồng bộ ngay | Đọc Sheet các lớp, ghép học sinh, tính lại EXP, cập nhật `HocTap`, `Exp`, `TongQuan`, `ChoGhep` | Khi vừa thêm lớp, hoặc muốn số liệu mới ngay |
| 3. Áp dụng xác nhận ghép | Xử lý các dòng `ChoGhep` đã điền cột `GanMa` rồi đồng bộ lại | Sau khi điền `ChoGhep` |
| 4. Bật tự động (mỗi giờ + điểm lớp tự động) | Tạo lịch chạy mỗi giờ: đồng bộ + cộng điểm lớp tự động trong khung `TUDONG_GIO_TU`–`TUDONG_GIO_DEN` và lúc `GIO_DONG_BO` | Một lần (bản cũ đã bật lịch mỗi tối thì chạy lại để đổi sang mỗi giờ) |
| 5. Cấp PIN cho em chưa có | Cấp PIN 4 số, hiện phiếu để in | Sau mỗi lần có học sinh mới |
| 6. Đặt lại PIN | Nhập mã (nhiều mã cách nhau dấu phẩy), cấp PIN mới, in phiếu | Em quên PIN |
| 7. Gộp hai mã | Nhập `MÃ_BỎ, MÃ_GIỮ`: chuyển lịch sử sang mã giữ | Một em bị cấp 2 mã |
| 8. Đánh dấu nghỉ học | Em không đăng nhập được, không vào xếp hạng | Em nghỉ học |
| 9. Đặt mật khẩu giáo viên | Tạo/đổi mật khẩu GV (≥ 6 ký tự) và lớp được giao | Có giáo viên mới |
| 10. Tạo mã giáo viên từ bảng phân công | Dán link Sheet phân công (tab `DanhSachLop`: Tên Lớp, Giáo viên, Tên Người Phụ Trách, Email). Gom lớp cho từng người (giáo viên + người phụ trách), tạo mã `GV01…` và mật khẩu 6 số, hiện phiếu in. Chạy lại khi đổi phân công: chỉ cập nhật lớp, giữ mật khẩu cũ | Đầu năm, khi đổi phân công |

PIN không được lưu dạng chữ: **in phiếu ngay** khi cấp; mất phiếu thì đặt lại PIN.

## Thêm lớp mới
1. Lớp có Google Sheet riêng theo mẫu `MAU-SHEET-LOP.xlsx`:
   - mỗi tháng một tab, tên đúng dạng `T<tháng>_<năm>` (ví dụ `T11_2026`); tab tên khác bị bỏ qua;
   - dòng tiêu đề (trong 10 dòng đầu) có cột `Họ` và `Tên`; học sinh bắt đầu 2 dòng dưới tiêu đề;
   - các nhóm cột nhận theo chữ ở hàng trên tiêu đề: ĐIỂM DANH, BÀI TẬP, VỞ GHI, THÁI ĐỘ, QUIZ, 15P, 50P. Giữ đúng chữ;
   - ký hiệu điểm danh: `x` có mặt, `xm` muộn, `p` vắng có phép, `v` vắng.
2. Chia sẻ quyền **xem** Sheet lớp cho tài khoản Google chạy app.
3. Tab `Lop`: thêm một dòng: `TenLop`, `LinkHoacID` (dán link Sheet lớp), tick `Bat`.
4. Menu **2**. Mở tab `ChoGhep`: mỗi dòng là một em app chưa chắc (tên gần giống, trùng tên). Điền cột `GanMa`:
   - mã gợi ý (ví dụ `HS0024`) nếu đúng là em đó;
   - `MOI` nếu là em mới.
   Rồi menu **3**.
5. Menu **5** → in phiếu PIN → phát cho học sinh cùng link app.

## Học sinh chuyển lớp, nghỉ, trùng mã
- Chuyển lớp: app tự ghép theo họ tên + ngày vào lớp; ca không chắc sẽ vào `ChoGhep`.
- Nghỉ: menu **8**.
- Một em có 2 mã: menu **7** (không gộp được nếu 2 mã cùng có số liệu trong một tháng).

## Giáo viên
- Menu **9** để tạo tài khoản. Giáo viên vào app → "👩‍🏫 Giáo viên đăng nhập".
- Khoá một giáo viên: tab `GiaoVien`, cột `TrangThai` ghi `khoá` (hoặc `nghỉ`, `tắt`).
- Sửa loại điểm (tên, biểu tượng, số điểm, bật/tắt): tab `LoaiDiem`.

## Thêm đề luyện

### Cách 1 – Kho đề (khuyên dùng)
1. Viết đề theo mẫu chữ dưới đây (hoặc bấm "Chép lệnh cho AI" trong Kho đề, dán lệnh và đề Word cho AI, nhận lại mẫu chữ).
2. Kiểm trên máy trước (cần Node.js): `node cong-cu/kiem_de.js <tệp>.txt` → phải ra `ĐẠT … 0 lỗi`.
3. App → Giáo viên → 📚 Kho đề → dán → xem trước → chọn chương, độ khó → Lưu.

Mẫu chữ (mỗi câu bắt đầu bằng thẻ trong ngoặc vuông, các câu cách nhau 1 dòng trống):

```
[TN] Đơn vị của gia tốc là
A. m/s.
*B. m/s².
C. m.
D. s.
Lời giải: a = Δv/Δt nên đơn vị là m/s².

[DS1] Độ dốc của đồ thị vận tốc – thời gian cho biết gia tốc của vật. => Đ

[DS] Một vật rơi tự do từ độ cao 20 m, lấy g = 10 m/s².
a) Thời gian rơi là 2 s. => Đ
b) Vận tốc chạm đất là 10 m/s. => S
c) Gia tốc của vật không đổi. => Đ
d) Quãng đường rơi trong giây đầu là 10 m. => S

[TLN] Một vật rơi tự do từ độ cao 45 m. Lấy g = 10 m/s². Thời gian rơi là bao nhiêu? Đơn vị: s. Làm tròn tới hàng đơn vị. => 3

[GHEP] Ghép đại lượng với đơn vị
Vận tốc = m/s
Gia tốc = m/s²
Lực = N

[DIEN] Gia tốc là đại lượng đặc trưng cho sự biến thiên nhanh hay chậm của ___. => vận tốc ; nhiễu: quãng đường, thời gian

[SAPXEP] Sắp xếp các bước đo gia tốc rơi tự do
Lắp đặt thí nghiệm
Thả vật và đo thời gian
Tính gia tốc
Ảnh: https://TEN-GITHUB.github.io/hoc-tap/anh/VI-DU.png
```

Quy tắc:
- `[TN]`: đúng 4 phương án A–D, đánh dấu `*` trước đáp án đúng (hoặc dòng `Đáp án: B`).
- `[DS]`: đúng 4 ý a)–d). `[DS1]`: một nhận định, `=> Đ` hoặc `=> S`.
- `[TLN]`: đáp số chỉ là số (dấu phẩy hoặc chấm), không kèm đơn vị; cuối câu ghi "Đơn vị: … . Làm tròn tới hàng …".
- `[GHEP]`: 2–8 cặp `trái = phải`; vế trái không chứa ` = `; không có hai ô giống nhau.
- `[DIEN]`: chỗ trống là `___` (3 gạch dưới trở lên), tối đa 6 chỗ; số từ đáp án (ngăn bằng `|`) bằng số chỗ trống; từ nhiễu sau `; nhiễu:`.
- `[SAPXEP]`: 2–8 bước, viết theo thứ tự **đúng** (app tự trộn).
- Dòng phụ dưới câu bất kỳ: `Lời giải: …`, `Ảnh: <link https>`.
- **Không** để dòng lạ cuối tệp (ví dụ ghi chú `BỎ QUA:`): máy chủ coi là phần đuôi câu cuối và loại câu đó. Ghi chú để ở tệp riêng (xem `ngan-hang/CAU-CO-HINH-CHUA-LAM.md`).
- Câu up qua Kho đề mặc định độ khó 1. Luyện đề chỉ bốc câu độ khó ≤ `LUYEN_DO_KHO_TOI_DA` (mặc định 2).

### Câu có hình
1. Cắt hình thành tệp PNG, đặt tên `<MÃ-ĐỀ>-C<số>.png` (ví dụ `HK1L10-D2-C12.png`).
2. Tải lên thư mục `anh/` của kho GitHub `hoc-tap` (Add file → Upload files).
3. Dưới câu thêm dòng `Ảnh: https://<tên-github>.github.io/hoc-tap/anh/<tên tệp>.png`.
Ảnh trong kho công khai: ai có link đều xem được.

### Cách 2 – Dán thẳng vào tab `NganHangCau`
Mỗi câu một dòng, cột: `MaCau, Chuong, Dang, DoKho, Loai, De, LuaChon, DapAn, LoiGiai, Anh, Nguon, Bat`. Xem mẫu trong `ngan-hang/KLT101.xlsx`. Có công cụ đổi đề Word (đáp án đánh `*`) sang dạng này: `python cong-cu/nhap_cau_word.py <đề.docx> <MÃ_ĐỀ> "<Chương>" <thư mục ra>` (cần `pip install python-docx openpyxl`).

## Thử thách tháng
Tab `ThuThach` (tự tạo khi có người dùng tính năng): mỗi dòng `Thang, Lop (* = mọi lớp), TenThuThach, MucTieuCauDung, PhanThuongEXP, MoTa`. Cột `PhanThuongEXP` chỉ để hiển thị, app không tự cộng.

## Ngày thi
Thêm dòng `NGAY_THI` vào tab `CauHinh`, giá trị dạng `2027-05-10` hoặc `10/5/2027`: linh vật sẽ nhắc trước 7 ngày.

## Sao lưu
- Google Sheet có lịch sử phiên bản (Tệp → Lịch sử phiên bản). Nên **Tạo bản sao** Sheet database mỗi tháng.
- Mỗi lần sửa mã, giữ bản cũ (xem 06).

## Tài khoản thử
Đặt mã bắt đầu bằng `TN` (ví dụ `TN0001`), lớp `THỬ NGHIỆM`: không bị đồng bộ xoá, không lẫn vào tổng kết lớp thật. Công cụ sinh số liệu thử: `cong-cu/tao_du_lieu_thu.js` + `cong-cu/tao_napthu_gs.js` (xem 04).
