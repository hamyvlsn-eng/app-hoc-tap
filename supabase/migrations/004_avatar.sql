-- Avatar & Vàng: mỗi học sinh 1 dòng riêng, chỉ máy chủ (service_role) đọc ghi.
create table if not exists public.avatar_hs (
  ma     text primary key,
  co     jsonb not null default '[]'::jsonb,   -- mã các món đã mua (không bao giờ mất)
  tieu   integer not null default 0 check (tieu >= 0),
  mac    jsonb not null default '{}'::jsonb,   -- { nen, ds:[…], vt:{ "cat4": { "muLen":[x,y,w,r,l] } } }
  phien  integer not null default 0,           -- tăng mỗi lần mua, chống bấm 2 lần / 2 máy cùng mua
  tao_luc timestamptz not null default now(),
  luc    timestamptz not null default now()
);
alter table public.avatar_hs enable row level security;
