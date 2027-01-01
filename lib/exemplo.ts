// Dados INVENTADOS para a demonstração pública (/exemplo): o visitante vê o
// app como quem usa, sem conta. Nada aqui vem de usuário nem vai para o
// banco. Função pura e sem sorteio: no mesmo dia, sempre o mesmo resultado.

import {
  blocoDesbloqueado,
  blocosConcluidos,
  itensPorBloco,
} from "./progress";
import { hojeSP, somarDias } from "./streak";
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

// quanto de cada trilha já está feito, na ordem das trilhas
// (em Dev, falta só o projeto do bloco 2)
const FRACOES = [0.4, 0.24, 0.3];
// minutos por dia, de hoje para trás (repete). O 0 é o dia que quebra o streak
const MINUTOS = [50, 75, 25, 50, 90, 50, 25, 75, 50, 50, 25, 90, 0, 50];
const DIAS_DE_SESSAO = 42;

export function montarExemplo({
  tracks,
  blocks,
  groups,
  items,
  agora = new Date(),
}: {
  tracks: Track[];
  blocks: Block[];
  groups: ItemGroup[];
  items: Item[];
  agora?: Date;
}): { checks: Check[]; sessoes: Sessao[]; settings: UserSettings } {
  const hoje = hojeSP(agora);

  // 1) itens marcados: anda na ordem do plano e só entra em bloco aberto,
  // como uma pessoa faria (a demonstração obedece às regras do app)
  const feitos: string[] = [];
  tracks.forEach((trilha, t) => {
    const blocos = blocks
      .filter((b) => b.track_id === trilha.id)
      .sort((a, b) => a.ordem - b.ordem);
    const itensDoBloco = (b: Block) =>
      groups
        .filter((g) => g.block_id === b.id)
        .sort((a, g) => a.ordem - g.ordem)
        .flatMap((g) =>
          items
            .filter((i) => i.group_id === g.id && i.tipo !== "optional")
            .sort((a, i) => a.ordem - i.ordem)
        );
    const total = blocos.reduce((n, b) => n + itensDoBloco(b).length, 0);
    let faltam = Math.round(total * (FRACOES[t] ?? 0.2));

    for (const bloco of blocos) {
      const concluidos = blocosConcluidos(
        itensPorBloco(blocks, groups, items, new Set(feitos))
      );
      if (faltam <= 0 || !blocoDesbloqueado(bloco, concluidos)) break;
      const marcar = itensDoBloco(bloco).slice(0, faltam);
      feitos.push(...marcar.map((i) => i.id));
      faltam -= marcar.length;
    }
  });

  // 2) checks: tudo já passou pelas revisões, menos os 3 últimos conceitos,
  // que estão "para rever hoje"
  const tipoDe = new Map(items.map((i) => [i.id, i.tipo]));
  const paraRever = new Set(
    feitos.filter((id) => tipoDe.get(id) !== "project").slice(-3)
  );
  const meioDia = (dia: string) => `${dia}T12:00:00-03:00`;
  const checks = feitos.map((id) => ({
    item_id: id,
    checked_at: meioDia(somarDias(hoje, paraRever.has(id) ? -3 : -60)),
    revisoes: paraRever.has(id) ? 0 : 3,
    revisado_em: null,
  }));

  // 3) sessões: uma por dia, à noite, alternando as trilhas. A de hoje
  // acabou de terminar
  const sessoes: Sessao[] = [];
  for (let i = 0; i < DIAS_DE_SESSAO && tracks.length > 0; i++) {
    const min = MINUTOS[i % MINUTOS.length];
    if (min === 0) continue;
    const fim =
      i === 0
        ? agora
        : new Date(`${somarDias(hoje, -i)}T20:${i % 2 ? "15" : "40"}:00-03:00`);
    sessoes.push({
      id: `exemplo-${i}`,
      user_id: "exemplo",
      track_id: tracks[i % tracks.length].id,
      started_at: new Date(fim.getTime() - min * 60_000).toISOString(),
      ended_at: fim.toISOString(),
      duration_min: min,
      origem: i % 5 === 4 ? "manual" : "pomodoro",
    });
  }

  return {
    checks,
    sessoes,
    settings: { user_id: "exemplo", ...SETTINGS_PADRAO, streak_min_diario_min: 25 },
  };
}
