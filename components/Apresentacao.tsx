import Link from "next/link";
import { AUTOR, URL_CODIGO, URL_COMO_FOI_FEITO, URL_PORTFOLIO } from "@/lib/autor";

// O que é isto e de quem é: só para o visitante, no topo da Home. Quem chega
// por um link não conhece o app, e sem conta a tela não tem números. Daqui
// ele vai para a demonstração, que mostra o app em uso.
export function Apresentacao({
  trilhas,
  blocos,
  itens,
}: {
  trilhas: number;
  blocos: number;
  itens: number;
}) {
  return (
    <section className="cartao apres" aria-labelledby="t-apres">
      <div className="apres-txt">
        <h2 className="apres-titulo" id="t-apres">
          O plano de estudos de {AUTOR} para virar dev full stack
        </h2>
        <p>
          {trilhas} trilhas, {blocos} blocos e {itens} itens, com pomodoro,
          sequência de dias e metas de horas. Feito com Claude Code.
        </p>
        <p className="apres-links">
          <a href={URL_COMO_FOI_FEITO}>Como foi feito</a>
          <a href={URL_CODIGO}>Código</a>
          <a href={URL_PORTFOLIO}>Portfólio</a>
        </p>
      </div>
      <Link href="/exemplo" className="btn btn-prim">
        Ver com dados de exemplo
      </Link>
    </section>
  );
}
