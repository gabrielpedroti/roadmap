"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { revisoesDepois } from "@/lib/revisao";
import { createClient } from "@/lib/supabase/client";
import { semEmoji } from "@/lib/texto";
import { varsDaTrilha } from "@/lib/tons";
import { ErroForm } from "./ErroForm";

// Cartão "Para rever hoje": os conceitos marcados há alguns dias voltam com
// uma pergunta (regras em lib/revisao.ts). "Rever" abre a pergunta daquele
// item no lugar da lista, para o cartão não mudar de tamanho.

export type ItemParaRever = {
  id: string;
  titulo: string;
  trilha: string;
  cor: string;
  revisoes: number;
};

const MOSTRAR = 3; // de cada vez, para a fila não assustar

export function RevisaoHoje({
  itens,
  userId, // null = demonstração: responde na tela, sem gravar
}: {
  itens: ItemParaRever[];
  userId: string | null;
}) {
  const router = useRouter();
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const [respondidos, setRespondidos] = useState<Set<string>>(new Set());
  const [erro, setErro] = useState(false);
  const tituloRef = useRef<HTMLHeadingElement>(null);

  const fila = itens.filter((i) => !respondidos.has(i.id));
  const aberto = fila.find((i) => i.id === abertoId) ?? null;

  // o botão clicado some da tela: o foco do teclado vai para o título do cartão
  function abrir(id: string | null) {
    setErro(false);
    setAbertoId(id);
    tituloRef.current?.focus();
  }

  async function responder(item: ItemParaRever, lembrou: boolean) {
    // otimista: sai da fila na hora e volta se a gravação falhar
    abrir(null);
    setRespondidos((atual) => new Set(atual).add(item.id));
    if (!userId) return;

    const { error } = await createClient()
      .from("user_checks")
      .update({
        revisoes: revisoesDepois(item.revisoes, lembrou),
        revisado_em: new Date().toISOString(),
      })
      .eq("user_id", userId)
      .eq("item_id", item.id);

    if (error) {
      setErro(true);
      setRespondidos((atual) => {
        const volta = new Set(atual);
        volta.delete(item.id);
        return volta;
      });
      return;
    }
    router.refresh();
  }

  return (
    <section className="cartao rever" aria-labelledby="t-rever">
      <div className="cartao-cab">
        <h2 className="cartao-titulo" id="t-rever" ref={tituloRef} tabIndex={-1}>
          Para rever hoje
        </h2>
        {/* sempre no DOM: o leitor de tela só anuncia mudanças de uma região
            que já existia */}
        <p className="cartao-nota tab" role="status">
          {fila.length > 0 && `${fila.length} ${fila.length === 1 ? "item" : "itens"}`}
        </p>
      </div>

      {aberto ? (
        <div className="rever-item com-cor" style={varsDaTrilha(aberto.cor)}>
          <p className="rever-trilha">{semEmoji(aberto.trilha)}</p>
          <p className="rever-titulo">{semEmoji(aberto.titulo)}</p>
          <p className="rever-como">
            Explique em voz alta, sem olhar o material. Se travar, ele volta em
            3 dias.
          </p>
          <div className="rever-acoes">
            <button type="button" className="btn btn-sec btn-p" onClick={() => responder(aberto, false)}>
              Ainda não
            </button>
            <button type="button" className="btn btn-tinta btn-p" onClick={() => responder(aberto, true)}>
              Lembrei
            </button>
          </div>
        </div>
      ) : fila.length > 0 ? (
        <ul className="rever-lista">
          {fila.slice(0, MOSTRAR).map((i) => (
            <li key={i.id}>
              <span className="rever-nome">{semEmoji(i.titulo)}</span>
              <button
                type="button"
                className="btn btn-sec btn-p"
                aria-label={`Rever: ${semEmoji(i.titulo)}`}
                onClick={() => abrir(i.id)}
              >
                Rever
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rever-vazio">
          {itens.length > 0
            ? "Tudo revisto por hoje."
            : "Nada por hoje. O que você marca como feito volta aqui em 3, 10 e 30 dias, para não esquecer."}
        </p>
      )}
      {erro && (
        <ErroForm>Não deu para salvar. Confira a conexão e tente de novo.</ErroForm>
      )}
    </section>
  );
}
