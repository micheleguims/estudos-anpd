import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseProvaCebraspe } from './lib/cebraspeParser.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_QUESTOES = path.join(ROOT, 'public', 'data', 'questoes-cebraspe.json');
const OUT_MANIFEST = path.join(ROOT, 'public', 'data', 'provas-manifest.json');

function getArg(name) {
  const idx = process.argv.indexOf(`--${name}`);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : null;
}

async function main() {
  const provaPdfPath = getArg('prova');
  const gabaritoPdfPath = getArg('gabarito');
  const orgao = getArg('orgao');
  const ano = getArg('ano');
  const cargo = getArg('cargo');
  const bloco = getArg('bloco') || 'especificos';
  const itemMin = Number(getArg('min') || (bloco === 'basicos' ? 1 : 51));
  const itemMax = Number(getArg('max') || (bloco === 'basicos' ? 50 : 120));
  const paginaOficial = getArg('url') || '';

  if (!provaPdfPath || !gabaritoPdfPath || !orgao || !ano || !cargo) {
    console.log(`Uso:
  npm run import:prova -- \\
    --prova Arquivos/Provas/ana_24/957_ANA_CB1_01.PDF \\
    --gabarito Arquivos/Provas/ana_24/GAB_DEFINITIVO_957_ANA_CB1_01.PDF \\
    --orgao ANA --ano 2024 --cargo "Especialista em Regulação" \\
    --bloco basicos --min 1 --max 50`);
    process.exit(1);
  }

  const slug = `${orgao.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${ano}_${bloco}_${path
    .basename(provaPdfPath, path.extname(provaPdfPath))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')}`;

  console.log(`Importando ${orgao} ${ano} (${cargo} — ${bloco})...`);
  const result = await parseProvaCebraspe({
    provaPdfPath: path.resolve(ROOT, provaPdfPath),
    gabaritoPdfPath: path.resolve(ROOT, gabaritoPdfPath),
    slug,
    orgao,
    ano,
    cargo,
    bloco,
    itemMin,
    itemMax,
  });

  let existing = [];
  try {
    existing = JSON.parse(await fs.readFile(OUT_QUESTOES, 'utf-8'));
  } catch {
    existing = [];
  }

  const byId = new Map(existing.map((q) => [q.id, q]));
  let adicionadas = 0;
  for (const q of result.items) {
    if (!byId.has(q.id)) adicionadas += 1;
    byId.set(q.id, q);
  }
  const merged = [...byId.values()];

  let manifest = { provas: [] };
  try {
    manifest = JSON.parse(await fs.readFile(OUT_MANIFEST, 'utf-8'));
  } catch {
    manifest = { provas: [] };
  }

  const provaId = `${slug}-${bloco}`;
  const alta = result.items.filter((q) => q.aderenciaAnpd === 'alta').length;
  const media = result.items.filter((q) => q.aderenciaAnpd === 'media').length;
  const outra = result.items.filter((q) => q.aderenciaAnpd === 'outra_area').length;

  const entry = {
    provaId,
    slug,
    orgao,
    ano: Number(ano),
    cargo,
    bloco,
    intervaloItens: `${itemMin}–${itemMax}`,
    totalExtraidos: result.items.length,
    esperado: itemMax - itemMin + 1,
    comGabarito: result.comGabarito,
    anuladas: result.anuladas,
    aderenciaAlta: alta,
    aderenciaMedia: media,
    aderenciaOutraArea: outra,
    paginaOficial,
    extraidoEm: new Date().toISOString(),
    status: 'ok',
  };

  manifest.provas = [...(manifest.provas || []).filter((p) => p.provaId !== provaId), entry];

  const porDisciplina = {};
  for (const q of merged) {
    if (!porDisciplina[q.disciplinaId]) {
      porDisciplina[q.disciplinaId] = { total: 0, alta: 0, media: 0, outra_area: 0, anuladas: 0 };
    }
    porDisciplina[q.disciplinaId].total += 1;
    porDisciplina[q.disciplinaId][q.aderenciaAnpd] += 1;
    if (q.gabarito === 'X') porDisciplina[q.disciplinaId].anuladas += 1;
  }

  manifest.atualizadoEm = new Date().toISOString();
  manifest.totalQuestoes = merged.length;
  manifest.totalAderentes = merged.filter((q) => q.aderenciaAnpd !== 'outra_area').length;
  manifest.totalAltaAderencia = merged.filter((q) => q.aderenciaAnpd === 'alta').length;
  manifest.totalComGabarito = merged.filter((q) => q.gabarito !== null).length;
  manifest.porDisciplina = porDisciplina;

  await fs.mkdir(path.dirname(OUT_QUESTOES), { recursive: true });
  await fs.writeFile(OUT_QUESTOES, JSON.stringify(merged, null, 2), 'utf-8');
  await fs.writeFile(OUT_MANIFEST, JSON.stringify(manifest, null, 2), 'utf-8');

  console.log(`Concluído! Extraídos ${result.items.length} itens (${adicionadas} novos). Total no banco: ${merged.length}`);
}

main().catch((err) => {
  console.error('Erro na importação:', err);
  process.exit(1);
});
