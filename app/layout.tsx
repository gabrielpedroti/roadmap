import type { Metadata, Viewport } from "next";
import "./globals.css";

// Título da aba: cada página dá o seu ("IA · Automação · Roadmap"); a Home
// fica só com "Roadmap". O anúncio de troca de página do leitor de tela lê
// este título, então ele precisa mudar de uma página para outra
const DESCRICAO =
  "O plano de estudos de Gabriel Pedroti para virar dev full stack: trilhas de Dev, IA e Inglês, com pomodoro, streak e metas.";

export const metadata: Metadata = {
  // endereço público: o cartão do link (LinkedIn, WhatsApp) precisa da URL
  // completa da imagem, que é app/opengraph-image.png
  metadataBase: new URL("https://roadmap-kappa-mauve.vercel.app"),
  title: { default: "Roadmap", template: "%s · Roadmap" },
  description: DESCRICAO,
  openGraph: {
    title: "Roadmap",
    description: DESCRICAO,
    siteName: "Roadmap",
    locale: "pt_BR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

// tema do SISTEMA (claro e escuro), área segura do iPhone (viewport-fit) e
// a cor da barra do navegador no celular igual ao fundo do app
export const viewport: Viewport = {
  colorScheme: "light dark",
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // data-scroll-behavior: o CSS pede rolagem suave, mas ao trocar de página
  // o Next volta ao topo na hora (sem "deslizar" a página inteira)
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
