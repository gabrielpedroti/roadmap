// Helpers de exibição (formato brasileiro, fuso de São Paulo)

import { diaLocalSP } from "./streak";

// 450 min → "7,5" · 1320 min → "22" (pra mostrar "7,5/10h" como no mockup)
export function formatarHoras(minutos: number): string {
  const horas = Math.round((minutos / 60) * 10) / 10;
  return Number.isInteger(horas)
    ? String(horas)
    : horas.toFixed(1).replace(".", ",");
}

// 50 → "50 min" · 65 → "1h 05" · 120 → "2h"
export function formatarDuracao(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const resto = min % 60;
  return resto === 0 ? `${h}h` : `${h}h ${String(resto).padStart(2, "0")}`;
}

export function horaLocalSP(isoUtc: string): string {
  return new Date(isoUtc).toLocaleTimeString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// "Hoje, 21:10", "Ontem, 20:00" ou "05/07, 14:00" (com vírgula, como no
// mockup aprovado)
export function rotuloDataHora(isoUtc: string, hoje: string): string {
  const dia = diaLocalSP(isoUtc);
  const hora = horaLocalSP(isoUtc);

  if (dia === hoje) return `Hoje, ${hora}`;

  const [ano, mes, d] = hoje.split("-").map(Number);
  const ontem = new Date(ano, mes - 1, d - 1);
  const diaOntem = `${ontem.getFullYear()}-${String(
    ontem.getMonth() + 1
  ).padStart(2, "0")}-${String(ontem.getDate()).padStart(2, "0")}`;
  if (dia === diaOntem) return `Ontem, ${hora}`;

  const [, m, dd] = dia.split("-");
  return `${dd}/${m}, ${hora}`;
}

// Fração de 0 a 1 para barras e anel. Conta que deu errado (meta zerada,
// divisão por zero) vira 0 ou 1, nunca NaN: CSS e leitor de tela recebem
// sempre um número válido.
export function limitarFracao(x: number): number {
  if (Number.isNaN(x)) return 0;
  return Math.min(1, Math.max(0, x));
}

// Um dia tem 1440 minutos: nenhum foco, pausa ou sessão passa disso. É o
// mesmo limite que o banco confere (CHECKs da migration 0014).
export const MAX_MIN_DIA = 1440;

// Texto de um campo numérico → inteiro entre min e max (vazio vira o mínimo)
export function inteiroEntre(texto: string, min: number, max: number): number {
  return Math.min(max, Math.max(min, parseInt(texto, 10) || min));
}
