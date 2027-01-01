-- =============================================================
-- Textos: o plano é de dev, então os itens descrevem o que se aprende e o
-- que se constrói, sem citar o meu trabalho atual. Só palavras: nenhum item
-- entra, sai ou muda de lugar. Mesmos textos do seed.
-- Como aplicar: npm run migrar (ou SQL Editor → colar tudo → Run)
-- Pode rodar mais de uma vez: na segunda, não acha mais nada para trocar.
-- =============================================================

update public.items set descricao = replace(descricao,
  'Sugestão alinhada ao trabalho (BPO): cliente',
  'Sugestão: cliente')
 where descricao like '%Sugestão alinhada ao trabalho (BPO): cliente%';

update public.items set descricao = replace(descricao,
  'ou uma automação do BPO com interface web',
  'ou uma automação com interface web')
 where descricao like '%ou uma automação do BPO com interface web%';

update public.items set descricao = replace(descricao,
  'Essencial pro conversor de planilhas do BPO (o projeto-âncora).',
  'Essencial pro conversor de planilhas (o projeto-âncora).')
 where descricao like '%Essencial pro conversor de planilhas do BPO (o projeto-âncora).%';

update public.items set descricao = replace(descricao,
  'Chave dos lançamentos automáticos do BPO.',
  'Chave dos lançamentos automáticos.')
 where descricao like '%Chave dos lançamentos automáticos do BPO.%';

update public.blocks set descricao = replace(descricao,
  'o núcleo técnico do agente do BPO.',
  'o núcleo técnico do agente (o projeto-âncora).')
 where descricao like '%o núcleo técnico do agente do BPO.%';

update public.items set descricao = replace(descricao,
  'o coração do agente do BPO.',
  'o coração do agente.')
 where descricao like '%o coração do agente do BPO.%';

update public.items set descricao = replace(descricao,
  'O caso real do BPO, seguindo',
  'Um caso real de trabalho, seguindo')
 where descricao like '%O caso real do BPO, seguindo%';

update public.blocks set descricao = replace(descricao,
  'fora do escopo do BPO —',
  'fora do escopo desta trilha —')
 where descricao like '%fora do escopo do BPO —%';
