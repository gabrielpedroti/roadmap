// "O que eu estudo agora?": o próximo item de cada trilha, para a Home.
// A ordem é a do plano (bloco, grupo, item). Opcional não entra e bloco
// travado também não. Funções puras, com testes.

import { NOME_DA_PLATAFORMA } from "./plataformas";
import { blocoDesbloqueado, blocosConcluidos, itensPorBloco } from "./progress";
import { semEmoji } from "./texto";
import type { Block, Item, ItemGroup, Sessao, Track } from "./types";

export type Proximo =
  | {
      situacao: "item";
      titulo: string;
      descricao: string | null;
      projeto: boolean;
      onde: string[]; // "Alura: Python, aplicando a OO"
      bloco: string; // "Bloco 2"
      faltam: number; // itens que contam, ainda sem marcar no bloco
      total: number;
    }
  | { situacao: "bloqueada"; bloco: string; antes: string }
  | { situacao: "concluida" }
  | { situacao: "vazia" };

// "Bloco 2 — POO e Estruturas de Dados" → "Bloco 2"
function nomeCurto(titulo: string): string {
  return semEmoji(titulo).split(" — ")[0];
}

// as matérias da faculdade estão escritas como já feitas ("IoT — Revisado");
// como tarefa, o certo é "Revisar IoT"
function comoTarefa(item: Item): string {
  const titulo = semEmoji(item.titulo);
  const fim = " — Revisado";
  return item.tipo === "review" && titulo.endsWith(fim)
    ? `Revisar ${titulo.slice(0, -fim.length)}`
    : titulo;
}

const porOrdem = (a: { ordem: number }, b: { ordem: number }) => a.ordem - b.ordem;

export function proximoPasso(
  trilhaId: string,
  plano: { tracks: Track[]; blocks: Block[]; groups: ItemGroup[]; items: Item[] },
  feitos: Set<string>
): Proximo {
  const { tracks, blocks, groups, items } = plano;
  // conclusão de TODAS as trilhas: um bloco pode depender de outra
  const concluidos = blocosConcluidos(itensPorBloco(blocks, groups, items, feitos));
  const daTrilha = blocks.filter((b) => b.track_id === trilhaId).sort(porOrdem);

  let travado: Block | null = null;
  let temItem = false;
  for (const bloco of daTrilha) {
    const contam = groups
      .filter((g) => g.block_id === bloco.id)
      .sort(porOrdem)
      .flatMap((g) => items.filter((i) => i.group_id === g.id).sort(porOrdem))
      .filter((i) => i.tipo !== "optional");
    if (contam.length > 0) temItem = true;

    const faltam = contam.filter((i) => !feitos.has(i.id));
    if (faltam.length === 0) continue;
    if (!blocoDesbloqueado(bloco, concluidos)) {
      travado ??= bloco; // o primeiro travado explica a espera
      continue;
    }
    const item = faltam[0];
    return {
      situacao: "item",
      titulo: comoTarefa(item),
      descricao: item.descricao ? semEmoji(item.descricao) : null,
      projeto: item.tipo === "project",
      onde: (item.onde_estudar ?? [])
        // plataforma que o banco já tem e este código ainda não conhece
        .filter((o) => NOME_DA_PLATAFORMA[o.plataforma])
        .map((o) => `${NOME_DA_PLATAFORMA[o.plataforma]}: ${semEmoji(o.nome)}`),
      bloco: nomeCurto(bloco.titulo),
      faltam: faltam.length,
      total: contam.length,
    };
  }

  if (travado) {
    const falta = [travado.prereq_block_id, travado.cross_prereq_block_id]
      .filter((id): id is string => !!id && !concluidos.has(id))
      .map((id) => blocks.find((b) => b.id === id))
      .filter((b): b is Block => !!b)
      .map((b) => {
        const nome = nomeCurto(b.titulo);
        if (b.track_id === trilhaId) return nome;
        const outra = tracks.find((t) => t.id === b.track_id);
        return outra ? `${semEmoji(outra.nome)}, ${nome}` : nome;
      });
    return { situacao: "bloqueada", bloco: nomeCurto(travado.titulo), antes: falta.join(" e ") };
  }
  return { situacao: temItem ? "concluida" : "vazia" };
}

// Com qual trilha a Home começa: a última estudada, se ainda tem o que fazer;
// senão a primeira em aberto. `sessoes` vem da mais nova para a mais antiga.
export function trilhaSugerida(
  tracks: Track[],
  sessoes: Sessao[],
  proximos: Record<string, Proximo>
): string | null {
  const emAberto = (id: string | undefined) => !!id && proximos[id]?.situacao === "item";
  const ultima = sessoes[0]?.track_id;
  if (emAberto(ultima)) return ultima;
  return (tracks.find((t) => emAberto(t.id)) ?? tracks[0])?.id ?? null;
}
