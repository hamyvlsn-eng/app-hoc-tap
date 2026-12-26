-- Khung trò chơi: cho vào muộn, hiện đáp án khi sai, danh sách lớp (ai chưa vào), học sinh bị mời ra.
alter table public.dua_phong add column if not exists muon boolean not null default true;
alter table public.dua_phong add column if not exists hien_da boolean not null default true;
alter table public.dua_phong add column if not exists ds jsonb not null default '[]'::jsonb;
alter table public.dua_phong add column if not exists moi_ra jsonb not null default '[]'::jsonb;
