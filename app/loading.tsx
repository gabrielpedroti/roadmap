import { AbasEsqueleto, Forma } from "@/components/Esqueleto";

// Carregando a Home: a moldura fica (barra e abas) e os cartões aparecem
// como esqueleto nos lugares reais: o destaque em cima, três embaixo.
export default function Carregando() {
  return (
    <div className="app app-painel">
      <header className="barra">
        <div className="barra-titulo">
          <h1 className="titulo-barra">Home</h1>
        </div>
        <AbasEsqueleto posicao="topo" />
        <span aria-hidden="true" />
      </header>
      <main className="conteudo miolo" aria-busy="true" aria-label="Carregando a Home">
        <div className="painel-grade">
          <div className="agora esq-agora">
            <div className="agora-miolo">
              <Forma w={180} h={16} />
              <Forma w="80%" h={44} />
              <Forma w="60%" h={16} />
              <Forma w={220} h={50} redonda />
            </div>
            <Forma w={240} className="esq-anel" />
          </div>
          {[0, 1, 2].map((i) => (
            <div key={i} className="cartao esq-cartao">
              <Forma w="50%" h={18} />
              <Forma h={14} />
              <Forma w="70%" h={14} />
              <Forma w="85%" h={14} />
            </div>
          ))}
        </div>
      </main>
      <AbasEsqueleto posicao="pe" />
    </div>
  );
}
