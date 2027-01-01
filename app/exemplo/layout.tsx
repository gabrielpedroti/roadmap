import type { Metadata } from "next";

// Demonstração pública: as mesmas telas do app com dados inventados
// (lib/exemplo.ts). Fora dos buscadores: a página principal é a Home.
export const metadata: Metadata = {
  title: "Exemplo",
  robots: { index: false },
};

export default function LayoutExemplo({ children }: { children: React.ReactNode }) {
  return children;
}
