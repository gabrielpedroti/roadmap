import { describe, expect, it } from "vitest";
import { diaDaProximaRevisao, itensParaRever, revisoesDepois } from "@/lib/revisao";
import type { Check, ItemTipo } from "@/lib/types";

const check = (x: Partial<Check> = {}): Check => ({
  item_id: "a",
  checked_at: "2027-01-01T15:00:00Z",
  revisoes: 0,
  revisado_em: null,
  ...x,
});
const item = (id: string, tipo: ItemTipo = "concept") => ({ id, tipo });

describe("diaDaProximaRevisao", () => {
  it("volta 3, depois 10, depois 30 dias após a última resposta", () => {
    expect(diaDaProximaRevisao(check())).toBe("2027-01-04");
    const em = "2027-01-04T15:00:00Z";
    expect(diaDaProximaRevisao(check({ revisoes: 1, revisado_em: em }))).toBe("2027-01-14");
    expect(diaDaProximaRevisao(check({ revisoes: 2, revisado_em: em }))).toBe("2027-02-03");
  });

  it("depois do terceiro acerto sai da fila", () => {
    expect(diaDaProximaRevisao(check({ revisoes: 3 }))).toBeNull();
  });

  it("o dia é o de São Paulo (01:00 UTC ainda é ontem)", () => {
    expect(diaDaProximaRevisao(check({ checked_at: "2027-01-02T01:00:00Z" }))).toBe("2027-01-04");
  });
});

describe("itensParaRever", () => {
  it("só os vencidos, do mais atrasado para o mais recente", () => {
    const checks = [
      check({ item_id: "recente", checked_at: "2027-01-05T15:00:00Z" }),
      check({ item_id: "atrasado", checked_at: "2026-12-01T15:00:00Z" }),
      check({ item_id: "ainda-nao", checked_at: "2027-01-07T15:00:00Z" }),
    ];
    const itens = ["recente", "atrasado", "ainda-nao"].map((id) => item(id));
    expect(itensParaRever(checks, itens, "2027-01-08").map((i) => i.id)).toEqual([
      "atrasado",
      "recente",
    ]);
  });

  it("projeto e opcional não voltam", () => {
    const checks = [check({ item_id: "p" }), check({ item_id: "o" }), check({ item_id: "r" })];
    const itens = [item("p", "project"), item("o", "optional"), item("r", "review")];
    expect(itensParaRever(checks, itens, "2027-02-01").map((i) => i.id)).toEqual(["r"]);
  });

  it("banco sem a migration 0014 (colunas ausentes): nada para rever", () => {
    const antigo = { item_id: "a", checked_at: "2026-01-01T12:00:00Z" };
    expect(itensParaRever([antigo], [item("a")], "2027-02-01")).toEqual([]);
  });
});

describe("revisoesDepois", () => {
  it("lembrou avança; não lembrou recomeça", () => {
    expect(revisoesDepois(1, true)).toBe(2);
    expect(revisoesDepois(2, false)).toBe(0);
  });
});
