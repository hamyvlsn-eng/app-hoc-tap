# 01 – App có gì, chạy thế nào

## Sơ đồ

```
 Google Sheet từng lớp           Google Sheet "DATABASE APP HỌC TẬP"
 (điểm danh, BTVN, vở, điểm…)    (học sinh, PIN đã băm, EXP, lượt luyện, ngân hàng câu, điểm lớp…)
 do người khác nhập                         ▲  đọc / ghi
          │  CHỈ ĐỌC, mỗi giờ 7–22h + 22 giờ  │
          └──────────────►  Apps Script (ma-nguon/*.gs) = MÁY CHỦ
                            link dạng https://script.google.com/macros/s/AKfycb…/exec
                                             ▲  gửi {fn, args}, nhận {ok, v}
                                             │
                            GitHub Pages (phat-hanh/) = GIAO DIỆN
                            https://<tên-github>.github.io/hoc-tap/
                                             ▲
                                   Điện thoại học sinh / máy giáo viên
                                   (mở bằng trình duyệt hoặc cài như app – PWA)
```

- **Không có máy chủ riêng, không có cơ sở dữ liệu riêng.** Mọi dữ liệu nằm trong Google Sheet; "máy chủ" là Apps Script chạy dưới tài khoản Google của người quản trị.
- **Giao diện là một tệp `index.html` duy nhất** (khoảng 3900 dòng, gồm cả CSS và JavaScript). Nó gọi máy chủ qua hàm `call(fn, args)`.
- Có thể mở giao diện theo hai cách: link GitHub Pages (chính, cài được app) hoặc chính link Apps Script (dự phòng).

## Học sinh dùng được gì

Thanh dưới có 4 mục: **👤 Tôi · 🐾 Lớp · 📊 Học tập · 📝 Luyện đề**.

| Màn | Có gì |
|---|---|
| Đăng nhập | Chọn lớp → gõ tên (gợi ý khi gõ từ 2 chữ trở lên) → PIN 4 số. Có cách dự phòng "Nhập mã" (mã HS0001…). Có nút "👩‍🏫 Giáo viên đăng nhập" |
| 👤 Tôi | Thẻ điểm lớp, linh vật (8 loài, tiến hoá theo cấp, có thú nhỏ theo chuỗi ngày), EXP và cấp, chuỗi ngày học + bản đồ nhiệt 12 tuần + thẻ đóng băng giữ chuỗi, nhiệm vụ ngày, huy hiệu (7 huy hiệu thường + 8 huy hiệu ẩn), thẻ gợi ý cài app |
| 🐾 Lớp | Lưới học sinh trong lớp kèm linh vật và điểm lớp theo Tuần/Tháng/Tổng, tự làm mới 30 giây, báo khi có điểm mới. Nút sang bảng xếp hạng toàn trung tâm |
| 📊 Học tập | Từng tháng: chuyên cần, BTVN, vở ghi, thái độ, quiz, kiểm tra 15 phút/50 phút (đọc từ Sheet lớp) |
| 📝 Luyện đề | Mỗi lượt 10 câu bốc ngẫu nhiên theo chương. Kiểu câu: trắc nghiệm (TN), đúng/sai 1 ý (DS1), đúng/sai 4 ý (DS), trả lời ngắn (TLN), ghép đôi (GHEP), điền từ (DIEN), sắp xếp (SAPXEP). Chấm ngay, có lời giải, cộng EXP. Thử thách tháng của lớp, cổ vũ bạn |
| Xếp hạng | Top 20 theo lớp và toàn trung tâm, theo tuần/tháng/tổng |

## EXP và cấp (tóm tắt)
- EXP học tập (từ Sheet lớp): có mặt +20, muộn +10, BTVN theo %, vở ghi, quiz, kiểm tra; thưởng tháng chuyên cần và BTVN đủ.
- EXP luyện đề: +2 mỗi câu đúng, tối đa 30 EXP/ngày; nộp quá nhanh (dưới 5 giây/câu) thì 0 EXP.
- Cấp n cần tổng EXP = 100 × n².
- Mọi con số này sửa được ở tab `CauHinh` (xem 05).

## Giáo viên dùng được gì

Thanh dưới của giáo viên: **🐾 Lớp · 💬 Zoom · 🕘 Lịch sử · 📚 Kho đề · 🚪 Thoát**.

| Màn | Có gì |
|---|---|
| 🐾 Lớp | Chọn em (hoặc cả lớp) → chọn loại điểm (8 loại mẫu, sửa ở tab `LoaiDiem`) → cộng/trừ. Hoàn tác trong 10 giây. Nút **🔄 Cập nhật điểm tự động** đọc lại Sheet lớp và cộng điểm theo tab `QuyTacDiem` (xem 09). Điểm lớp **không** ảnh hưởng EXP |
| 💬 Zoom | Dán tệp chat của buổi học Zoom → app ghép tên Zoom với học sinh → đếm số lần trả lời (bỏ tin spam) → cộng điểm. Một tệp chỉ nhập được một lần |
| 🕘 Lịch sử | 30 lần cộng điểm gần nhất của lớp |
| 📚 Kho đề | Dán đề dạng chữ (mẫu ở 03) → xem trước, báo lỗi theo dòng → lưu vào ngân hàng câu. Tắt/bật câu đã up. Nút "Chép lệnh cho AI" để nhờ AI đổi đề Word sang mẫu chữ |

Mỗi giáo viên chỉ thấy các lớp được giao (cột `Lop` ở tab `GiaoVien`; `*` = mọi lớp).

## Người quản trị làm gì (trên Google Sheet)
Menu **App Học Tập** trong Sheet database, 9 mục: cài tab, đồng bộ, xác nhận ghép học sinh, bật đồng bộ tự động, cấp PIN, đặt lại PIN, gộp hai mã, đánh dấu nghỉ học, đặt mật khẩu giáo viên. Chi tiết ở 03.

## Bảo mật
- PIN và mật khẩu giáo viên chỉ lưu dạng băm SHA-256, không lưu dạng chữ.
- Sau khi đăng nhập, mỗi lần gọi máy chủ đều kèm "vé" (token) ký bằng khoá bí mật `TOKEN_SECRET` (Script Properties). Đổi PIN là vé cũ hết hiệu lực.
- Sai PIN/mật khẩu 5 lần thì khoá 30 phút.
- Sheet lớp chỉ được đọc, app không bao giờ ghi vào.
- Kho GitHub `hoc-tap` là công khai: chỉ chứa giao diện và ảnh đề, không chứa dữ liệu học sinh.

## Giới hạn nên biết
- Google Apps Script miễn phí có hạn mức (thời gian chạy, số lần gọi). Đủ cho khoảng 1000 học sinh nếu đồng bộ ban đêm.
- Mở app lần đầu mỗi ngày có thể chậm 2–5 giây (Apps Script "khởi động nguội").
- Không có nộp ảnh hay AI chấm bài: BTVN, vở ghi chỉ đọc từ Sheet lớp.
