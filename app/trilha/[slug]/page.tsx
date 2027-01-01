import { cache } from "react";
import type { Metadata } from "next";
import { TelaDaTrilha } from "@/components/TelaDaTrilha";
import { carregarPainel } from "@/lib/dados";
import { semEmoji } from "@/lib/texto";

// o título da aba e a página leem os mesmos dados: com cache(), a busca roda
// UMA vez por requisição
const carregar = cache(carregarPainel);

// título da aba: o nome da trilha, sem emoji ("Dev · Roadmap")
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { tracks } = await carregar();
  const trilha = tracks.find((t) => t.slug === slug);
  // trilha que não existe: a tela chama notFound() (e o título acompanha)
  return { title: trilha ? semEmoji(trilha.nome) : "Página não encontrada" };
}

export default async function PaginaTrilha({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dados = await carregar();
  return <TelaDaTrilha slug={slug} {...dados} />;
}
