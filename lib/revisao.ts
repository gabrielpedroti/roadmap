// Revisão espaçada: marcar um conceito não é o fim. Ele volta depois de
// alguns dias com a pergunta "ainda consigo explicar?", e cada acerto
// empurra a próxima volta para mais longe. Depois do último acerto, sai da fila.
//
// Regra: lembrou → próximo intervalo; não lembrou → recomeça do primeiro.
// Só conceitos e revisões voltam (projeto é entrega; opcional não conta).

import { diaLocalSP, somarDias } from "./streak";
import type { Check, ItemTipo } from "./types";

// dias até a 1ª, a 2ª e a 3ª volta
export const INTERVALOS_DIAS = [3, 10, 30];

// Em que dia (YYYY-MM-DD) o item volta? null = já passou por todas as voltas
export function diaDaProximaRevisao(check: Check): string | null {
  const intervalo = INTERVALOS_DIAS[check.revisoes ?? 0];
  if (intervalo === undefined) return null;
  return somarDias(
    diaLocalSP(check.revisado_em ?? check.checked_at),
    intervalo
  );
}

// Os itens que já deviam ter voltado, do mais atrasado para o mais recente
export function itensParaRever<T extends { id: string; tipo: ItemTipo }>(
  checks: Check[],
  itens: T[],
  hoje: string
): (T & { revisoes: number })[] {
  const porId = new Map(itens.map((i) => [i.id, i]));
  return checks
    .flatMap((c) => {
      const item = porId.get(c.item_id);
      // sem a coluna no banco (migration 0014 pendente) não há o que rever
      if (!item || c.revisoes === undefined) return [];
      if (item.tipo !== "concept" && item.tipo !== "review") return [];
      const dia = diaDaProximaRevisao(c);
      if (dia === null || dia > hoje) return [];
      return [{ dia, item: { ...item, revisoes: c.revisoes } }];
    })
    .sort((a, b) => a.dia.localeCompare(b.dia))
    .map((x) => x.item);
}

// Quantas revisões ficam valendo depois da resposta
export function revisoesDepois(revisoes: number, lembrou: boolean): number {
  return lembrou ? revisoes + 1 : 0;
}
