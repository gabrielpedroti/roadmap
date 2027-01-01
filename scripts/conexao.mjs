// Conexão direta com o banco (DATABASE_URL do .env.local), usada pelos
// scripts de manutenção: `npm run migrar` e `npm run backup`.

import { config } from "dotenv";
import pg from "pg";

config({ path: ".env.local", quiet: true });

// Devolve o client já conectado, ou null (com a explicação) se falta a URL
export async function conectar() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error(
      "Falta DATABASE_URL no .env.local.\n" +
        "Pegue no Supabase: botão Connect (topo do painel) → Session pooler → URI,\n" +
        "trocando [YOUR-PASSWORD] pela senha do banco."
    );
    process.exitCode = 1;
    return null;
  }
  const db = new pg.Client({
    connectionString: url,
    // Criptografa a conexão: sem isto, senha e dados passariam abertos pela
    // rede. rejectUnauthorized: false = não confere o certificado (o do
    // Supabase não é de uma autoridade que o Node conheça). Protege de quem
    // só escuta a rede; para conferir também, seria preciso baixar o
    // certificado no painel e passar em `ca`.
    ssl: { rejectUnauthorized: false },
  });
  await db.connect();
  return db;
}
