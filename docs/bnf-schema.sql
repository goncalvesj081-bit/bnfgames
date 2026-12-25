-- BNF GAMES: tabelas das estatísticas (bnf-analytics.js grava, admin.html lê).
-- As salas do Bingo não usam tabela, só o Realtime.

create table public.bnf_pageviews (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session_id text not null check (session_id ~ '^[A-Za-z0-9_-]{1,64}$'),
  page text not null check (char_length(page) <= 120 and page !~ '[<>]'),
  referrer text check (char_length(referrer) <= 2000 and referrer !~ '[<>]')
);
create index bnf_pageviews_created_at_idx on public.bnf_pageviews (created_at desc);

create table public.bnf_sessions (
  session_id text primary key check (session_id ~ '^[A-Za-z0-9_-]{1,64}$'),
  page text not null check (char_length(page) <= 120 and page !~ '[<>]'),
  last_seen timestamptz not null default now()
);

-- quem pode ver o painel (só entra por aqui quem for incluído pelo SQL Editor)
create table public.bnf_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.bnf_pageviews enable row level security;
alter table public.bnf_sessions enable row level security;
alter table public.bnf_admins enable row level security;

revoke all on public.bnf_pageviews, public.bnf_sessions, public.bnf_admins from anon, authenticated;
grant insert (session_id, page, referrer) on public.bnf_pageviews to anon, authenticated;
grant select on public.bnf_pageviews to authenticated;
-- o upsert da presença precisa de insert, update e select
grant select, insert, update on public.bnf_sessions to anon, authenticated;
grant select on public.bnf_admins to authenticated;

create policy "visita: qualquer um registra" on public.bnf_pageviews for insert to anon, authenticated with check (true);
create policy "visita: administrador le" on public.bnf_pageviews for select to authenticated
  using (exists (select 1 from public.bnf_admins a where a.user_id = (select auth.uid())));
create policy "presenca: le" on public.bnf_sessions for select to anon, authenticated using (true);
create policy "presenca: registra" on public.bnf_sessions for insert to anon, authenticated with check (true);
create policy "presenca: atualiza" on public.bnf_sessions for update to anon, authenticated using (true) with check (true);
create policy "administrador: ve a si mesmo" on public.bnf_admins for select to authenticated using (user_id = (select auth.uid()));
