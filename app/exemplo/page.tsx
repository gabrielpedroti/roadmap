import { PainelHome } from "@/components/PainelHome";
import { carregarConteudo } from "@/lib/dados";
import { montarExemplo } from "@/lib/exemplo";

export default async function HomeDoExemplo() {
  const conteudo = await carregarConteudo();
  return (
    <PainelHome user={null} exemplo {...conteudo} {...montarExemplo(conteudo)} />
  );
}
