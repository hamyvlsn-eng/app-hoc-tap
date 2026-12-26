# Huy hiệu ẩn (mô-đun B) – danh sách để thầy duyệt

Tính ở máy chủ từ các lượt luyện đề (`modDuLieuHuyHieuAn_`). Chưa đạt: ô "❓ ???". Đạt mới: màn hình toàn phần + pháo hoa + âm thanh, nhiều cái thì báo lần lượt. Chạm huy hiệu đã đạt ở màn Tôi để xem lại.
Giờ lấy theo giờ nộp bài (múi giờ của Sheet). Ngày đạt = ngày của lượt đầu tiên thỏa điều kiện.

| # | Hình | Tên | Điều kiện | Thoại |
|---|---|---|---|---|
| 1 | 🦉 | Cú đêm | Nộp một đề từ 22:00 đến 04:59 | "Khuya rồi mà em vẫn luyện đề, giỏi lắm!" / "Nhưng nhớ ngủ đủ giấc nhé, thầy lo cho mắt em." |
| 2 | 🐓 | Gà gáy sớm | Nộp một đề trong khung 05:00–05:59 | "Mới 5 giờ sáng mà em đã làm đề rồi!" / "Đầu óc buổi sớm sáng lắm đó." |
| 3 | 🎯 | Ba liền mười | 3 đề liên tiếp đều đúng hết (từ 10 câu trở lên, đúng 100%) | "Ba đề liền đúng tuyệt đối, không sai nổi một câu!" / "Em đang ở trạng thái siêu nhẩm rồi." |
| 4 | 🌸 | Ngày tri ân | Luyện đề đúng ngày 20/11 (mọi năm) | "Hôm nay 20/11 mà em vẫn mở đề ra làm." / "Món quà đẹp nhất với thầy cô chính là sự chăm chỉ của em." |
| 5 | 🔥 | Trở lại rồi đây | Quay lại luyện sau khi nghỉ trọn 7 ngày (hai lần luyện cách nhau từ 8 ngày) | "Nghỉ cả tuần rồi, em vẫn quay lại!" / "Quan trọng là bắt đầu lại, thầy mừng lắm." |
| 6 | 🏔️ | Nghìn câu đúng | Tổng 1000 câu đúng | "1000 câu đúng! Một ngọn núi em đã leo qua." / "Kiến thức này giờ là của em." |
| 7 | 💪 | Năm đề một ngày | Nộp 5 đề trong cùng một ngày | "Một ngày làm năm đề, sức bền đáng nể!" / "Nghỉ ngơi một chút cho tay đỡ mỏi nhé." |
| 8 | 🌱 | Ngã đâu đứng đó | Đề liền sau đạt từ 80% sau một đề chỉ đúng ≤ 40% | "Đề trước làm chưa tốt, đề sau em đã bật dậy ngay." / "Sai là để biết chỗ cần sửa, em làm đúng rồi." |

Thầy cân nhắc:
- Cú đêm có thể khuyến khích thức khuya: thoại đã nhắc ngủ đủ. Muốn bỏ hẳn thì thay bằng huy hiệu khác.
- Chưa có EXP thưởng kèm huy hiệu ẩn (hiện chỉ là danh hiệu).
- Thoại ở `FX_AN` trong `mod_hieuung.js`; điều kiện ở `modTinhHuyHieuAn_` trong `ModHuyHieuAn.gs`.
