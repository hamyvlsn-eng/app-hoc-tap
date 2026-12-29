-- Game một người: ghi từng câu đã trả lời (đúng / sai / bỏ qua) để giáo viên xem tỷ lệ "Khó quá, bỏ qua".
create table if not exists public.tc_tra_loi (
  id     bigint generated always as identity primary key,
  lop    text not null,
  ma     text not null,
  ma_cau text not null,
  kq     text not null,
  ms     integer not null default 0,
  luc    timestamptz not null default now()
);
create index if not exists tc_tra_loi_lop on public.tc_tra_loi (lop, id);
alter table public.tc_tra_loi enable row level security;
