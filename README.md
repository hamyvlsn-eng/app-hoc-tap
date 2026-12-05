# App Học Tập – bản Supabase + GitHub Pages (DEMO)

- **Giao diện** (`docs/`): GitHub Pages – `https://hamyvlsn-eng.github.io/app-hoc-tap/` (học sinh, giáo viên) và `…/quan-tri.html` (quản trị).
- **Máy chủ**: Supabase Edge Function `api` = khung nhỏ `supabase/functions/api/index.ts`; nó tải `docs/may-chu.js` (gói từ `supabase/functions/api/*.mjs`) và `docs/gs.js` (logic bản Google) từ GitHub Pages rồi chạy.
- **Dữ liệu**: Postgres của Supabase (`supabase/migrations`). Không có dữ liệu học sinh trong kho này.
- **Đồng bộ mỗi giờ**: GitHub Actions (`.github/workflows/dong-bo.yml`) – cần 2 secret của kho: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.

Sửa tính năng: sửa mã ở bản Google (ma-nguon), chạy `node cong-cu/dung.mjs` để dựng lại `docs/`, rồi đẩy lên GitHub.
