# 09 – Điểm lớp tự động và đếm chat (v0.8)

Từ v0.8, **điểm lớp** (thứ học sinh thấy trên lưới lớp và bảng xếp hạng điểm lớp, kiểu ClassDojo) không còn phải cộng hết bằng tay. App tự cộng từ ba nguồn:

| Nguồn | Lấy từ đâu | Khi nào |
|---|---|---|
| Sheet lớp | Điểm danh, BTVN, vở ghi, quiz, kiểm tra 15/50 phút mà trợ giảng/thầy cô đã nhập | Mỗi lần đồng bộ: mỗi giờ (7–22 giờ), lúc 22 giờ, menu 2, hoặc nút **🔄 Cập nhật điểm tự động** |
| Trong app | Lượt luyện đề đạt, giữ chuỗi ngày luyện đề | Ngay khi học sinh nộp bài |
| Chat Zoom | Số lần mỗi em trả lời, đã bỏ tin spam | Khi thầy/cô dán file chat ở màn 💬 Zoom |

Những việc như phát biểu tại lớp hay giúp bạn vẫn cộng tay như cũ (màn 🐾 Lớp).

## Bật lên (một lần)
1. Dán thêm tệp `ma-nguon/ModTuDong.gs` vào Apps Script (cùng chỗ các tệp `.gs` khác), dán lại các tệp `.gs` và `index` đã đổi, rồi triển khai **Phiên bản mới** (giữ link).
2. Trên Sheet database: menu **1. Cài đặt các tab** (thêm các khoá cấu hình mới), rồi menu **4. Bật tự động (mỗi giờ + điểm lớp tự động)**.
3. Đặt ngày bắt đầu tính ở `TUDONG_TU_NGAY` trong tab `CauHinh` (vd `2026-12-01`). Để trống thì lần chạy đầu tự điền **hôm nay**, nên các buổi đã qua không bị cộng dồn một lúc.
4. Chọn menu **2. Đồng bộ ngay**. Tab `QuyTacDiem` tự xuất hiện với 15 quy tắc mẫu.

## Tab `QuyTacDiem` – sửa quy tắc không cần sửa mã

| Cột | Ý nghĩa |
|---|---|
| Ma | Mã quy tắc. **Không đổi** (mã dựa vào nó để biết cách tính) |
| Ten, Icon | Tên và biểu tượng học sinh thấy khi được cộng/trừ |
| Diem | Số điểm mỗi lần (âm = trừ). Để 0 = không tính |
| Nguong | Ngưỡng (nếu quy tắc có ngưỡng) |
| Bat | TRUE/FALSE. Tắt thì từ lần sau không cộng nữa, điểm đã cộng vẫn giữ |

Quy tắc mẫu:

| Ma | Mặc định | Tính khi |
|---|---|---|
| DD_COMAT / DD_MUON / DD_VANG | +1 / −1 / −2 | Mỗi buổi điểm danh `x` / `xm` / `v` (`p` có phép: không trừ) |
| BTVN_TOT / BTVN_DAT / BTVN_CHUA | +2 / +1 / −1 | Mỗi bài BTVN: % ≥ 80 / ≥ 50 / dưới 50 (kể cả 0%) |
| VO_SACHDEP / VO_DAYDU / VO_THIEU | +2 / +1 / −1 | Vở ghi có chữ "sạch" / "Đầy đủ" / "thiếu", "chưa nộp" |
| QUIZ_GIOI / QUIZ_KHA | +2 / +1 | Quiz ≥ 8 / ≥ 6,5 |
| KT_GIOI / KT_KHA | +3 / +1 | KT 15p/50p ≥ 8 / ≥ 6,5 (có kiểm tra lại thì lấy điểm cao hơn) |
| LUYEN_TOT | +1 | Lượt luyện đề đúng ≥ 70%, không nộp quá nhanh; tối đa `TUDONG_LUYEN_TOI_DA_NGAY` (2) lượt/ngày |
| CHUOI_7 | +3 | Mỗi lần chuỗi ngày luyện đề chạm 7, 14, 21… ngày |

## App xử lý các tình huống thế nào
- **Không cộng trùng.** Mỗi sự kiện (một em, một buổi, một quy tắc) có một khoá riêng ở cột `KhoaTuDong` của tab `DiemLop`. Đồng bộ bao nhiêu lần cũng chỉ cộng một lần.
- **Sheet lớp sửa lại** (vd buổi 3 ghi nhầm `v`, sửa thành `x`): lần đồng bộ sau tự gỡ "Vắng −2" (cột `Xoa` ghi `tự gỡ …`) và cộng "Có mặt +1". Sửa ngược lại thì dòng đã gỡ được bật lại.
- **Thầy/cô xoá một lần cộng tự động** ở màn 🕘 Lịch sử (dòng có nhãn 🤖 tự động): lần đó không bao giờ bị cộng lại. Giáo viên phụ trách lớp nào thì xoá được điểm tự động của lớp đó.
- **Một lớp không đọc được Sheet** (mất quyền, sai link): điểm của lớp đó giữ nguyên, không bị gỡ nhầm.
- Điểm lớp **không** ảnh hưởng EXP (giống cộng tay).

## Nút "🔄 Cập nhật điểm tự động" (trang giáo viên → 🐾 Lớp)
Nhập Sheet lớp xong muốn học sinh thấy điểm ngay thì bấm nút này. App đọc lại Sheet của **lớp đang chọn** (không đọc cả 13 lớp), cộng điểm, rồi báo "Đã cộng N lượt". Mỗi lớp bấm được 1 lần mỗi phút.

## Đếm chat Zoom, bỏ spam
Màn 💬 Zoom vẫn dùng như cũ: chọn file `.txt` chat của buổi học → **Đọc file** → kiểm tra ghép tên → **Cộng điểm**. Khác ở chỗ app đếm **số lần trả lời hợp lệ** của từng em và cho biết số tin bị bỏ.

Tin **không** được tính:
- không có chữ hay số: emoji, `???`, `...`;
- chỉ là chào hỏi, từ đệm: `ok`, `okkk`, `dạ`, `vâng`, `em chào thầy`, `haha`… (thêm từ ở `CHAT_TU_BO`);
- "Reacted to …" (thả cảm xúc);
- em đó gửi lại đúng nội dung đã gửi trong 60 giây;
- gửi dồn dập: cách tin được tính trước đó dưới `CHAT_GIAY_GIUA_2_TIN` giây (mặc định 5).

Trả lời một chữ cái hay một số (`A`, `B`, `5`, `12 m/s`) **vẫn được tính**. Nhiều em trả lời giống nhau cũng được tính cho từng em.

Điểm đề xuất = `ZOOM_DIEM_CO_TIN` + `ZOOM_DIEM_MOI_TIN` × số lần trả lời, tối đa `ZOOM_DIEM_TOI_DA`. Mặc định mới là 0 + 1 × số lần, tối đa 5. Thầy/cô vẫn sửa được ô điểm của từng em trước khi bấm cộng.

## Khoá cấu hình mới (tab `CauHinh`)

| Khoá | Mặc định | Ý nghĩa |
|---|---|---|
| TUDONG_TU_NGAY | (trống → hôm nay) | Chỉ tính sự kiện từ ngày này. Buổi có ngày thì xét theo ngày; BTVN, quiz, KT không có ngày thì xét theo tháng |
| TUDONG_GIO_TU / TUDONG_GIO_DEN | 7 / 22 | Khung giờ chạy mỗi giờ (ngoài khung chỉ chạy lúc `GIO_DONG_BO`) |
| TUDONG_LUYEN_TOI_DA_NGAY | 2 | Số lượt "Luyện đề tốt" được điểm mỗi ngày |
| CHAT_GIAY_GIUA_2_TIN | 5 | Lọc gửi dồn dập (0 = tắt) |
| CHAT_TU_BO | (trống) | Từ đệm thêm, phẩy ngăn |
| ZOOM_DIEM_CO_TIN / MOI_TIN / TOI_DA | 0 / 1 / 5 | Cách tính điểm chat (Sheet cũ đã có khoá thì giữ giá trị cũ: sửa tay nếu muốn) |

## Giới hạn nên biết
- Chạy mỗi giờ nghĩa là đọc lại Sheet của mọi lớp mỗi giờ. Tài khoản Google miễn phí có hạn mức khoảng 90 phút chạy tự động mỗi ngày. Với 13 lớp, mỗi lần mất khoảng 1–2 phút, 16 lần/ngày vẫn trong hạn mức. Nếu Apps Script báo vượt hạn mức, thu hẹp khung `TUDONG_GIO_TU`–`TUDONG_GIO_DEN`.
- Mỗi sự kiện là một dòng trong `DiemLop` (ước tính vài nghìn dòng mỗi tháng cho 13 lớp). Khi tab này vượt khoảng 50.000 dòng, app sẽ mở chậm hơn: lúc đó nên chuyển các tháng cũ sang một tab lưu trữ (cần sửa mã).

## Học sinh học nhiều lớp (v0.8.1)
Một em học cả Vật lý và Hoá Sinh chỉ có **một tài khoản, một PIN**.
- Tab `Lop`, cột **NhomHS**: các lớp có cùng giá trị là cùng một nhóm học sinh. Nên đặt theo **khối** (`K6`, `K7`, `K8`, `K9`) vì một em có thể học Lý lớp 7ONL2 nhưng Hoá Sinh lớp 7ONL1. Khi đồng bộ, em nào trùng **đúng họ tên** với đúng 1 em ở lớp cùng nhóm thì tự ghép làm một (tab `BiDanh` ghi `Tự động (cùng nhóm)`). Tên ngắn khớp phần cuối của đúng 1 tên đầy đủ trong cùng lớp/khối ("Minh Du" ↔ "Dương Minh Du") cũng tự ghép; dấu kiểu cũ/mới ("Thuỷ"/"Thủy") coi như nhau. Em trùng tên ở khối khác coi là em khác. Trùng tên 2 em trở lên, hoặc gõ nhầm chữ, vẫn vào `ChoGhep` để thầy/cô xác nhận.
- Tab `HocSinh`, cột **CacLop**: các lớp em đang học (lớp chính đứng đầu), tự tính sau mỗi lần đồng bộ: em có tên trong tháng mới nhất của lớp nào thì thuộc lớp đó.
- Học sinh: màn **Học tập** và **Lớp** có hàng nút chọn lớp. Thẻ điểm ở màn Tôi cộng điểm lớp của tất cả các lớp. Xếp hạng "Lớp em" gồm các bạn học chung ít nhất một lớp.
- Giáo viên: lưới mỗi lớp gồm cả các em học thêm môn đó. Điểm cộng ghi theo lớp đang chọn.
- Điểm tự động tính riêng từng lớp (khoá có tên lớp).

## Đồng bộ nhanh (v0.8.1)
Các lần chạy mỗi giờ và nút 🔄 chỉ đọc **tháng trước và tháng này** của Sheet lớp; các tháng cũ giữ nguyên. Lúc `GIO_DONG_BO` (22h) và menu 2 vẫn đọc lại toàn bộ. Lớp nào không đọc được (mất quyền, sai link) thì dữ liệu cũ của lớp đó được giữ nguyên, không bị xoá.

## Trừ / cộng điểm bằng lệnh trong chat Zoom (v0.8.2)
Trong giờ học, thầy/cô gõ vào chat Zoom (gửi cả lớp hoặc nhắn riêng đều được):

| Gõ | Nghĩa |
|---|---|
| `-1 Minh Anh nói chuyện riêng` | trừ 1 điểm em Minh Anh, lý do "nói chuyện riêng" |
| `+2 Gia Bảo: trả lời hay` | cộng 2 điểm, phần sau dấu `:` là lý do |
| `trừ 1 Minh Anh, Khánh Linh: không bật cam` | trừ cả 2 em (phẩy ngăn tên, cần dấu `:` trước lý do) |
| `cộng 3 điểm Hà An` | cộng 3 điểm |

Sau buổi học, nhập file chat ở màn 💬 Zoom như thường lệ. Các lệnh hiện ở mục **✍️ Lệnh của thầy/cô trong chat**, đã ghép sẵn tên em (tên ngắn như "Minh Anh" cũng được nếu lớp chỉ có 1 em). Em trùng tên thì chọn tay. Bấm **Cộng điểm** là ghi cùng điểm trả lời chat.
- Chỉ đọc lệnh của **thầy/cô**: tên Zoom bắt đầu bằng "Thầy/Cô/GV", tên trong tab `GiaoVien`, hoặc tên ghi ở `ZOOM_TEN_GV` (tab `CauHinh`, phẩy ngăn). Học sinh gõ "-5 bạn A" không có tác dụng.
- App đọc khi nhập file chat, **không** đọc trực tiếp lúc đang học.
- Tin của tên trong `ZOOM_TEN_GV` cũng không bị tính là "lần trả lời".
