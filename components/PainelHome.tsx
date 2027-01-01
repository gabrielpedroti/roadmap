import Link from "next/link";
import { AUTOR } from "@/lib/autor";
import { itensPorBloco, progressoDaTrilha } from "@/lib/progress";
import { itensParaRever } from "@/lib/revisao";
import {
  calcularStreak,
  hojeSP,
  minutosNaSemana,
  minutosNoMes,
  minutosPorDia,
} from "@/lib/streak";
import { semEmoji } from "@/lib/texto";
import { varsDaTrilha } from "@/lib/tons";
import type {
  Block,
  Check,
  Item,
  ItemGroup,
  Sessao,
  Track,
  UserSettings,
} from "@/lib/types";
import { Abas } from "./Abas";
import { Apresentacao } from "./Apresentacao";
import { Barra, destinosDasAbas } from "./Barra";
import { BarraProgresso } from "./BarraProgresso";
import { Constancia } from "./Constancia";
import { FaixaExemplo } from "./FaixaExemplo";
import { Icone } from "./Icone";
import { Pomodoro } from "./Pomodoro";
import { RevisaoHoje } from "./RevisaoHoje";
import { UltimasSessoes } from "./UltimasSessoes";

// Home (visual aprovado: .agents/context/mockup-apple/apple.html):
// Trilhas em cima à esquerda, Constância embaixo dela e o Pomodoro à
// direita; no computador a Home inteira cabe na altura da janela.
// Últimas sessões fica recolhida no rodapé.
// Três públicos, a mesma tela:
// - dono logado (`user`): os dados dele, tudo grava;
// - visitante: vê o plano e usa o pomodoro, com a apresentação no topo;
// - demonstração (`exemplo`, em /exemplo): dados inventados, nada grava.
export function PainelHome({
  user,
  exemplo = false,
  tracks,
  blocks,
  groups,
  items,
  checks,
  sessoes,
  settings,
}: {
  user: { id: string; email?: string } | null;
  exemplo?: boolean;
  tracks: Track[];
  blocks: Block[];
  groups: ItemGroup[];
  items: Item[];
  checks: Check[];
  sessoes: Sessao[];
  settings: UserSettings;
}) {
  const comDados = !!user || exemplo; // há números para mostrar?
  const feitos = new Set(checks.map((c) => c.item_id));

  // progresso de cada trilha (regra 30/70, média ponderada)
  const porBloco = itensPorBloco(blocks, groups, items, feitos);
  const trilhas = tracks.map((t) => {
    const listas = blocks
      .filter((b) => b.track_id === t.id)
      .map((b) => porBloco.get(b.id) ?? []);
    return { ...t, progresso: progressoDaTrilha(listas) };
  });

  // streak e metas (zerados para visitante)
  const hoje = hojeSP();
  const porDia = minutosPorDia(sessoes);
  const streak = calcularStreak(porDia, {
    minDiario: settings.streak_min_diario_min,
    historicoMin: settings.streak_min_historico, // mínimo não-retroativo
    diasQueContam: settings.dias_que_contam,
    hoje,
  });
  const trilhasInfo = Object.fromEntries(
    tracks.map((t) => [t.id, { nome: t.nome, cor: t.cor }])
  );
  // revisão espaçada: o item precisa do nome e da cor da trilha dele
  const trilhaDoGrupo = new Map(
    groups.map((g) => [
      g.id,
      tracks.find((t) => t.id === blocks.find((b) => b.id === g.block_id)?.track_id),
    ])
  );
  const paraRever = itensParaRever(checks, items, hoje).map((i) => ({
    id: i.id,
    titulo: i.titulo,
    revisoes: i.revisoes,
    trilha: trilhaDoGrupo.get(i.group_id)?.nome ?? "",
    cor: trilhaDoGrupo.get(i.group_id)?.cor ?? "",
  }));

  // as mesmas abas no topo (Barra) e no pé (celular)
  const base = exemplo ? "/exemplo" : "";
  const destinos = destinosDasAbas(tracks, "home", base);

  return (
    <div className="app app-painel" data-app data-visitante={comDados ? undefined : ""}>
      {exemplo && <FaixaExemplo />}
      <Barra
        email={user?.email ?? null}
        exemplo={exemplo}
        destinos={destinos}
        titulo={comDados ? "Home" : "Roadmap"}
        subtitulo={comDados ? undefined : `por ${AUTOR}`}
      />

      <main className="conteudo miolo">
        {!comDados && tracks.length > 0 && (
          <Apresentacao
            trilhas={tracks.length}
            blocos={blocks.length}
            itens={items.length}
          />
        )}
        {tracks.length === 0 ? (
          <section className="cartao vazio">
            <p>As trilhas ainda não estão no banco.</p>
            <p>
              Se o app é seu: rode <code>npm run seed</code> e recarregue.
            </p>
          </section>
        ) : (
          // a ordem de leitura (e do Tab) é Trilhas, Constância, Pomodoro em
          // todos os tamanhos; só a posição visual muda (CSS da .painel-grade).
          // Decisão da spec (§5.1): no celular o Pomodoro aparece em cima,
          // mas o foco continua seguindo esta ordem
          <div className="painel-grade">
            <section className="cartao trilhas" aria-labelledby="t-trilhas">
              <div className="cartao-cab">
                <h2 className="cartao-titulo" id="t-trilhas">
                  Trilhas
                </h2>
              </div>
              <ul className="lista-trilhas">
                {trilhas.map((t) => (
                  <li key={t.id}>
                    {/* sem bolinha: a cor vai no nome (--tom) e na barra */}
                    <Link
                      href={`${base}/trilha/${t.slug}`}
                      className="trilha-linha com-cor"
                      style={varsDaTrilha(t.cor)}
                    >
                      <span className="trilha-nome">{semEmoji(t.nome)}</span>
                      {comDados ? (
                        <span className="trilha-pct tab">
                          {Math.round(t.progresso * 100)}%
                        </span>
                      ) : (
                        <span className="trilha-pct">
                          <span aria-hidden="true">—</span>
                          <span className="sr">sem progresso salvo</span>
                        </span>
                      )}
                      <Icone nome="chev-dir" />
                      <BarraProgresso fracao={comDados ? t.progresso : 0} />
                    </Link>
                  </li>
                ))}
              </ul>
              {!comDados && (
                <p className="dica">Abra uma trilha para ver os blocos e os itens.</p>
              )}
            </section>

            <Constancia
              comDados={comDados}
              hoje={hoje}
              streakDias={streak}
              minutosHoje={porDia.get(hoje) ?? 0}
              minutosSemana={minutosNaSemana(
                porDia,
                hoje,
                // linha antiga no banco pode não ter a coluna ainda → segunda
                settings.inicio_semana ?? "seg"
              )}
              minutosMes={minutosNoMes(porDia, hoje)}
              settings={settings}
              trilhas={tracks}
              userId={user?.id ?? null}
            />

            <Pomodoro
              trilhas={tracks}
              settings={settings}
              userId={user?.id ?? null}
              exemplo={exemplo}
            />
          </div>
        )}

        {comDados && (
          <>
            <RevisaoHoje itens={paraRever} userId={user?.id ?? null} />
            <UltimasSessoes
              sessoes={sessoes.slice(0, 8)}
              trilhasInfo={trilhasInfo}
              hoje={hoje}
            />
          </>
        )}
      </main>

      {/* abas do pé (só no celular): depois do <main>, na ordem de leitura */}
      <Abas destinos={destinos} posicao="pe" />
    </div>
  );
}
