import { describe, expect, it } from "vitest";
import { montarExemplo } from "@/lib/exemplo";
import { blocoDesbloqueado, blocosConcluidos, itensPorBloco } from "@/lib/progress";
import { itensParaRever } from "@/lib/revisao";
import { calcularStreak, hojeSP, minutosPorDia } from "@/lib/streak";
import type { Block, Item, ItemGroup, Track } from "@/lib/types";

// duas trilhas pequenas; o bloco ia-2 exige o dev-2 (pré-requisito cruzado)
const tracks = ["dev", "ia"].map((id, ordem) => ({ id, slug: id, nome: id, ordem })) as Track[];
const bloco = (id: string, track_id: string, ordem: number, pre: string | null, cruz: string | null = null) =>
  ({ id, track_id, titulo: id, ordem, prereq_block_id: pre, cross_prereq_block_id: cruz }) as Block;
const blocks = [
  bloco("dev-1", "dev", 1, null),
  bloco("dev-2", "dev", 2, "dev-1"),
  bloco("dev-3", "dev", 3, "dev-2"),
  bloco("ia-1", "ia", 1, null),
  bloco("ia-2", "ia", 2, "ia-1", "dev-2"),
];
const groups = blocks.map((b) => ({ id: `g-${b.id}`, block_id: b.id, titulo: "", ordem: 1 })) as ItemGroup[];
const items = groups.flatMap((g) =>
  ["concept", "concept", "concept", "optional", "project"].map((tipo, i) => ({
    id: `${g.id}-${i}`, group_id: g.id, titulo: "", ordem: i, tipo,
  }))
) as Item[];
const agora = new Date("2027-01-08T15:00:00Z");
const exemplo = montarExemplo({ tracks, blocks, groups, items, agora });

describe("montarExemplo", () => {
  it("só marca item de bloco desbloqueado e nunca um opcional", () => {
    const feitos = new Set(exemplo.checks.map((c) => c.item_id));
    const concluidos = blocosConcluidos(itensPorBloco(blocks, groups, items, feitos));
    expect(feitos.size).toBeGreaterThan(0);
    for (const i of items.filter((x) => feitos.has(x.id))) {
      const b = blocks.find((x) => `g-${x.id}` === i.group_id)!;
      expect(blocoDesbloqueado(b, concluidos)).toBe(true);
      expect(i.tipo).not.toBe("optional");
    }
  });

  it("o mínimo de hoje está cumprido e a sequência é de 12 dias", () => {
    const hoje = hojeSP(agora);
    const streak = calcularStreak(minutosPorDia(exemplo.sessoes), {
      minDiario: exemplo.settings.streak_min_diario_min,
      diasQueContam: exemplo.settings.dias_que_contam,
      hoje,
    });
    expect(streak).toBe(12);
  });

  it("nenhuma sessão termina no futuro e 3 itens estão para rever", () => {
    expect(exemplo.sessoes.every((s) => new Date(s.ended_at) <= agora)).toBe(true);
    expect(itensParaRever(exemplo.checks, items, hojeSP(agora))).toHaveLength(3);
  });

  it("banco sem trilhas não quebra", () => {
    const vazio = montarExemplo({ tracks: [], blocks: [], groups: [], items: [], agora });
    expect(vazio.checks).toEqual([]);
    expect(vazio.sessoes).toEqual([]);
  });
});
