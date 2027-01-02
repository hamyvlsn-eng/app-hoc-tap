-- Trò chuyện nhóm lớp: mỗi tin 1 dòng (cả lớp nhắn cùng giây không đè nhau). Chỉ máy chủ (service_role) đọc ghi.
create table if not exists public.chat_tin (
  id      bigint generated always as identity primary key,
  lop     text not null,
  ma      text not null,                 -- mã học sinh, hoặc 'GV:<tên>'
  ten     text not null,
  gv      boolean not null default false,
  noi     text not null default '',
  anh     text not null default '',      -- đường dẫn trong kho riêng tư anh-vo
  ngay    text not null,                 -- yyyy-MM-dd giờ Việt Nam (đếm ảnh mỗi ngày)
  an      boolean not null default false,
  an_boi  text not null default '',
  tru     integer not null default 0,    -- EXP đã trừ vì tin này
  tao_luc timestamptz not null default now()
);
create index if not exists chat_tin_lop on public.chat_tin (lop, id desc);
alter table public.chat_tin enable row level security;
create table if not exists public.chat_bao (
  tin  bigint not null references public.chat_tin(id) on delete cascade,
  ma   text not null,
  ten  text not null,
  lop  text not null,
  xong boolean not null default false,   -- giáo viên đã xử lí
  luc  timestamptz not null default now(),
  primary key (tin, ma)
);
alter table public.chat_bao enable row level security;
