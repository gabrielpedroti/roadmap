import type { Plataforma } from "./types";

// Nome de cada plataforma de "onde estudar": nos chips da trilha e no
// próximo passo da Home. A cor de cada uma fica em ListaBlocos.tsx.
export const NOME_DA_PLATAFORMA: Record<Plataforma, string> = {
  alura: "Alura",
  puc: "PUC",
  dio: "DIO",
  anthropic: "Anthropic",
  fiap: "FIAP",
  hackerrank: "HackerRank",
};
