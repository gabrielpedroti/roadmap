// localStorage com rede de proteção. Com os dados do site bloqueados no
// navegador, só TOCAR em localStorage já dá erro, e sem o try/catch a Home
// inteira caía em "Algo deu errado". Aqui o pior caso é não lembrar o estado.

export function lerLocal(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

export function gravarLocal(chave: string, valor: string) {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    // bloqueado ou cheio: o relógio segue funcionando, só não sobrevive a
    // recarregar a página
  }
}
