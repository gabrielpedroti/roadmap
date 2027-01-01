import { PainelHome } from "@/components/PainelHome";
import { carregarPainel } from "@/lib/dados";

export default async function Home() {
  return <PainelHome {...await carregarPainel()} />;
}
