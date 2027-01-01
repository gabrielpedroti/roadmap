import { describe, expect, it } from "vitest";
import { proximoPasso, trilhaSugerida, type Proximo } from "@/lib/proximo";
import type { Block, Item, ItemGroup, Sessao, Track } from "@/lib/types";

const tracks = ["dev", "ia", "vazia"].map((id) => ({ id, nome: id.toUpperCase() })) as Track[];
const bloco = (id: string, track_id: string, ordem: number, pre: string | null, cruz: string | null = null) =>
  ({ id, track_id, titulo: `Bloco ${id} — Nome ${id}`, ordem, prereq_block_id: pre, cross_prereq_block_id: cruz }) as Block;
const blocks = [
  bloco("d1", "dev", 1, null),
  bloco("d2", "dev", 2, "d1"),
  bloco("i1", "ia", 1, null),
  bloco("i2", "ia", 2, "i1", "d1"),
];
// de propósito fora de ordem: quem manda é o campo `ordem`
const groups = [
  { id: "d1-b", block_id: "d1", ordem: 2 },
  { id: "d1-a", block_id: "d1", ordem: 1 },
  { id: "d2-a", block_id: "d2", ordem: 1 },
  { id: "i1-a", block_id: "i1", ordem: 1 },
  { id: "i2-a", block_id: "i2", ordem: 1 },
] as ItemGroup[];
const item = (id: string, group_id: string, ordem: number, tipo = "concept", titulo = id) =>
  ({ id, group_id, ordem, tipo, titulo, descricao: null, onde_estudar: [] }) as unknown as Item;
const items = [
  item("projeto", "d1-b", 1, "project"),
  item("c2", "d1-a", 3),
  item("extra", "d1-a", 2, "optional"),
  item("c1", "d1-a", 1),
  item("rev", "d2-a", 1, "review", "Fundamentos de IoT — Revisado"),
  item("n8n", "i1-a", 1),
  item("rag", "i2-a", 1),
];
const passo = (trilha: string, ...feitos: string[]) =>
  proximoPasso(trilha, { tracks, blocks, groups, items }, new Set(feitos));

describe("proximoPasso", () => {
  it("segue a ordem do plano e diz quanto falta no bloco", () => {
    expect(passo("dev")).toMatchObject({ situacao: "item", titulo: "c1", bloco: "Bloco d1", faltam: 3, total: 3 });
  });

  it("pula o opcional", () => {
    expect(passo("dev", "c1")).toMatchObject({ titulo: "c2", faltam: 2 });
  });

  it("o projeto vem por último e é marcado como projeto", () => {
    expect(passo("dev", "c1", "c2")).toMatchObject({ titulo: "projeto", projeto: true, faltam: 1 });
  });

  it("vai para o bloco seguinte e escreve a matéria da faculdade como tarefa", () => {
    expect(passo("dev", "c1", "c2", "projeto")).toMatchObject({
      titulo: "Revisar Fundamentos de IoT",
      bloco: "Bloco d2",
    });
  });

  it("bloco travado por outra trilha: diz o que falta concluir antes", () => {
    expect(passo("ia", "n8n")).toEqual({
      situacao: "bloqueada",
      bloco: "Bloco i2",
      antes: "DEV, Bloco d1",
    });
  });

  it("trilha toda feita e trilha sem itens", () => {
    expect(passo("dev", "c1", "c2", "projeto", "rev").situacao).toBe("concluida");
    expect(passo("vazia").situacao).toBe("vazia");
  });
});

describe("trilhaSugerida", () => {
  const sessao = (track_id: string) => ({ track_id }) as Sessao;
  const emAberto = { situacao: "item" } as Proximo;
  const fim = { situacao: "concluida" } as Proximo;

  it("a última estudada, se ainda tem o que fazer", () => {
    expect(trilhaSugerida(tracks, [sessao("ia"), sessao("dev")], { dev: emAberto, ia: emAberto })).toBe("ia");
  });
  it("sem sessões, ou com a última já concluída: a primeira em aberto", () => {
    expect(trilhaSugerida(tracks, [], { dev: emAberto, ia: emAberto })).toBe("dev");
    expect(trilhaSugerida(tracks, [sessao("dev")], { dev: fim, ia: emAberto })).toBe("ia");
  });
  it("tudo concluído: a primeira; sem trilhas: nenhuma", () => {
    expect(trilhaSugerida(tracks, [], { dev: fim, ia: fim })).toBe("dev");
    expect(trilhaSugerida([], [], {})).toBeNull();
  });
});
