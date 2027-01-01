# Como este app foi feito

Este app foi feito com **[Claude Code](https://claude.com/claude-code)**. A IA escreveu a maior parte do código; eu decidi o que ele deveria ser, usei todo esse tempo e pedi as correções. Conto isso aqui porque quem avalia o projeto merece saber o que está avaliando.

O histórico do git mostra a mesma coisa: até outubro de 2026, 56 dos 61 commits têm a linha `Co-Authored-By: Claude`.

## Quem fez o quê

| Parte | Quem |
|---|---|
| A ideia, o plano de estudos e as [regras do que entra nele](REGRAS-DO-ROADMAP.md) | eu |
| As regras do produto: progresso, sequência, metas, o que é público | eu decidi, a IA programou |
| O visual | a IA propôs versões, eu escolhi e pedi ajustes |
| Código, testes, banco e documentação | a IA escreveu |
| Usar no dia a dia e achar o que não funcionava | eu |
| Revisões de segurança e de código | a IA |

## Decisões que valem uma olhada no código

- **Progresso ponderado.** O projeto vale 30% do bloco, e conceitos e revisões dividem os outros 70%. Num bloco sem projeto, os itens obrigatórios valem 100%. Está em [`lib/progress.ts`](../lib/progress.ts), como funções puras, com testes.
- **Sequência não é meta.** A chama mede constância (cumpri o mínimo hoje?) e as metas medem volume (quantas horas?). Mudar o mínimo vale só dali para a frente: cada dia é julgado pela regra que valia nele. Está em [`lib/streak.ts`](../lib/streak.ts).
- **O banco protege os dados, não a tela.** Cada tabela de usuário tem regras de acesso (RLS) no Postgres, e os limites dos valores também estão lá. Veja [`supabase/migrations/`](../supabase/migrations/).
- **A demonstração não toca no banco.** [`/exemplo`](https://roadmap-kappa-mauve.vercel.app/exemplo) usa as mesmas telas com dados montados em [`lib/exemplo.ts`](../lib/exemplo.ts), e o aviso de que são inventados fica no topo de todas as páginas.
- **Revisão espaçada.** O que foi concluído volta em 3, 10 e 30 dias. Está em [`lib/revisao.ts`](../lib/revisao.ts).

## O que deu errado

- **A sessão era registrada de novo a cada recarga** quando o foco terminava com a página fechada: o relógio salvo no navegador continuava "rodando". Corrigido em outubro de 2026 (`1dc1714`).
- **Duas abas registravam o mesmo foco duas vezes.** Agora as abas acompanham o mesmo relógio, e um índice único no banco recusa a repetição.
- **Trocar o tempo com o foco pausado apagava o que já tinha sido estudado.** Agora os tempos ficam travados até concluir o foco.
- **Banco fora do ar parecia banco vazio.** O erro era ignorado e o visitante lia uma instrução de instalação. Agora aparece uma tela de erro.
- **Mudar o mínimo diário zerava a sequência**, porque o passado era julgado pela regra nova.
- **Uma migration foi aplicada antes do deploy e quebrou a página.** Por isso a ordem hoje é fixa: primeiro o site novo no ar, depois o banco.
- **Uma tabela interna ficou aberta na API pública**, a que registra as migrations já aplicadas. Ela não tinha dado pessoal. Foi encontrada numa revisão de segurança e fechada em janeiro de 2027.

## O que falta

Refazer partes deste app com as próprias mãos, sem IA, é um dos projetos da trilha Dev. Quando acontecer, os commits não terão a linha de coautoria.
