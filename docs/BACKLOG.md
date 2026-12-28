# Status & Backlog — Estudos ANPD (Cargo 1: Dados e Regulação)

Resumo atualizado em **28/12/2026** para retomada em outra máquina.

---

## ✅ O que já foi feito nesta rodada

### 1. Parser e Classificador de PDFs do Cebraspe (`scripts/lib/cebraspeParser.mjs`)
- Refatorado com **geometria vertical (`dy`)** para detectar quebras reais de parágrafo entre linhas, colunas e páginas.
- **Cabeçalhos de seção estritamente em MAIÚSCULAS** — eliminou cortes em continuações minúsculas (ex.: **BCB 2024 · Item 62**, **ANATEL 2024 · Item 91**, **ANATEL Econ · Item 63**).
- **Proteção para blocos de código (SQL/Python/JSON)** — queries completas com quebras de linha preservadas (ex.: **ANATEL 2024 · Item 70** SQL completo até `ORDER BY c.idade DESC;`, sem erro falso de inglês nem fórmula fantasma).
- **Captura integral de texto-base / situação hipotética precedente** (ex.: **BCB 2024 · Itens 41 e 42** agora trazem os dados do PIB/rendas/depreciação).
- **Separação limpa entre o fim de um item e o contexto do bloco seguinte** (ex.: **BCB 2024 · Item 89** e **Item 90** separados corretamente).
- **Quebra de contexto mesmo após frações/fórmulas** em mudança de coluna/página (corrigiu vazamento de contexto nos itens **66–70** da ANATEL Dados).
- **Novos metadados por questão:** `paginaPdf` (para link direto `PDF pág. X`) e `dependeMidiaPdf` (flag de figura/gráfico/tabela).
- **Filtro mais rigoroso de aderência ao Cargo 1:** Finanças Corporativas (`CAPM`, `APT`, curva de rendimentos, títulos), Contas Nacionais (`PIB`, `PNB`, renda nacional) e Macroeconomia estrita foram reclassificados como `outra_area`, sem fallback permissivo.
- **Banco reprocessado (`npm run fetch:provas`):**
  - **498 questões reais** extraídas (100% com gabarito definitivo oficial `C`/`E`/`X`).
  - **272 aderentes ao Cargo 1** (**248 de alta aderência** + **24 de média**; **226 de outra área**).
  - Itens terminando sem pontuação normal (fora de fórmulas) caíram de **35 para 2** (ambos trechos válidos de YAML/Flutter).

### 2. Persistência & Estudo Adaptativo (`src/utils/storage.js`, `src/utils/constants.js`, `src/context/StudyContext.jsx`)
- Adicionados campos retrocompatíveis no `localStorage`: `sidebarRecolhida`, `questoesOcultas` e `configSimulado` (`autoFlashcardErro: true`, `autoFlashcardBranco: false`).
- `questoesStatus` agora acumula contadores (`acertos`, `erros`, `brancos`) e `disciplinaId`.
- **Flashcards automáticos SM-2:** todo item errado entra automaticamente na fila (sem duplicar — se errar de novo, traz o card existente de volta para *"Revisar hoje"*). Opção separada para itens em branco.
- Função `calcularRaioXQuestoes` para consolidar pontos fracos por disciplina.

### 3. Interface (`src/components/` e `src/pages/`)
- **`Layout.jsx`:** painel lateral (sidebar) **recolhível/expansível no desktop** com preferência salva no `localStorage`.
- **`SimuladosPage.jsx`:**
  - **Modo Treino sem revelar ao clicar:** permite trocar `Certo`/`Errado`/`Em branco` à vontade e só revela o gabarito ao clicar em **Confirmar resposta (`Enter`)** ou ao mudar de questão.
  - Botão **PDF pág. X** abrindo a página exata da prova oficial.
  - Aviso e filtro para ocultar itens com **figura/gráfico/tabela do PDF**.
  - Filtro padrão alterado para **"Somente Alta aderência (recomendado)"**.
  - Botão **"Fora do edital"** em cada questão (oculta em 1 clique, com opção de desfazer).
  - Atalhos rápidos **Caderno de Erros** e **Treinar Pontos Fracos**.
  - Toggles de flashcard automático para erros e itens em branco.
  - Preservação de quebras de linha (`whitespace-pre-line`) em SQL/código.
- **`DashboardPage.jsx`:** novo card **Raio-X de Pontos Fracos**.
- **`CicloPage.jsx`:** sugestão opcional de **recalibração de pesos** quando uma disciplina tem alta taxa de erro.
- **`EditalPage.jsx`:** selo discreto de desempenho real (`% líq. · X erro(s)`) ao lado das disciplinas já praticadas.
- **`BackupPage.jsx`:** contador de questões ocultadas com botão **Restaurar ocultas**.

---

## ⏳ O que falta fazer (ao retomar na outra máquina)

1. **Rodar build de validação:** executar `npm run build` para confirmar compilação limpa dos arquivos JSX recém-alterados *(ainda não executado após as edições desta rodada)*.
2. **Testar no navegador (`npm run dev`):** conferir na prática o Modo Treino (confirmar/avançar), sidebar recolhível, `Caderno de Erros`, `Raio-X`, botão `Fora do edital` e queries SQL.
3. **Atualizar `docs/BANCO_QUESTOES.md`:** sincronizar a tabela de contagens com os novos números após o filtro mais rigoroso (`248 alta / 24 média / 226 outra área`).
4. **Evoluções da v2 (quando quiser):**
   - Baixar e importar **2º lote de provas reais Cebraspe** (prioridade: **ANA 2024** para reforçar Ética Pública, Noções de Regulação e Direito Administrativo).
   - Implementar módulo de **Discursiva (20 linhas)** com contador real de linhas, cronômetro e espelho Cebraspe.
   - Colar o texto integral da **Resolução CD/ANPD nº 36/2026** na aba Legislações para leitura offline.

---

## Comandos rápidos para trocar de máquina

### Nesta máquina (antes de sair)
```powershell
git add .
git commit -m "Ajustes parser Cebraspe, modo treino, sidebar recolhivel e estudo adaptativo"
git push -u origin main
```

### Na outra máquina
```powershell
git pull
npm install
npm run build
npm run dev
```
*(No GitHub Pages: **Settings → Pages → Source: GitHub Actions**.)*
