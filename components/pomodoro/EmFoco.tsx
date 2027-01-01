import Link from "next/link";
import type { Assunto } from "@/lib/pomodoro";

export type TrilhaDoFoco = {
  id: string;
  nome: string; // sem emoji
  cor: string;
  href: string;
  proximo: Assunto | null; // o próximo item do plano: só uma sugestão
};

// O texto do destaque da Home: no que o foco vai. O padrão é a TRILHA
// inteira ("Foco em Dev"); o assunto é opcional, escolhido dentro da trilha
// ou seguindo a sugestão do plano. SÓ desenha.
export function EmFoco({
  idTitulo,
  trilha,
  assunto,
  onAssunto,
}: {
  idTitulo: string;
  trilha: TrilhaDoFoco | null; // null = foco sem trilha
  assunto: Assunto | null;
  onAssunto: (assunto: Assunto | null) => void;
}) {
  const titulo = assunto?.titulo ?? (trilha ? `Foco em ${trilha.nome}` : "Foco sem trilha");
  return (
    <div className="agora-txt">
      <h2
        className="agora-titulo"
        id={idTitulo}
        data-longo={titulo.length > 40 ? "" : undefined}
      >
        {titulo}
      </h2>
      <p className="agora-desc">
        {!trilha
          ? "O relógio conta, mas o tempo não entra no histórico."
          : assunto
            ? `O tempo conta para ${trilha.nome}.`
            : "Estude o que precisar: o tempo conta para a trilha."}
      </p>
      {trilha && (
        <div className="agora-links">
          {assunto ? (
            <button type="button" className="agora-link" onClick={() => onAssunto(null)}>
              Tirar o assunto
            </button>
          ) : (
            <>
              <Link href={trilha.href} className="agora-link">
                Escolher um assunto
              </Link>
              {trilha.proximo && (
                <button
                  type="button"
                  className="agora-link"
                  onClick={() => onAssunto(trilha.proximo)}
                >
                  <span>Seguir o plano: {trilha.proximo.titulo}</span>
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
