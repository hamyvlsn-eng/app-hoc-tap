-- Đua xe cả lớp: mỗi học sinh 1 dòng riêng (không ghi đè cả mảng như bang_tab), chỉ máy chủ (service_role) đọc ghi.
create table if not exists public.dua_phong (
  id         text primary key,
  lop        text not null,
  gv         text not null,
  khoa_gv    text not null,
  trang_thai text not null default 'cho',      -- cho | chay | tam | xong
  chuong     text not null default '',
  phut       integer not null,
  vach       integer not null,
  het        bigint,                            -- mili-giây: giờ kết thúc khi đang chạy
  con_lai    bigint,                            -- mili-giây còn lại khi chờ / tạm dừng
  thu        boolean not null default false,    -- phòng thử tải (học sinh ảo, không lưu điểm)
  cong       boolean not null default true,     -- cộng điểm lớp top 3
  luu        boolean not null default false,    -- đã lưu kết quả
  cau        jsonb not null default '[]'::jsonb,
  tao_luc    timestamptz not null default now()
);
create table if not exists public.dua_hs (
  phong    text not null references public.dua_phong(id) on delete cascade,
  ma       text not null,
  ve       text not null,
  ten      text not null,
  linh_vat text not null default '',
  ao       boolean not null default false,
  so       integer not null default 0,          -- số câu đã trả lời
  dung     integer not null default 0,
  tien     integer not null default 0,          -- số nấc trên đường đua
  chuoi    integer not null default 0,
  khoa_den bigint not null default 0,
  moc      bigint not null default 0,           -- lúc nhận câu đang làm
  xong     bigint,                              -- mili-giây chạy tới đích
  toi      bigint not null default 0,           -- mili-giây chạy lúc tới nấc hiện tại
  primary key (phong, ma)
);
create table if not exists public.dua_tl (
  phong   text not null references public.dua_phong(id) on delete cascade,
  ma      text not null,
  stt     integer not null,
  ma_cau  text not null,
  tra_loi text not null default '',
  diem    real not null default 0,
  ms      integer not null default 0,
  primary key (phong, ma, stt)
);
alter table public.dua_phong enable row level security;
alter table public.dua_hs    enable row level security;
alter table public.dua_tl    enable row level security;
