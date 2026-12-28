import fs from 'node:fs/promises';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

/**
 * Normaliza texto extraído de PDFs do Cebraspe preservando acentuação, quebras de código e hifenização natural.
 */
function cleanText(text, preserveNewlines = false) {
  let out = text
    .replace(/\u00a0/g, ' ')
    .replace(/([a-záéíóúâêôãõç])-\s+([a-záéíóúâêôãõç])/gi, '$1$2');

  if (preserveNewlines) {
    return out
      .split('\n')
      .map((l) => l.replace(/[ \t]+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim())
      .filter(Boolean)
      .join('\n')
      .trim();
  }

  return out
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

/**
 * Detecta se uma linha é claramente código/SQL/JSON para não ser confundida com título de seção
 * e para preservar quebras de linha no enunciado.
 */
function isCodeLine(text) {
  const t = text.trim();
  if (!t) return false;
  if (/^(?:SELECT|FROM|WHERE|AND|OR|EXISTS|NOT EXISTS|GROUP BY|ORDER BY|HAVING|UNION|INNER JOIN|LEFT JOIN|RIGHT JOIN|FULL JOIN|CROSS JOIN|JOIN|ON|INSERT INTO|UPDATE|DELETE FROM|CREATE TABLE|ALTER TABLE|DROP TABLE|VALUES|LIMIT|CASE|WHEN|THEN|ELSE|END|WITH|SET|INTO|AS)\b/.test(t)) {
    return true;
  }
  if (/^(?:def |class |import |from |return |print\(|for |while |if |elif |else:|try:|except|lambda |#|>>>)/.test(t)) {
    return true;
  }
  if (/^[{}[\]();,]+$/.test(t)) return true;
  if (/[{}[\]]/.test(t) && /[:",]/.test(t)) return true;
  return false;
}

/**
 * Lê todas as páginas de um PDF e devolve linhas com metadados geométricos
 * ({ text, page, col, y, dy, isNewParagraph }) em duas colunas (layout padrão Cebraspe).
 */
export async function extractTwoColumnLinesWithMeta(pdfPath) {
  const data = new Uint8Array(await fs.readFile(pdfPath));
  const loadingTask = getDocument({
    data,
    verbosity: 0,
    useSystemFonts: true,
    isEvalSupported: false,
  });
  const doc = await loadingTask.promise;
  const allLines = [];

  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const viewport = page.getViewport({ scale: 1 });
    const pageWidth = viewport.width;
    const pageHeight = viewport.height;
    // Cebraspe A4 (595pt) two-column gutter sits between x=292 and x=303 -> center at ~0.50 (297.5pt)
    const midX = pageWidth * 0.5;

    const tc = await page.getTextContent();
    const rawItems = [];

    for (const item of tc.items) {
      if (!item.str) continue;
      const s = item.str.trim();
      if (!s) continue;
      const x = item.transform[4];
      const y = item.transform[5];
      const w = item.width || 0;

      // Filter typical headers/footers on Cebraspe exam booklets
      if (y > pageHeight * 0.935 || y < pageHeight * 0.045) continue;
      if (/^Espa[çc]o livre$/i.test(s)) continue;
      if (/^CEBRASPE\s*[|–-]/i.test(s)) continue;
      if (/^Caderno de provas/i.test(s)) continue;

      rawItems.push({ str: item.str, s, x, y, w });
    }

    const left = rawItems.filter((it) => it.x < midX && it.w <= pageWidth * 0.58);
    const right = rawItems.filter((it) => it.x >= midX && it.w <= pageWidth * 0.58);
    const fullWidth = rawItems.filter((it) => it.w > pageWidth * 0.58);

    const isSingleColumn = right.length < 8;

    const buildColumnLines = (items, colName) => {
      if (!items.length) return [];
      items.sort((a, b) => {
        if (Math.abs(a.y - b.y) > 3.0) return b.y - a.y;
        return a.x - b.x;
      });
      const rows = [];
      for (const it of items) {
        const lastRow = rows[rows.length - 1];
        if (lastRow && Math.abs(lastRow.y - it.y) <= 3.0) {
          lastRow.items.push(it);
        } else {
          rows.push({ y: it.y, items: [it] });
        }
      }

      const result = [];
      for (const row of rows) {
        row.items.sort((a, b) => a.x - b.x);
        let line = '';
        let prevEnd = null;
        for (const it of row.items) {
          if (prevEnd !== null) {
            const gap = it.x - prevEnd;
            if (gap > 1.5 && !line.endsWith(' ') && !it.str.startsWith(' ')) {
              line += ' ';
            }
          }
          line += it.str;
          prevEnd = it.x + (it.w || it.str.length * 4);
        }
        const cleaned = line.replace(/\s+/g, ' ').trim();
        if (!cleaned || /^Espa[çc]o livre$/i.test(cleaned) || /^\d{1,2}$/.test(cleaned)) {
          continue;
        }
        const prevY = result.length > 0 ? result[result.length - 1].y : null;
        const dy = prevY !== null ? Number((prevY - row.y).toFixed(2)) : 0;
        result.push({
          text: cleaned,
          page: p,
          col: colName,
          y: Number(row.y.toFixed(2)),
          dy,
        });
      }
      return result;
    };

    if (isSingleColumn) {
      allLines.push(...buildColumnLines(rawItems, 'S'));
    } else {
      if (fullWidth.length) {
        allLines.push(...buildColumnLines(fullWidth, 'F'));
      }
      allLines.push(...buildColumnLines(left, 'L'));
      allLines.push(...buildColumnLines(right, 'R'));
    }
  }

  // Compute median positive line spacing across the booklet to reliably detect paragraph breaks
  const normalDys = allLines
    .map((l) => l.dy)
    .filter((d) => d >= 6 && d <= 28)
    .sort((a, b) => a - b);
  const medianDy = normalDys.length > 0 ? normalDys[Math.floor(normalDys.length / 2)] : 12;

  for (let i = 0; i < allLines.length; i++) {
    const cur = allLines[i];
    const prev = i > 0 ? allLines[i - 1] : null;
    const colChanged = prev ? prev.col !== cur.col : true;
    const pageChanged = prev ? prev.page !== cur.page : true;
    cur.isNewParagraph = !prev || pageChanged || colChanged || cur.dy > medianDy * 1.32;
    cur.colChanged = colChanged;
    cur.pageChanged = pageChanged;
  }

  return { lines: allLines, medianDy };
}

export async function extractTwoColumnLines(pdfPath) {
  const { lines } = await extractTwoColumnLinesWithMeta(pdfPath);
  return lines.map((l) => l.text);
}

/**
 * Lê um PDF de gabarito oficial definitivo do Cebraspe (GAB_DEFINITIVO_*.PDF)
 * e retorna um mapa { [numeroItem]: 'C' | 'E' | 'X' }.
 */
export async function parseGabaritoPdf(pdfPath) {
  const data = new Uint8Array(await fs.readFile(pdfPath));
  const loadingTask = getDocument({
    data,
    verbosity: 0,
    useSystemFonts: true,
    isEvalSupported: false,
  });
  const doc = await loadingTask.promise;
  const gabarito = {};

  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    const items = tc.items
      .filter((it) => it.str && it.str.trim())
      .map((it) => ({
        s: it.str.trim(),
        x: it.transform[4],
        y: it.transform[5],
      }));

    items.sort((a, b) => (Math.abs(a.y - b.y) > 4 ? b.y - a.y : a.x - b.x));
    const rows = [];
    for (const it of items) {
      const last = rows[rows.length - 1];
      if (last && Math.abs(last.y - it.y) <= 4) {
        last.items.push(it);
      } else {
        rows.push({ y: it.y, items: [it] });
      }
    }

    for (let i = 0; i < rows.length - 1; i++) {
      const row = rows[i].items.sort((a, b) => a.x - b.x);
      const next = rows[i + 1].items.sort((a, b) => a.x - b.x);

      const nums = row.filter((it) => /^\d{1,3}$/.test(it.s));
      const vals = next.filter((it) => /^[CEXcex*#]$/.test(it.s));

      if (nums.length >= 5 && vals.length >= 5) {
        for (const n of nums) {
          let best = null;
          let bestDist = Infinity;
          for (const v of vals) {
            const dist = Math.abs(v.x - n.x);
            if (dist < bestDist) {
              bestDist = dist;
              best = v;
            }
          }
          if (best && bestDist < 18) {
            const num = Number(n.s);
            const rawVal = best.s.toUpperCase();
            gabarito[num] = rawVal === 'C' || rawVal === 'E' ? rawVal : 'X';
          }
        }
      }
    }
  }

  return gabarito;
}

/**
 * Classifica o texto de uma questão / cabeçalho em uma das 10 disciplinas do Cargo 1 ANPD
 * e indica aderência ('alta' | 'media' | 'outra_area') com rigor ao edital.
 */
export function classifyQuestion({ blocoProva, secaoAtual, textoAssociado, enunciado, orgao, cargo }) {
  const sec = (secaoAtual || '').toUpperCase();
  const enunLower = (enunciado || '').toLowerCase();
  const full = `${secaoAtual || ''} ${textoAssociado || ''} ${enunciado || ''}`.toLowerCase();

  // Explicit foreign language / non-ANPD basic subjects (NEVER misclassify SQL/Python code as English!)
  const hasCodeOrSql = /\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|INSERT INTO|UPDATE|DELETE FROM|CREATE TABLE)\b/i.test(enunciado) || isCodeLine(enunciado);
  const englishHits = !hasCodeOrSql ? (enunciado.match(/\b(the|and|that|with|from|which|are|is|was|for|of|to|their|more)\b/gi) || []).length : 0;
  if (/L[ÍI]NGUA INGLESA|INGL[ÊE]S|ENGLISH/.test(sec) || englishHits >= 4) {
    return { disciplinaId: 'portugues', aderenciaAnpd: 'outra_area', motivoFora: 'Língua Inglesa (não exigida no Cargo 1)' };
  }
  if (/RACIOC[ÍI]NIO L[ÓO]GICO|MATEM[ÁA]TICA FINANCEIRA|ATUALIDADES|REALIDADE BRASILEIRA/.test(sec)) {
    return { disciplinaId: 'estatistica-prog', aderenciaAnpd: 'outra_area', motivoFora: 'Disciplina não constante no edital ANPD Cargo 1' };
  }
  if (/NO[ÇC][ÕO]ES DE INFORM[ÁA]TICA/.test(sec) && /word|excel|windows|correio eletr|navegador|powerpoint/i.test(full)) {
    return { disciplinaId: 'ciencia-dados', aderenciaAnpd: 'outra_area', motivoFora: 'Informática básica' };
  }

  // Only check formula glyphs in `enunciado` or matching context; skip English misclassifications
  // Portuguese FIRST only when the enunciado clearly tests grammar/reading (never steal "agência reguladora" or "atos gerais"!)
  const isRegOrAdmEnunciado = /ag[êe]ncia reguladora|ag[êe]ncias reguladoras|regulamentar|regulatório|regulat[óo]ria|autarquia|ato administrativo|processo administrativo|administra[çc][ãa]o p[úu]blica|lgpd|13\.?709|8\.?112|9\.?784|13\.?848|10\.?411/i.test(
    enunLower,
  );
  if (
    /L[ÍI]NGUA PORTUGUESA|PORTUGU[ÊE]S/.test(sec) ||
    (blocoProva === 'basicos' &&
      !isRegOrAdmEnunciado &&
      /(v[íi]rgula|ponto[- ]final|travess[ãa]o|dois[- ]pontos|crase|pronom[ea]|sujeito|predicado|ora[çc][ãa]o|per[íi]odo|par[áa]grafo|voc[áa]bulo|substitui[çc][ãa]o de|reescrita|concord[âa]ncia|reg[êe]ncia|coes[ãa]o|coer[êe]ncia|sentido original|corre[çc][ãa]o gramatical|depreende-se|infere-se|conclui-se da leitura|entende-se do texto|no texto|segundo o texto|de acordo com o texto|o autor do texto|tipologia textual|g[êe]nero textual|tempo verbal|modo verbal|voz passiva|forma verbal|reda[çc][ãa]o oficial|expediente oficial|of[íi]cio)/i.test(
        enunLower,
      ))
  ) {
    return { disciplinaId: 'portugues', aderenciaAnpd: 'alta' };
  }

  // Ethics
  if (
    /[ÉE]TICA|CONDUTA|INTEGRIDADE|CONFLITO DE INTERESSES/.test(sec) ||
    /decreto\s*(n\.?[ºo°]?\s*)?1\.?171|lei\s*(n\.?[ºo°]?\s*)?12\.?813|conflito de interesses|impedimento e suspei|c[óo]digo de [ée]tica|comiss[ãa]o de [ée]tica|deveres do servidor|probidade|decoro|dignidade.*fun[çc][ãa]o p[úu]blica|infração [ée]tica/i.test(
      enunLower + ' ' + sec,
    )
  ) {
    return { disciplinaId: 'etica', aderenciaAnpd: 'alta' };
  }

  // LGPD / Data Protection / Marco Civil
  if (
    /PROTE[ÇC][ÃA]O DE DADOS|LGPD|PRIVACIDADE/.test(sec) ||
    /lgpd|13\.?709|anpd|dado pessoal sens[íi]vel|dados pessoais sens[íi]veis|encarregado pelo tratamento|controlador|operador|titular dos dados|anonimiza|pseudonimiza|marco civil|12\.?965|privacidade|incidente de seguran[çc]a.*dados|transfer[êe]ncia internacional de dados/i.test(
      full,
    )
  ) {
    return { disciplinaId: 'protecao-dados', aderenciaAnpd: 'alta' };
  }

  // Corporate finance / capital markets / strict macroeconomics & national accounts -> OUTRA ÁREA (check early!)
  const isFinanceOrStrictMacro =
    /\bcapm\b|\bapt\b|curva de rendimentos|estrutura a termo|t[íi]tulos de d[íi]vida|portf[óo]lio|diversifica[çc][ãa]o.*risco|risco sistem[áa]tico|\bwacc\b|\bvpl\b|\bduration\b|deb[êe]nture|derivativo|black-scholes|ross,\s*westerfield|administra[çc][ãa]o financeira|retorno esperado de um investimento|arbitragem.*ativo|modelo de precifica[çc][ãa]o de ativos/i.test(
      full,
    ) ||
    /produto interno bruto|\bpib\b|produto nacional bruto|\bpnb\b|renda nacional|contas nacionais|impostos indiretos.*transfer[êe]ncias|balan[çc]o de pagamentos|modelo keynesiano|demanda agregada|oferta agregada|is-lm|curva de phillips|pol[íi]tica monet[áa]ria|\bselic\b|\bcopom\b|taxa de c[âa]mbio|c[âa]mbio flutuante|infla[çc][ãa]o|base monet[áa]ria|cons[óo]rcio|sistema financeiro nacional|basileia|open market|dep[óo]sito compuls[óo]rio|mercado de capitais|desemprego estrutural|hiato do produto|d[íi]vida p[úu]blica/i.test(
      full,
    );

  // Explicit Finance / Strict Macro exclusion (before generic Economics/Regulation matches)
  if (isFinanceOrStrictMacro) {
    return {
      disciplinaId: 'economia',
      aderenciaAnpd: 'outra_area',
      motivoFora: 'Finanças Corporativas / Macroeconomia / Contas Nacionais (fora do foco do Cargo 1)',
    };
  }

  // Regulation / Agencies
  if (
    /REGULA[ÇC][ÃA]O|AG[ÊE]NCIAS REGULADORAS|IMPACTO REGULAT/.test(sec) ||
    /13\.?848|10\.?411|an[áa]lise de impacto regulat|\bair\b|avalia[çc][ãa]o de resultado regulat|\barr\b|agenda regulat|regula[çc][ãa]o responsiva|sandbox regulat|teoria da captura|assimetria de informa|agente[- ]principal|9\.?986|13\.?874|liberdade econ[ôo]mica|governan[çc]a regulat|ag[êe]ncias? reguladoras?|estado regulador|desregula[çc][ãa]o/i.test(
      enunLower + ' ' + sec,
    )
  ) {
    if (
      /lei\s*(n\.?[ºo°]?\s*)?9\.?472|\blgt\b|espectro de radiofrequ|outorga de servi[çc]o de telecom|\bstfc\b|\bscm\b|\bsmp\b|pgmc|oferta de refer[êe]ncia|anatel/i.test(full) &&
      !/13\.?848|10\.?411|lgpd|13\.?709|governan[çc]a regulat|regula[çc][ãa]o responsiva|falha de mercado|externalidade/i.test(full)
    ) {
      return { disciplinaId: 'regulacao', aderenciaAnpd: 'outra_area', motivoFora: 'Legislação setorial específica de Telecomunicações/Anatel' };
    }
    return { disciplinaId: blocoProva === 'basicos' ? 'nocoes-regulacao' : 'regulacao', aderenciaAnpd: 'alta' };
  }

  // Administrative Law
  if (
    /DIREITO ADMINISTRATIVO|LEGISLA[ÇC][ÃA]O APLICADA|ADMINISTRA[ÇC][ÃA]O P[ÚU]BLICA/.test(sec) ||
    /ato administrativo|8\.?112|9\.?784|8\.?429|improbidade|12\.?527|\blai\b|acesso [àa] informa|7\.?724|7\.?845|lindb|4\.?657|poder de pol[íi]cia|desconcentra[çc][ãa]o|descentraliza[çc][ãa]o|autarquia|convalida[çc][ãa]o|revoga[çc][ãa]o|anula[çc][ãa]o|avoca[çc][ãa]o|delega[çc][ãa]o|administra[çc][ãa]o indireta|processo administrativo|decad[êe]ncia administrativa/i.test(
      full,
    )
  ) {
    return { disciplinaId: 'direito-adm', aderenciaAnpd: 'alta' };
  }

  // Micro & Public Sector Economics (explicitly aligned with Cargo 1!)
  if (
    /MICROECONOMIA|ECONOMIA DO SETOR P[ÚU]BLICO|TEORIA DO CONSUMIDOR|TEORIA DA FIRMA/.test(sec) ||
    /microeconomia|bens? de giffen|efeito renda|efeito substitui|utilidade marginal|curva de indiferen|elasticidade|curva de demanda|curva de oferta|excedente do consumidor|excedente do produtor|monop[óo]lio|oligop[óo]lio|concorr[êe]ncia perfeita|concorr[êe]ncia imperfeita|bertrand|cournot|stackelberg|externalidade|bem p[úu]blico|bens p[úu]blicos|bem comum|falha de mercado|falhas de mercado|custo marginal|custo de oportunidade|efici[êe]ncia de pareto|efici[êe]ncia alocativa|efici[êe]ncia produtiva|sele[çc][ãa]o adversa|risco moral|perigo moral|assimetria de informa|fun[çc][ãa]o alocativa|fun[çc][ãa]o distributiva|fun[çc][ãa]o estabilizadora|fronteira de possibilidades|curva de possibilidades|bens inferiores|bens normais|equil[íi]brio de nash|teoria dos jogos|discrimina[çc][ãa]o de pre[çc]os/i.test(
      full,
    )
  ) {
    return { disciplinaId: 'economia', aderenciaAnpd: 'alta' };
  }

  // Machine Learning & AI
  if (
    /APRENDIZADO DE M[ÁA]QUINA|INTELIG[ÊE]NCIA ARTIFICIAL|MACHINE LEARNING|DEEP LEARNING/.test(sec) ||
    /aprendizado de m[áa]quina|machine learning|supervisionado|n[ãa]o supervisionado|regress[ãa]o log[íi]stica|random forest|xgboost|gradient boosting|naive bayes|\bsvm\b|k-means|\bpca\b|sobreajuste|overfitting|underfitting|subajuste|vi[ée]s e vari[âa]ncia|valida[çc][ãa]o cruzada|cross-validation|vazamento de dados|data leakage|precis[ãa]o|revoca[çc][ãa]o|recall|sensibilidade|especificidade|f1-score|\broc\b|\bauc\b|matriz de confus[ãa]o|rede neural|redes neurais|perceptron|backpropagation|retropropaga|\bcnn\b|\brnn\b|\blstm\b|transformer|embedding|\bllm\b|\bnlp\b|bag of words|\bbow\b|tf-idf|processamento de linguagem natural|alucina[çc][ãa]o|\brag\b|prompt|hiperpar[âa]metro|regulariza[çc][ãa]o|lasso|ridge|ensemble|shap|lime|explicabilidade|interpretabilidade|redu[çc][ãa]o de dimensionalidade|aprendizagem por refor[çc]o|deep learning|mlops/i.test(
      full,
    )
  ) {
    return { disciplinaId: 'ml-ia', aderenciaAnpd: 'alta' };
  }

  // Statistics, Python & Analysis
  if (
    /ESTAT[ÍI]STICA|PROBABILIDADE|INFER[ÊE]NCIA|PYTHON/.test(sec) ||
    /desvio[- ]padr[ãa]o|vari[âa]ncia|covari[âa]ncia|mediana|quartil|percentil|distribui[çc][ãa]o normal|distribui[çc][ãa]o exponencial|fun[çc][ãa]o de densidade|vari[áa]vel aleat[óo]ria|poisson|binomial|bernoulli|teorema de bayes|probabilidade condicional|teste de hip[óo]tese|p-valor|valor-p|intervalo de confian[çc]a|\banova\b|correla[çc][ãa]o de pearson|spearman|regress[ãa]o linear|m[íi]nimos quadrados|amostragem|outlier|python|pandas|numpy|dicion[áa]rio|tupla|list comprehension|lambda|dataframe|try\/except|moda de|dados em painel|heterocedasticidade|multicolinearidade/i.test(
      full,
    )
  ) {
    return { disciplinaId: 'estatistica-prog', aderenciaAnpd: 'alta' };
  }

  // Data Science, SQL, BI, Big Data, Data Engineering
  if (
    /CI[ÊE]NCIA DE DADOS|BANCO DE DADOS|BUSINESS INTELLIGENCE|BIG DATA|ENGENHARIA DE DADOS|GOVERNAN[ÇC]A DE DADOS/.test(sec) ||
    /\bsql\b|select |join |group by|order by|chave prim[áa]ria|chave estrangeira|normaliza[çc][ãa]o|data warehouse|data lake|data mart|data mesh|\betl\b|\belt\b|\bolap\b|\boltp\b|star schema|snowflake|esquema estrela|modelagem dimensional|crisp-dm|big data|hadoop|spark|kafka|nosql|mongodb|governan[çc]a de dados|qualidade de dados|metadado|dados abertos|power bi|tableau|dashboard|minera[çc][ãa]o de dados|data mining|regras de associa|apriori|clusteriza|geoprocessamento|banco de dados relacional|\bbdr\b/i.test(
      full,
    )
  ) {
    return { disciplinaId: 'ciencia-dados', aderenciaAnpd: 'alta' };
  }

  // Telecom specific
  if (/telecomunica|\blgt\b|9\.?472|radiofrequ|anatel|\bstfc\b|\bsmp\b|\bscm\b|banda larga|interconex[ãa]o|unbundling|pgmc|oferta de refer[êe]ncia/i.test(full) && orgao === 'ANATEL') {
    return { disciplinaId: 'regulacao', aderenciaAnpd: 'outra_area', motivoFora: 'Setorial de Telecomunicações (Anatel)' };
  }

  // Constitutional / Financial / Budget / Software Eng / Security
  if (/direito constitucional|repartição de competências|controle de constitucionalidade/i.test(full)) {
    return { disciplinaId: 'direito-adm', aderenciaAnpd: 'media' };
  }
  if (/java|spring|angular|react|docker|kubernetes|scrum|kanban|itil|cobit|pmbok|devsecops|ci\/cd|\bgit\b|rest api|microsservi|backlog|faas|testes de software|engenharia de requisitos|iso\/iec 27000/i.test(full)) {
    return { disciplinaId: 'ciencia-dados', aderenciaAnpd: 'outra_area', motivoFora: 'Engenharia de Software / Infraestrutura TI (fora do foco de Dados/Regulação)' };
  }
  if (/seguran[çc]a da informa|criptografia|firewall|iso\s*2700|ransomware|phishing|malware|autentica[çc][ãa]o multifator|zero trust|9\.?637/i.test(full)) {
    return { disciplinaId: 'protecao-dados', aderenciaAnpd: 'media' };
  }
  if (/or[çc]amento p[úu]blico|\bppa\b|\bldo\b|\bloa\b|\blrf\b|contabilidade|econometria.*s[ée]rie temporal|raiz unit[áa]ria/i.test(full)) {
    return { disciplinaId: 'economia', aderenciaAnpd: 'outra_area', motivoFora: 'AFO / Contabilidade Pública / Econometria avançada (fora do Cargo 1)' };
  }

  // Strict fallbacks — avoid leaking unrelated BCB/SERPRO items into 'media'
  if (blocoProva === 'basicos') {
    if (/no[çc][õo]es de direito/i.test(sec)) return { disciplinaId: 'direito-adm', aderenciaAnpd: 'media' };
    return { disciplinaId: 'direito-adm', aderenciaAnpd: 'outra_area', motivoFora: 'Disciplina básica não mapeada diretamente ao Cargo 1' };
  }

  if (/Ciências de Dados/i.test(cargo || '')) {
    return { disciplinaId: 'ciencia-dados', aderenciaAnpd: 'media' };
  }
  return { disciplinaId: /Economia/i.test(cargo || '') ? 'economia' : 'ciencia-dados', aderenciaAnpd: 'outra_area', motivoFora: 'Tópico específico do órgão de origem fora do Cargo 1' };
}

/**
 * Agrupa linhas com metadados em parágrafos respeitando espaçamento vertical (`dy`),
 * troca de coluna/página e linhas de código (SQL/Python/JSON).
 */
function isTransitionPrompt(text) {
  return (
    /^Texto\s+[A-Z0-9]{1,6}\b/i.test(text) ||
    /julgue\s+os?\s+(?:pr[óo]ximos?\s+|seguintes?\s+|subsequentes?\s+|subsecutivos?\s+)?it(?:em|ens)/i.test(text)
  );
}

/**
 * Extrai itens numerados (C/E) de um caderno de prova do Cebraspe, associando texto-base,
 * página do PDF, flags de fórmula/mídia visual e gabarito definitivo.
 */
export async function parseProvaCebraspe({
  provaPdfPath,
  gabaritoPdfPath,
  slug,
  orgao,
  ano,
  cargo,
  bloco,
  itemMin = 1,
  itemMax = 120,
}) {
  const { lines: rawMetaLines } = await extractTwoColumnLinesWithMeta(provaPdfPath);
  const gabaritoMap = gabaritoPdfPath ? await parseGabaritoPdf(gabaritoPdfPath) : {};

  // Locate actual start of exam items (after cover instructions)
  let startIdx = 0;
  for (let i = 0; i < rawMetaLines.length; i++) {
    const l = rawMetaLines[i].text;
    if (/^(?:--\s*)?CONHECIMENTOS B[ÁA]SICOS(?:\s*--)?$/i.test(l) || /^(?:--\s*)?CONHECIMENTOS ESPEC[ÍI]FICOS(?:\s*--)?$/i.test(l) || /^L[ÍI]NGUA PORTUGUESA$/i.test(l)) {
      startIdx = i;
      break;
    }
  }
  if (startIdx === 0) {
    const idx = rawMetaLines.findIndex((m) => /^Texto\s+[A-Z0-9]|Julgue os (?:pr[óo]ximos )?itens/i.test(m.text));
    if (idx !== -1) startIdx = idx;
  }

  // Expand glued inline items (e.g. "zero. 27 P(X=1)=0,2. 28 X segue...") preserving page/paragraph meta
  const lines = [];
  for (const meta of rawMetaLines.slice(startIdx)) {
    const parts = meta.text.split(/(?<=[.?!;])\s+(?=\d{1,3}\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇᡐ-᡿䙦])/);
    for (let k = 0; k < parts.length; k++) {
      const t = parts[k].trim();
      if (!t) continue;
      lines.push({ ...meta, text: t, isNewParagraph: k === 0 ? meta.isNewParagraph : true });
    }
  }

  const items = [];
  let secaoAtual = '';
  let contextParagraphs = []; // paragraphs waiting before the next numbered item
  let activeContext = ''; // context currently attached to the group of items

  let currentItem = null; // { numero, paginaPdf, secao, textoAssociado, paragraphs: [ { lines: [], isCode: bool } ] }
  let pendingParagraphsAfterItem = []; // paragraphs appearing after currentItem finished (could be code continuation OR next item's context!)
  let lastNum = itemMin - 1;

  // STRICT uppercase-only section header check (never matches lowercase continuations or SQL/code!)
  const isSectionHeader = (lineText) => {
    const t = lineText.trim();
    if (!t || t.length > 90) return false;
    if (/^[0-9]/.test(t)) return false;
    if (/[.;?!,=<>(){}"']$/.test(t) || /[=<>(){}]/.test(t)) return false;
    if (isCodeLine(t)) return false;
    // Must be wrapped with "-- ... --" OR strictly uppercase with >= 4 letters
    const cleanMarker = t.replace(/^--+\s*|\s*--+$/g, '').trim();
    if (!cleanMarker) return false;
    const isWrappedDash = /^--+\s+.+\s+--+$/.test(t);
    const hasLetters = /[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{4,}/.test(cleanMarker);
    const isAllCaps = cleanMarker === cleanMarker.toUpperCase() && !/[a-záéíóúâêôãõç]/.test(cleanMarker);
    if (!isAllCaps || !hasLetters) return false;
    if (/^(?:TEXTO\b|C\s+E\b|ITEM\b|ATEN[ÇC][ÃA]O|OBSERVA[ÇC][ÃA]O|EXEMPLO|BLOCO\b|TABELA\b|FIGURA\b|GR[ÁA]FICO\b|QUADRO\b|PROVA OBJETIVA|I\b|II\b|III\b|IV\b|V\b)/.test(cleanMarker)) {
      return false;
    }
    if (isWrappedDash) return true;
    return /^(?:CONHECIMENTOS |L[ÍI]NGUA |FUNDAMENTOS |[ÉE]TICA|NO[ÇC][ÕO]ES |DIREITO |REGULA[ÇC][ÃA]O|ECONOMIA|MICROECONOMIA|MACROECONOMIA|ESTAT[ÍI]STICA|PROBABILIDADE|APRENDIZADO|INTELIG[ÊE]NCIA|CI[ÊE]NCIA |BANCO DE DADOS|ENGENHARIA|SEGURAN[ÇC]A|GOVERNAN[ÇC]A|RACIOC[ÍI]NIO|ATUALIDADES|SISTEMA FINANCEIRO|FINAN[ÇC]AS|TECNOLOGIA|PROGRAMA[ÇC][ÃA]O|MODELAGEM|BUSINESS INTELLIGENCE|BIG DATA|DESENVOLVIMENTO|REDES|GEST[ÃA]O|ADMINISTRA[ÇC][ÃA]O|POL[ÍI]TICA)/.test(
      cleanMarker,
    );
  };

  const renderParagraphs = (paras) => {
    const chunks = [];
    for (const p of paras) {
      const joined = p.isCode ? p.lines.join('\n') : p.lines.join(' ');
      if (joined.trim()) chunks.push(joined.trim());
    }
    return chunks.join('\n');
  };

  const pushLineToParagraphs = (paras, text, forceNewPara, isCode) => {
    if (paras.length === 0 || forceNewPara || (isCode !== paras[paras.length - 1].isCode && (isCode || paras[paras.length - 1].isCode))) {
      paras.push({ lines: [text], isCode });
    } else {
      paras[paras.length - 1].lines.push(text);
    }
  };

  const itemEndsSentence = (item) => {
    if (!item || item.paragraphs.length === 0) return false;
    const lastPara = item.paragraphs[item.paragraphs.length - 1];
    const lastLine = (lastPara.lines[lastPara.lines.length - 1] || '').trim();
    return /[.?!;”"')\]]$/.test(lastLine);
  };

  const flushItem = (discardPendingAsNextContext = false) => {
    if (!currentItem) return;

    if (pendingParagraphsAfterItem.length > 0) {
      if (discardPendingAsNextContext) {
        const nextCtxText = pendingParagraphsAfterItem.map((p) => p.lines.join(' ')).join(' ').trim();
        if (nextCtxText) {
          contextParagraphs = [...pendingParagraphsAfterItem];
        }
      } else {
        currentItem.paragraphs.push(...pendingParagraphsAfterItem);
      }
      pendingParagraphsAfterItem = [];
    }

    const hasCode = currentItem.paragraphs.some((p) => p.isCode);
    const enunciado = cleanText(renderParagraphs(currentItem.paragraphs), hasCode);
    if (enunciado.length >= 10) {
      const gab = gabaritoMap[currentItem.numero] || null;
      const cls = classifyQuestion({
        blocoProva: bloco,
        secaoAtual: currentItem.secao,
        textoAssociado: currentItem.textoAssociado,
        enunciado,
        orgao,
        cargo,
      });
      const combined = `${currentItem.textoAssociado || ''} ${enunciado}`;
      const temFormulaPdf = /[\u1800-\u18AF\u4600-\u47FF\uE000-\uF8FF]/.test(combined);
      const dependeMidiaPdf =
        /\b(?:figura|gr[áa]fico|imagem|diagrama|esquema|quadro|fluxograma|ilustra[çc][ãa]o)\b|\btabela\s+(?:a seguir|abaixo|acima|precedente|apresentada|mostrada)|\bmapa\s+precedente\b/i.test(
          combined,
        );

      items.push({
        id: `${slug}-${bloco}-${String(currentItem.numero).padStart(3, '0')}`,
        provaId: `${slug}-${bloco}`,
        orgao,
        ano: Number(ano),
        cargo,
        blocoProva: bloco,
        numeroItem: currentItem.numero,
        paginaPdf: currentItem.paginaPdf,
        secaoOriginal: currentItem.secao || null,
        disciplinaId: cls.disciplinaId,
        aderenciaAnpd: cls.aderenciaAnpd,
        motivoFora: cls.motivoFora || null,
        temFormulaPdf,
        dependeMidiaPdf,
        textoAssociado: currentItem.textoAssociado ? cleanText(currentItem.textoAssociado) : null,
        enunciado,
        gabarito: gab,
      });
    }
    currentItem = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const meta = lines[i];
    const line = meta.text;

    if (/^OBSERVA[ÇC][ÃA]O|^BLOCO [I1V]+$|^PROVA OBJETIVA|^Aplica[çc][ãa]o:/i.test(line)) continue;
    if (/^\d{3}_[A-Z0-9_]+$/.test(line)) continue;
    // Skip cover instruction leftovers mentioning marking "C" / "E" on answer sheet
    if (/c[óo]digo C, caso julgue|folha de respostas/i.test(line)) continue;

    if (/^PROVA DISCURSIVA|^PROVA DE CONHECIMENTOS APLICADOS|^FOLHA DE RASCUNHO|^TEXTO DEFINITIVO/i.test(line)) {
      flushItem(false);
      break;
    }

    // Check strict section header (only if not in the middle of an open sentence or code block)
    const canBeHeader = !currentItem || (itemEndsSentence(currentItem) && !isCodeLine(line));
    if (canBeHeader && isSectionHeader(line)) {
      flushItem(false);
      const cleanHdr = line.replace(/^--+\s*|\s*--+$/g, '').trim();
      if (!/^CONHECIMENTOS (B[ÁA]SICOS|ESPEC[ÍI]FICOS)$/i.test(cleanHdr)) {
        secaoAtual = cleanHdr;
      }
      // Always reset context at a new section boundary (prevents leaking "variáveis aleatórias X e Y" etc.)
      contextParagraphs = [];
      activeContext = '';
      continue;
    }

    // Check new numbered item
    const itemMatch = /^(\d{1,3})\s+(.+)$/.exec(line);
    if (itemMatch) {
      const n = Number(itemMatch[1]);
      const rest = itemMatch[2].trim();
      const inRange = n >= itemMin && n <= itemMax;
      const isNext = n > lastNum && n <= lastNum + 12;
      const looksLikeItemStart =
        /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ“"‘'0-9(ᡀ-᡿䙀-䙿]/.test(rest) &&
        !/^de\s+(?:janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)/i.test(rest) &&
        !/^\d{4}\b/.test(rest);
      const isStandaloneContinuation = /^(?:em\s+rela|a\s+partir|com\s+base|no\s+caso|ao\s+analisar|o\s+uso|a\s+lei|na\s+situa)/i.test(rest);

      if (inRange && isNext && (looksLikeItemStart || isStandaloneContinuation)) {
        if (currentItem) {
          // If pending paragraphs contained a transition prompt (or were clearly a new context block), move them to the next item's context!
          const pendingText = pendingParagraphsAfterItem.map((p) => p.lines.join(' ')).join(' ');
          const pendingIsNextCtx =
            pendingParagraphsAfterItem.length > 0 &&
            (isTransitionPrompt(pendingText) ||
              (!pendingParagraphsAfterItem.some((p) => p.isCode) &&
                pendingParagraphsAfterItem.length >= 2 &&
                !itemEndsSentence(currentItem) === false));
          flushItem(pendingIsNextCtx);
        }

        if (contextParagraphs.length > 0) {
          // Replace activeContext cleanly with the new context block
          activeContext = contextParagraphs.map((p) => (p.isCode ? p.lines.join('\n') : p.lines.join(' '))).join('\n\n').trim();
          contextParagraphs = [];
        }

        lastNum = n;
        const codeStart = isCodeLine(rest);
        currentItem = {
          numero: n,
          paginaPdf: meta.page,
          secao: secaoAtual,
          textoAssociado: activeContext,
          paragraphs: [{ lines: [rest], isCode: codeStart }],
        };
        pendingParagraphsAfterItem = [];
        continue;
      }
    }

    const lineIsCode = isCodeLine(line);

    if (!currentItem) {
      // Capture EVERY paragraph between section header / end of previous block and the next numbered item!
      pushLineToParagraphs(contextParagraphs, line, meta.isNewParagraph, lineIsCode);
      continue;
    }

    // We are inside an item. Decide whether this line is still part of currentItem or belongs to pending next-item context.
    if (pendingParagraphsAfterItem.length > 0) {
      pushLineToParagraphs(pendingParagraphsAfterItem, line, meta.isNewParagraph, lineIsCode);
      continue;
    }

    // Explicit start of next context block: either after sentence end + new paragraph,
    // OR on a column/page break starting a brand-new context prompt (even if previous item ended in a math fraction!)
    const nextLineText = i + 1 < lines.length ? lines[i + 1].text : '';
    const startsNewCtxOnBreak =
      (meta.colChanged || meta.pageChanged || meta.isNewParagraph) &&
      !lineIsCode &&
      (isTransitionPrompt(line) || (/^(?:Acerca|A respeito|Com rela[çc][ãa]o|Considerando|Tendo em vista|Texto\s+[A-Z0-9])/i.test(line) && isTransitionPrompt(nextLineText)));

    if ((itemEndsSentence(currentItem) && meta.isNewParagraph && !lineIsCode) || startsNewCtxOnBreak) {
      pushLineToParagraphs(pendingParagraphsAfterItem, line, true, false);
      continue;
    }

    // Immediate transition prompt even without large dy
    if (itemEndsSentence(currentItem) && isTransitionPrompt(line) && !lineIsCode) {
      pushLineToParagraphs(pendingParagraphsAfterItem, line, true, false);
      continue;
    }

    // Otherwise keep appending to currentItem (including multi-line SQL/Python/JSON blocks!)
    pushLineToParagraphs(currentItem.paragraphs, line, meta.isNewParagraph, lineIsCode);
  }

  flushItem(false);

  const comGabarito = items.filter((it) => it.gabarito !== null).length;
  const anuladas = items.filter((it) => it.gabarito === 'X').length;
  const comMidia = items.filter((it) => it.dependeMidiaPdf).length;

  return {
    items,
    gabaritoTotal: Object.keys(gabaritoMap).length,
    comGabarito,
    anuladas,
    comMidia,
  };
}
