// Regras do Pomodoro que não dependem da tela: o que volta do localStorage,
// o que aconteceu enquanto a página estava fechada e quando há um ciclo em
// curso. Funções puras: a hora entra como parâmetro, então dá para testar.

import { baseAoRestaurar, type FaseRelogio } from "./anel";

// O que está sendo estudado dentro da trilha (um item do plano). Opcional
export type Assunto = { id: string; titulo: string };

export type EstadoSalvo = {
  trilhaId: string | null;
  assunto: Assunto | null; // null = a trilha em geral
  focoMin: number | null; // null = foco não selecionado
  pausaMin: number | null; // null = pausa não selecionada
  extraMs: number; // minutos adicionados ao foco atual pelo botão +
  fase: FaseRelogio;
  rodando: boolean;
  fimEm: number | null; // timestamp ms de quando a fase atual termina
  restanteMs: number;
  inicioFoco: string | null; // ISO de quando o foco começou (p/ started_at)
  ciclosFoco: number; // focos concluídos (decide a pausa longa)
  baseMs: number; // o "cheio" do anel
};

// O que pode estar gravado de versões antigas do app
type EstadoBruto = Partial<EstadoSalvo> & {
  focoAtivo?: boolean; // formato antigo: a fase era ligada por booleano
  pausaAtivo?: boolean;
};

const MIN = 60_000;

// Texto do localStorage → estado completo. null = nada salvo ou texto
// estragado (começa do zero). `trilhas`: só volta a que ainda existe.
export function lerEstado(
  bruto: string | null,
  trilhas: string[],
  focoPadrao: number
): EstadoSalvo | null {
  if (!bruto) return null;
  let s: EstadoBruto | null;
  try {
    s = JSON.parse(bruto);
  } catch {
    return null;
  }
  if (!s || typeof s !== "object") return null;

  const fase: FaseRelogio = s.fase === "pausa" ? "pausa" : "foco";
  const focoMin = s.focoAtivo === false ? null : (s.focoMin ?? null);
  const pausaMin = s.pausaAtivo === false ? null : (s.pausaMin ?? null);
  const extraMs = s.extraMs ?? 0;
  // total da fase salva (o foco soma o que o "+ tempo" estendeu)
  const totalMs =
    fase === "foco"
      ? (focoMin ?? focoPadrao) * MIN + extraMs
      : (pausaMin ?? focoPadrao) * MIN;
  const restanteMs = s.restanteMs ?? totalMs;

  const trilhaId = s.trilhaId && trilhas.includes(s.trilhaId) ? s.trilhaId : null;
  return {
    trilhaId,
    // estado gravado antes de existir assunto volta sem ele
    assunto: trilhaId && s.assunto?.id && s.assunto.titulo ? s.assunto : null,
    focoMin,
    pausaMin,
    extraMs,
    fase,
    rodando: !!s.rodando && !!s.fimEm,
    fimEm: s.rodando ? (s.fimEm ?? null) : null,
    restanteMs,
    inicioFoco: s.inicioFoco ?? null,
    ciclosFoco: s.ciclosFoco ?? 0,
    baseMs: baseAoRestaurar(s.baseMs, totalMs, restanteMs),
  };
}

export type FocoTerminado = { inicio: string; fim: string; min: number };

// A página abriu de novo: em que pé está o relógio? Três casos:
// - parado ou pausado: volta como estava;
// - rodando e ainda não acabou: segue contando, com o restante de agora;
// - rodando e o fim já passou: a fase TERMINOU com a página fechada. O
//   relógio volta parado e, se era um foco, `focoTerminado` diz o que
//   registrar (o fim é a hora em que o relógio zerou, não a de agora).
export function retomar(
  salvo: EstadoSalvo,
  agora: number,
  focoPadrao: number
): { estado: EstadoSalvo; focoTerminado: FocoTerminado | null } {
  if (!salvo.rodando || salvo.fimEm === null) {
    return { estado: salvo, focoTerminado: null };
  }
  if (salvo.fimEm > agora) {
    return {
      estado: { ...salvo, restanteMs: salvo.fimEm - agora },
      focoTerminado: null,
    };
  }

  const eraFoco = salvo.fase === "foco";
  const totalMin = Math.round(
    (salvo.focoMin ?? focoPadrao) + salvo.extraMs / MIN
  );
  const focoTerminado =
    eraFoco && salvo.inicioFoco
      ? {
          inicio: salvo.inicioFoco,
          fim: new Date(salvo.fimEm).toISOString(),
          min: totalMin,
        }
      : null;

  // igual ao fim normal de uma fase: depois da pausa vem o foco, se houver.
  // Depois do foco a pausa NÃO começa sozinha (ela já teria passado)
  const fase: FaseRelogio = salvo.focoMin !== null ? "foco" : "pausa";
  const duracao =
    ((fase === "foco" ? salvo.focoMin : salvo.pausaMin) ?? focoPadrao) * MIN;

  return {
    estado: {
      ...salvo,
      fase,
      rodando: false,
      fimEm: null,
      extraMs: 0,
      restanteMs: duracao,
      baseMs: duracao,
      inicioFoco: null,
      ciclosFoco: salvo.ciclosFoco + (eraFoco ? 1 : 0),
    },
    focoTerminado,
  };
}

// Há um ciclo em curso? No foco, já correu algo; na pausa, o restante é
// menor que o cheio. Decide entre "Iniciar" e "Retomar" + "Concluir".
export function cicloEmAndamento(e: {
  fase: FaseRelogio;
  decorridoMs: number; // do foco
  restanteMs: number;
  baseMs: number;
}): boolean {
  return e.fase === "foco" ? e.decorridoMs > 0 : e.restanteMs < e.baseMs;
}

// O relógio desta aba zerou. Outra aba já cuidou deste ciclo (concluiu,
// pausou ou estendeu)? Cada ação grava o `fimEm` dela: se o gravado não é
// mais o meu, quem manda é o gravado, e esta aba não registra de novo.
export function outraAbaMudou(
  gravado: EstadoSalvo | null,
  meuFimEm: number
): boolean {
  return gravado !== null && !(gravado.rodando && gravado.fimEm === meuFimEm);
}
