import { describe, expect, it } from "vitest";
import { proximoItem, trilhaSugerida } from "@/lib/proximo";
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
const proximo = (trilha: string, ...feitos: string[]) =>
  proximoItem(trilha, { blocks, groups, items }, new Set(feitos))?.titulo;

describe("proximoItem", () => {
  it("segue a ordem do plano", () => {
    expect(proximo("dev")).toBe("c1");
  });
  it("pula o opcional", () => {
    expect(proximo("dev", "c1")).toBe("c2");
  });
  it("vai para o bloco seguinte e escreve a matéria da faculdade como tarefa", () => {
    expect(proximo("dev", "c1", "c2", "projeto")).toBe("Revisar Fundamentos de IoT");
  });
  it("bloco travado por outra trilha, tudo feito ou trilha vazia: sem sugestão", () => {
    expect(proximo("ia", "n8n")).toBeUndefined();
    expect(proximo("dev", "c1", "c2", "projeto", "rev")).toBeUndefined();
    expect(proximo("vazia")).toBeUndefined();
  });
});

describe("trilhaSugerida", () => {
  const sessao = (track_id: string) => ({ track_id }) as Sessao;
  it("a última estudada; sem sessões (ou com trilha apagada), a primeira", () => {
    expect(trilhaSugerida(tracks, [sessao("ia"), sessao("dev")])).toBe("ia");
    expect(trilhaSugerida(tracks, [])).toBe("dev");
    expect(trilhaSugerida(tracks, [sessao("apagada")])).toBe("dev");
  });
  it("sem trilhas, nenhuma", () => {
    expect(trilhaSugerida([], [])).toBeNull();
  });
});
