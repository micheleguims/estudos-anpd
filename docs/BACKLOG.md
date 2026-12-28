# Backlog de Melhorias Futuras — Estudos ANPD (Cargo 1)

Lista de ajustes e evoluções anotados durante os testes práticos para as próximas iterações.

---

## Correções & Melhorias Prioritárias

### 1. Correções no parser de PDFs do Cebraspe (`scripts/lib/cebraspeParser.mjs`)

- **1a. Corte de enunciados por título de seção falso**
  - **Exemplos vistos:** BCB 2024 · Item 62 (`959_BCB_002_01.PDF`), cortado após `"A automação do ciclo de produção de modelos de"`.
  - **Causa raiz:** `isSectionHeader(line)` usa regex case-insensitive (`/i`) com palavras como `APRENDIZADO`, `DIREITO`, `ECONOMIA`, `REGULAÇÃO`, `GESTÃO`, etc. Quando uma linha de continuação em minúsculas começa com uma dessas palavras (ex.: `"aprendizado de máquina percorre diversas etapas..."`), o parser interpreta incorretamente como título de nova seção e encerra o item.
  - **Solução:** exigir caixa alta (`line === line.toUpperCase()`) em `isSectionHeader`, já que cabeçalhos de seção do Cebraspe são sempre em MAIÚSCULAS. Re-executar `npm run fetch:provas` e validar que nenhum enunciado termina sem pontuação final / truncado.

- **1b. Perda do texto-base / situação hipotética precedente**
  - **Exemplos vistos:** BCB 2024 · Itens 41 e 42 (`959_BCB_CB1_01.PDF`), que mostraram apenas `"Considerando a situação hipotética precedente e aspectos gerais a ela relacionados, julgue os itens a seguir."` sem o parágrafo anterior contendo os dados do PIB, rendas, depreciação, impostos e transferências.
  - **Causa raiz:** o parser só iniciava captura de `textoAssociado` quando encontrava expressões fixas (`"Texto..."`, `"Considerando..."`), ignorando parágrafos descritivos que vêm logo antes dessa frase.
  - **Solução:** capturar **todo texto solto** entre o fim do item anterior (ou cabeçalho de seção) e o próximo número de item, sem depender de palavras-chave iniciais.

- **1c. Texto de referência do bloco seguinte grudando no final do item anterior**
  - **Exemplos vistos:** BCB 2024 · Item 89 (`959_BCB_001_01.PDF`), onde o trecho de referência do Item 90 (`"A estrutura a termo das taxas de juros... Ross, Westerfield e Jaffe... Considerando o assunto abordado..."`) ficou colado ao final do enunciado do Item 89.
  - **Solução:** detectar início de novo bloco/citação/comando antes do próximo item numerado (ex.: mudança após ponto final seguida de bloco que termina em `"julgue os itens"` / `"julgue o item"` / citação bibliográfica) e mover esse bloco para o `textoAssociado` do item seguinte.

- **1d. Questões dependentes de gráfico, figura, diagrama ou tabela visual no PDF**
  - **Solução:**
    - Salvar `paginaPdf` em cada item extraído e exibir o botão **"Abrir PDF oficial (pág. X)"** em toda questão.
    - Detectar menções a *"figura"*, *"gráfico"*, *"tabela"*, *"esquema"*, *"diagrama"* (e/ou imagens embutidas na página do PDF), adicionando flag e filtro opcional para ocultá-las.
    - *(Opcional futuro: renderizar recorte/página do PDF direto na tela via `pdfjs`.)*

### 2. Modo Treino: revelar gabarito apenas ao confirmar / mudar de questão (`src/pages/SimuladosPage.jsx`)
- **Problema observado:** Ao clicar (ou apertar `C`/`E`) em `Certo` ou `Errado`, o app revela imediatamente se está certo ou errado — um clique ou tecla acidental entrega a resposta antes da hora.
- **Solução:** permitir alterar a marcação livremente e só travar/revelar o gabarito quando a usuária confirmar explicitamente ou ao avançar/mudar de questão.

### 3. Permitir recolher/expandir o painel lateral (sidebar) no desktop (`src/components/Layout.jsx`)
- **Objetivo:** Ganhar largura horizontal de leitura em telas divididas, nos simulados e na leitura de legislações.
- **Solução:** botão para colapsar/expandir a barra lateral no desktop (modo compacto só com ícones ou oculta), persistindo a preferência no `localStorage`.

### 4. Filtro mais rigoroso de aderência ao Cargo 1 + botão "Fora do meu edital"
- **Problema observado:** Questões de Finanças Corporativas e Contabilidade Nacional (ex.: BCB 2024 · Item 89 sobre CAPM/APT e Itens 41/42 sobre PIB/PNB) estavam aparecendo no filtro padrão `"Alta + Média"`.
- **Solução:**
  - Classificar Finanças Corporativas (`CAPM`, `APT`, curva de rendimentos, títulos), Contas Nacionais (`PIB`, `PNB`, renda nacional) e Macroeconomia estrita como `outra_area`, removendo o fallback permissivo que marcava itens de `bcb_24_econ` como `media`.
  - Adicionar na própria questão o botão **"Fora do meu edital (ocultar)"** para excluir em 1 clique qualquer item fora de foco (lista salva no `localStorage`).

### 5. Estudo adaptativo com Acertos / Erros / Em branco (SM-2 + Raio-X)
- **Flashcards automáticos dos erros:**
  - Todo item **errado** entra automaticamente na fila do SM-2 (ativo por padrão, com opção de toggle para desativar).
  - Se errar novamente uma questão que já virou flashcard, **não duplica** — apenas puxa o card de volta para *"Revisar hoje"*.
  - Opção separada (desligada por padrão) para também gerar cards de itens deixados **em branco**.
- **Raio-X de Pontos Fracos (Painel e Simulados):**
  - Ranking acumulado por disciplina mostrando **% de erro**, **% em branco** e **nota líquida**, destacando os principais gargalos.
- **Caderno de Erros / Pontos Fracos (1 clique):**
  - Atalho nos Simulados para gerar bateria só com itens errados/em branco ou priorizando as disciplinas com pior desempenho líquido.
- **Integração com Ciclo e Edital:**
  - Sugestão opcional no Ciclo de Estudos para aumentar o peso das disciplinas com maior taxa de erro.
  - Selo de desempenho real de questões ao lado de cada disciplina no Edital Verticalizado.

---

## Próximas Evoluções (v2)

- **2º lote de provas reais Cebraspe:** priorizar **ANA 2024** e demais editais de agências/controle para reforçar Ética Pública, Noções de Regulação e Direito Administrativo (ver [BANCO_QUESTOES.md](BANCO_QUESTOES.md)).
- **Módulo de Discursiva (20 linhas):** editor com contador real de linhas (limite de 20 linhas para cada questão), cronômetro, espelho de autoavaliação no padrão Cebraspe e importação de temas reais anteriores.
- **Resolução CD/ANPD nº 36/2026:** colar/importar texto integral quando disponível para leitura offline na biblioteca.
