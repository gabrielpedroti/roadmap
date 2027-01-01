// Carrega tudo que as telas precisam, numa tacada só (Server Components).
// Volume pequeno (conteúdo das trilhas + dados do próprio usuário),
// então buscar tudo é mais simples que otimizar query por tela.
//
// Funciona SEM login: visitante recebe o conteúdo das trilhas (leitura
// pública via RLS) com progresso/sessões vazios; `user` vem null.

import { createClient } from "./supabase/server";
import {
  SETTINGS_PADRAO,
  type Block,
  type Check,
  type Item,
  type ItemGroup,
  type Sessao,
  type Track,
  type UserSettings,
} from "./types";

// O client do Supabase não lança erro: devolve { data, error }. Se ninguém
// olha o `error`, "o banco caiu" vira "o banco está vazio", e o visitante lia
// "rode npm run seed". Aqui a falha VIRA erro, e o Next mostra app/error.tsx.
function conferir<T>(
  oQue: string,
  res: { data: T; error: { message: string } | null }
): T {
  if (res.error) {
    throw new Error(`Falha ao ler ${oQue}: ${res.error.message}`);
  }
  return res.data;
}

type Client = Awaited<ReturnType<typeof createClient>>;

// O conteúdo das trilhas: público e igual para todo mundo
export async function carregarConteudo(supabase?: Client) {
  const db = supabase ?? (await createClient());
  const [tracks, blocks, groups, items] = await Promise.all([
    db.from("tracks").select("*").order("ordem"),
    db.from("blocks").select("*").order("ordem"),
    db.from("item_groups").select("*").order("ordem"),
    db.from("items").select("*").order("ordem"),
  ]);
  return {
    tracks: (conferir("as trilhas", tracks) ?? []) as Track[],
    blocks: (conferir("os blocos", blocks) ?? []) as Block[],
    groups: (conferir("os grupos", groups) ?? []) as ItemGroup[],
    items: (conferir("os itens", items) ?? []) as Item[],
  };
}

export async function carregarPainel() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const conteudo = await carregarConteudo(supabase);

  // dados do usuário (só quando logado)
  let checks: Check[] = [];
  let sessoes: Sessao[] = [];
  let settings: UserSettings = { user_id: "", ...SETTINGS_PADRAO };

  if (user) {
    // streak pode olhar bem pra trás — 1 ano de sessões cobre com folga
    const umAnoAtras = new Date(
      Date.now() - 365 * 24 * 60 * 60 * 1000
    ).toISOString();

    const [checksRes, sessoesRes, settingsRes] = await Promise.all([
      supabase.from("user_checks").select("*"),
      supabase
        .from("sessions")
        .select("*")
        .gte("started_at", umAnoAtras)
        .order("started_at", { ascending: false }),
      supabase.from("user_settings").select("*").maybeSingle(),
    ]);

    checks = (conferir("os itens marcados", checksRes) ?? []) as Check[];
    sessoes = (conferir("as sessões", sessoesRes) ?? []) as Sessao[];
    // sem linha salva ainda → padrões da SPEC (a linha só nasce quando o
    // usuário salvar uma das folhas de ajustes)
    settings = (conferir("os ajustes", settingsRes) ?? {
      user_id: user.id,
      ...SETTINGS_PADRAO,
    }) as UserSettings;
  }

  return {
    user: user ?? null,
    ...conteudo,
    checks,
    feitos: new Set(checks.map((c) => c.item_id)),
    sessoes,
    settings,
  };
}
