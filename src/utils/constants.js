import editalData from '../data/editalCargo1.json';

export const EDITAL = editalData;
export const DISCIPLINAS = editalData.disciplinas;
export const DISCIPLINA_MAP = Object.fromEntries(DISCIPLINAS.map((d) => [d.id, d]));

export const STATUS_OPTIONS = [
  { key: 'nao_iniciado', label: 'Não iniciado', badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
  { key: 'em_estudo', label: 'Em estudo', badge: 'bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300' },
  { key: 'revisar', label: 'Revisar', badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300' },
  { key: 'dominado', label: 'Dominado', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' },
];

export const STATUS_MAP = Object.fromEntries(STATUS_OPTIONS.map((s) => [s.key, s]));

export const TIPOS_SESSAO = ['Teoria', 'Questões', 'Lei Seca', 'Revisão', 'Simulado'];

export function diasAte(dateIso) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const alvo = new Date(`${dateIso}T00:00:00`);
  const diff = Math.ceil((alvo.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

export function formatDataBR(iso) {
  if (!iso) return '—';
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('pt-BR');
}

export function formatDuracao(segundos) {
  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = segundos % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function calcularProgressoEdital(editalProgresso) {
  let total = 0;
  let dominados = 0;
  let emEstudo = 0;
  let revisar = 0;
  let basicosTotal = 0;
  let basicosDom = 0;
  let espTotal = 0;
  let espDom = 0;

  const porDisciplina = {};

  for (const d of DISCIPLINAS) {
    let dt = 0;
    let dd = 0;
    let de = 0;
    let dr = 0;

    for (const t of d.topicos) {
      const ids = t.subtopicos.length > 0 ? t.subtopicos.map((s) => s.id) : [t.id];
      for (const id of ids) {
        dt += 1;
        total += 1;
        if (d.bloco === 'basicos') basicosTotal += 1;
        else espTotal += 1;

        const st = editalProgresso[id]?.status || 'nao_iniciado';
        if (st === 'dominado') {
          dd += 1;
          dominados += 1;
          if (d.bloco === 'basicos') basicosDom += 1;
          else espDom += 1;
        } else if (st === 'em_estudo') {
          de += 1;
          emEstudo += 1;
        } else if (st === 'revisar') {
          dr += 1;
          revisar += 1;
        }
      }
    }

    porDisciplina[d.id] = {
      total: dt,
      dominados: dd,
      emEstudo: de,
      revisar: dr,
      pctDominado: dt ? Math.round((dd / dt) * 100) : 0,
      pctIniciado: dt ? Math.round(((dd + de + dr) / dt) * 100) : 0,
    };
  }

  return {
    total,
    dominados,
    emEstudo,
    revisar,
    naoIniciado: total - dominados - emEstudo - revisar,
    pctDominado: total ? Math.round((dominados / total) * 100) : 0,
    pctIniciado: total ? Math.round(((dominados + emEstudo + revisar) / total) * 100) : 0,
    basicos: { total: basicosTotal, dominados: basicosDom, pct: basicosTotal ? Math.round((basicosDom / basicosTotal) * 100) : 0 },
    especificos: { total: espTotal, dominados: espDom, pct: espTotal ? Math.round((espDom / espTotal) * 100) : 0 },
    porDisciplina,
  };
}

export function getDataUrl(relativePath) {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  return `${cleanBase}${relativePath.replace(/^\/+/, '')}`;
}

export function calcularRaioXQuestoes(questoesStatus) {
  const porDisciplina = {};
  for (const d of DISCIPLINAS) {
    porDisciplina[d.id] = {
      disciplinaId: d.id,
      nomeCurto: d.nomeCurto,
      bloco: d.bloco,
      cor: d.cor,
      total: 0,
      acertos: 0,
      erros: 0,
      brancos: 0,
      liquida: 0,
      pctErro: 0,
      pctBranco: 0,
      pctLiquida: 0,
    };
  }

  for (const st of Object.values(questoesStatus || {})) {
    const dId = st?.disciplinaId;
    if (!dId || !porDisciplina[dId]) continue;
    const entry = porDisciplina[dId];
    const hasCounters = typeof st.acertos === 'number' || typeof st.erros === 'number' || typeof st.brancos === 'number';
    if (hasCounters) {
      entry.acertos += st.acertos || 0;
      entry.erros += st.erros || 0;
      entry.brancos += st.brancos || 0;
    } else if (st.ultimaResposta === 'B') {
      entry.brancos += 1;
    } else if (st.acertou === true) {
      entry.acertos += 1;
    } else if (st.acertou === false) {
      entry.erros += 1;
    }
  }

  for (const entry of Object.values(porDisciplina)) {
    entry.total = entry.acertos + entry.erros + entry.brancos;
    entry.liquida = entry.acertos - entry.erros;
    if (entry.total > 0) {
      entry.pctErro = Math.round((entry.erros / entry.total) * 100);
      entry.pctBranco = Math.round((entry.brancos / entry.total) * 100);
      entry.pctLiquida = Math.round((entry.liquida / entry.total) * 100);
    }
  }

  const pontosFracos = Object.values(porDisciplina)
    .filter((e) => e.total > 0)
    .sort((a, b) => {
      if (b.pctErro !== a.pctErro) return b.pctErro - a.pctErro;
      if (a.pctLiquida !== b.pctLiquida) return a.pctLiquida - b.pctLiquida;
      return b.erros - a.erros;
    });

  const totalRespondidas = pontosFracos.reduce((acc, e) => acc + e.total, 0);
  const totalErros = pontosFracos.reduce((acc, e) => acc + e.erros, 0);
  const totalBrancos = pontosFracos.reduce((acc, e) => acc + e.brancos, 0);

  return { porDisciplina, pontosFracos, totalRespondidas, totalErros, totalBrancos };
}
