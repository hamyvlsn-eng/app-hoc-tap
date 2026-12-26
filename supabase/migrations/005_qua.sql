-- Quà theo cấp: mỗi học sinh 1 dòng riêng, chỉ máy chủ (service_role) đọc ghi.
create table if not exists public.qua_hs (
  ma      text primary key,
  nhan    jsonb not null default '{}'::jsonb,   -- { "<cấp>": "yyyy-MM-dd HH:mm:ss" } quà đã bấm nhận
  ve_dung jsonb not null default '[]'::jsonb,   -- [{ lop, buoi, luc }] vé pass BTVN đã dùng
  gui     jsonb not null default '{}'::jsonb,   -- { "<cấp>": { luc, gv } } quà cầm được giáo viên đã gửi
  phien   integer not null default 0,           -- tăng mỗi lần ghi, chống bấm 2 lần / 2 máy cùng ghi
  tao_luc timestamptz not null default now(),
  luc     timestamptz not null default now()
);
alter table public.qua_hs enable row level security;
