import { TelaDaTrilha } from "@/components/TelaDaTrilha";
import { carregarConteudo } from "@/lib/dados";
import { montarExemplo } from "@/lib/exemplo";

export default async function TrilhaDoExemplo({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const conteudo = await carregarConteudo();
  const { checks, settings } = montarExemplo(conteudo);
  return <TelaDaTrilha slug={slug} user={null} exemplo {...conteudo} checks={checks} settings={settings} />;
}
