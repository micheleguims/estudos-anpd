import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const EDITAL_PATH = path.join(ROOT, 'Arquivos', 'Editais', 'Ed_1_ANPD_26_abertura.html');
const OUT_PATH = path.join(ROOT, 'src', 'data', 'editalCargo1.json');

function decodeHtmlEntities(str) {
  const named = {
    '&nbsp;': ' ',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&apos;': "'",
    '&#39;': "'",
    '&ndash;': '–',
    '&mdash;': '—',
    '&ordm;': 'º',
    '&ordf;': 'ª',
    '&sect;': '§',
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
    '&ldquo;': '“',
    '&rdquo;': '”',
    '&lsquo;': '‘',
    '&rsquo;': '’',
    '&hellip;': '…',
    '&copy;': '©',
    '&reg;': '®',
    '&trade;': '™',
    '&times;': '×',
    '&minus;': '−',
  };
  return str
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&[a-zA-Z]+;/g, (m) => named[m] ?? m);
}

function htmlToLines(html) {
  let cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');

  // Keep inline spans/em/i/b inside the same paragraph to avoid artificial splits like "arts\n. 20" or "Perceptron"
  cleaned = cleaned
    .replace(/<\/?(p|div|li|tr|h[1-6]|br|table|tbody|thead|section|article|header|footer|ul|ol)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '');

  cleaned = decodeHtmlEntities(cleaned);

  return cleaned
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function normalizeSpacing(text) {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/([(\[])\s+/g, '$1')
    .replace(/\s+([)\]])/g, '$1')
    .replace(/\barts\s*\.\s*/gi, 'arts. ')
    .replace(/\bart\s*\.\s*/gi, 'art. ')
    .replace(/\bDataWarehouse\b/g, 'Data Warehouse')
    .replace(/\bDataMart\b/g, 'Data Mart')
    .replace(/\bDataLake\b/g, 'Data Lake')
    .replace(/\bDataMesh\b/g, 'Data Mesh')
    .replace(/(\d+)\s*\.\s*(\d+)/g, (m, a, b) => {
      // Preserve numbering like 2.8. and dates/laws like 13.709
      return `${a}.${b}`;
    })
    .replace(/(\d+)\.(\s+)(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ])/g, '$1. ')
    .replace(/\s*:\s*/g, ': ')
    .replace(/\s*;\s*/g, '; ')
    .replace(/\s*–\s*/g, ' – ')
    .trim();
}

/**
 * Splits a raw discipline syllabus block into hierarchical numbered topics:
 * e.g. "1 Compreensão... 4 Domínio... 4.1 Emprego... 4.2 Emprego..."
 */
function parseTopics(rawBody, disciplinaId) {
  const text = normalizeSpacing(rawBody);

  // Match topic markers like "1 ", "1.1 ", "1.2.1 " appearing at start or after whitespace/period/semicolon
  // Avoid matching law numbers (e.g. "13.709/2018", "1.171/1994", "16 de julho", "arts. 20 a 30")
  const tokenRegex = /(?:^|(?<=[.;:?!)\s]))((?:[1-9]|1[0-9]|2[0-9])(?:\.[1-9][0-9]?){0,2})\.?\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ“"a-z])/g;

  const candidates = [];
  let match;
  while ((match = tokenRegex.exec(text)) !== null) {
    const numStr = match[1];
    const startIdx = match.index;
    const afterNumIdx = startIdx + match[0].length;
    const before = text.slice(Math.max(0, startIdx - 18), startIdx);
    const after = text.slice(afterNumIdx, afterNumIdx + 32);

    // Exclude law/article/date/number references
    if (/\/(19|20)\d{2}/.test(text.slice(startIdx, afterNumIdx + 12))) continue;
    if (/(?:n[ºo°]\.?|arts?\.?|de|a|e|ou|itens?|inciso|par[áa]grafo|§|Resolução|Decreto|Lei|Portaria)\s*$/i.test(before)) continue;
    if (/^(?:a\s+\d|de\s+(?:janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)|\d)/i.test(after)) continue;

    const parts = numStr.split('.').map(Number);
    candidates.push({ numStr, parts, startIdx, afterNumIdx });
  }

  // Filter strictly valid monotonic hierarchy sequence
  const valid = [];
  let expectedMajor = 1;
  let lastSub = 0;

  for (const c of candidates) {
    if (c.parts.length === 1) {
      const n = c.parts[0];
      if (n === expectedMajor) {
        valid.push(c);
        expectedMajor = n + 1;
        lastSub = 0;
      } else if (n === expectedMajor + 1 && valid.length > 0) {
        // Fallback in case one number was missed in parsing
        valid.push(c);
        expectedMajor = n + 1;
        lastSub = 0;
      }
    } else if (c.parts.length === 2) {
      const [maj, sub] = c.parts;
      if (maj === expectedMajor - 1 && sub === lastSub + 1) {
        valid.push(c);
        lastSub = sub;
      }
    } else if (c.parts.length === 3) {
      const [maj] = c.parts;
      if (maj === expectedMajor - 1) {
        valid.push(c);
      }
    }
  }

  if (valid.length === 0) {
    return [
      {
        id: `${disciplinaId}-1`,
        numero: '1',
        titulo: text,
        subtopicos: [],
      },
    ];
  }

  const topicos = [];
  for (let i = 0; i < valid.length; i++) {
    const cur = valid[i];
    const nextStart = i + 1 < valid.length ? valid[i + 1].startIdx : text.length;
    let body = text.slice(cur.afterNumIdx, nextStart).trim();
    body = body.replace(/[;,\s]+$/, '').trim();

    if (cur.parts.length === 1) {
      topicos.push({
        id: `${disciplinaId}-${cur.numStr}`,
        numero: cur.numStr,
        titulo: body,
        subtopicos: [],
      });
    } else if (topicos.length > 0) {
      const parent = topicos[topicos.length - 1];
      parent.subtopicos.push({
        id: `${disciplinaId}-${cur.numStr.replace(/\./g, '-')}`,
        numero: cur.numStr,
        titulo: body,
      });
    }
  }

  return topicos;
}

const DISCIPLINA_META = [
  {
    id: 'portugues',
    bloco: 'basicos',
    nome: 'Língua Portuguesa',
    nomeCurto: 'Português',
    pattern: /LÍNGUA PORTUGUESA\s*:/i,
    cor: '#2563eb',
    pesoSugerido: 3,
    legislacoes: [],
  },
  {
    id: 'etica',
    bloco: 'basicos',
    nome: 'Ética Pública e Responsabilidade Profissional',
    nomeCurto: 'Ética Pública',
    pattern: /ÉTICA PÚBLICA E RESPONSABILIDADE PROFISSIONAL\s*:/i,
    cor: '#0d9488',
    pesoSugerido: 1,
    legislacoes: ['dec-1171', 'lei-8112', 'lei-12813', 'lei-9784'],
  },
  {
    id: 'nocoes-regulacao',
    bloco: 'basicos',
    nome: 'Noções de Regulação e Agências Reguladoras',
    nomeCurto: 'Noções de Regulação',
    pattern: /NOÇÕES DE REGULAÇÃO E AGÊNCIAS REGULADORAS\s*:/i,
    cor: '#7c3aed',
    pesoSugerido: 2,
    legislacoes: ['lei-13848', 'lindb', 'lei-13874'],
  },
  {
    id: 'direito-adm',
    bloco: 'basicos',
    nome: 'Noções de Direito Administrativo',
    nomeCurto: 'Dir. Administrativo',
    pattern: /NOÇÕES DE DIREITO ADMINISTRATIVO\s*:/i,
    cor: '#b45309',
    pesoSugerido: 2,
    legislacoes: ['lei-8112', 'lei-8429', 'lei-9784', 'lai', 'dec-7724', 'dec-7845', 'lei-9986'],
  },
  {
    id: 'protecao-dados',
    bloco: 'basicos',
    nome: 'Noções de Proteção de Dados Pessoais, Proteção de Crianças e Adolescentes no Ambiente Digital e Obrigações das Plataformas Digitais',
    nomeCurto: 'LGPD, ECA Digital e MCI',
    pattern: /NOÇÕES DE PROTEÇÃO DE DADOS PESSOAIS,\s*PROTEÇÃO DE CRIANÇAS E ADOLESCENTES NO AMBIENTE DIGITAL E OBRIGAÇÕES DAS PLATAFORMAS DIGITAIS\s*:/i,
    cor: '#059669',
    pesoSugerido: 4,
    legislacoes: ['lgpd', 'res-anpd-18', 'eca-digital', 'dec-12880', 'mci', 'dec-12975', 'dec-12976', 'res-anpd-36'],
  },
  {
    id: 'estatistica-prog',
    bloco: 'especificos',
    nome: 'Estatística, Programação e Análise de Dados',
    nomeCurto: 'Estatística e Python',
    pattern: /ESTATÍSTICA,\s*PROGRAMAÇÃO E ANÁLISE DE DADOS\s*:/i,
    cor: '#0284c7',
    pesoSugerido: 4,
    legislacoes: [],
  },
  {
    id: 'ml-ia',
    bloco: 'especificos',
    nome: 'Aprendizado de Máquina e Inteligência Artificial',
    nomeCurto: 'ML e IA',
    pattern: /APRENDIZADO DE MÁQUINA E INTELIGÊNCIA ARTIFICIAL\s*:/i,
    cor: '#4f46e5',
    pesoSugerido: 4,
    legislacoes: [],
  },
  {
    id: 'ciencia-dados',
    bloco: 'especificos',
    nome: 'Ciência de Dados',
    nomeCurto: 'Ciência de Dados',
    pattern: /CIÊNCIA DE DADOS\s*:/i,
    cor: '#0891b2',
    pesoSugerido: 4,
    legislacoes: [],
  },
  {
    id: 'economia',
    bloco: 'especificos',
    nome: 'Economia',
    nomeCurto: 'Economia',
    pattern: /ECONOMIA\s*:/i,
    cor: '#c2410c',
    pesoSugerido: 2,
    legislacoes: [],
  },
  {
    id: 'regulacao',
    bloco: 'especificos',
    nome: 'Regulação',
    nomeCurto: 'Regulação (Espec.)',
    pattern: /REGULAÇÃO\s*:/i,
    cor: '#9333ea',
    pesoSugerido: 3,
    legislacoes: ['dec-10411', 'lei-13848'],
  },
];

async function main() {
  const html = await fs.readFile(EDITAL_PATH, 'utf-8');
  const lines = htmlToLines(html);

  const startIdx = lines.findIndex((l) => /^17\s+DOS OBJETOS DE AVALIAÇÃO/i.test(l));
  if (startIdx === -1) {
    throw new Error('Não foi possível localizar o item 17 no edital.');
  }
  const endIdx = lines.findIndex((l, idx) => idx > startIdx + 5 && /^CARGO\s+2\s*:/i.test(l));
  if (endIdx === -1) {
    throw new Error('Não foi possível localizar o início do CARGO 2 para delimitar o CARGO 1.');
  }

  let sectionText = lines.slice(startIdx, endIdx).join(' ');
  // Normalize broken header fragments like "1 7 .2.2" -> "17.2.2" and "D E PROTEÇÃO" -> "DE PROTEÇÃO"
  sectionText = sectionText
    .replace(/1\s*7\s*\.\s*2\s*\.\s*2/g, '17.2.2')
    .replace(/1\s*7\s*\.\s*2\s*\.\s*3/g, '17.2.3')
    .replace(/D\s+E\s+PROTEÇÃO/g, 'DE PROTEÇÃO')
    .replace(/\s+/g, ' ')
    .trim();

  // Split at 17.2.2 and 17.2.3
  const basicosStart = sectionText.indexOf('17.2.2 CONHECIMENTOS BÁSICOS');
  const espStart = sectionText.indexOf('17.2.3 CONHECIMENTOS ESPECÍFICOS');
  if (basicosStart === -1 || espStart === -1) {
    throw new Error('Não foi possível localizar 17.2.2 ou 17.2.3 no texto do edital.');
  }

  const basicosRaw = sectionText
    .slice(basicosStart, espStart)
    .replace(/^17\.2\.2 CONHECIMENTOS BÁSICOS\s+PARA TODOS OS CARGOS\s*/i, '');
  const espRaw = sectionText
    .slice(espStart)
    .replace(/^17\.2\.3 CONHECIMENTOS ESPECÍFICOS\s+CARGO 1:[^:]*:\s*DADOS E REGULAÇÃO\s*/i, '');

  function extractBlockDisciplines(rawText, bloco) {
    const metas = DISCIPLINA_META.filter((d) => d.bloco === bloco);
    const positions = [];
    let cursor = 0;

    for (const meta of metas) {
      const slice = rawText.slice(cursor);
      const m = meta.pattern.exec(slice);
      if (!m) {
        throw new Error(`Cabeçalho não encontrado para disciplina: ${meta.nome}`);
      }
      const absStart = cursor + m.index;
      const contentStart = absStart + m[0].length;
      positions.push({ meta, absStart, contentStart });
      cursor = contentStart;
    }

    return positions.map((pos, idx) => {
      const contentEnd = idx + 1 < positions.length ? positions[idx + 1].absStart : rawText.length;
      const rawBody = rawText.slice(pos.contentStart, contentEnd).trim();
      const topicos = parseTopics(rawBody, pos.meta.id);
      return {
        id: pos.meta.id,
        bloco: pos.meta.bloco,
        nome: pos.meta.nome,
        nomeCurto: pos.meta.nomeCurto,
        cor: pos.meta.cor,
        pesoSugerido: pos.meta.pesoSugerido,
        legislacoes: pos.meta.legislacoes,
        textoOriginal: normalizeSpacing(rawBody),
        topicos,
      };
    });
  }

  const basicos = extractBlockDisciplines(basicosRaw, 'basicos');
  const especificos = extractBlockDisciplines(espRaw, 'especificos');

  const editalData = {
    concurso: {
      orgao: 'ANPD — Agência Nacional de Proteção de Dados',
      edital: 'Edital nº 1 – ANPD, de 18 de dezembro de 2026',
      publicacao: '2026-12-21',
      banca: 'Cebraspe',
      cargo: 'Cargo 1: Especialista em Regulação de Proteção de Dados – Formação: Dados e Regulação',
      vagasImediatas: 10,
      vagasTotaisConcurso: 50,
      requisito: 'Diploma de conclusão de curso de nível superior em qualquer área de formação',
      cronograma: {
        inscricaoInicio: '2026-12-28',
        inscricaoFim: '2027-01-25',
        dataProva: '2027-04-18',
      },
      provaObjetiva: {
        modelo: 'Certo / Errado (1 errada anula 1 certa; em branco = 0)',
        itensBasicos: 50,
        itensEspecificos: 70,
        totalItens: 120,
        minimoBasicos: 10,
        minimoEspecificos: 21,
        minimoTotal: 36,
      },
      provaDiscursiva: {
        redacaoBasicos: '1 redação de até 20 linhas (Conhecimentos Básicos)',
        situacaoEspecificos: '1 situação-problema de até 20 linhas (Conhecimentos Específicos — Cargo 1)',
      },
      demaisEtapas: ['Avaliação de títulos', 'Curso de Formação em Brasília/DF'],
      pdfOficialUrl:
        'https://cdn.cebraspe.org.br/concursos/anpd_26/arquivos/377D9A2E4AD60C674546E6DD5AA50A1989AFE4FCADDB7868CEB38F4B39233F02.pdf',
      extraidoEm: new Date().toISOString(),
    },
    habilidades:
      'Os itens das provas poderão avaliar habilidades que vão além do mero conhecimento memorizado, abrangendo compreensão, aplicação, análise, síntese e avaliação, com o intuito de valorizar a capacidade de raciocínio.',
    disciplinas: [...basicos, ...especificos],
  };

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await fs.writeFile(OUT_PATH, JSON.stringify(editalData, null, 2), 'utf-8');

  let totalTopicos = 0;
  let totalSubtopicos = 0;
  console.log('Edital extraído com sucesso ->', OUT_PATH);
  for (const d of editalData.disciplinas) {
    const subs = d.topicos.reduce((acc, t) => acc + t.subtopicos.length, 0);
    totalTopicos += d.topicos.length;
    totalSubtopicos += subs;
    console.log(`  [${d.bloco.toUpperCase()}] ${d.nomeCurto}: ${d.topicos.length} tópicos, ${subs} subtópicos`);
  }
  console.log(`Total: ${editalData.disciplinas.length} disciplinas | ${totalTopicos} tópicos | ${totalSubtopicos} subtópicos`);
}

main().catch((err) => {
  console.error('Erro ao extrair edital:', err);
  process.exit(1);
});
