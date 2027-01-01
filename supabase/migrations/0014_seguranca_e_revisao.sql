-- =============================================================
-- v2.1 — limites no banco, sessão sem duplicata e revisão espaçada
-- Como aplicar: npm run migrar (ou SQL Editor → colar tudo → Run)
--
-- Aplicar só DEPOIS do deploy. Pode rodar mais de uma vez e não apaga nada.
-- =============================================================

-- 1) A tabela que registra as migrations estava aberta na API pública (no
--    Supabase, tabela nova do schema public nasce sem proteção). Sem política
--    de propósito: só o dono do banco (npm run migrar) usa. O "if" é para
--    quem aplica tudo pelo SQL Editor e não tem esta tabela.
do $$
begin
  if to_regclass('public.migracoes_aplicadas') is not null then
    alter table public.migracoes_aplicadas enable row level security;
    revoke all on table public.migracoes_aplicadas from anon, authenticated;
  end if;
end $$;

-- 2) Limites dos dados. Estavam no arquivo da 0001, mas entraram nele depois
--    de a migration já ter rodado, e nunca chegaram ao banco de produção.
--    (Lição: migration aplicada não se edita; cria-se outra.)
alter table public.sessions
  drop constraint if exists sessions_duration_min_check,
  drop constraint if exists sessions_fim_depois_do_inicio;
alter table public.sessions
  add constraint sessions_duration_min_check
    check (duration_min > 0 and duration_min <= 1440),
  add constraint sessions_fim_depois_do_inicio
    check (ended_at > started_at);

-- um CHECK por regra, para o erro dizer qual falhou. As telas têm os mesmos
-- limites (MAX_MIN_DIA em lib/formato.ts e o `max` dos campos)
alter table public.user_settings
  drop constraint if exists user_settings_minimo_limite,
  drop constraint if exists user_settings_dias_limite,
  drop constraint if exists user_settings_semanal_limite,
  drop constraint if exists user_settings_mensal_limite,
  drop constraint if exists user_settings_foco_limite,
  drop constraint if exists user_settings_pausa_curta_limite,
  drop constraint if exists user_settings_pausa_longa_limite,
  drop constraint if exists user_settings_ciclos_limite;
alter table public.user_settings
  add constraint user_settings_minimo_limite
    check (streak_min_diario_min between 1 and 1440),
  add constraint user_settings_dias_limite
    check (cardinality(dias_que_contam) between 1 and 7
           and dias_que_contam <@ array[1,2,3,4,5,6,7]),
  add constraint user_settings_semanal_limite
    check (meta_semanal_h > 0 and meta_semanal_h <= 168),
  add constraint user_settings_mensal_limite
    check (meta_mensal_h > 0 and meta_mensal_h <= 744),
  add constraint user_settings_foco_limite
    check (pomodoro_foco_min between 1 and 1440),
  add constraint user_settings_pausa_curta_limite
    check (pausa_curta_min between 1 and 1440),
  add constraint user_settings_pausa_longa_limite
    check (pausa_longa_min between 1 and 1440),
  add constraint user_settings_ciclos_limite
    check (ciclos_ate_pausa_longa between 1 and 50);

-- 3) O mesmo foco não entra duas vezes (duas abas abertas registravam em
--    dobro). Só para o pomodoro: dois registros manuais do mesmo dia passado
--    começam ao meio-dia e são estudos diferentes.
create unique index if not exists sessions_pomodoro_sem_repetir
  on public.sessions (user_id, started_at)
  where origem = 'pomodoro';

-- 4) Revisão espaçada (regras em lib/revisao.ts): quantas revisões seguidas
--    deram certo e quando foi a última. O que já está marcado entra na fila.
alter table public.user_checks
  add column if not exists revisoes int not null default 0,
  add column if not exists revisado_em timestamptz;
alter table public.user_checks
  drop constraint if exists user_checks_revisoes_limite;
alter table public.user_checks
  add constraint user_checks_revisoes_limite check (revisoes between 0 and 3);

-- até aqui um check só nascia e morria; a revisão precisa ALTERAR o próprio
drop policy if exists "user_checks: update próprio" on public.user_checks;
create policy "user_checks: update próprio" on public.user_checks
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 5) Textos: o app se chama Roadmap, e a trilha de IA é apresentada pelo que
--    ensina. Mesmos textos do seed.
update public.tracks
   set descricao = 'IA e automação na prática: 3 carreiras Alura (2 certificados; a Carreira 3 só até onde é útil) + Anthropic Academy, das ferramentas no-code até agentes com a API do Claude, sempre com precisão acima de velocidade.'
 where slug = 'ia'
   and descricao like 'IA e automação aplicadas ao BPO financeiro:%';

update public.items
   set descricao = 'Deploy na Vercel. Alternativa oficial: refatorar ou estender o Roadmap (este app!), adicionando uma feature inteira com as próprias mãos.'
 where titulo = 'Front-end React + TS consumindo a API do Bloco 5'
   and descricao like '%Painel de Estudos (este app!)%';

update public.items
   set descricao = replace(descricao, 'v2 do Painel de Estudos', 'v2 do Roadmap')
 where titulo = 'App full stack com processo completo';
