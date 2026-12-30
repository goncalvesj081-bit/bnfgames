-- FANÁTICO: ranking de acertos. As tabelas ficam fechadas; o jogo só usa as três funções.
-- O token é gerado no aparelho e nunca sai nas consultas. Para tirar alguém: delete from public.bnf_fan_jogadores where apelido = '...';
create table public.bnf_fan_jogadores (
  token uuid primary key,
  apelido text not null check (apelido ~ '^[[:alnum:]][[:alnum:] _.-]{0,14}[[:alnum:]]$'),
  torce text not null check (char_length(torce) between 2 and 30 and torce !~ '[<>]'),
  ultimo_envio uuid,
  enviado_em timestamptz,
  criado_em timestamptz not null default now()
);
create unique index bnf_fan_apelido_idx on public.bnf_fan_jogadores (lower(apelido));
create table public.bnf_fan_acertos (
  token uuid not null references public.bnf_fan_jogadores (token) on delete cascade,
  dia date not null,
  clube text not null check (char_length(clube) between 2 and 30 and clube !~ '[<>]'),
  acertos int not null check (acertos between 1 and 1500),
  primary key (token, dia, clube)
);
create index bnf_fan_acertos_dia_idx on public.bnf_fan_acertos (dia, clube);
alter table public.bnf_fan_jogadores enable row level security;
alter table public.bnf_fan_acertos enable row level security;
revoke all on public.bnf_fan_jogadores, public.bnf_fan_acertos from anon, authenticated;

-- entra no ranking, troca o apelido e soma acertos. p_itens: {"Atlético-MG": 8}; limites: 150 por envio, um envio a cada 5 s, 1500 por dia
create function public.bnf_fan_envia(p_token uuid, p_apelido text, p_torce text, p_envio uuid, p_itens jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare j public.bnf_fan_jogadores; s int; h int; d date := (now() at time zone 'America/Sao_Paulo')::date; a text := btrim(p_apelido);
begin
  if p_token is null or a is null or a !~ '^[[:alnum:]][[:alnum:] _.-]{0,14}[[:alnum:]]$' then return 'apelido'; end if;
  if lower(a) ~ '(porra|caralh|buceta|puta|viad|merda|arrombad|nazi|hitler|macaco|estupr)' then return 'apelido'; end if;
  if p_torce is null or char_length(p_torce) not between 2 and 30 or p_torce ~ '[<>]' then return 'invalido'; end if;
  begin
    insert into public.bnf_fan_jogadores as t (token, apelido, torce) values (p_token, a, p_torce)
      on conflict (token) do update set apelido = excluded.apelido, torce = excluded.torce;
  exception when unique_violation then return 'em_uso';
  end;
  if p_itens is null or p_itens = '{}'::jsonb then return 'ok'; end if;
  if jsonb_typeof(p_itens) <> 'object' or p_envio is null then return 'invalido'; end if;
  select * into j from public.bnf_fan_jogadores where token = p_token for update;
  if j.ultimo_envio = p_envio then return 'ok'; end if;
  if j.enviado_em > now() - interval '5 seconds' then return 'espera'; end if;
  if exists (select 1 from jsonb_each_text(p_itens) x where x.value !~ '^[0-9]{1,3}$' or x.value = '0' or char_length(x.key) not between 2 and 30 or x.key ~ '[<>]') then return 'invalido'; end if;
  select sum(x.value::int) into s from jsonb_each_text(p_itens) x;
  if s > 150 then return 'invalido'; end if;
  select coalesce(sum(acertos), 0) into h from public.bnf_fan_acertos where token = p_token and dia = d;
  if h + s > 1500 then return 'limite'; end if;
  insert into public.bnf_fan_acertos as t (token, dia, clube, acertos) select p_token, d, x.key, x.value::int from jsonb_each_text(p_itens) x
    on conflict (token, dia, clube) do update set acertos = t.acertos + excluded.acertos;
  update public.bnf_fan_jogadores set ultimo_envio = p_envio, enviado_em = now() where token = p_token;
  return 'ok';
end $$;

-- os 50 primeiros e a linha de quem pergunta. p_clube nulo: todos; p_semana: de segunda até hoje
create function public.bnf_fan_ranking(p_token uuid, p_clube text, p_semana boolean)
returns table (pos bigint, apelido text, torce text, acertos bigint, eu boolean) language sql stable security definer set search_path = '' as $$
  with r as (
    select a.token, sum(a.acertos) as n from public.bnf_fan_acertos a
    where (p_clube is null or a.clube = p_clube)
      and (not coalesce(p_semana, false) or a.dia >= date_trunc('week', now() at time zone 'America/Sao_Paulo')::date)
    group by a.token),
  o as (select rank() over (order by r.n desc) as pos, row_number() over (order by r.n desc, j.criado_em) as l, j.apelido, j.torce, r.n, j.token is not distinct from p_token as eu
    from r join public.bnf_fan_jogadores j using (token))
  select o.pos, o.apelido, o.torce, o.n, o.eu from o where o.l <= 50 or o.eu order by o.l;
$$;

-- sai do ranking e apaga tudo do jogador
create function public.bnf_fan_sai(p_token uuid) returns void language sql security definer set search_path = '' as $$
  delete from public.bnf_fan_jogadores where token = p_token;
$$;
revoke all on function public.bnf_fan_envia(uuid, text, text, uuid, jsonb), public.bnf_fan_ranking(uuid, text, boolean), public.bnf_fan_sai(uuid) from public;
grant execute on function public.bnf_fan_envia(uuid, text, text, uuid, jsonb), public.bnf_fan_ranking(uuid, text, boolean), public.bnf_fan_sai(uuid) to anon, authenticated;
