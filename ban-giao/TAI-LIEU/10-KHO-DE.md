# 10 – Kho đề KHTN 6–9 và bộ đề (v0.9)

## Dùng thế nào (giáo viên)
Màn giáo viên → **📚 Kho đề** có 3 mục:

1. **🔎 Tìm & chọn câu** – chọn Lớp → Môn (Vật lý / Hoá học / Sinh học) → Chương → Bài (đúng mục lục SGK KHTN Kết nối tri thức), lọc kiểu câu, gõ từ khoá (có dấu hay không dấu đều được; mọi từ phải có trong câu). Tích các câu muốn lấy → khay dưới cùng → đặt tên → **Tạo bộ đề**. Số trong ngoặc ở dropdown là số câu đã có.
2. **➕ Thêm câu / file Word** – bấm **📄 Gửi file Word (.docx)**: hệ thống tự tách câu rồi điền vào ô chữ để xem lại; hoặc dán chữ theo mẫu [TN]/[DS]/[TLN]… như cũ. Chọn Lớp/Môn/Chương/Bài cho cả lô, có thể đặt **tên bộ đề** để lưu xong là thành bộ đề luôn.
3. **📑 Bộ đề** – danh sách bộ đề; Xem, Chép đề, Chép đề + đáp án, In (trang 2 là đáp án), Xoá (chỉ ẩn bộ đề, câu vẫn còn trong kho).

Học sinh: chỉ luyện câu **đúng khối** của mình (khối lấy từ số 6–9 trong tên lớp, ví dụ "Lý 8ONL1" → khối 8). Câu chưa ghi lớp thì ai cũng thấy.

## File Word đọc được những gì
- "Câu 1", "Câu 1:", "Câu 1 (0,25 điểm)." mở một câu; "PHẦN I/II/III/IV" chia trắc nghiệm / đúng sai / trả lời ngắn / tự luận (tự luận bỏ qua).
- Phương án A. B. C. D. mỗi dòng, chung một dòng, chung dòng với câu hỏi, trong bảng, hoặc đánh số tự động của Word. Ý a) b) c) d).
- Đáp án: gạch chân / chữ đỏ / tô nền ở phương án đúng (hoặc nhãn), phương án in đậm duy nhất, dấu *, dòng "Đáp án: B" / "Chọn B", hoặc mục **ĐÁP ÁN / BẢNG ĐÁP ÁN / HƯỚNG DẪN GIẢI** cuối đề (dạng "1.B 2.C", "Câu 1: Chọn B", "Câu 1: a) Đúng b) Sai…", "Câu 1: ĐSĐS", "Câu 1: 2000", bảng Câu | 1 | 2 … / Đáp án | B | C …).
- Lời giải sau "Lời giải:" / "Hướng dẫn:" hoặc ở mục hướng dẫn giải.
- Công thức Equation của Word đổi sang chữ một dòng (m/V, x^2, √(…)). Hình và công thức MathType (là ảnh) không đọc được: câu được ghi [HÌNH] và liệt kê để thầy cô thêm "Ảnh: link" hoặc sửa tay.
- Câu Đúng/Sai không đủ 4 ý được tách thành các câu [DS1].
- Câu chưa tìm thấy đáp án hiện dấu ? và bị báo lỗi ở bước Đọc – sửa trong ô rồi Đọc lại.

Trình duyệt tự giải nén .docx và chỉ gửi phần chữ (document.xml, numbering.xml) nên file nhiều ảnh (5–25 MB) vẫn gửi được. Trình duyệt cũ không có DecompressionStream thì gửi cả file (≤ 10 MB) để máy chủ giải nén (gvDeDocx).

## Dữ liệu
- NganHangCau thêm cột **Lop** ('6'–'9'), **Mon** ('Vật lý' | 'Hoá học' | 'Sinh học'), **Bai**. Cột Chuong giữ tên chương.
- Tab **BoDe** (tự tạo): MaBoDe (BD001…), Ten, Lop, Mon, DsMaCau (mã câu cách nhau dấu phẩy, giữ thứ tự), GiaoVien, TaoLuc, Nguon, Bat (FALSE = đã xoá).
- Mục lục SGK nằm trong `CT_KHTN` (ma-nguon/ModKhoDe.gs): mỗi chương `[m, tên chương, [bài…]]`, m = C (chung 3 môn) / L / H / S. Sửa ở đây nếu trường dùng bộ sách khác.

## API (ModKhoDe.gs, gọi qua goi())
| Hàm | Việc |
|---|---|
| gvKhoCay(token) | { cay: chương trình, dem: số câu theo "lop\|mon\|chuong[\|bai]" } |
| gvKhoTim(token, {lop, mon, chuong, bai, loai, tuKhoa, trang}) | { tong, trang, ds (50/trang) } |
| gvBoDeLuu(token, ten, lop, mon, dsMa) | tạo bộ đề → { ma, so } |
| gvBoDeDs / gvBoDeXem(token, ma) / gvBoDeXoa(token, ma) | danh sách, xem, ẩn |
| gvDeDocxXml(token, documentXml, numberingXml, tenFile) | → { chu, baoCao } |
| gvDeDocx(token, base64, tenFile) | như trên, máy chủ tự giải nén |
| gvDeLuu(token, cau, chuong, doKho, {lop, mon, bai, boDe}) | tham số thứ 5 mới (tuỳ chọn) |

Hàm thuần có test: `docxXmlSangMau_`, `kdLocCau_`, `kdCay_`, `khoiCuaHs_` – test/test_kho_de.js (dùng test/du-lieu/de_mau.docx + document.xml).
