import type { NextConfig } from "next";

// Cabeçalhos de segurança em todas as respostas: uma segunda barreira, que
// não muda nada na tela
const CABECALHOS = [
  // nenhum outro site pode pôr o app dentro de um <iframe> (clickjacking)
  { key: "X-Frame-Options", value: "DENY" },
  // o navegador não "adivinha" o tipo de um arquivo
  { key: "X-Content-Type-Options", value: "nosniff" },
  // links para fora levam só o domínio, não a página
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // recursos que o app não usa ficam desligados
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: CABECALHOS }];
  },
};

export default nextConfig;
