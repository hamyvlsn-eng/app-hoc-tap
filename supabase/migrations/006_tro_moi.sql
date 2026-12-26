-- Rương vàng (cả lớp) + Thủ thành (một người chơi): dùng chung bảng phòng của Đua xe.
alter table public.dua_phong add column if not exists kieu text not null default 'dua';   -- dua | ruong | thanh
alter table public.dua_hs add column if not exists vang integer not null default 0;
alter table public.dua_hs add column if not exists ruong integer not null default -1;     -- số thứ tự câu đang có rương chờ mở, -1 = không
-- điểm cao Thủ thành: mỗi em giữ 1 kỉ lục trong lớp
create table if not exists public.tt_diem (
  lop  text not null,
  ma   text not null,
  ten  text not null,
  xp   integer not null default 0,
  ha   integer not null default 0,
  luc  timestamptz not null default now(),
  primary key (lop, ma)
);
alter table public.tt_diem enable row level security;
