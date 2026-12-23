-- Chạy một lần trong Supabase > SQL Editor của dự án riêng cho game (không phải dự án hsk).

-- Mỗi tài khoản một ván: {"s": ván chơi, "at": giờ lưu}.
create table public.game_saves (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  save    jsonb not null check (octet_length(save::text) <= 8000)
);

-- Ai có tài khoản cũng lưu được, nhưng chỉ xem và sửa được dòng của chính mình.
alter table public.game_saves enable row level security;
revoke all on public.game_saves from anon, authenticated;
grant select, insert, update on public.game_saves to authenticated;
create policy "chi van choi cua minh" on public.game_saves for all to authenticated
  using      (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
