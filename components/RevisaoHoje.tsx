"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { revisoesDepois } from "@/lib/revisao";
import { createClient } from "@/lib/supabase/client";
import { semEmoji } from "@/lib/texto";
import { varsDaTrilha } from "@/lib/tons";
import { ErroForm } from "./ErroForm";
import { Icone } from "./Icone";

// "Para rever hoje": os conceitos marcados há alguns dias voltam com uma
// pergunta (regras em lib/revisao.ts). Recolhido, no rodapé da Home, como as
// Últimas sessões; sem nada para rever, nem aparece.

export type ItemParaRever = {
  id: string;
  titulo: string;
  trilha: string;
  cor: string;
  revisoes: number;
};

const MOSTRAR = 5; // de cada vez, para a fila não assustar

export function RevisaoHoje({
  itens,
  userId, // null = demonstração: responde na tela, sem gravar
}: {
  itens: ItemParaRever[];
  userId: string | null;
}) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [respondidos, setRespondidos] = useState<Set<string>>(new Set());
  const [erro, setErro] = useState(false);
  const botaoRef = useRef<HTMLButtonElement>(null);

  const fila = itens.filter((i) => !respondidos.has(i.id));
  if (itens.length === 0) return null;

  async function responder(item: ItemParaRever, lembrou: boolean) {
    // otimista: sai da fila na hora e volta se a gravação falhar
    setErro(false);
    setRespondidos((atual) => new Set(atual).add(item.id));
    botaoRef.current?.focus(); // o botão clicado some junto com o item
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
    <div className="sessoes">
      <button
        ref={botaoRef}
        type="button"
        className="sessoes-botao"
        aria-expanded={aberto}
        aria-controls="lista-revisao"
        onClick={() => setAberto(!aberto)}
      >
        <Icone nome="chev-dir" />
        Para rever hoje
        <span className="sessoes-conta tab">{fila.length}</span>
      </button>

      <div className="sessoes-lista" id="lista-revisao" hidden={!aberto}>
        <p className="revisao-como">
          Explique em voz alta, sem olhar o material. Se travar, o item volta
          em 3 dias; se lembrar, ele demora mais para voltar.
        </p>
        <ul>
          {fila.slice(0, MOSTRAR).map((i) => (
            <li key={i.id} className="revisao com-cor" style={varsDaTrilha(i.cor)}>
              <span className="revisao-txt">
                <span className="revisao-titulo">{semEmoji(i.titulo)}</span>
                <span className="revisao-trilha">{semEmoji(i.trilha)}</span>
              </span>
              <span className="revisao-acoes">
                <button
                  type="button"
                  className="btn btn-sec btn-p"
                  aria-label={`Ainda não lembro: ${semEmoji(i.titulo)}`}
                  onClick={() => responder(i, false)}
                >
                  Ainda não
                </button>
                <button
                  type="button"
                  className="btn btn-tinta btn-p"
                  aria-label={`Lembrei: ${semEmoji(i.titulo)}`}
                  onClick={() => responder(i, true)}
                >
                  Lembrei
                </button>
              </span>
            </li>
          ))}
        </ul>
        {/* sempre no DOM: o leitor de tela só anuncia mudanças de uma região
            que já existia */}
        <p className="revisao-resto" role="status">
          {fila.length === 0
            ? "Tudo revisto por hoje."
            : fila.length > MOSTRAR
              ? `E mais ${fila.length - MOSTRAR} depois destes.`
              : ""}
        </p>
        {erro && (
          <ErroForm>Não deu para salvar. Confira a conexão e tente de novo.</ErroForm>
        )}
      </div>
    </div>
  );
}
