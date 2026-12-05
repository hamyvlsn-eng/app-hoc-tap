-- App Học Tập trên Supabase: dữ liệu giữ nguyên cấu trúc "tab" của Google Sheet (mỗi tab = 1 dòng, du_lieu là mảng 2 chiều).
-- Chỉ máy chủ (Edge Function / GitHub Actions dùng service_role) được đọc ghi; trình duyệt không truy cập thẳng.

create table if not exists public.bang_tab (
  ten      text primary key,
  thu_tu   integer not null default 0,
  du_lieu  jsonb   not null default '[]'::jsonb,
  phien    bigint  not null default 1,          -- tăng mỗi lần ghi, để phát hiện ghi chồng
  sua_luc  timestamptz not null default now()
);

create table if not exists public.kv (
  k text primary key,
  v text
);

create table if not exists public.sheet_ngoai (      -- bản sao chữ hiển thị của Google Sheet lớp / phân công
  id       text primary key,
  ten      text,
  nguon    text,
  cap_nhat timestamptz not null default now(),
  du_lieu  jsonb not null default '[]'::jsonb
);

create table if not exists public.nhat_ky (
  id      bigserial primary key,
  luc     timestamptz not null default now(),
  viec    text,
  ket_qua text
);

alter table public.bang_tab    enable row level security;
alter table public.kv          enable row level security;
alter table public.sheet_ngoai enable row level security;
alter table public.nhat_ky     enable row level security;
-- không tạo policy nào: anon/authenticated không đọc ghi được; service_role bỏ qua RLS.

-- Ghi mọi thay đổi của 1 lần gọi trong 1 giao dịch. Tab nào đã bị lần gọi khác sửa (phien lệch) → báo XUNG_DOT, không ghi gì.
create or replace function public.luu_thay_doi(p_tab jsonb, p_xoa text[], p_kv jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r jsonb;
  n integer;
  ra jsonb := '{}'::jsonb;
begin
  -- p_xoa và khoá kv = null do kho.mjs xoá riêng sau khi hàm này thành công
  for r in select * from jsonb_array_elements(coalesce(p_tab, '[]'::jsonb)) loop
    if r->'phien' is null or r->>'phien' = '0' then
      insert into bang_tab (ten, thu_tu, du_lieu, phien) values (r->>'ten', coalesce((r->>'thuTu')::int, 0), r->'hang', 1)
        on conflict (ten) do nothing;
      get diagnostics n = row_count;
      ra := ra || jsonb_build_object(r->>'ten', 1);
    else
      update bang_tab set du_lieu = r->'hang', thu_tu = coalesce((r->>'thuTu')::int, thu_tu), phien = phien + 1, sua_luc = now()
        where ten = r->>'ten' and phien = (r->>'phien')::bigint;
      get diagnostics n = row_count;
      ra := ra || jsonb_build_object(r->>'ten', (r->>'phien')::bigint + 1);
    end if;
    if n = 0 then
      raise exception 'XUNG_DOT %', r->>'ten';
    end if;
  end loop;
  if p_kv is not null then
    insert into kv (k, v) select key, value #>> '{}' from jsonb_each(p_kv) where jsonb_typeof(value) <> 'null'
      on conflict (k) do update set v = excluded.v;
  end if;
  return ra;
end;
$$;

revoke all on function public.luu_thay_doi(jsonb, text[], jsonb) from public, anon, authenticated;
grant execute on function public.luu_thay_doi(jsonb, text[], jsonb) to service_role;
