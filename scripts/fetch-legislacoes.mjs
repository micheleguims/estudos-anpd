import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RAW_DIR = path.join(ROOT, 'Arquivos', 'Legislações');
const OUT_DIR = path.join(ROOT, 'public', 'data', 'legislacoes');
const OUT_MANIFEST = path.join(ROOT, 'public', 'data', 'legislacoes-manifest.json');

const NORMAS = [
  // Proteção de Dados, Ambiente Digital e ANPD
  {
    id: 'lgpd',
    eixo: 'Proteção de Dados e Ambiente Digital',
    titulo: 'Lei nº 13.709/2018 — LGPD',
    subtitulo: 'Lei Geral de Proteção de Dados Pessoais',
    disciplinas: ['protecao-dados'],
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm',
    artigosDestaque: [],
  },
  {
    id: 'eca-digital',
    eixo: 'Proteção de Dados e Ambiente Digital',
    titulo: 'Lei nº 15.211/2025 — ECA Digital',
    subtitulo: 'Proteção de crianças e adolescentes em ambientes digitais',
    disciplinas: ['protecao-dados'],
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm',
    artigosDestaque: [],
  },
  {
    id: 'dec-12880',
    eixo: 'Proteção de Dados e Ambiente Digital',
    titulo: 'Decreto nº 12.880/2026',
    subtitulo: 'Regulamenta a Lei nº 15.211/2025 (ECA Digital)',
    disciplinas: ['protecao-dados'],
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d12880.htm',
    artigosDestaque: [],
  },
  {
    id: 'mci',
    eixo: 'Proteção de Dados e Ambiente Digital',
    titulo: 'Lei nº 12.965/2014 — Marco Civil da Internet',
    subtitulo: 'Princípios, garantias, direitos e deveres para o uso da Internet no Brasil',
    disciplinas: ['protecao-dados'],
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm',
    artigosDestaque: [],
  },
  {
    id: 'dec-12975',
    eixo: 'Proteção de Dados e Ambiente Digital',
    titulo: 'Decreto nº 12.975/2026',
    subtitulo: 'Regulamentação complementar / plataformas digitais (Marco Civil)',
    disciplinas: ['protecao-dados'],
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d12975.htm',
    artigosDestaque: [],
  },
  {
    id: 'dec-12976',
    eixo: 'Proteção de Dados e Ambiente Digital',
    titulo: 'Decreto nº 12.976/2026',
    subtitulo: 'Regulamentação complementar / obrigações digitais (Marco Civil)',
    disciplinas: ['protecao-dados'],
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d12976.htm',
    artigosDestaque: [],
  },
  {
    id: 'res-anpd-18',
    eixo: 'Proteção de Dados e Ambiente Digital',
    titulo: 'Resolução CD/ANPD nº 18/2024',
    subtitulo: 'Regulamento sobre a atuação do encarregado (DPO)',
    disciplinas: ['protecao-dados'],
    url: 'https://www.in.gov.br/en/web/dou/-/resolucao-cd/anpd-n-18-de-16-de-julho-de-2024-572632074',
    fallbackUrl: 'https://www.gov.br/anpd/pt-br/documentos-e-publicacoes/regulamentacoes-da-anpd',
    artigosDestaque: [],
  },
  {
    id: 'res-anpd-36',
    eixo: 'Proteção de Dados e Ambiente Digital',
    titulo: 'Resolução CD/ANPD nº 36/2026',
    subtitulo: 'Regimento Interno da ANPD (vigência a partir de 02/01/2027)',
    disciplinas: ['protecao-dados'],
    url: 'https://www.gov.br/anpd/pt-br/documentos-e-publicacoes/regulamentacoes-da-anpd',
    manualOnly: true,
    observacao:
      'Resolução recém-publicada em dezembro/2026. Acesse o link oficial da ANPD / DOU para copiar o texto integral ou cole diretamente na aba "Importar texto".',
    artigosDestaque: [],
  },

  // Regulação & Agências Reguladoras
  {
    id: 'lei-13848',
    eixo: 'Regulação e Agências Reguladoras',
    titulo: 'Lei nº 13.848/2019 — Lei das Agências Reguladoras',
    subtitulo: 'Gestão, organização, processo decisório e controle social',
    disciplinas: ['nocoes-regulacao', 'regulacao'],
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2019/lei/l13848.htm',
    artigosDestaque: [],
  },
  {
    id: 'dec-10411',
    eixo: 'Regulação e Agências Reguladoras',
    titulo: 'Decreto nº 10.411/2020 — AIR e ARR',
    subtitulo: 'Regulamenta a Análise de Impacto Regulatório e a Avaliação de Resultado Regulatório',
    disciplinas: ['regulacao', 'nocoes-regulacao'],
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/decreto/d10411.htm',
    artigosDestaque: [],
  },
  {
    id: 'lindb',
    eixo: 'Regulação e Agências Reguladoras',
    titulo: 'Decreto-Lei nº 4.657/1942 — LINDB',
    subtitulo: 'Lei de Introdução às normas do Direito Brasileiro (foco: arts. 20 a 30)',
    disciplinas: ['nocoes-regulacao'],
    url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del4657compilado.htm',
    artigosDestaque: ['20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30'],
  },
  {
    id: 'lei-13874',
    eixo: 'Regulação e Agências Reguladoras',
    titulo: 'Lei nº 13.874/2019 — Liberdade Econômica',
    subtitulo: 'Declaração de Direitos de Liberdade Econômica',
    disciplinas: ['nocoes-regulacao'],
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2019/lei/l13874.htm',
    artigosDestaque: [],
  },
  {
    id: 'lei-9986',
    eixo: 'Regulação e Agências Reguladoras',
    titulo: 'Lei nº 9.986/2000 — Recursos Humanos das Agências',
    subtitulo: 'Investidura, mandatos não coincidentes, vedações e quarentena de dirigentes',
    disciplinas: ['direito-adm', 'nocoes-regulacao'],
    url: 'https://www.planalto.gov.br/ccivil_03/leis/l9986.htm',
    artigosDestaque: [],
  },

  // Direito Administrativo, Ética & Transparência
  {
    id: 'dec-1171',
    eixo: 'Direito Administrativo, Ética e Transparência',
    titulo: 'Decreto nº 1.171/1994 — Código de Ética',
    subtitulo: 'Código de Ética Profissional do Servidor Público Civil Federal',
    disciplinas: ['etica'],
    url: 'https://www.planalto.gov.br/ccivil_03/decreto/d1171.htm',
    artigosDestaque: [],
  },
  {
    id: 'lei-8112',
    eixo: 'Direito Administrativo, Ética e Transparência',
    titulo: 'Lei nº 8.112/1990 — Regime Jurídico Único',
    subtitulo: 'Servidores públicos civis da União, autarquias e fundações públicas federais',
    disciplinas: ['etica', 'direito-adm'],
    url: 'https://www.planalto.gov.br/ccivil_03/leis/l8112cons.htm',
    artigosDestaque: ['116', '117', '118', '119', '120', '121', '122', '127'],
  },
  {
    id: 'lei-12813',
    eixo: 'Direito Administrativo, Ética e Transparência',
    titulo: 'Lei nº 12.813/2013 — Conflito de Interesses',
    subtitulo: 'Conflito de interesses no Poder Executivo federal (foco: arts. 3º–5º, 8º e 10)',
    disciplinas: ['etica'],
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/lei/l12813.htm',
    artigosDestaque: ['3', '4', '5', '8', '10'],
  },
  {
    id: 'lei-9784',
    eixo: 'Direito Administrativo, Ética e Transparência',
    titulo: 'Lei nº 9.784/1999 — Processo Administrativo Federal',
    subtitulo: 'Normas básicas do processo administrativo (impedimento/suspeição: arts. 18 a 21)',
    disciplinas: ['direito-adm', 'etica'],
    url: 'https://www.planalto.gov.br/ccivil_03/leis/l9784.htm',
    artigosDestaque: ['18', '19', '20', '21'],
  },
  {
    id: 'lei-8429',
    eixo: 'Direito Administrativo, Ética e Transparência',
    titulo: 'Lei nº 8.429/1992 — Improbidade Administrativa',
    subtitulo: 'Sanções aplicáveis em virtude da prática de atos de improbidade administrativa',
    disciplinas: ['direito-adm'],
    url: 'https://www.planalto.gov.br/ccivil_03/leis/l8429.htm',
    artigosDestaque: [],
  },
  {
    id: 'lai',
    eixo: 'Direito Administrativo, Ética e Transparência',
    titulo: 'Lei nº 12.527/2011 — LAI',
    subtitulo: 'Lei de Acesso à Informação',
    disciplinas: ['direito-adm'],
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm',
    artigosDestaque: [],
  },
  {
    id: 'dec-7724',
    eixo: 'Direito Administrativo, Ética e Transparência',
    titulo: 'Decreto nº 7.724/2012',
    subtitulo: 'Regulamenta a Lei de Acesso à Informação (LAI)',
    disciplinas: ['direito-adm'],
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/decreto/d7724.htm',
    artigosDestaque: [],
  },
  {
    id: 'dec-7845',
    eixo: 'Direito Administrativo, Ética e Transparência',
    titulo: 'Decreto nº 7.845/2012',
    subtitulo: 'Procedimentos para credenciamento de segurança e tratamento de informação classificada',
    disciplinas: ['direito-adm'],
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/decreto/d7845.htm',
    artigosDestaque: [],
  },
];

function decodeHtmlBuffer(buf, contentType = '') {
  const ct = contentType.toLowerCase();
  const sampleAscii = buf.subarray(0, Math.min(buf.length, 4096)).toString('latin1');
  const metaMatch = /charset=["']?([a-zA-Z0-9_-]+)/i.exec(sampleAscii);
  const declared = (metaMatch ? metaMatch[1] : '').toLowerCase();

  let encoding = 'windows-1252';
  if (ct.includes('utf-8') || declared.includes('utf-8') || declared === 'utf8') {
    encoding = 'utf-8';
  }
  const decoded = new TextDecoder(encoding).decode(buf);
  // Sanity check: if utf-8 produced replacement chars, retry with windows-1252
  if (encoding === 'utf-8' && (decoded.match(/\uFFFD/g) || []).length > 3) {
    return new TextDecoder('windows-1252').decode(buf);
  }
  return decoded;
}

function decodeEntities(str) {
  const map = {
    '&nbsp;': ' ',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&apos;': "'",
    '&#39;': "'",
    '&ordm;': 'º',
    '&ordf;': 'ª',
    '&sect;': '§',
    '&ndash;': '–',
    '&mdash;': '—',
    '&ldquo;': '“',
    '&rdquo;': '”',
    '&lsquo;': '‘',
    '&rsquo;': '’',
    '&hellip;': '…',
    '&ccedil;': 'ç',
    '&Ccedil;': 'Ç',
    '&atilde;': 'ã',
    '&Atilde;': 'Ã',
    '&otilde;': 'õ',
    '&Otilde;': 'Õ',
    '&aacute;': 'á',
    '&Aacute;': 'Á',
    '&eacute;': 'é',
    '&Eacute;': 'É',
    '&iacute;': 'í',
    '&Iacute;': 'Í',
    '&oacute;': 'ó',
    '&Oacute;': 'Ó',
    '&uacute;': 'ú',
    '&Uacute;': 'Ú',
    '&acirc;': 'â',
    '&Acirc;': 'Â',
    '&ecirc;': 'ê',
    '&Ecirc;': 'Ê',
    '&ocirc;': 'ô',
    '&Ocirc;': 'Ô',
    '&agrave;': 'à',
    '&Agrave;': 'À',
    '&uuml;': 'ü',
  };
  return str
    .replace(/&#(\d+);/g, (_, c) => String.fromCodePoint(Number(c)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, c) => String.fromCodePoint(parseInt(c, 16)))
    .replace(/&[a-zA-Z]+;/g, (m) => map[m] ?? m);
}

function parseLawHtml(html, isDou = false) {
  let body = html;

  // For DOU pages, try to narrow to the main norm container
  if (isDou) {
    const douMatch = /<div[^>]+class="[^"]*texto-dou[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/i.exec(html);
    if (douMatch) body = douMatch[1];
  } else {
    const bodyMatch = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(html);
    if (bodyMatch) body = bodyMatch[1];
  }

  // Remove scripts, styles, comments, and repealed/struck text!
  body = body
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<strike[\s\S]*?<\/strike>/gi, '')
    .replace(/<s(\s[^>]*)?>[\s\S]*?<\/s>/gi, '')
    .replace(/<del[\s\S]*?<\/del>/gi, '');

  // Also strip text inside spans with text-decoration: line-through (Planalto sometimes uses inline CSS)
  body = body.replace(/<span[^>]*text-decoration\s*:\s*line-through[^>]*>[\s\S]*?<\/span>/gi, '');

  // Convert block tags to newlines, collapse inner whitespace/newlines within paragraphs
  const rawHtmlBlocks = body
    .replace(/<\/?(p|div|li|tr|h[1-6]|table|blockquote)[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');

  const text = decodeEntities(rawHtmlBlocks);

  // Merge broken lines inside the same HTML block (e.g. "Art.\r\n\t20. Nas esferas..." -> "Art. 20. Nas esferas...")
  const rawLines = text
    .split(/\n{2,}/)
    .map((block) => block.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  // Skip Planalto masthead banner before the law title (case-sensitive Art. or uppercase headings)
  const startIdx = rawLines.findIndex(
    (l) =>
      (/^(?:LEI|DECRETO|DECRETO-LEI|RESOLU[ÇC][ÃA]O|MEDIDA PROVIS[ÓO]RIA)\s+(?:N[ºo°]|\d)/i.test(l) ||
        /^Art\.\s*1[ºo°.]?\b/.test(l)) &&
      !/Presid[êe]ncia da Rep[úu]blica/i.test(l),
  );
  const lines = startIdx > 0 ? rawLines.slice(startIdx) : rawLines;

  // Structure into paragraphs tagged with tipo + artigo number
  const paragrafos = [];
  let artigoAtual = null;

  for (const l of lines) {
    // Filter noise lines from Planalto/DOU
    if (/^(?:Este texto n[ãa]o substitui o publicado|Presid[êe]ncia da Rep[úu]blica|Subchefia para Assuntos|Secretaria-Geral|Casa Civil|Voltar|Topo|Imprimir|Download|Navega[çc][ãa]o|\*|\.\.\.)$/i.test(l)) {
      continue;
    }
    if (l.length < 2) continue;

    // Detect article start (case-sensitive to avoid matching inline "art. 74"): "Art. 1º", "Art. 20.", "Art. 5º-A"
    const artMatch = /^Art\.\s*(\d+(?:-[A-Z])?)[ºo°.]?/.exec(l);
    if (artMatch) {
      artigoAtual = artMatch[1];
      paragrafos.push({ tipo: 'artigo', artigo: artigoAtual, texto: l });
      continue;
    }

    // Detect structural headings
    if (/^(?:T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O|LIVRO|ANEXO|DISPOSI[ÇC][ÕO]ES|DAS REGRAS|DOS DEVERES|DAS VEDA[ÇC][ÕO]ES|DA COMISS[ÃA]O)/i.test(l) && l.length < 130) {
      paragrafos.push({ tipo: 'titulo', artigo: null, texto: l });
      continue;
    }

    // Detect paragraphs / incisos / alíneas
    if (/^(?:§\s*\d+|Par[áa]grafo\s+[úu]nico)/i.test(l)) {
      paragrafos.push({ tipo: 'paragrafo', artigo: artigoAtual, texto: l });
    } else if (/^(?:[IVXLCDM]+)\s*[–—-]/i.test(l)) {
      paragrafos.push({ tipo: 'inciso', artigo: artigoAtual, texto: l });
    } else if (/^[a-z]\)\s+/.test(l)) {
      paragrafos.push({ tipo: 'alinea', artigo: artigoAtual, texto: l });
    } else {
      paragrafos.push({ tipo: 'texto', artigo: artigoAtual, texto: l });
    }
  }

  return paragrafos;
}

async function main() {
  await fs.mkdir(RAW_DIR, { recursive: true });
  await fs.mkdir(OUT_DIR, { recursive: true });

  const manifestNormas = [];

  for (const norma of NORMAS) {
    process.stdout.write(`Baixando ${norma.id} (${norma.titulo})... `);
    if (norma.manualOnly) {
      console.log('manual (link oficial)');
      manifestNormas.push({
        ...norma,
        offlineDisponivel: false,
        status: 'manual',
        totalParagrafos: 0,
        totalArtigos: 0,
      });
      continue;
    }

    try {
      const rawPath = path.join(RAW_DIR, `${norma.id}.html`);
      let buf;
      let contentType = '';
      try {
        buf = await fs.readFile(rawPath);
      } catch {
        const res = await fetch(norma.url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'pt-BR,pt;q=0.9',
          },
          signal: AbortSignal.timeout(20000),
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        buf = Buffer.from(await res.arrayBuffer());
        contentType = res.headers.get('content-type') || '';
        await fs.writeFile(rawPath, buf);
      }

      const html = decodeHtmlBuffer(buf, contentType);
      const isDou = norma.url.includes('in.gov.br');
      const paragrafos = parseLawHtml(html, isDou);

      const artigosUnicos = [...new Set(paragrafos.map((p) => p.artigo).filter(Boolean))];

      // Detect suspiciously empty or anti-bot pages
      if (paragrafos.length < 5 || (isDou && artigosUnicos.length === 0)) {
        throw new Error(`Conteúdo insuficiente extraído (${paragrafos.length} parágrafos, ${artigosUnicos.length} artigos)`);
      }

      const outObj = {
        id: norma.id,
        titulo: norma.titulo,
        subtitulo: norma.subtitulo,
        eixo: norma.eixo,
        disciplinas: norma.disciplinas,
        url: norma.url,
        artigosDestaque: norma.artigosDestaque,
        atualizadoEm: new Date().toISOString(),
        totalParagrafos: paragrafos.length,
        totalArtigos: artigosUnicos.length,
        artigosDisponiveis: artigosUnicos,
        paragrafos,
      };

      await fs.writeFile(path.join(OUT_DIR, `${norma.id}.json`), JSON.stringify(outObj, null, 2), 'utf-8');
      console.log(`OK (${paragrafos.length} parágrafos, ${artigosUnicos.length} artigos)`);

      manifestNormas.push({
        ...norma,
        offlineDisponivel: true,
        status: 'ok',
        totalParagrafos: paragrafos.length,
        totalArtigos: artigosUnicos.length,
        atualizadoEm: outObj.atualizadoEm,
      });
    } catch (err) {
      console.log(`INDISPONÍVEL (${err.message})`);
      manifestNormas.push({
        ...norma,
        offlineDisponivel: false,
        status: 'erro',
        erro: err.message,
        totalParagrafos: 0,
        totalArtigos: 0,
      });
    }
  }

  const manifest = {
    atualizadoEm: new Date().toISOString(),
    totalNormas: manifestNormas.length,
    totalOffline: manifestNormas.filter((n) => n.offlineDisponivel).length,
    totalManuais: manifestNormas.filter((n) => !n.offlineDisponivel).length,
    normas: manifestNormas,
  };

  await fs.writeFile(OUT_MANIFEST, JSON.stringify(manifest, null, 2), 'utf-8');
  console.log(`\nConcluído: ${manifest.totalOffline}/${manifest.totalNormas} legislações disponíveis offline.`);
}

main().catch((err) => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
