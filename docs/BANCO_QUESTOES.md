# Banco de Questões Reais — Cebraspe (Cargo 1: Dados e Regulação)

Este projeto **não inventa questões**. Todo o banco de simulados em `public/data/questoes-cebraspe.json` é extraído diretamente dos **PDFs oficiais públicos de provas e gabaritos definitivos** do Cebraspe (`cdn.cebraspe.org.br`).

---

## 1. O que já foi baixado e extraído (1º Lote)

Total extraído: **498 questões reais** (100% com gabarito definitivo oficial `C`/`E`/`X`), sendo **348 aderentes ao Cargo 1** (**290 de alta aderência** + **58 de média aderência**).

| Órgão / Ano | Cargo | Bloco | Itens extraídos | Com gabarito | Anuladas (`X`) | Alta aderência | Média | Outra área | Página oficial |
|---|---|---|---:|---:|---:|---:|---:|---:|---|
| **ANATEL 2024** | Especialista em Regulação (Todos os Cargos) | Básicos | 50 / 50 | 50 | 3 | 23 | 0 | 27 | [anatel_24](https://www.cebraspe.org.br/concursos/anatel_24) |
| **ANATEL 2024** | Especialista em Regulação – Ciências de Dados | Específicos | 70 / 70 | 70 | 3 | 57 | 13 | 0 | [anatel_24](https://www.cebraspe.org.br/concursos/anatel_24) |
| **ANATEL 2024** | Especialista em Regulação – Economia | Específicos | 68 / 70 | 68 | 0 | 58 | 8 | 2 | [anatel_24](https://www.cebraspe.org.br/concursos/anatel_24) |
| **BCB 2024** | Analista (Todos os Cargos) | Básicos | 50 / 50 | 50 | 1 | 49 | 0 | 1 | [bcb_24](https://www.cebraspe.org.br/concursos/bcb_24) |
| **BCB 2024** | Analista – Economia e Finanças | Específicos | 70 / 70 | 70 | 4 | 24 | 25 | 21 | [bcb_24](https://www.cebraspe.org.br/concursos/bcb_24) |
| **BCB 2024** | Analista – Tecnologia da Informação | Específicos | 70 / 70 | 70 | 5 | 25 | 8 | 37 | [bcb_24](https://www.cebraspe.org.br/concursos/bcb_24) |
| **SERPRO 2023** | Analista – Tecnologia | Básicos | 50 / 50 | 50 | 2 | 26 | 0 | 24 | [serpro_23](https://www.cebraspe.org.br/concursos/serpro_23) |
| **SERPRO 2023** | Analista – Especialização: Tecnologia | Específicos | 70 / 70 | 70 | 9 | 28 | 4 | 38 | [serpro_23](https://www.cebraspe.org.br/concursos/serpro_23) |

> **Observação sobre fórmulas matemáticas (`temFormulaPdf: true`):** 64 itens de Estatística/Economia usam equações gráficas do PDF original que geram símbolos truncados em texto puro. Na tela de simulados existe um filtro ativado por padrão para ocultá-los (ou, se preferir vê-los, é exibido um aviso com link direto para o PDF oficial).

---

## 2. Cobertura Atual por Disciplina do Cargo 1

| Disciplina (Item 17 — Cargo 1) | Bloco | Total | Alta | Média | Outra área | Observação |
|---|---|---:|---:|---:|---:|---|
| Língua Portuguesa | Básicos | 80 | 59 | 0 | 21 | Os 21 de "outra área" são itens de Inglês (não exigido no Cargo 1). |
| Ética Pública e Responsabilidade Profissional | Básicos | 2 | 2 | 0 | 0 | **Prioridade de reforço** no 2º lote (Dec. 1.171, Lei 12.813, Lei 9.784). |
| Noções de Regulação e Agências Reguladoras | Básicos | 3 | 3 | 0 | 0 | **Prioridade de reforço** no 2º lote (ANA 2024 / ANAC). |
| Noções de Direito Administrativo | Básicos | 16 | 6 | 0 | 10 | **Prioridade de reforço** no 2º lote (provas de Direito Adm. Cebraspe). |
| LGPD, ECA Digital e Marco Civil | Básicos | 22 | 10 | 12 | 0 | LGPD tem base boa; **Lei 15.211/2025, Decretos 2026 e Res. 36/2026 são inéditos** (sem provas anteriores). |
| Estatística, Programação e Análise de Dados | Específicos | 74 | 64 | 0 | 10 | Boa cobertura (parte contém fórmulas gráficas de PDF). |
| Aprendizado de Máquina e Inteligência Artificial | Específicos | 45 | 45 | 0 | 0 | Ótima cobertura real de ANATEL 2024 + BCB 2024 + SERPRO 2023. |
| Ciência de Dados | Específicos | 132 | 45 | 13 | 74 | SQL, BI, Data Lake/DW e Big Data bem cobertos. |
| Economia | Específicos | 77 | 22 | 33 | 22 | Microeconomia / falhas de mercado cobertas; Macro/SFN marcados como outra área. |
| Regulação | Específicos | 47 | 34 | 0 | 13 | Boa base de ANATEL 2024 (LGT específica marcada como outra área). |

---

## 3. Próximas Provas Recomendadas para o 2º Lote

Para reforçar exatamente as lacunas acima (**Ética Pública, Direito Administrativo, Regulação/Agências, LGPD e Estatística/Ciência de Dados**):

1. **ANA 2024** (*Especialista em Regulação de Recursos Hídricos e Saneamento Básico* — Cebraspe)
   - Página oficial: https://www.cebraspe.org.br/concursos/ana_24
   - Baixar: `957_ANA_CB1_01.PDF` + `GAB_DEFINITIVO_957_ANA_CB1_01.PDF` (reforça **Regulação, Agências, Ética, Direito Adm. e Português**).
2. **DATAPREV 2023** ou concursos **PF / TCU / CGU / Petrobras (Ciência de Dados)** (Cebraspe)
   - Procurar em https://www.cebraspe.org.br/concursos/ por editais de **Ciência de Dados**, **Estatística**, **Controle Externo / Direito Administrativo** e **LGPD**.
3. **ANAC / ANTT / ANVISA / ANS (edições Cebraspe)**
   - Excelentes para **Direito Administrativo, Lei 13.848/2019, Decreto 10.411/2020 (AIR/ARR), Lei 9.986/2000 e Regulação Responsiva**.
4. **Provas recentes de Direito Administrativo e Ética (Cebraspe — PF, INSS, Ibama, CNMP, DPE, TRF)**
   - Ajudam a subir rapidamente o volume de **Ética (Decreto 1.171/1994, Lei 12.813/2013)**, **LAI (Lei 12.527/2011)** e **Lei 9.784/1999**.

---

## 4. Como Adicionar Novas Provas ao Banco

### Opção A — Via CLI (recomendado para cadernos completos em PDF)
Salve o PDF da prova e o PDF do gabarito definitivo em `Arquivos/Provas/<pasta>/` (eles estão no `.gitignore`, não pesam no Git) e execute:

```bash
npm run import:prova -- \
  --prova Arquivos/Provas/ana_24/957_ANA_CB1_01.PDF \
  --gabarito Arquivos/Provas/ana_24/GAB_DEFINITIVO_957_ANA_CB1_01.PDF \
  --orgao ANA \
  --ano 2024 \
  --cargo "Especialista em Regulação" \
  --bloco basicos \
  --min 1 \
  --max 50
```

Isso adiciona os itens sem duplicar em `public/data/questoes-cebraspe.json` e atualiza automaticamente `public/data/provas-manifest.json`. Depois basta rodar `git add public/data/ && git commit` e `git push` para atualizar o GitHub Pages.

### Opção B — Direto pela interface
No app, abra **Simulados Cebraspe → Importar Questões** para cadastrar uma questão avulsa ou colar um lote JSON (salvo localmente no navegador e incluído no seu backup JSON).
