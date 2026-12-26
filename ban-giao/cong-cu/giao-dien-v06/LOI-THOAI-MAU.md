# Lời thoại linh vật – BẢN MẪU chờ thầy duyệt (mô-đun A)

Đã có trong mã (`LV_LOI` trong `mod_linhvat.js`). Thầy duyệt giọng xong mới viết bộ đầy đủ.

## Cách dùng
- Linh vật **tự xưng bằng tên** (`{ta}`): Rồng, Mèo, Robot, Cây, Phượng, Chiến binh, Tiểu tiên, Tên lửa, Sói, Lâu đài, Sao, Bác học. Linh vật gọi học sinh là **em**.
- Câu hiện ở đầu màn Học tập (1 câu). Chạm vào linh vật ở màn Tôi thì linh vật nhảy và nói 1 câu.
- Thứ tự ưu tiên: vừa lên cấp → vừa nộp bài (≥8/10 hoặc <5/10) → ngày đặc biệt → lâu chưa luyện (≥3 ngày) → chào theo buổi.
- Buổi: sáng 5–11h, chiều 11–18h, tối 18–22h, khuya 22–5h. "Đã luyện" là hôm nay đã làm ít nhất 1 đề.
- Chỗ trống: `{ta}` tên linh vật, `{dung}/{cau}` số câu đúng/tổng, `{cap}` cấp mới, `{ngay}` số ngày vắng, `{con}` số ngày còn tới kì thi.

## 21 câu mẫu
| # | Tình huống | Câu |
|---|---|---|
| 1 | Sáng, chưa luyện | Chào buổi sáng! {ta} sẵn sàng làm một đề với em rồi ☀️ |
| 2 | Sáng, chưa luyện | Sáng nay đầu óc còn mới tinh, hợp với vài câu Vật lí đấy. |
| 3 | Sáng, đã luyện | Mới sáng đã xong một đề! {ta} phục em thật. |
| 4 | Chiều, chưa luyện | Chiều rồi, làm 10 câu cho nhẹ đầu không em? |
| 5 | Chiều, đã luyện | Hôm nay em luyện rồi, {ta} đang tiêu hoá EXP 😋 |
| 6 | Tối, chưa luyện | Tối rồi, một đề ngắn trước khi nghỉ nhé 🌙 |
| 7 | Tối, đã luyện | Hôm nay đủ năng lượng rồi. Ngủ ngon nha em 💤 |
| 8 | Khuya | Khuya rồi! Mai luyện tiếp, giờ đi ngủ thôi 😴 |
| 9 | Vừa nộp, điểm cao | {dung}/{cau} câu! Gia tốc của em hôm nay lớn ghê 🚀 |
| 10 | Vừa nộp, điểm cao | Đúng {dung} câu! {ta} nhảy cẫng lên rồi đây. |
| 11 | Vừa nộp, điểm thấp | Câu sai là chỗ {ta} với em cùng soi. Xem lời giải thử nhé 🔍 |
| 12 | Vừa nộp, điểm thấp | Lực cản hơi lớn hôm nay. Đề sau em sẽ trượt êm hơn! |
| 13 | Lâu chưa luyện | Em về rồi! {ngay} ngày không gặp, {ta} nhớ em lắm. |
| 14 | Lâu chưa luyện | {ta} đứng yên {ngay} ngày rồi. Truyền chút động năng nào! |
| 15 | Lên cấp | Lên cấp {cap}! {ta} vừa lớn thêm cùng em ✨ |
| 16 | Lên cấp | Cấp {cap} rồi! Năng lượng tăng vọt, {ta} sáng rực luôn. |
| 17 | 20/11 | Chúc mừng 20/11! Hôm nay nhớ chúc thầy cô một câu nha 💐 |
| 18 | 2 ngày trước Tết | Sắp Tết rồi! Luyện nhẹ một đề cho tay khỏi nguội nhé 🧧 |
| 19 | Tết (mùng 1–5) | Chúc mừng năm mới! {ta} chúc em năm nay điểm cao vút 🧧 |
| 20 | Ngày thi | Hôm nay thi rồi! Bình tĩnh, đọc kĩ đề, {ta} tin em 🍀 |
| 21 | 1–7 ngày trước thi | Còn {con} ngày nữa là thi. Mỗi ngày một đề là đủ ấm tay. |

Giữ nguyên câu của Habit cho 1/1, 8/3, 20/10, Giáng sinh.

## Thầy cần quyết
1. Xưng hô: linh vật tự gọi tên (như trên) hay xưng "tớ"? Có cần mỗi hướng một giọng riêng như app Habit (Rồng kiêu hãnh, Mèo nũng nịu…) không?
2. Ngày thi: thầy thêm dòng `NGAY_THI` (ví dụ `11/6/2027`) vào tab CauHinh thì linh vật nhắc trước 7 ngày.
3. Duyệt xong: viết bộ đầy đủ, mỗi tình huống khoảng 6–10 câu, thêm tình huống chạm nhiều lần, chuỗi ngày, sắp lên cấp.
