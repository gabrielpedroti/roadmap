// O próximo item de cada trilha, na ordem do plano (bloco, grupo, item).
// É só uma SUGESTÃO da Home: quem estuda escolhe o que quiser. Opcional não
// entra e bloco travado também não. Funções puras, com testes.

import type { Assunto } from "./pomodoro";
import { blocoDesbloqueado, blocosConcluidos, itensPorBloco } from "./progress";
import { semEmoji } from "./texto";
import type { Block, Item, ItemGroup, Sessao, Track } from "./types";

// Um item como assunto do pomodoro. As matérias da faculdade estão escritas
// como já feitas ("IoT — Revisado"); como tarefa, o certo é "Revisar IoT"
export function comoAssunto(item: Pick<Item, "id" | "titulo" | "tipo">): Assunto {
  const titulo = semEmoji(item.titulo);
  const fim = " — Revisado";
  return {
    id: item.id,
    titulo:
      item.tipo === "review" && titulo.endsWith(fim)
        ? `Revisar ${titulo.slice(0, -fim.length)}`
        : titulo,
  };
}

const porOrdem = (a: { ordem: number }, b: { ordem: number }) => a.ordem - b.ordem;

export function proximoItem(
  trilhaId: string,
  plano: { blocks: Block[]; groups: ItemGroup[]; items: Item[] },
  feitos: Set<string>
): Assunto | null {
  const { blocks, groups, items } = plano;
  // conclusão de TODAS as trilhas: um bloco pode depender de outra
  const concluidos = blocosConcluidos(itensPorBloco(blocks, groups, items, feitos));
  const item = blocks
    .filter((b) => b.track_id === trilhaId && blocoDesbloqueado(b, concluidos))
    .sort(porOrdem)
    .flatMap((b) => groups.filter((g) => g.block_id === b.id).sort(porOrdem))
    .flatMap((g) => items.filter((i) => i.group_id === g.id).sort(porOrdem))
    .find((i) => i.tipo !== "optional" && !feitos.has(i.id));
  return item ? comoAssunto(item) : null;
}

// Com qual trilha a Home começa: a última estudada; sem sessões, a primeira.
// `sessoes` vem da mais nova para a mais antiga.
export function trilhaSugerida(tracks: Track[], sessoes: Sessao[]): string | null {
  const ultima = tracks.find((t) => t.id === sessoes[0]?.track_id);
  return (ultima ?? tracks[0])?.id ?? null;
}
