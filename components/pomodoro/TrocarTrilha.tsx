import type { Proximo } from "@/lib/proximo";
import { varsDaTrilha } from "@/lib/tons";
import { Icone } from "../Icone";

export type TrilhaDoFoco = {
  id: string;
  nome: string; // sem emoji
  cor: string;
  href: string;
  pct: number; // 0 a 100
  proximo: Proximo;
};

// Cartão "Trocar de trilha": as OUTRAS trilhas, com o próximo item de cada
// uma. Tocar numa delas a leva para o destaque. "Sem trilha" é o foco avulso
// (conta o tempo, mas não registra).
export function TrocarTrilha({
  trilhas,
  atual,
  travado,
  comDados,
  onEscolher,
}: {
  trilhas: TrilhaDoFoco[];
  atual: string | null;
  travado: boolean; // no meio de um foco a trilha não muda
  comDados: boolean;
  onEscolher: (id: string | null) => void;
}) {
  return (
    <section className="cartao trocar" aria-labelledby="t-trocar">
      <div className="cartao-cab">
        <h2 className="cartao-titulo" id="t-trocar">
          Trocar de trilha
        </h2>
        {travado && <p className="cartao-nota">depois do foco</p>}
      </div>
      <ul className="lista-trilhas" data-travado={travado ? "" : undefined}>
        {trilhas
          .filter((t) => t.id !== atual)
          .map((t) => (
            <li key={t.id}>
              {/* sem bolinha: a cor vai no nome (--tom) */}
              <button
                type="button"
                className="trilha-linha com-cor"
                style={varsDaTrilha(t.cor)}
                aria-disabled={travado || undefined}
                onClick={() => onEscolher(t.id)}
              >
                <span className="trilha-nome">{t.nome}</span>
                {comDados && <span className="trilha-pct tab">{t.pct}%</span>}
                <Icone nome="chev-dir" />
                <span className="trilha-prox">{resumo(t.proximo)}</span>
              </button>
            </li>
          ))}
        {atual !== null && (
          <li>
            <button
              type="button"
              className="trilha-linha trilha-nenhuma"
              aria-disabled={travado || undefined}
              onClick={() => onEscolher(null)}
            >
              Sem trilha, só o relógio
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}

function resumo(p: Proximo): string {
  switch (p.situacao) {
    case "item":
      return p.titulo;
    case "bloqueada":
      return `${p.bloco} bloqueado`;
    case "concluida":
      return "Concluída";
    case "vazia":
      return "Sem itens";
  }
}
