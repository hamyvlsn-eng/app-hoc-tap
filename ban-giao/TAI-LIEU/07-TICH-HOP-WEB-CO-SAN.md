# 07 – Tích hợp vào một trang web có sẵn

Có 4 cách, từ dễ đến khó. Hầu hết trường hợp **cách A hoặc B là đủ**.

| Cách | Công sức | Học sinh thấy | Khi nào chọn |
|---|---|---|---|
| A. Nút/link sang app | 5 phút | Bấm nút trên web → mở app ở tab mới | Muốn nhanh, ít rủi ro nhất |
| B. Nhúng app vào một trang của web (iframe) | 15 phút | App nằm ngay trong trang web | Muốn app "ở trong" web |
| C. Web tự gọi API của app | 1–5 ngày (lập trình viên) | Giao diện riêng theo phong cách web | Muốn hiển thị một phần dữ liệu (EXP, xếp hạng…) trên web |
| D. Chuyển hẳn máy chủ sang nền tảng của web | 1–3 tuần (lập trình viên) | Một hệ thống thống nhất | Web có tài khoản học sinh riêng và muốn gộp làm một |

Trước khi tích hợp, app phải chạy được ở link GitHub Pages `https://<tên-github>.github.io/hoc-tap/` (xem 02).

---

## Cách A – Nút/link sang app

Dán đoạn HTML sau vào chỗ muốn đặt nút (WordPress: khối "HTML tuỳ chỉnh"; Google Sites: Nhúng → Mã nhúng; web tự viết: dán vào trang):

```html
<a href="https://TEN-GITHUB.github.io/hoc-tap/" target="_blank" rel="noopener"
   style="display:inline-block;padding:12px 20px;border-radius:12px;background:#0E7C72;color:#fff;font-weight:700;text-decoration:none">
  📚 Vào App Học Tập
</a>
```

Ưu điểm: app giữ đủ tính năng (cài lên điện thoại, nhớ đăng nhập, rung, âm thanh). Thay `TEN-GITHUB` bằng tên tài khoản GitHub.

Muốn đặt app ở **tên miền của web** (ví dụ `hoctap.tenweb.vn`): GitHub → kho `hoc-tap` → Settings → Pages → Custom domain, rồi thêm bản ghi CNAME ở nơi quản lý tên miền trỏ về `<tên-github>.github.io`. Hướng dẫn chi tiết của GitHub: tìm "GitHub Pages custom domain".

---

## Cách B – Nhúng bằng iframe

Tạo một trang trên web (ví dụ "Học tập"), dán:

```html
<div style="max-width:480px;margin:0 auto">
  <iframe src="https://TEN-GITHUB.github.io/hoc-tap/"
          title="App Học Tập"
          style="width:100%;height:85vh;min-height:640px;border:0;border-radius:16px"
          allow="clipboard-write; fullscreen"
          loading="lazy"></iframe>
</div>
```

Lưu ý:
- **Phải dùng link GitHub Pages**, không dùng link `script.google.com/…/exec`: Google chặn nhúng trang Apps Script vào web khác.
- Trên **iPhone/Safari** (và một số trình duyệt chặn dữ liệu bên thứ ba), app trong iframe có thể **không nhớ đăng nhập** – học sinh phải nhập PIN mỗi lần. Nếu vậy, dùng cách A, hoặc đưa app về cùng tên miền với web (custom domain như cách A, ví dụ `hoctap.tenweb.vn` nhúng trong `tenweb.vn`: cùng "site" nên lưu được).
- Nút "Cài app" không hoạt động trong iframe; muốn cài phải mở app ở tab riêng. Có thể đặt thêm nút của cách A ngay dưới iframe.
- Trên điện thoại nên cho iframe chiếm gần cả màn hình (`height:85vh`).

---

## Cách C – Web tự gọi API

Dành cho lập trình viên. Máy chủ Apps Script nhận yêu cầu từ **bất kỳ trang web nào** (đã triển khai "Bất kỳ ai").

### Gọi từ trình duyệt (JavaScript)
```js
const EXEC = 'https://script.google.com/macros/s/<MÃ_TRIỂN_KHAI>/exec';
async function call(fn, args = []) {
  // KHÔNG đặt Content-Type: để trình duyệt gửi text/plain, tránh bước preflight CORS mà Apps Script không hỗ trợ
  const r = await fetch(EXEC, { method: 'POST', body: JSON.stringify({ fn, args }) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error);
  return j.v;
}

// Ví dụ: đăng nhập rồi lấy dữ liệu
const { token } = await call('dangNhap', ['HS0001', '1234']);
const d = await call('layDuLieu', [token]);
const bxh = await call('xepHang', [token, 'tuan']);
```
Danh sách hàm và tham số: xem 05. Tham số là **mảng theo đúng thứ tự**, `token` luôn đứng đầu.

### Gọi từ máy chủ của web (PHP, Node, Python…)
POST cùng nội dung JSON tới `EXEC`, **cho phép đi theo chuyển hướng** (Apps Script trả 302 sang `script.googleusercontent.com`). Ví dụ PHP:
```php
$ch = curl_init($EXEC);
curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode(['fn' => 'dsLop', 'args' => []]),
  CURLOPT_FOLLOWLOCATION => true, CURLOPT_RETURNTRANSFER => true]);
$kq = json_decode(curl_exec($ch), true);
```
Lưu ý: bước chuyển hướng phải đi bằng **GET** (mặc định của curl và đa số thư viện). Đừng bật tuỳ chọn "giữ POST khi chuyển hướng" (như `CURLOPT_POSTREDIR`): trang kết quả của Google chỉ nhận GET.

### Đăng nhập một lần (web đã có tài khoản học sinh)
App hiện chỉ đăng nhập bằng mã + PIN. Muốn học sinh đăng nhập web là vào luôn app, lập trình viên làm thêm:
1. Ở Apps Script: hàm mới `modDangNhapNgoai(maHs, thoiGian, chuKy)` – kiểm `chuKy` = HMAC-SHA256(`maHs|thoiGian`, khoá chung) và thời gian trong 5 phút, rồi trả vé như `dangNhap` (dùng `kyToken_`).
2. Ở máy chủ web: khi học sinh đã đăng nhập web, tạo chữ ký bằng khoá chung và chuyển sang `https://…/hoc-tap/?sso=<maHs>.<thoiGian>.<chuKy>`.
3. Ở giao diện app (`dn06.js`): đọc tham số `sso`, gọi hàm trên, lưu vé như đăng nhập thường.
4. Cần bảng ghép "tài khoản web ↔ mã HS" (thêm cột vào tab `HocSinh` hoặc tab mới).
Khoá chung đặt trong Script Properties và trên máy chủ web, **không bao giờ để trong mã giao diện**.

### Giới hạn khi gọi nhiều
- Apps Script miễn phí: mỗi lần gọi mất 0,5–3 giây; tối đa khoảng 30 người gọi cùng lúc. Web đông người xem thì máy chủ web nên **lưu đệm** kết quả (ví dụ xếp hạng 5 phút một lần) thay vì mỗi lượt xem gọi một lần.

---

## Cách D – Chuyển máy chủ sang nền tảng của web

Khi web đã có cơ sở dữ liệu (MySQL, PostgreSQL…) và muốn mọi thứ chung một chỗ:

1. **Dữ liệu:** mỗi tab Sheet thành một bảng, giữ tên cột (xem 05). Cột JSON (`HocTap.TomTat/ChiTiet`, `LuotLuyen.ChiTiet`, `NganHangCau.LuaChon/DapAn`) để kiểu JSON/TEXT. Xuất từng tab ra CSV rồi nhập vào.
2. **Logic:** viết lại các hàm trong `ma-nguon/*.gs` bằng ngôn ngữ của web. Phần tính toán thuần (tính EXP, cấp, chấm câu, đọc mẫu đề, ghép tên) là JavaScript thường, chép sang Node.js gần như nguyên. Phần gắn với Google (`SpreadsheetApp`, `CacheService`, `LockService`, `PropertiesService`, `Utilities`) thay bằng truy vấn CSDL, bộ đệm, giao dịch và biến môi trường.
3. **Đọc Sheet lớp:** nếu điểm danh/BTVN vẫn nhập trên Google Sheet, giữ một bước đồng bộ dùng Google Sheets API (tài khoản dịch vụ được chia sẻ quyền xem), hoặc chuyển việc nhập điểm vào web.
4. **API:** giữ nguyên "hợp đồng" `POST {fn, args}` → `{ok, v | error}` thì **giao diện không phải sửa gì**, chỉ đổi địa chỉ trong hàm `exec_()` của `index.pre06.html` rồi dựng lại.
5. **Kiểm:** bộ test trong `test/` mô tả hành vi đúng (62 + 11 + 27 + 94 + 121 + 30 + 29 + 55 phép kiểm). Viết lại test theo nền tảng mới và so kết quả với bản cũ trên cùng dữ liệu `test/du-lieu/`.

Câu lệnh mẫu nhờ AI lên kế hoạch:
> Đọc CLAUDE.md và toàn bộ TAI-LIEU/. Web của tôi dùng <WordPress + MySQL / Laravel / Next.js + PostgreSQL…>. Lập kế hoạch chuyển máy chủ App Học Tập từ Apps Script + Google Sheet sang nền tảng đó, giữ nguyên hợp đồng API `{fn, args}` để không phải sửa giao diện. Nêu bảng CSDL, thứ tự làm, cách kiểm bằng bộ test có sẵn, ước công. Chưa sửa mã.

---

## Riêng WordPress
- Cách A, B: dùng khối **HTML tuỳ chỉnh** trong trình soạn thảo. Một số giao diện WordPress giới hạn chiều rộng nội dung; chọn mẫu trang "Toàn chiều rộng" cho trang nhúng.
- Không cần plugin. Nếu web dùng plugin bảo mật chặn iframe (Content-Security-Policy `frame-src`), thêm `https://<tên-github>.github.io` vào danh sách cho phép.
- Cách C trong WordPress: viết một shortcode PHP gọi API bằng `wp_remote_post` (nhớ cho đi theo chuyển hướng) và lưu đệm bằng `set_transient`.
