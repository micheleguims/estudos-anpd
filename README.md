# Estudos ANPD — Cargo 1: Dados e Regulação

Ferramenta web de estudos para o **1º Concurso Público da ANPD** (Edital nº 1 – ANPD, de 18/12/2026 · banca **Cebraspe** · prova em **18/04/2027**), focada no **Cargo 1: Especialista em Regulação de Proteção de Dados – Formação: Dados e Regulação**.

Construída em **React + Vite + JavaScript (`.jsx`) + Tailwind CSS**, com persistência local (`localStorage` + exportar/importar JSON) e pronta para publicação gratuita no **GitHub Pages**.

---

## Funcionalidades (v1)

- **Painel:** contagem regressiva até 18/04/2027, alerta do período de inscrições (28/12/2026 a 25/01/2027), KPIs de progresso no edital, horas semanais, flashcards do dia e média líquida nos simulados.
- **Edital Verticalizado:** 100% fiel ao Item 17 do Cargo 1 (10 disciplinas, 71 tópicos e 150 subtópicos extraídos de [Ed_1_ANPD_26_abertura.html](Arquivos/Editais/Ed_1_ANPD_26_abertura.html)), com status, contador de revisões e anotações.
- **Simulados Cebraspe (C/E):** **498 questões reais** extraídas de PDFs oficiais (ANATEL 2024, BCB 2024 e SERPRO 2023 — **zero questões inventadas**), pontuação líquida 1:1, checagem dos mínimos oficiais (`10 / 21 / 36`), atalhos de teclado (`C`, `E`, `B`, `←`, `→`), histórico e importador de novas questões. Veja [docs/BANCO_QUESTOES.md](docs/BANCO_QUESTOES.md).
- **Ciclo de Estudos & Cronômetro:** rotação das 10 disciplinas com pesos editáveis, cronômetro livre ou Pomodoro (`50/10` e `25/5`), registro de sessões e linha do tempo até a prova.
- **Flashcards (SM-2):** revisão espaçada com 40+ cards iniciais cobrindo o edital (incluindo Lei 15.211/2025, Decretos de 2026 e Resoluções ANPD 18/2024 e 36/2026) + criação automática de card a partir de erros nos simulados.
- **Biblioteca de Legislações:** **20/21 normas oficiais disponíveis offline** com redação vigente (trechos revogados removidos), busca interna com destaque, filtro por artigo e espaço para notas/colar texto da Resolução CD/ANPD nº 36/2026. Veja [docs/LEGISLACOES.md](docs/LEGISLACOES.md).
- **Discursiva (v2):** página informativa com as regras oficiais (2 questões de até 20 linhas) pronta para evoluir na v2.
- **Backup & Dados:** exportação e importação completa em `.json` (ideal para alternar entre notebooks) e tema claro/escuro.

---

## Como rodar localmente

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
npm run preview
```

---

## Scripts de dados oficiais

| Script | O que faz |
|---|---|
| `npm run extract:edital` | Re-extrai o Item 17 (Cargo 1) de `Arquivos/Editais/Ed_1_ANPD_26_abertura.html` para `src/data/editalCargo1.json`. |
| `npm run fetch:provas` | Baixa e extrai o 1º lote oficial do Cebraspe (ANATEL 2024, BCB 2024, SERPRO 2023) para `public/data/`. |
| `npm run import:prova -- ...` | Importa novos cadernos de prova + gabarito definitivo em PDF para o banco (ver [docs/BANCO_QUESTOES.md](docs/BANCO_QUESTOES.md)). |
| `npm run fetch:legislacoes` | Baixa e limpa as legislações oficiais do Planalto/DOU para `public/data/legislacoes/`. |

---

## Publicação no GitHub Pages

O repositório já está configurado com:
- `vite.config.js` usando `base: '/estudos-anpd/'` em produção;
- workflow automático em `.github/workflows/deploy.yml`.

Após enviar o código para a branch `main` no GitHub:
1. Abra o repositório `micheleguims/estudos-anpd` → **Settings** → **Pages**.
2. Em **Source**, selecione **GitHub Actions**.
3. Aguarde o workflow **Deploy to GitHub Pages** concluir — o app ficará acessível em `https://micheleguims.github.io/estudos-anpd/`.
