import { describe, expect, it } from "vitest";
import {
  cicloEmAndamento,
  lerEstado,
  outraAbaMudou,
  retomar,
  type EstadoSalvo,
} from "@/lib/pomodoro";

const MIN = 60_000;
const INICIO = Date.parse("2027-01-04T12:00:00Z");

// foco de 25 min na trilha "dev", rodando desde INICIO
const focoRodando: EstadoSalvo = {
  trilhaId: "dev",
  assunto: { id: "i1", titulo: "Listas" },
  focoMin: 25,
  pausaMin: 5,
  extraMs: 0,
  fase: "foco",
  rodando: true,
  fimEm: INICIO + 25 * MIN,
  restanteMs: 25 * MIN,
  inicioFoco: new Date(INICIO).toISOString(),
  ciclosFoco: 0,
  baseMs: 25 * MIN,
};
const ler = (x: unknown) => lerEstado(JSON.stringify(x), ["dev", "ia"], 25);

describe("lerEstado", () => {
  it("nada salvo ou texto estragado → null (começa do zero, sem quebrar)", () => {
    expect(lerEstado(null, ["dev"], 25)).toBeNull();
    expect(lerEstado("{isto não é json", ["dev"], 25)).toBeNull();
    expect(lerEstado("null", ["dev"], 25)).toBeNull();
  });

  it("volta igual ao que foi gravado", () => {
    expect(ler(focoRodando)).toEqual(focoRodando);
  });

  it("formato antigo, sem assunto, volta com a trilha em geral", () => {
    expect(ler({ ...focoRodando, assunto: undefined })?.assunto).toBeNull();
  });

  it("sem a trilha, o assunto também sai", () => {
    expect(ler({ ...focoRodando, trilhaId: "apagada" })?.assunto).toBeNull();
  });

  it("trilha que não existe mais volta desmarcada", () => {
    expect(ler({ ...focoRodando, trilhaId: "apagada" })?.trilhaId).toBeNull();
  });

  it("formato antigo: fase desligada por booleano vira tempo null", () => {
    const e = ler({ ...focoRodando, pausaAtivo: false });
    expect(e?.pausaMin).toBeNull();
    expect(e?.focoMin).toBe(25);
  });

  it("formato antigo sem baseMs: o cheio é o total, com o que foi somado", () => {
    const e = ler({ ...focoRodando, baseMs: undefined, extraMs: 5 * MIN });
    expect(e?.baseMs).toBe(30 * MIN);
  });
});

describe("retomar", () => {
  it("foco pausado volta como estava, sem registrar nada", () => {
    const pausado = { ...focoRodando, rodando: false, fimEm: null, restanteMs: 10 * MIN };
    const r = retomar(pausado, INICIO + 999 * MIN, 25);
    expect(r).toEqual({ estado: pausado, focoTerminado: null });
  });

  it("foco ainda em curso segue com o tempo que falta agora", () => {
    const r = retomar(focoRodando, INICIO + 10 * MIN, 25);
    expect(r.estado.rodando).toBe(true);
    expect(r.estado.restanteMs).toBe(15 * MIN);
    expect(r.focoTerminado).toBeNull();
  });

  it("foco que acabou com a página fechada: fim é a hora em que zerou", () => {
    const umDiaDepois = INICIO + 24 * 60 * MIN;
    const r = retomar({ ...focoRodando, extraMs: 5 * MIN, fimEm: INICIO + 30 * MIN }, umDiaDepois, 25);
    expect(r.focoTerminado).toEqual({
      inicio: "2027-01-04T12:00:00.000Z",
      fim: "2027-01-04T12:30:00.000Z",
      min: 30,
    });
    expect(r.estado).toMatchObject({
      rodando: false,
      fimEm: null,
      extraMs: 0,
      restanteMs: 25 * MIN,
      inicioFoco: null,
      ciclosFoco: 1, // conta para a pausa longa
    });
  });

  it("retomar o resultado de novo não registra a mesma sessão", () => {
    const depois = INICIO + 60 * MIN;
    const r = retomar(focoRodando, depois, 25);
    expect(retomar(r.estado, depois, 25).focoTerminado).toBeNull();
  });

  it("pausa que acabou com a página fechada prepara o próximo foco", () => {
    const pausa = { ...focoRodando, fase: "pausa" as const, inicioFoco: null, fimEm: INICIO + 5 * MIN };
    const r = retomar(pausa, INICIO + 60 * MIN, 25);
    expect(r.focoTerminado).toBeNull();
    expect(r.estado).toMatchObject({ fase: "foco", restanteMs: 25 * MIN, ciclosFoco: 0 });
  });

  it("no modo só-pausa, volta para a pausa", () => {
    const pausa = { ...focoRodando, focoMin: null, fase: "pausa" as const, inicioFoco: null, fimEm: INICIO };
    const r = retomar(pausa, INICIO + MIN, 25);
    expect(r.estado).toMatchObject({ fase: "pausa", restanteMs: 5 * MIN });
  });
});

describe("cicloEmAndamento", () => {
  const cheia = { fase: "pausa" as const, decorridoMs: 0, restanteMs: 5 * MIN, baseMs: 5 * MIN };

  it("só-pausa antes de começar NÃO está em curso (o botão é Iniciar)", () => {
    expect(cicloEmAndamento(cheia)).toBe(false);
  });
  it("pausa parada no meio está em curso", () => {
    expect(cicloEmAndamento({ ...cheia, restanteMs: 2 * MIN })).toBe(true);
  });
  it("foco só depois de correr algo", () => {
    const foco = { fase: "foco" as const, decorridoMs: 0, restanteMs: 25 * MIN, baseMs: 25 * MIN };
    expect(cicloEmAndamento(foco)).toBe(false);
    expect(cicloEmAndamento({ ...foco, decorridoMs: 1000 })).toBe(true);
  });
});

describe("outraAbaMudou (duas abas no mesmo foco)", () => {
  const meuFim = focoRodando.fimEm!;

  it("o gravado ainda é o meu foco: esta aba conclui", () => {
    expect(outraAbaMudou(focoRodando, meuFim)).toBe(false);
  });
  it("a outra aba já concluiu, pausou ou estendeu: esta não registra", () => {
    const concluido = retomar(focoRodando, meuFim, 25).estado;
    expect(outraAbaMudou(concluido, meuFim)).toBe(true);
    expect(outraAbaMudou({ ...focoRodando, rodando: false, fimEm: null }, meuFim)).toBe(true);
    expect(outraAbaMudou({ ...focoRodando, fimEm: meuFim + 5 * MIN }, meuFim)).toBe(true);
  });
  it("sem localStorage (bloqueado) não há outra aba: conclui", () => {
    expect(outraAbaMudou(null, meuFim)).toBe(false);
  });
});
