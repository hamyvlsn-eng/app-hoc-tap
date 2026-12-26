# 04 – Bản đồ mã: tệp nào làm gì

## Muốn sửa X thì mở tệp nào

| Muốn sửa | Mở |
|---|---|
| Mức EXP, giờ đồng bộ, độ khó luyện đề, điểm Zoom | **Không cần sửa mã**: tab `CauHinh` trên Sheet |
| Loại điểm lớp (tên, biểu tượng, số điểm) | **Không cần sửa mã**: tab `LoaiDiem` |
| Cách đọc Sheet lớp, tính EXP, ghép học sinh, đồng bộ | `ma-nguon/Code.gs` |
| Đăng nhập học sinh, luyện đề (số câu/đề, chấm), xếp hạng, nhiệm vụ ngày, 7 huy hiệu thường | `ma-nguon/Api.gs` |
| Cấp PIN, phiếu in, gộp mã, nghỉ học, bảng `TongQuan` | `ma-nguon/QuanLy.gs` |
| Điểm lớp, tài khoản/quyền giáo viên, đọc chat Zoom | `ma-nguon/ModDiem.gs` |
| Kiểu câu mới, mẫu chữ Kho đề | `ma-nguon/ModDe.gs` (máy chủ) + `cong-cu/giao-dien-v07/mod_de.js` (giao diện) |
| Chuỗi ngày, thẻ đóng băng | `ma-nguon/ModChuoi.gs` + `cong-cu/giao-dien-v06/mod_chuoi.js` |
| Linh vật | `ma-nguon/ModLinhVat.gs` + `cong-cu/giao-dien-v06/mod_linhvat.js` |
| Thử thách tháng, cổ vũ bạn | `ma-nguon/ModThuThach.gs` + `cong-cu/giao-dien-v06/mod_thuthach.js` |
| Điểm lớp tự động, nút cập nhật ngay | `ma-nguon/ModTuDong.gs` + `cong-cu/giao-dien-v07/mod_gv.js` (`gvCapNhatTuDong_`) |
| Lọc spam chat Zoom | `docChatZoom_` trong `ma-nguon/ModDiem.gs` |
| 8 huy hiệu ẩn | `ma-nguon/ModHuyHieuAn.gs` (điều kiện) + `cong-cu/giao-dien-v06/mod_hieuung.js` (lời thoại, pháo hoa) |
| Màn Lớp của học sinh | `cong-cu/giao-dien-v07/mod_lop.js/.css` |
| Trang giáo viên | `cong-cu/giao-dien-v07/mod_gv.js/.css` |
| Màu sắc toàn app | `cong-cu/giao-dien-v07/mod_zmau.css` |
| Bố cục điện thoại/máy tính | `cong-cu/giao-dien-v07/mod_bocuc.css` |
| Thẻ "Cài app", service worker | `cong-cu/giao-dien-v07/mod_pwa.js` + `phat-hanh/sw.js` |
| Tên app, biểu tượng khi cài | `phat-hanh/manifest.webmanifest`, 3 tệp PNG trong `phat-hanh/` |
| Đăng nhập (chọn lớp, gõ tên, PIN) | `cong-cu/giao-dien-v06/dn06.js` |
| Phần nền còn lại (màn Tôi, Học tập, Luyện đề, Xếp hạng, hàm `call`) | `index.pre06.html` |

Sửa tệp giao diện xong phải **dựng lại** bằng `python cong-cu/phat_hanh.py` (xem 06).

## Máy chủ – `ma-nguon/`

| Tệp | Dòng | Việc chính | Hàm chính |
|---|---|---|---|
| `Code.gs` | 620 | Hằng số, danh sách tab, menu; đọc Sheet lớp, ghép học sinh, tính EXP, đồng bộ | `onOpen`, `caiDat`, `dongBo_`, `docTabThang_`, `tinhExpThang_`, `capTuExp_`, `ghepLop_`, `apDungXacNhan`, `docCauHinh_`, `batDongBoTuDong` |
| `Api.gs` | 370 | Cổng nhận yêu cầu (`doGet`, `doPost`, `goi`), xác thực, API học sinh, luyện đề, xếp hạng | `API.*`, `auth_`, `kyToken_`, `chamCau_`, `tinhExpLuot_`, `tinhHuyHieu_`, `nganHang_` |
| `QuanLy.gs` | 170 | Công cụ quản lý trong menu | `phatPin_`, `phieuHtml_`, `gopMa_`, `danhDauNghi`, `tongQuan_` |
| `ModDiem.gs` | 479 | Điểm lớp, giáo viên, Zoom; khai báo menu 9 | `gvDangNhap`, `gvAuth_`, `gvCong`, `gvHoanTac`, `gvLichSu`, `gvZoomDoc`, `gvZoomGhi`, `modDiemLop` |
| `ModDe.gs` | 410 | Kiểu câu DS1/GHEP/DIEN/SAPXEP, trộn đáp án, đọc mẫu chữ, Kho đề | `docMauDe_`, `modDeGuiCau_`, `gvDeDoc`, `gvDeLuu`, `gvDeGanDay`, `gvDeTat` |
| `ModChuoi.gs` | 111 | Chuỗi ngày, bản đồ nhiệt, thẻ đóng băng | `chuoiTinh_`, `modChuoiGiu` |
| `ModLinhVat.gs` | 62 | Chọn linh vật, nhắc ngày thi | `modLinhVatChon` |
| `ModThuThach.gs` | 178 | Thử thách tháng, hồ sơ bạn, cổ vũ | `modThuThachHoSo`, `modThuThachCoVu` |
| `ModTuDong.gs` | ~330 | Điểm lớp tự động theo `QuyTacDiem`, chạy mỗi giờ, cập nhật 1 lớp (v0.8) | `tdApDung_`, `tdSuKienThang_`, `tdSuKienLuyen_`, `capNhatMoiGio_`, `gvCapNhatNgay`, `gvQuyTac` |
| `ModHuyHieuAn.gs` | 55 | Huy hiệu ẩn (tính từ lượt luyện, không ghi Sheet) | `modTinhHuyHieuAn_` |
| `index.html` | ~3900 | Giao diện (bản dán vào Apps Script) | – |

Quy ước trong mã:
- Mọi tệp `.gs` chung một không gian tên: **không được có hai hàm trùng tên** giữa các tệp.
- Hàm có dấu `_` ở cuối là hàm nội bộ, giao diện không gọi được.
- Hàm tên `mod…` hoặc `gv…` (không có `_` cuối) thì giao diện gọi được trực tiếp. Hàm `mod…` dành cho học sinh, `gv…` cho giáo viên; mỗi hàm tự kiểm vé đăng nhập.
- Mỗi mô-đun gắn dữ liệu vào màn chính qua danh sách `MOD_DS` trong `Api.gs`; một mô-đun lỗi không làm hỏng cả trang.
- Mọi hàm ghi dữ liệu đều khoá (`LockService`) để hai người ghi cùng lúc không đè nhau.
- Cuối mỗi tệp có khối `module.exports` chỉ để chạy test bằng Node; Apps Script bỏ qua.

## Giao diện – được DỰNG từ nhiều tệp

```
index.pre06.html   (nền)
   └─ cong-cu/giao-dien-v06/build_ui06.py   thêm móc nối + dn06.js + mod_*.js/css của v06
        └─ cong-cu/giao-dien-v07/build_ui07.py   thêm lõi v0.7 + mod_*.js/css của v07
             └─ cong-cu/phat_hanh.py   ghi ra ma-nguon/index.html và phat-hanh/index.html (+ thẻ PWA), giữ EXEC_ID
```

- Các `mod_*.js` được ghép theo thứ tự tên, chèn trước hàm `khoiDong()`; các `mod_*.css` ghép theo thứ tự tên vào cuối `<style>` (vì vậy `mod_zmau.css` đứng cuối và quyết định màu).
- Mô-đun gắn vào giao diện qua **móc nối** (`onHook('sau_ve', …)`…: `khoi_dong`, `du_lieu`, `sau_ve`, `nop_bai`, `len_cap`, `xep_hang`) và các **ô** `slot-*` có sẵn trong màn hình.
- Trong `<script>` **không dùng chú thích `//`** (dùng `/* */`); bước dựng sẽ báo lỗi nếu có.
- Tệp sao lưu đặt đuôi `.bak`, không để `mod_xxx.pre.js` (bước dựng bỏ qua `.pre` nhưng dễ nhầm).
- `cong-cu/giao-dien-v05/` chỉ là lịch sử, không chạy được nữa (thiếu tệp nền cũ).
- `mod_linhvat.js/css`: hình linh vật được đồng bộ từ một app khác của chủ cũ bằng `cong-cu/dongbo_linhvat.py`. Không có app đó thì cứ sửa trực tiếp `mod_linhvat.js`.

## Xem thử giao diện không cần máy chủ
Mở `index.html` (bản dựng ra ở gốc gói, hoặc chép `ma-nguon/index.html` ra gốc gói cạnh các `demo*.js`) bằng trình duyệt với đuôi `?demo=1`, ví dụ `file:///…/index.html?demo=1`. Đăng nhập thử: mã `HS0001`, PIN `1234`. Giáo viên thử: mật khẩu `gv123456`.

## Công cụ – `cong-cu/`

| Công cụ | Làm gì | Lệnh |
|---|---|---|
| `dien_cau_hinh.py` | Điền mã triển khai + tên GitHub vào gói (lần đầu) | `python cong-cu/dien_cau_hinh.py <AKfycb…> <tên-github>` |
| `phat_hanh.py` | Dựng giao diện, ghi cả 2 bản index, giữ EXEC_ID | `python cong-cu/phat_hanh.py` |
| `chay_test.py` | Chạy 8 bộ kiểm thử | `python cong-cu/chay_test.py` |
| `kiem_de.js` | Kiểm tệp đề chữ trước khi dán Kho đề | `node cong-cu/kiem_de.js <tệp.txt>` |
| `nhap_cau_word.py` | Đề Word (đáp án đánh `*`) → Excel đúng cột `NganHangCau` + ảnh | `python cong-cu/nhap_cau_word.py <đề.docx> <MÃ> "<Chương>" <thư mục ra>` |
| `ghep_hs.py` | Chạy thử việc ghép học sinh giữa các tháng trên tệp Excel lớp | `python cong-cu/ghep_hs.py <vào.xlsx> <ra.xlsx>` (tên tháng viết cứng T7–T11_2026) |
| `tao_du_lieu_thu.js` + `tao_napthu_gs.js` | Sinh số liệu cho tài khoản thử TN0001–TN0004 rồi tạo tệp `NapThu.gs` tạm để nạp | `node cong-cu/tao_du_lieu_thu.js <thư mục>`; `node cong-cu/tao_napthu_gs.js <thư mục>` |
| `dongbo_linhvat.py` | Chép hình linh vật từ app Habit | chỉ dùng khi có app đó |
| `giao-dien-v06/build_ui06.py`, `giao-dien-v07/build_ui07.py` | Các bước dựng (được `phat_hanh.py` gọi) | không cần chạy riêng |

## Kiểm thử – `test/`
- `test_api.js` chứa bộ giả lập Google Sheet/Apps Script; các test `test_mod_*` dùng lại phần đầu của nó: **không đổi tên, không xoá `test_api.js`**.
- `test/du-lieu/test.json`: dữ liệu Sheet lớp mẫu, họ tên đã đổi thành tên giả. `bank.json`: 28 câu mẫu.
- `test/xuat_json.py`: đổi tệp Excel lớp thành JSON dạng `test.json` (để thử với dữ liệu mới).
- `test/mock_gas.js`: bản giả lập cũ, không dùng nữa.

## Tài liệu cũ trong gói
- `KE-HOACH-GD1.md`: kế hoạch lúc bắt đầu, nhiều chỗ đã khác mã hiện tại (mức EXP, thanh dưới…). Đọc để hiểu lý do, không dùng làm chuẩn.
- `cong-cu/giao-dien-v07/HOP-DONG.md`: bản thiết kế v0.7 chia việc cho nhiều phiên AI; vài chi tiết đã khác (cách lưu đáp án GHEP/SAPXEP là chuỗi JSON).
- Tab `NhiemVu`, `HuyHieu` được tạo nhưng mã chưa dùng: nhiệm vụ và huy hiệu viết thẳng trong `Api.gs`.
