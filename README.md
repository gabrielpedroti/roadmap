# 🗺️ Roadmap

[![CI](https://github.com/gabrielpedroti/roadmap/actions/workflows/ci.yml/badge.svg)](https://github.com/gabrielpedroti/roadmap/actions/workflows/ci.yml)

**Plano de estudos interativo para me tornar desenvolvedor full stack.**

**[Abrir com dados de exemplo](https://roadmap-kappa-mauve.vercel.app/exemplo)** · [Abrir o app](https://roadmap-kappa-mauve.vercel.app) · [Como foi feito](docs/COMO-FOI-FEITO.md)

[![Home do Roadmap com dados de exemplo: o pomodoro na trilha escolhida, o progresso das três trilhas, o que rever hoje e a sequência de dias](docs/img/home.png)](https://roadmap-kappa-mauve.vercel.app/exemplo)

> **Feito com [Claude Code](https://claude.com/claude-code).** A maior parte do código foi escrita pela IA, a partir das minhas decisões de produto, das regras do plano e do meu uso no dia a dia. Quem decidiu o quê, e o que deu errado no caminho, está em [docs/COMO-FOI-FEITO.md](docs/COMO-FOI-FEITO.md).

Era para ser apenas uma revisão da faculdade (ADS · PUC-PR), mas acabou evoluindo para algo maior: um plano que cobre tudo o que ainda preciso desenvolver para me tornar um bom desenvolvedor full stack, com IA e inglês correndo na mesma esteira. Em vez de uma planilha, virou um web app com trilhas de aprendizado, progresso ponderado, pomodoro integrado, streak de constância e metas de estudo.

## Objetivo

Fiz a faculdade durante o boom da IA, o mercado mudou muito, e muita coisa acabou ficando atropelada no meio do caminho. Com este plano de estudos, quero desenvolver habilidades importantes e chegar ao ponto de construir soluções por conta própria, como um bom programador old school que entende o que está fazendo.

Ao mesmo tempo, não posso ignorar o potencial da IA. Ela traz ganhos reais de produtividade, automação e escalabilidade, e este app é a prova: foi construído com ela. O passo seguinte é o inverso, refazer partes dele com as próprias mãos.

A ideia é unir uma base sólida de programação com o uso inteligente da IA, aproveitando o melhor dos dois mundos.

## As trilhas

- 🎓 **Dev** — revisão das 20 matérias técnicas de ADS (PUC-PR) com alicerce sólido, do Python ao full stack, preparando a entrada na Pós Tech da FIAP.
- 🤖 **IA · Automação** — IA e automação na prática: de Power Automate e n8n até agentes com a API do Claude.
- 🇺🇸 **Inglês** — recap A1 → B2 com foco em produção falada: transformar inglês passivo em inglês que sai.

Cada trilha é dividida em blocos com desbloqueio sequencial: o próximo só abre quando o atual está 100% concluído — incluindo o **projeto prático**, que vale 30% nos blocos que têm um. Há até pré-requisito cruzado entre trilhas (a etapa de agentes de IA exige a base de Python da trilha Dev).

## Como funciona

- 🍅 **Pomodoro integrado** — ao concluir um ciclo de foco, a sessão é registrada automaticamente na trilha selecionada. Pausa não conta como estudo.
- 🧠 **Revisão espaçada** — o que foi concluído volta depois de 3, 10 e 30 dias para eu explicar em voz alta. Se travar, a contagem recomeça.
- 🔥 **Streak de constância** — a chama só acende no dia em que o mínimo de estudo foi cumprido. Constância e volume são métricas independentes.
- 📊 **Progresso ponderado** — conceitos e revisões dividem 70% do bloco; o projeto vale 30% (sem projeto, eles valem 100%); itens opcionais não contam.
- 🌗 **Tema automático** — claro ou escuro conforme o sistema, com uma cor de identidade por trilha (o bordô é herança da PUC-PR).
- 🔐 **Aberto para ver, fechado para gravar** — qualquer pessoa navega pelas trilhas, usa o pomodoro e mexe na demonstração. O login (link por e-mail, sem senha) é só meu, e no banco cada usuário só alcança os próprios dados (RLS no Postgres).

## Quer usar?

**Vai estudar o mesmo que eu?** O app está no ar em [roadmap-kappa-mauve.vercel.app](https://roadmap-kappa-mauve.vercel.app). Dá para navegar pelas trilhas sem conta e ver tudo funcionando com [dados de exemplo](https://roadmap-kappa-mauve.vercel.app/exemplo). Para salvar o seu progresso, monte a sua cópia com o guia abaixo.

**Vai estudar outra coisa?** A estrutura (trilhas, blocos, grupos e itens) serve para outros planos de estudo; as etiquetas de curso e o pré-requisito entre trilhas são do meu e você ajusta. O passo a passo pra montar o seu com este projeto como base está em **[docs/COMO-CRIAR-SUA-TRILHA.md](docs/COMO-CRIAR-SUA-TRILHA.md)**.

## Stack

**Next.js** (App Router) · **TypeScript** · **CSS próprio** (sobre o reset do Tailwind v4) · **Supabase** (Postgres + Auth + RLS) · **Vercel** · **Vitest** (testes nas regras de negócio) · **GitHub Actions** · **Claude Code**

Este app também é parte do próprio plano: refatorá-lo com as próprias mãos é um dos projetos da trilha Dev.

## Rodando

```bash
npm install
npm run dev
```

Setup completo (banco, auth, deploy): [docs/GUIA-ATIVACAO.md](docs/GUIA-ATIVACAO.md)

## Documentação

| Doc | Para quê |
|---|---|
| [COMO-FOI-FEITO.md](docs/COMO-FOI-FEITO.md) | quem decidiu o quê, as regras do app e os erros corrigidos |
| [COMO-CRIAR-SUA-TRILHA.md](docs/COMO-CRIAR-SUA-TRILHA.md) | montar o SEU roadmap com este projeto (qualquer conteúdo) |
| [GUIA-ATIVACAO.md](docs/GUIA-ATIVACAO.md) | colocar o app no ar do zero (Supabase + Vercel) |
| [COMO-ATUALIZAR-CONTEUDO.md](docs/COMO-ATUALIZAR-CONTEUDO.md) | editar o conteúdo das trilhas (escrito para uma IA executar) |
| [REGRAS-DO-ROADMAP.md](docs/REGRAS-DO-ROADMAP.md) | as 12 regras que decidem o que entra (e o que fica de fora) das trilhas |

## Licença

[MIT](LICENSE) — use, estude, adapte.
