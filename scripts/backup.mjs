// Guarda uma cópia do SEU histórico (sessões, checks e ajustes) num arquivo
// da sua máquina. O conteúdo das trilhas não entra: ele já está no git.
//
// Uso: npm run backup → cria backups/AAAA-MM-DD-HHMMSS.json
//
// A pasta backups/ é ignorada pelo git (são dados pessoais).

import { mkdirSync, writeFileSync } from "node:fs";
import { conectar } from "./conexao.mjs";

const TABELAS = ["sessions", "user_checks", "user_settings"];

const db = await conectar();
if (db) {
  try {
    const copia = {};
    for (const tabela of TABELAS) {
      copia[tabela] = (await db.query(`select * from ${tabela}`)).rows;
    }
    // "2027-01-01T18:30:05.123Z" → "2027-01-01-183005"
    const carimbo = new Date()
      .toISOString()
      .slice(0, 19)
      .replace("T", "-")
      .replaceAll(":", "");
    const arquivo = `backups/${carimbo}.json`;
    mkdirSync("backups", { recursive: true });
    writeFileSync(arquivo, JSON.stringify(copia, null, 2));
    for (const tabela of TABELAS) {
      console.log(`${tabela}: ${copia[tabela].length} linha(s)`);
    }
    console.log(`Backup salvo em ${arquivo}`);
  } finally {
    await db.end();
  }
}
