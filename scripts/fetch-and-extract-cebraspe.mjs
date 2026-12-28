import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseProvaCebraspe } from './lib/cebraspeParser.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PROVAS_DIR = path.join(ROOT, 'Arquivos', 'Provas');
const OUT_QUESTOES = path.join(ROOT, 'public', 'data', 'questoes-cebraspe.json');
const OUT_MANIFEST = path.join(ROOT, 'public', 'data', 'provas-manifest.json');

const LOTES = [
  {
    slug: 'anatel_24_cb',
    eventoSlug: 'anatel_24',
    orgao: 'ANATEL',
    ano: 2024,
    cargo: 'Especialista em Regulação (Todos os Cargos)',
    bloco: 'basicos',
    itemMin: 1,
    itemMax: 50,
    provaFile: '961_ANATEL_CB1_01.PDF',
    gabFile: 'GAB_DEFINITIVO_961_ANATEL_CB1_01.PDF',
    paginaOficial: 'https://www.cebraspe.org.br/concursos/anatel_24',
  },
  {
    slug: 'anatel_24_dados',
    eventoSlug: 'anatel_24',
    orgao: 'ANATEL',
    ano: 2024,
    cargo: 'Especialista em Regulação – Ciências de Dados',
    bloco: 'especificos',
    itemMin: 51,
    itemMax: 120,
    provaFile: '961_ANATEL_002_01.PDF',
    gabFile: 'GAB_DEFINITIVO_961_ANATEL_002_01.PDF',
    paginaOficial: 'https://www.cebraspe.org.br/concursos/anatel_24',
  },
  {
    slug: 'anatel_24_econ',
    eventoSlug: 'anatel_24',
    orgao: 'ANATEL',
    ano: 2024,
    cargo: 'Especialista em Regulação – Economia',
    bloco: 'especificos',
    itemMin: 51,
    itemMax: 120,
    provaFile: '961_ANATEL_004_01.PDF',
    gabFile: 'GAB_DEFINITIVO_961_ANATEL_004_01.PDF',
    paginaOficial: 'https://www.cebraspe.org.br/concursos/anatel_24',
  },
  {
    slug: 'bcb_24_cb',
    eventoSlug: 'bcb_24',
    orgao: 'BCB',
    ano: 2024,
    cargo: 'Analista (Todos os Cargos)',
    bloco: 'basicos',
    itemMin: 1,
    itemMax: 50,
    provaFile: '959_BCB_CB1_01.PDF',
    gabFile: 'GAB_DEFINITIVO_959_BCB_CB1_01.PDF',
    paginaOficial: 'https://www.cebraspe.org.br/concursos/bcb_24',
  },
  {
    slug: 'bcb_24_econ',
    eventoSlug: 'bcb_24',
    orgao: 'BCB',
    ano: 2024,
    cargo: 'Analista – Economia e Finanças',
    bloco: 'especificos',
    itemMin: 51,
    itemMax: 120,
    provaFile: '959_BCB_001_01.PDF',
    gabFile: 'GAB_DEFINITIVO_959_BCB_001_01.PDF',
    paginaOficial: 'https://www.cebraspe.org.br/concursos/bcb_24',
  },
  {
    slug: 'bcb_24_ti',
    eventoSlug: 'bcb_24',
    orgao: 'BCB',
    ano: 2024,
    cargo: 'Analista – Tecnologia da Informação',
    bloco: 'especificos',
    itemMin: 51,
    itemMax: 120,
    provaFile: '959_BCB_002_01.PDF',
    gabFile: 'GAB_DEFINITIVO_959_BCB_002_01.PDF',
    paginaOficial: 'https://www.cebraspe.org.br/concursos/bcb_24',
  },
  {
    slug: 'serpro_23_cb',
    eventoSlug: 'serpro_23',
    orgao: 'SERPRO',
    ano: 2023,
    cargo: 'Analista – Tecnologia (Conhecimentos Básicos)',
    bloco: 'basicos',
    itemMin: 1,
    itemMax: 50,
    provaFile: '846_SERPRO_23_CB1_01.PDF',
    gabFile: 'GAB_DEFINITIVO_846_SERPRO_23_CB1_01.PDF',
    paginaOficial: 'https://www.cebraspe.org.br/concursos/serpro_23',
  },
  {
    slug: 'serpro_23_tec',
    eventoSlug: 'serpro_23',
    orgao: 'SERPRO',
    ano: 2023,
    cargo: 'Analista – Especialização: Tecnologia',
    bloco: 'especificos',
    itemMin: 51,
    itemMax: 120,
    provaFile: '846_SERPRO_23_001_01.PDF',
    gabFile: 'GAB_DEFINITIVO_846_SERPRO_23_001_01.PDF',
    paginaOficial: 'https://www.cebraspe.org.br/concursos/serpro_23',
  },
];

async function downloadFile(url, destPath) {
  try {
    await fs.access(destPath);
    return { skipped: true };
  } catch {
    // Download fresh
  }
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; EstudosANPD/1.0)',
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ao baixar ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await fs.writeFile(destPath, buf);
  return { skipped: false, bytes: buf.length };
}

async function main() {
  const allQuestions = [];
  const manifestProvas = [];

  for (const lote of LOTES) {
    const dir = path.join(PROVAS_DIR, lote.eventoSlug);
    const provaUrl = `https://cdn.cebraspe.org.br/concursos/${lote.eventoSlug}/arquivos/${lote.provaFile}`;
    const gabUrl = `https://cdn.cebraspe.org.br/concursos/${lote.eventoSlug}/arquivos/${lote.gabFile}`;
    const provaPath = path.join(dir, lote.provaFile);
    const gabPath = path.join(dir, lote.gabFile);

    console.log(`\nProcessando ${lote.orgao} ${lote.ano} — ${lote.cargo}...`);
    try {
      const pInfo = await downloadFile(provaUrl, provaPath);
      const gInfo = await downloadFile(gabUrl, gabPath);
      console.log(
        `  Downloads: prova (${pInfo.skipped ? 'cache' : `${pInfo.bytes} B`}) | gabarito (${gInfo.skipped ? 'cache' : `${gInfo.bytes} B`})`,
      );

      const result = await parseProvaCebraspe({
        provaPdfPath: provaPath,
        gabaritoPdfPath: gabPath,
        slug: lote.slug,
        orgao: lote.orgao,
        ano: lote.ano,
        cargo: lote.cargo,
        bloco: lote.bloco,
        itemMin: lote.itemMin,
        itemMax: lote.itemMax,
      });

      const esperado = lote.itemMax - lote.itemMin + 1;
      const alta = result.items.filter((q) => q.aderenciaAnpd === 'alta').length;
      const media = result.items.filter((q) => q.aderenciaAnpd === 'media').length;
      const outra = result.items.filter((q) => q.aderenciaAnpd === 'outra_area').length;

      console.log(
        `  Extraídos: ${result.items.length}/${esperado} itens | com gabarito: ${result.comGabarito} (gabarito PDF leu ${result.gabaritoTotal}) | anuladas: ${result.anuladas}`,
      );
      console.log(`  Aderência ANPD Cargo 1 -> alta: ${alta}, média: ${media}, outra área: ${outra}`);

      allQuestions.push(...result.items);
      manifestProvas.push({
        provaId: `${lote.slug}-${lote.bloco}`,
        slug: lote.slug,
        orgao: lote.orgao,
        ano: lote.ano,
        cargo: lote.cargo,
        bloco: lote.bloco,
        intervaloItens: `${lote.itemMin}–${lote.itemMax}`,
        totalExtraidos: result.items.length,
        esperado,
        comGabarito: result.comGabarito,
        anuladas: result.anuladas,
        aderenciaAlta: alta,
        aderenciaMedia: media,
        aderenciaOutraArea: outra,
        provaUrl,
        gabaritoUrl: gabUrl,
        paginaOficial: lote.paginaOficial,
        extraidoEm: new Date().toISOString(),
        status: 'ok',
      });
    } catch (err) {
      console.error(`  ERRO em ${lote.slug}:`, err.message);
      manifestProvas.push({
        provaId: `${lote.slug}-${lote.bloco}`,
        slug: lote.slug,
        orgao: lote.orgao,
        ano: lote.ano,
        cargo: lote.cargo,
        bloco: lote.bloco,
        provaUrl,
        gabaritoUrl: gabUrl,
        paginaOficial: lote.paginaOficial,
        status: 'erro',
        erro: err.message,
      });
    }
  }

  // Deduplicate by ID
  const byId = new Map();
  for (const q of allQuestions) {
    byId.set(q.id, q);
  }
  const uniqueQuestions = [...byId.values()];

  // Totals by discipline
  const porDisciplina = {};
  for (const q of uniqueQuestions) {
    if (!porDisciplina[q.disciplinaId]) {
      porDisciplina[q.disciplinaId] = { total: 0, alta: 0, media: 0, outra_area: 0, anuladas: 0 };
    }
    porDisciplina[q.disciplinaId].total += 1;
    porDisciplina[q.disciplinaId][q.aderenciaAnpd] += 1;
    if (q.gabarito === 'X') porDisciplina[q.disciplinaId].anuladas += 1;
  }

  const manifest = {
    atualizadoEm: new Date().toISOString(),
    banca: 'Cebraspe',
    origem: 'PDFs oficiais públicos (cdn.cebraspe.org.br) — zero questões inventadas',
    totalQuestoes: uniqueQuestions.length,
    totalAderentes: uniqueQuestions.filter((q) => q.aderenciaAnpd !== 'outra_area').length,
    totalAltaAderencia: uniqueQuestions.filter((q) => q.aderenciaAnpd === 'alta').length,
    totalComGabarito: uniqueQuestions.filter((q) => q.gabarito !== null).length,
    porDisciplina,
    provas: manifestProvas,
  };

  await fs.mkdir(path.dirname(OUT_QUESTOES), { recursive: true });
  await fs.writeFile(OUT_QUESTOES, JSON.stringify(uniqueQuestions, null, 2), 'utf-8');
  await fs.writeFile(OUT_MANIFEST, JSON.stringify(manifest, null, 2), 'utf-8');

  console.log('\n=== RESUMO FINAL DO BANCO ===');
  console.log(`Total de questões reais extraídas: ${manifest.totalQuestoes}`);
  console.log(`Com gabarito oficial: ${manifest.totalComGabarito}`);
  console.log(`Aderência alta/média (Cargo 1): ${manifest.totalAderentes} (alta: ${manifest.totalAltaAderencia})`);
  console.log('Por disciplina:', porDisciplina);
}

main().catch((err) => {
  console.error('Falha geral:', err);
  process.exit(1);
});
