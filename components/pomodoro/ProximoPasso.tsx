import Link from "next/link";
import type { Proximo } from "@/lib/proximo";

// O texto do destaque da Home: o que estudar agora na trilha escolhida.
// SÓ desenha; a escolha do item é de lib/proximo.ts.
export function ProximoPasso({
  idTitulo,
  trilha,
  proximo,
  comDados,
}: {
  idTitulo: string;
  trilha: { nome: string; href: string; pct: number } | null; // null = foco sem trilha
  proximo: Proximo | null;
  comDados: boolean; // false = visitante (sem progresso para mostrar)
}) {
  const t = textos(trilha?.nome ?? "", proximo, comDados);
  const onde = proximo?.situacao === "item" ? proximo.onde.slice(0, 2) : [];

  return (
    <div className="agora-txt">
      {t.linha && <p className="agora-linha">{t.linha}</p>}
      <h2
        className="agora-titulo"
        id={idTitulo}
        data-longo={t.titulo.length > 40 ? "" : undefined}
      >
        {t.titulo}
      </h2>
      {t.descricao && <p className="agora-desc">{t.descricao}</p>}
      {onde.length > 0 && (
        <p className="agora-onde">
          <b>Onde estudar</b> {onde.join(" · ")}
        </p>
      )}
      {trilha && (
        <Link href={trilha.href} className="agora-link">
          Ver a trilha{comDados && `, ${trilha.pct}% concluída`}
        </Link>
      )}
    </div>
  );
}

function textos(nome: string, p: Proximo | null, comDados: boolean) {
  if (!p) {
    return {
      linha: "",
      titulo: "Foco sem trilha",
      descricao: "O relógio conta, mas o tempo não entra no histórico.",
    };
  }
  switch (p.situacao) {
    case "item": {
      const conta = comDados
        ? `${p.faltam === 1 ? "falta" : "faltam"} ${p.faltam} de ${p.total}`
        : `o primeiro de ${p.total} itens`;
      // o último item do bloco, quando é o projeto, merece ser dito
      const fecha = p.projeto && p.faltam === 1 ? "É o projeto que fecha o bloco. " : "";
      return {
        linha: `${nome}, ${p.bloco}: ${conta}`,
        titulo: p.titulo,
        descricao: fecha + (p.descricao ?? ""),
      };
    }
    case "bloqueada":
      return {
        linha: nome,
        titulo: `${p.bloco} ainda está bloqueado`,
        descricao: `Antes, conclua ${p.antes}. Enquanto isso, o tempo estudado aqui continua contando.`,
      };
    case "concluida":
      return {
        linha: nome,
        titulo: "Trilha concluída",
        descricao: "Todos os itens estão marcados. O tempo estudado aqui continua contando.",
      };
    case "vazia":
      return { linha: "", titulo: nome, descricao: "Esta trilha ainda não tem itens." };
  }
}
