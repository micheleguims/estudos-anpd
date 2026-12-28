import { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Play,
  History,
  Upload,
  CheckCircle2,
  XCircle,
  MinusCircle,
  AlertTriangle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Info,
  X,
  FileCheck2,
  RotateCcw,
  EyeOff,
  Target,
  Flame,
  Check,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext.jsx';
import {
  DISCIPLINAS,
  DISCIPLINA_MAP,
  EDITAL,
  calcularRaioXQuestoes,
  formatDataBR,
  formatDuracao,
  getDataUrl,
} from '../utils/constants.js';

function calcularResultadoCebraspe(questoes, respostas) {
  let certas = 0;
  let erradas = 0;
  let branco = 0;
  let anuladas = 0;

  let basCertas = 0;
  let basErradas = 0;
  let basValidos = 0;
  let espCertas = 0;
  let espErradas = 0;
  let espValidos = 0;

  const porDisciplina = {};

  for (const q of questoes) {
    const disc = DISCIPLINA_MAP[q.disciplinaId];
    const isBasico = disc ? disc.bloco === 'basicos' : q.blocoProva === 'basicos';
    if (!porDisciplina[q.disciplinaId]) {
      porDisciplina[q.disciplinaId] = { certas: 0, erradas: 0, branco: 0, anuladas: 0, validos: 0 };
    }

    if (q.gabarito === 'X') {
      anuladas += 1;
      porDisciplina[q.disciplinaId].anuladas += 1;
      continue;
    }

    porDisciplina[q.disciplinaId].validos += 1;
    if (isBasico) basValidos += 1;
    else espValidos += 1;

    const resp = respostas[q.id];
    if (!resp || resp === 'B') {
      branco += 1;
      porDisciplina[q.disciplinaId].branco += 1;
    } else if (resp === q.gabarito) {
      certas += 1;
      porDisciplina[q.disciplinaId].certas += 1;
      if (isBasico) basCertas += 1;
      else espCertas += 1;
    } else {
      erradas += 1;
      porDisciplina[q.disciplinaId].erradas += 1;
      if (isBasico) basErradas += 1;
      else espErradas += 1;
    }
  }

  const totalValidos = certas + erradas + branco;
  const pontuacaoLiquida = certas - erradas;
  const liqBasicos = basCertas - basErradas;
  const liqEspecificos = espCertas - espErradas;

  return {
    certas,
    erradas,
    branco,
    anuladas,
    totalQuestoes: questoes.length,
    totalValidos,
    pontuacaoLiquida,
    basicos: { certas: basCertas, erradas: basErradas, validos: basValidos, liquida: liqBasicos },
    especificos: { certas: espCertas, erradas: espErradas, validos: espValidos, liquida: liqEspecificos },
    porDisciplina,
  };
}

export default function SimuladosPage({ params }) {
  const {
    state,
    registrarResultadoQuestaoUnica,
    registrarSimulado,
    adicionarQuestoesCustom,
    toggleOcultarQuestao,
    updateConfigSimulado,
    criarFlashcard,
  } = useStudy();

  const [tab, setTab] = useState('config'); // config | exec | resultado | historico | import
  const [questoesBase, setQuestoesBase] = useState([]);
  const [manifest, setManifest] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState(null);

  // Filters
  const [modo, setModo] = useState('treino'); // treino | simulado
  const [aderenciaFiltro, setAderenciaFiltro] = useState('alta'); // alta | aderentes | todas
  const [blocoFiltro, setBlocoFiltro] = useState('todos');
  const [disciplinaFiltro, setDisciplinaFiltro] = useState(() => params?.get('disciplina') || 'todas');
  const [orgaoFiltro, setOrgaoFiltro] = useState('todos');
  const [quantidade, setQuantidade] = useState(20);
  const [pularAcertadas, setPularAcertadas] = useState(false);
  const [excluirAnuladas, setExcluirAnuladas] = useState(true);
  const [excluirFormulasPdf, setExcluirFormulasPdf] = useState(true);
  const [excluirMidiaPdf, setExcluirMidiaPdf] = useState(true);
  const [showFontes, setShowFontes] = useState(false);

  // Active exam session
  const [sessaoQuestoes, setSessaoQuestoes] = useState([]);
  const [idxAtual, setIdxAtual] = useState(0);
  const [respostas, setRespostas] = useState({});
  const [confirmadas, setConfirmadas] = useState({}); // { [qId]: true } — só revela gabarito após confirmar ou mudar de questão!
  const [ctxExpandido, setCtxExpandido] = useState(true);
  const [segundos, setSegundos] = useState(0);
  const [timerAtivo, setTimerAtivo] = useState(false);
  const [resultadoAtual, setResultadoAtual] = useState(null);
  const [filtroRevisao, setFiltroRevisao] = useState('todas');
  const [flashcardCriado, setFlashcardCriado] = useState({});
  const [toast, setToast] = useState(null);

  // Import state
  const [importJson, setImportJson] = useState('');
  const [importMsg, setImportMsg] = useState(null);
  const [manualQ, setManualQ] = useState({
    orgao: '',
    ano: '2024',
    cargo: '',
    numeroItem: '1',
    disciplinaId: 'protecao-dados',
    textoAssociado: '',
    enunciado: '',
    gabarito: 'C',
  });

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch(getDataUrl('data/questoes-cebraspe.json')).then((r) => {
        if (!r.ok) throw new Error('Falha ao carregar banco de questões');
        return r.json();
      }),
      fetch(getDataUrl('data/provas-manifest.json')).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([qs, mf]) => {
        if (!mounted) return;
        setQuestoesBase(qs);
        setManifest(mf);
        setCarregando(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setErroCarga(err.message);
        setCarregando(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!timerAtivo || tab !== 'exec') return undefined;
    const t = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [timerAtivo, tab]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const ocultasSet = useMemo(() => new Set(state.questoesOcultas || []), [state.questoesOcultas]);

  const todasQuestoes = useMemo(
    () => [...questoesBase, ...state.questoesCustom],
    [questoesBase, state.questoesCustom],
  );

  const raioX = useMemo(
    () => calcularRaioXQuestoes(state.questoesStatus),
    [state.questoesStatus],
  );

  const orgaosDisponiveis = useMemo(
    () => [...new Set(todasQuestoes.map((q) => `${q.orgao} ${q.ano}`))].sort(),
    [todasQuestoes],
  );

  const questoesErros = useMemo(
    () =>
      todasQuestoes.filter((q) => {
        if (ocultasSet.has(q.id) || q.gabarito === 'X') return false;
        const st = state.questoesStatus[q.id];
        return st && (st.acertou === false || (st.erros || 0) > 0);
      }),
    [todasQuestoes, state.questoesStatus, ocultasSet],
  );

  const poolFiltrado = useMemo(() => {
    return todasQuestoes.filter((q) => {
      if (ocultasSet.has(q.id)) return false;
      if (aderenciaFiltro === 'alta' && q.aderenciaAnpd !== 'alta') return false;
      if (aderenciaFiltro === 'aderentes' && q.aderenciaAnpd === 'outra_area') return false;
      const disc = DISCIPLINA_MAP[q.disciplinaId];
      const qBloco = disc ? disc.bloco : q.blocoProva;
      if (blocoFiltro !== 'todos' && qBloco !== blocoFiltro) return false;
      if (disciplinaFiltro !== 'todas' && q.disciplinaId !== disciplinaFiltro) return false;
      if (orgaoFiltro !== 'todos' && `${q.orgao} ${q.ano}` !== orgaoFiltro) return false;
      if (excluirAnuladas && q.gabarito === 'X') return false;
      if (excluirFormulasPdf && q.temFormulaPdf) return false;
      if (excluirMidiaPdf && q.dependeMidiaPdf) return false;
      if (pularAcertadas && state.questoesStatus[q.id]?.acertou === true) return false;
      return true;
    });
  }, [
    todasQuestoes,
    ocultasSet,
    aderenciaFiltro,
    blocoFiltro,
    disciplinaFiltro,
    orgaoFiltro,
    excluirAnuladas,
    excluirFormulasPdf,
    excluirMidiaPdf,
    pularAcertadas,
    state.questoesStatus,
  ]);

  const provaUrlPorId = useMemo(() => {
    const map = {};
    for (const p of manifest?.provas || []) {
      map[p.provaId] = p.provaUrl || p.paginaOficial;
    }
    return map;
  }, [manifest]);

  const iniciarComLista = (lista) => {
    if (!lista || lista.length === 0) return;
    setSessaoQuestoes(lista);
    setRespostas({});
    setConfirmadas({});
    setIdxAtual(0);
    setSegundos(0);
    setCtxExpandido(true);
    setFlashcardCriado({});
    setTimerAtivo(true);
    setTab('exec');
  };

  const iniciarSimulado = () => {
    if (poolFiltrado.length === 0) return;
    const embaralhadas = [...poolFiltrado].sort(() => Math.random() - 0.5);
    iniciarComLista(embaralhadas.slice(0, Math.min(quantidade, embaralhadas.length)));
  };

  const iniciarCadernoErros = () => {
    if (questoesErros.length === 0) return;
    const embaralhadas = [...questoesErros].sort(() => Math.random() - 0.5);
    iniciarComLista(embaralhadas.slice(0, Math.min(quantidade, embaralhadas.length)));
  };

  const iniciarPontosFracos = () => {
    const top3 = raioX.pontosFracos.slice(0, 3).map((p) => p.disciplinaId);
    if (top3.length === 0) return;
    const candidatas = todasQuestoes.filter(
      (q) =>
        !ocultasSet.has(q.id) &&
        q.gabarito !== 'X' &&
        !q.temFormulaPdf &&
        !q.dependeMidiaPdf &&
        q.aderenciaAnpd === 'alta' &&
        top3.includes(q.disciplinaId),
    );
    if (candidatas.length === 0) return;
    const embaralhadas = [...candidatas].sort(() => Math.random() - 0.5);
    iniciarComLista(embaralhadas.slice(0, Math.min(quantidade, embaralhadas.length)));
  };

  // Confirma a questão atual (no modo Treino, grava resultado + flashcard automático se erro)
  const confirmarQuestaoAtual = useCallback(
    (q = sessaoQuestoes[idxAtual]) => {
      if (!q || modo !== 'treino' || confirmadas[q.id]) return;
      const resp = respostas[q.id];
      if (!resp) return;
      setConfirmadas((p) => ({ ...p, [q.id]: true }));
      if (q.gabarito !== 'X') {
        registrarResultadoQuestaoUnica(q, resp);
        if (resp !== 'B' && resp !== q.gabarito && state.configSimulado?.autoFlashcardErro !== false) {
          setFlashcardCriado((p) => ({ ...p, [q.id]: true }));
        }
      }
    },
    [sessaoQuestoes, idxAtual, modo, confirmadas, respostas, registrarResultadoQuestaoUnica, state.configSimulado],
  );

  // Muda de questão e, se estiver no modo Treino com marcação pendente, confirma a anterior ao sair
  const irParaQuestao = useCallback(
    (novoIdx) => {
      const clamped = Math.max(0, Math.min(sessaoQuestoes.length - 1, novoIdx));
      if (clamped === idxAtual) return;
      const cur = sessaoQuestoes[idxAtual];
      if (modo === 'treino' && cur && respostas[cur.id] && !confirmadas[cur.id]) {
        confirmarQuestaoAtual(cur);
      }
      setIdxAtual(clamped);
    },
    [sessaoQuestoes, idxAtual, modo, respostas, confirmadas, confirmarQuestaoAtual],
  );

  const finalizarSimulado = useCallback(() => {
    setTimerAtivo(false);
    const calc = calcularResultadoCebraspe(sessaoQuestoes, respostas);
    const registro = {
      id: `sim-${Date.now()}`,
      data: new Date().toISOString(),
      modo,
      duracaoSeg: segundos,
      disciplinaFiltro,
      orgaoFiltro,
      ...calc,
    };
    const statusPatch = {};
    const itensParaAutoCard = [];
    for (const q of sessaoQuestoes) {
      if (q.gabarito === 'X') continue;
      const resp = respostas[q.id] || 'B';
      const jaContabilizada = Boolean(confirmadas[q.id]);
      statusPatch[q.id] = {
        disciplinaId: q.disciplinaId,
        ultimaResposta: resp,
        acertou: resp === q.gabarito,
        jaContabilizada,
        data: registro.data,
      };
      if (!jaContabilizada) {
        itensParaAutoCard.push({ questao: q, resposta: resp });
      }
    }
    registrarSimulado(registro, statusPatch, itensParaAutoCard);
    setResultadoAtual({ registro, questoes: sessaoQuestoes, respostas: { ...respostas } });
    setFiltroRevisao('todas');
    setTab('resultado');
  }, [sessaoQuestoes, respostas, confirmadas, modo, segundos, disciplinaFiltro, orgaoFiltro, registrarSimulado]);

  // Keyboard shortcuts during execution
  useEffect(() => {
    if (tab !== 'exec' || sessaoQuestoes.length === 0) return undefined;
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      const cur = sessaoQuestoes[idxAtual];
      if (!cur) return;
      const key = e.key.toLowerCase();
      const locked = modo === 'treino' && Boolean(confirmadas[cur.id]);
      if (!locked && key === 'c') setRespostas((p) => ({ ...p, [cur.id]: 'C' }));
      else if (!locked && key === 'e') setRespostas((p) => ({ ...p, [cur.id]: 'E' }));
      else if (!locked && key === 'b') setRespostas((p) => ({ ...p, [cur.id]: 'B' }));
      else if (e.key === 'Enter' && modo === 'treino' && respostas[cur.id] && !confirmadas[cur.id]) {
        e.preventDefault();
        confirmarQuestaoAtual(cur);
      } else if (e.key === 'ArrowRight' && idxAtual < sessaoQuestoes.length - 1) {
        irParaQuestao(idxAtual + 1);
      } else if (e.key === 'ArrowLeft' && idxAtual > 0) {
        irParaQuestao(idxAtual - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, sessaoQuestoes, idxAtual, modo, confirmadas, respostas, confirmarQuestaoAtual, irParaQuestao]);

  const handleOcultarAtual = (q) => {
    toggleOcultarQuestao(q.id);
    setToast({ text: `Item ${q.orgao} ${q.ano} #${q.numeroItem} ocultado ("Fora do meu edital"). Você pode restaurar em Backup & Dados.`, id: q.id });
    if (idxAtual < sessaoQuestoes.length - 1) {
      setIdxAtual((i) => i + 1);
    }
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(importJson);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      const validas = arr.filter((q) => q && q.enunciado && ['C', 'E', 'X'].includes(q.gabarito) && q.orgao);
      if (validas.length === 0) {
        setImportMsg({ type: 'err', text: 'Nenhuma questão válida encontrada. Informe ao menos: orgao, enunciado e gabarito (C/E/X).' });
        return;
      }
      const normalizadas = validas.map((q, i) => ({
        id: q.id || `custom-${Date.now()}-${i}`,
        provaId: q.provaId || `custom-${q.orgao}`,
        orgao: String(q.orgao),
        ano: Number(q.ano) || 2024,
        cargo: q.cargo || 'Importada manualmente',
        blocoProva: q.blocoProva || DISCIPLINA_MAP[q.disciplinaId]?.bloco || 'especificos',
        numeroItem: Number(q.numeroItem) || i + 1,
        disciplinaId: DISCIPLINA_MAP[q.disciplinaId] ? q.disciplinaId : 'protecao-dados',
        aderenciaAnpd: q.aderenciaAnpd || 'alta',
        textoAssociado: q.textoAssociado || null,
        enunciado: String(q.enunciado).trim(),
        gabarito: q.gabarito,
        temFormulaPdf: false,
        dependeMidiaPdf: false,
      }));
      adicionarQuestoesCustom(normalizadas);
      setImportJson('');
      setImportMsg({ type: 'ok', text: `${normalizadas.length} questão(ões) real(is) importada(s) no seu navegador!` });
    } catch {
      setImportMsg({ type: 'err', text: 'JSON inválido. Verifique a formatação.' });
    }
  };

  const handleAddManual = (e) => {
    e.preventDefault();
    if (!manualQ.orgao.trim() || !manualQ.enunciado.trim()) {
      setImportMsg({ type: 'err', text: 'Preencha ao menos o órgão de origem e o enunciado real.' });
      return;
    }
    const nova = {
      id: `custom-${Date.now()}`,
      provaId: `custom-${manualQ.orgao.toLowerCase().replace(/\W+/g, '')}`,
      orgao: manualQ.orgao.trim(),
      ano: Number(manualQ.ano) || 2024,
      cargo: manualQ.cargo.trim() || 'Questão real cadastrada',
      blocoProva: DISCIPLINA_MAP[manualQ.disciplinaId]?.bloco || 'basicos',
      numeroItem: Number(manualQ.numeroItem) || 1,
      disciplinaId: manualQ.disciplinaId,
      aderenciaAnpd: 'alta',
      textoAssociado: manualQ.textoAssociado.trim() || null,
      enunciado: manualQ.enunciado.trim(),
      gabarito: manualQ.gabarito,
      temFormulaPdf: false,
      dependeMidiaPdf: false,
    };
    adicionarQuestoesCustom([nova]);
    setManualQ((p) => ({ ...p, enunciado: '', textoAssociado: '', numeroItem: String(Number(p.numeroItem || 0) + 1) }));
    setImportMsg({ type: 'ok', text: 'Questão cadastrada com sucesso!' });
  };

  const handleCriarFlashcardErro = (q) => {
    criarFlashcard({
      disciplinaId: q.disciplinaId,
      origem: `${q.orgao} ${q.ano} #${q.numeroItem}`,
      frente: `[${q.orgao} ${q.ano} · Item ${q.numeroItem}] ${q.enunciado}`,
      verso: `Gabarito oficial Cebraspe: ${q.gabarito === 'C' ? 'CERTO' : q.gabarito === 'E' ? 'ERRADO' : 'ANULADA'}.${
        q.textoAssociado ? `\n\nContexto: ${q.textoAssociado.slice(0, 260)}...` : ''
      }`,
    });
    setFlashcardCriado((p) => ({ ...p, [q.id]: true }));
  };

  if (carregando) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-slate-500">
        Carregando banco oficial de questões do Cebraspe...
      </div>
    );
  }

  if (erroCarga) {
    return (
      <div className="rounded-xl border border-rose-300 bg-rose-50 p-6 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
        Erro ao carregar questões: {erroCarga}
      </div>
    );
  }

  const curQ = sessaoQuestoes[idxAtual];
  const curResp = curQ ? respostas[curQ.id] : null;
  const curConfirmada = Boolean(curQ && confirmadas[curQ.id]);
  const mostrarFeedbackTreino = modo === 'treino' && curConfirmada;
  const pdfLink = curQ && provaUrlPorId[curQ.provaId]
    ? `${provaUrlPorId[curQ.provaId]}${curQ.paginaPdf ? `#page=${curQ.paginaPdf}` : ''}`
    : null;

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Simulados Cebraspe (Certo / Errado)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Banco 100% real extraído de PDFs oficiais públicos do Cebraspe · 1 errada anula 1 certa · Em branco = 0.
          </p>
        </div>
        {tab !== 'exec' && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setTab('config')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === 'config'
                  ? 'bg-brand-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <Play className="h-3.5 w-3.5" /> Novo Simulado
            </button>
            <button
              onClick={() => setTab('historico')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === 'historico'
                  ? 'bg-brand-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <History className="h-3.5 w-3.5" /> Histórico ({state.simuladosHistorico.length})
            </button>
            <button
              onClick={() => setTab('import')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === 'import'
                  ? 'bg-brand-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <Upload className="h-3.5 w-3.5" /> Importar Questões
            </button>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <span>{toast.text}</span>
          <button
            onClick={() => {
              toggleOcultarQuestao(toast.id);
              setToast(null);
            }}
            className="shrink-0 font-bold underline"
          >
            Desfazer
          </button>
        </div>
      )}

      {/* CONFIG TAB */}
      {tab === 'config' && (
        <div className="space-y-5">
          {/* Smart shortcuts: Caderno de Erros & Pontos Fracos */}
          {(questoesErros.length > 0 || raioX.pontosFracos.length > 0) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                onClick={iniciarCadernoErros}
                disabled={questoesErros.length === 0}
                className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-left transition hover:border-rose-400 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/30"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 text-rose-600 dark:bg-rose-900/60 dark:text-rose-300">
                    <Flame className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-rose-900 dark:text-rose-200">Caderno de Erros</div>
                    <div className="text-xs text-rose-700/80 dark:text-rose-300/80">
                      {questoesErros.length} item(ns) já errados para reforçar agora
                    </div>
                  </div>
                </div>
                <Play className="h-4 w-4 text-rose-600" />
              </button>

              <button
                onClick={iniciarPontosFracos}
                disabled={raioX.pontosFracos.length === 0}
                className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-left transition hover:border-amber-400 disabled:opacity-50 dark:border-amber-900/60 dark:bg-amber-950/30"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300">
                    <Target className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-amber-900 dark:text-amber-200">Treinar Pontos Fracos</div>
                    <div className="text-xs text-amber-800/80 dark:text-amber-300/80">
                      Foca em: {raioX.pontosFracos.slice(0, 3).map((p) => p.nomeCurto).join(', ') || '—'}
                    </div>
                  </div>
                </div>
                <Play className="h-4 w-4 text-amber-700" />
              </button>
            </div>
          )}

          {/* Transparency Banner */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold">
                <Info className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>
                  {manifest?.totalQuestoes || todasQuestoes.length} questões reais oficiais ({manifest?.totalAltaAderencia || 0} alta aderência ao Cargo 1) + {state.questoesCustom.length} importadas
                  {ocultasSet.size > 0 ? ` · ${ocultasSet.size} ocultada(s)` : ''}.
                </span>
              </div>
              <button
                onClick={() => setShowFontes((v) => !v)}
                className="font-semibold underline hover:text-emerald-700 dark:hover:text-emerald-100"
              >
                {showFontes ? 'Ocultar fontes' : 'Ver provas carregadas'}
              </button>
            </div>
            {showFontes && manifest?.provas && (
              <div className="mt-3 overflow-x-auto rounded-lg border border-emerald-200 bg-white dark:border-emerald-900/60 dark:bg-slate-900">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <tr>
                      <th className="px-3 py-2">Órgão/Ano</th>
                      <th className="px-3 py-2">Cargo</th>
                      <th className="px-3 py-2">Bloco</th>
                      <th className="px-3 py-2 text-right">Extraídas</th>
                      <th className="px-3 py-2 text-right">Alta</th>
                      <th className="px-3 py-2">Fonte</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {manifest.provas.map((p) => (
                      <tr key={p.provaId}>
                        <td className="px-3 py-1.5 font-semibold">{p.orgao} {p.ano}</td>
                        <td className="px-3 py-1.5">{p.cargo}</td>
                        <td className="px-3 py-1.5 capitalize">{p.bloco}</td>
                        <td className="px-3 py-1.5 text-right font-mono">{p.totalExtraidos}/{p.esperado}</td>
                        <td className="px-3 py-1.5 text-right font-mono text-emerald-600 dark:text-emerald-400">
                          {p.aderenciaAlta || 0}
                        </td>
                        <td className="px-3 py-1.5">
                          <a href={p.provaUrl || p.paginaOficial} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand-600 hover:underline dark:text-brand-400">
                            PDF <ExternalLink className="h-3 w-3" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Config Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Modo</label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {[
                    { k: 'treino', label: 'Treino (confirma)' },
                    { k: 'simulado', label: 'Simulado (final)' },
                  ].map((m) => (
                    <button
                      key={m.k}
                      onClick={() => setModo(m.k)}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                        modo === m.k
                          ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <p className="mt-1 text-[10px] text-slate-400">
                  No modo Treino, só revela o gabarito ao clicar em Confirmar ou ao mudar de questão.
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Aderência ao Cargo 1</label>
                <select
                  value={aderenciaFiltro}
                  onChange={(e) => setAderenciaFiltro(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="alta">Somente Alta aderência (recomendado)</option>
                  <option value="aderentes">Alta + Média</option>
                  <option value="todas">Todas (inclui outras áreas)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Bloco</label>
                <select
                  value={blocoFiltro}
                  onChange={(e) => {
                    setBlocoFiltro(e.target.value);
                    setDisciplinaFiltro('todas');
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="todos">Todos (Básicos + Específicos)</option>
                  <option value="basicos">Somente Básicos</option>
                  <option value="especificos">Somente Específicos</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Disciplina</label>
                <select
                  value={disciplinaFiltro}
                  onChange={(e) => setDisciplinaFiltro(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="todas">Todas as disciplinas</option>
                  {DISCIPLINAS.filter((d) => blocoFiltro === 'todos' || d.bloco === blocoFiltro).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nomeCurto} ({d.bloco === 'basicos' ? 'Bás' : 'Esp'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Prova / Órgão</label>
                <select
                  value={orgaoFiltro}
                  onChange={(e) => setOrgaoFiltro(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="todos">Todas as provas</option>
                  {orgaosDisponiveis.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Quantidade de itens</label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {[10, 20, 40, 60, 120].map((n) => (
                    <button
                      key={n}
                      onClick={() => setQuantidade(n)}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition ${
                        quantidade === n
                          ? 'border-brand-600 bg-brand-600 text-white'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2 dark:border-slate-800">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={excluirAnuladas} onChange={(e) => setExcluirAnuladas(e.target.checked)} className="rounded accent-brand-600" />
                Excluir questões anuladas (gabarito X)
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={excluirFormulasPdf} onChange={(e) => setExcluirFormulasPdf(e.target.checked)} className="rounded accent-brand-600" />
                Ocultar itens com fórmulas gráficas de PDF
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={excluirMidiaPdf} onChange={(e) => setExcluirMidiaPdf(e.target.checked)} className="rounded accent-brand-600" />
                Ocultar itens com figura/gráfico/tabela do PDF
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={pularAcertadas} onChange={(e) => setPularAcertadas(e.target.checked)} className="rounded accent-brand-600" />
                Pular itens que já acertei
              </label>
              <label className="flex cursor-pointer items-center gap-2 font-medium text-violet-700 dark:text-violet-300">
                <input
                  type="checkbox"
                  checked={state.configSimulado?.autoFlashcardErro !== false}
                  onChange={(e) => updateConfigSimulado({ autoFlashcardErro: e.target.checked })}
                  className="rounded accent-violet-600"
                />
                Criar flashcard automaticamente ao errar (sem duplicar)
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={Boolean(state.configSimulado?.autoFlashcardBranco)}
                  onChange={(e) => updateConfigSimulado({ autoFlashcardBranco: e.target.checked })}
                  className="rounded accent-violet-600"
                />
                Também criar flashcard para itens em branco
              </label>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm">
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {poolFiltrado.length}
                </span>{' '}
                questões reais disponíveis com estes filtros
              </div>
              <button
                onClick={iniciarSimulado}
                disabled={poolFiltrado.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Play className="h-4 w-4" /> Começar ({Math.min(quantidade, poolFiltrado.length)} itens)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXECUTION TAB */}
      {tab === 'exec' && curQ && (
        <div className="space-y-4">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3 text-sm font-semibold">
              <span className="font-mono text-brand-600 dark:text-brand-400">
                Item {idxAtual + 1} / {sessaoQuestoes.length}
              </span>
              <span className="hidden text-xs font-normal text-slate-400 sm:inline">
                Respondidos: {Object.values(respostas).filter((v) => v === 'C' || v === 'E').length}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold dark:bg-slate-800">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                {formatDuracao(segundos)}
              </div>
              <button
                onClick={finalizarSimulado}
                className="rounded-lg bg-brand-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-brand-700"
              >
                Finalizar & Corrigir
              </button>
            </div>
          </div>

          {/* Question Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            {/* Origin Badge + Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-bold text-brand-800 dark:bg-brand-900/50 dark:text-brand-300">
                  {curQ.orgao} {curQ.ano} · Item {curQ.numeroItem}
                </span>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                  style={{ backgroundColor: DISCIPLINA_MAP[curQ.disciplinaId]?.cor || '#475569' }}
                >
                  {DISCIPLINA_MAP[curQ.disciplinaId]?.nomeCurto || curQ.disciplinaId}
                </span>
                {curQ.gabarito === 'X' && (
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                    Anulada oficialmente
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {pdfLink && (
                  <a
                    href={pdfLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    PDF{curQ.paginaPdf ? ` pág. ${curQ.paginaPdf}` : ''} <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <button
                  onClick={() => handleOcultarAtual(curQ)}
                  title="Ocultar esta questão de futuros simulados"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-500 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-amber-950/40 dark:hover:text-amber-200"
                >
                  <EyeOff className="h-3 w-3" /> Fora do edital
                </button>
              </div>
            </div>

            {(curQ.temFormulaPdf || curQ.dependeMidiaPdf) && (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  {curQ.temFormulaPdf && curQ.dependeMidiaPdf
                    ? 'Este item contém fórmula e referência a figura/gráfico/tabela no PDF original.'
                    : curQ.temFormulaPdf
                    ? 'Este item contém fórmula/símbolo matemático original do PDF que pode não renderizar em texto puro.'
                    : 'Este item faz referência a figura, gráfico ou tabela visual no PDF original.'}
                </span>
                {pdfLink && (
                  <a href={pdfLink} target="_blank" rel="noreferrer" className="font-semibold underline">
                    Abrir PDF{curQ.paginaPdf ? ` (pág. ${curQ.paginaPdf})` : ''}
                  </a>
                )}
              </div>
            )}

            {/* Associated Context Text */}
            {curQ.textoAssociado && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
                <button
                  onClick={() => setCtxExpandido((v) => !v)}
                  className="flex w-full items-center justify-between px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  <span>Texto / enunciado associado</span>
                  <span>{ctxExpandido ? 'Ocultar' : 'Mostrar'}</span>
                </button>
                {ctxExpandido && (
                  <div className="max-h-56 overflow-y-auto whitespace-pre-line border-t border-slate-200 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                    {curQ.textoAssociado}
                  </div>
                )}
              </div>
            )}

            {/* Statement (preserves SQL/code newlines) */}
            <p className="mt-5 whitespace-pre-line text-base leading-relaxed font-medium text-slate-900 dark:text-slate-100">
              {curQ.enunciado}
            </p>

            {/* C / E / B Buttons */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { key: 'C', label: 'Certo', hotkey: 'C', activeCls: 'border-emerald-600 bg-emerald-600 text-white' },
                { key: 'E', label: 'Errado', hotkey: 'E', activeCls: 'border-rose-600 bg-rose-600 text-white' },
                { key: 'B', label: 'Em branco (0 pt)', hotkey: 'B', activeCls: 'border-slate-500 bg-slate-600 text-white' },
              ].map((btn) => {
                const selected = curResp === btn.key;
                const locked = modo === 'treino' && curConfirmada;
                return (
                  <button
                    key={btn.key}
                    disabled={locked}
                    onClick={() => setRespostas((p) => ({ ...p, [curQ.id]: btn.key }))}
                    className={`flex items-center justify-between rounded-xl border-2 px-4 py-3 text-sm font-bold transition disabled:cursor-default ${
                      selected
                        ? btn.activeCls
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                    }`}
                  >
                    <span>{btn.label}</span>
                    <kbd className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${selected ? 'bg-white/20' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>
                      {btn.hotkey}
                    </kbd>
                  </button>
                );
              })}
            </div>

            {/* Confirm button in Treino mode (prevents accidental spoiler on click!) */}
            {modo === 'treino' && curResp && !curConfirmada && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950">
                <span className="text-slate-600 dark:text-slate-300">
                  Você pode trocar sua opção à vontade. O gabarito só será revelado ao confirmar ou mudar de questão.
                </span>
                <button
                  onClick={() => confirmarQuestaoAtual(curQ)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-brand-700"
                >
                  <Check className="h-3.5 w-3.5" /> Confirmar resposta (Enter)
                </button>
              </div>
            )}

            {/* Feedback in Treino mode (ONLY after confirm or revisiting!) */}
            {mostrarFeedbackTreino && (
              <div
                className={`mt-5 rounded-xl border p-4 text-sm ${
                  curQ.gabarito === 'X'
                    ? 'border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    : curResp === 'B'
                    ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                    : curResp === curQ.gabarito
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                  <span>
                    {curQ.gabarito === 'X'
                      ? 'Item anulado oficialmente pelo Cebraspe.'
                      : curResp === 'B'
                      ? `Deixada em branco (0 pt) · Gabarito oficial: ${curQ.gabarito === 'C' ? 'CERTO' : 'ERRADO'}`
                      : curResp === curQ.gabarito
                      ? 'Você acertou! (+1 pt líquido)'
                      : 'Você errou (−1 pt líquido)'}
                    {curQ.gabarito !== 'X' && curResp !== 'B' && ` · Gabarito oficial: ${curQ.gabarito === 'C' ? 'CERTO' : 'ERRADO'}`}
                  </span>
                  {curResp !== curQ.gabarito && curQ.gabarito !== 'X' && (
                    flashcardCriado[curQ.id] ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-xs font-semibold text-violet-700 dark:bg-slate-900 dark:text-violet-300">
                        <Layers className="h-3.5 w-3.5" /> Adicionado aos flashcards!
                      </span>
                    ) : (
                      <button
                        onClick={() => handleCriarFlashcardErro(curQ)}
                        className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-100"
                      >
                        <Layers className="h-3.5 w-3.5" /> Criar flashcard
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Prev / Next */}
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                onClick={() => irParaQuestao(idxAtual - 1)}
                disabled={idxAtual === 0}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-40 dark:border-slate-700"
              >
                <ChevronLeft className="h-4 w-4" /> Anterior
              </button>
              <span className="hidden text-[11px] text-slate-400 sm:inline">Atalhos: C · E · B · Enter · ← →</span>
              {idxAtual < sessaoQuestoes.length - 1 ? (
                <button
                  onClick={() => irParaQuestao(idxAtual + 1)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900"
                >
                  Próximo <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={finalizarSimulado}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Finalizar prova
                </button>
              )}
            </div>
          </div>

          {/* Item Navigation Map */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Mapa da prova</div>
            <div className="flex flex-wrap gap-1.5">
              {sessaoQuestoes.map((q, i) => {
                const r = respostas[q.id];
                const conf = Boolean(confirmadas[q.id]);
                let cls = 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
                if (modo === 'treino' && conf && q.gabarito !== 'X') {
                  if (r === 'B') cls = 'bg-amber-200 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200';
                  else cls = r === q.gabarito ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white';
                } else if (r === 'C' || r === 'E') {
                  cls = 'bg-brand-600 text-white';
                } else if (r === 'B') {
                  cls = 'bg-amber-200 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200';
                }
                return (
                  <button
                    key={q.id}
                    onClick={() => irParaQuestao(i)}
                    className={`h-8 w-8 rounded-lg font-mono text-xs font-bold transition ${cls} ${
                      i === idxAtual ? 'ring-2 ring-brand-500 ring-offset-2 dark:ring-offset-slate-900' : ''
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* RESULTADO TAB */}
      {tab === 'resultado' && resultadoAtual && (() => {
        const reg = resultadoAtual.registro;
        const isCompleto = reg.totalValidos >= 100;
        const pctLiq = reg.totalValidos ? Math.round((reg.pontuacaoLiquida / reg.totalValidos) * 100) : 0;
        const minBas = isCompleto ? EDITAL.concurso.provaObjetiva.minimoBasicos : Math.ceil(reg.basicos.validos * (10 / 50));
        const minEsp = isCompleto ? EDITAL.concurso.provaObjetiva.minimoEspecificos : Math.ceil(reg.especificos.validos * (21 / 70));
        const minTot = isCompleto ? EDITAL.concurso.provaObjetiva.minimoTotal : Math.ceil(reg.totalValidos * (36 / 120));

        const questoesRevisao = resultadoAtual.questoes.filter((q) => {
          const r = resultadoAtual.respostas[q.id] || 'B';
          if (filtroRevisao === 'erradas') return q.gabarito !== 'X' && r !== 'B' && r !== q.gabarito;
          if (filtroRevisao === 'branco') return q.gabarito !== 'X' && r === 'B';
          return true;
        });

        return (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">Resultado — Pontuação Líquida Cebraspe</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tempo: {formatDuracao(reg.duracaoSeg)} · {reg.totalValidos} itens válidos
                    {reg.anuladas > 0 && ` · ${reg.anuladas} anulados`}
                    {state.configSimulado?.autoFlashcardErro !== false && reg.erradas > 0 && ' · Erros enviados para Flashcards SM-2'}
                  </p>
                </div>
                <button
                  onClick={() => setTab('config')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Novo simulado
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="rounded-xl bg-brand-50 p-4 dark:bg-brand-950/40">
                  <div className="text-[11px] font-semibold uppercase text-brand-700 dark:text-brand-300">Nota Líquida</div>
                  <div className="mt-1 font-mono text-2xl font-extrabold text-brand-700 dark:text-brand-300">
                    {reg.pontuacaoLiquida} <span className="text-sm font-medium">({pctLiq}%)</span>
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
                  <div className="flex items-center gap-1 text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Certas
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-300">{reg.certas}</div>
                </div>
                <div className="rounded-xl bg-rose-50 p-4 dark:bg-rose-950/30">
                  <div className="flex items-center gap-1 text-[11px] font-semibold uppercase text-rose-700 dark:text-rose-300">
                    <XCircle className="h-3.5 w-3.5" /> Erradas
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-rose-700 dark:text-rose-300">{reg.erradas}</div>
                </div>
                <div className="rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
                  <div className="flex items-center gap-1 text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-300">
                    <MinusCircle className="h-3.5 w-3.5" /> Em branco
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold">{reg.branco}</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                  <div className="text-[11px] font-semibold uppercase text-slate-500">
                    {isCompleto ? 'Mínimos Oficiais' : 'Projeção Mínimos'}
                  </div>
                  <div className="mt-1 space-y-0.5 text-[11px]">
                    {reg.basicos.validos > 0 && (
                      <div className={reg.basicos.liquida >= minBas ? 'text-emerald-600' : 'text-rose-600'}>
                        Bás: {reg.basicos.liquida} (mín. {minBas})
                      </div>
                    )}
                    {reg.especificos.validos > 0 && (
                      <div className={reg.especificos.liquida >= minEsp ? 'text-emerald-600' : 'text-rose-600'}>
                        Esp: {reg.especificos.liquida} (mín. {minEsp})
                      </div>
                    )}
                    <div className={`font-bold ${reg.pontuacaoLiquida >= minTot ? 'text-emerald-600' : 'text-rose-600'}`}>
                      Tot: {reg.pontuacaoLiquida} (mín. {minTot})
                    </div>
                  </div>
                </div>
              </div>

              {/* Breakdown by discipline */}
              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Desempenho por disciplina</h3>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {Object.entries(reg.porDisciplina).map(([dId, dStats]) => (
                    <div key={dId} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-950">
                      <span className="font-medium">{DISCIPLINA_MAP[dId]?.nomeCurto || dId}</span>
                      <span className="font-mono">
                        <span className="text-emerald-600">+{dStats.certas}</span>{' '}
                        <span className="text-rose-600">-{dStats.erradas}</span>{' '}
                        <span className="text-slate-400">({dStats.branco}B)</span>{' '}
                        <strong className="ml-1">= {dStats.certas - dStats.erradas}</strong>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Detailed Review */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold">Revisão dos itens</h3>
                <div className="flex gap-1.5">
                  {[
                    { k: 'todas', l: 'Todas' },
                    { k: 'erradas', l: `Erradas (${reg.erradas})` },
                    { k: 'branco', l: `Em branco (${reg.branco})` },
                  ].map((f) => (
                    <button
                      key={f.k}
                      onClick={() => setFiltroRevisao(f.k)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        filtroRevisao === f.k ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {f.l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {questoesRevisao.map((q) => {
                  const r = resultadoAtual.respostas[q.id] || 'B';
                  const acertou = q.gabarito !== 'X' && r === q.gabarito;
                  const errou = q.gabarito !== 'X' && r !== 'B' && r !== q.gabarito;
                  const link = provaUrlPorId[q.provaId] ? `${provaUrlPorId[q.provaId]}${q.paginaPdf ? `#page=${q.paginaPdf}` : ''}` : null;
                  return (
                    <div key={q.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-brand-600 dark:text-brand-400">
                          {q.orgao} {q.ano} · Item {q.numeroItem} · {DISCIPLINA_MAP[q.disciplinaId]?.nomeCurto}
                          {link && (
                            <a href={link} target="_blank" rel="noreferrer" className="ml-2 text-slate-400 underline hover:text-brand-600">
                              PDF p.{q.paginaPdf || 1}
                            </a>
                          )}
                        </span>
                        <span className={`font-bold ${acertou ? 'text-emerald-600' : errou ? 'text-rose-600' : 'text-slate-500'}`}>
                          Sua: {r === 'C' ? 'Certo' : r === 'E' ? 'Errado' : 'Branco'} · Gabarito:{' '}
                          {q.gabarito === 'C' ? 'Certo' : q.gabarito === 'E' ? 'Errado' : 'Anulada'}
                        </span>
                      </div>
                      <p className="mt-2 whitespace-pre-line text-sm text-slate-800 dark:text-slate-200">{q.enunciado}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* HISTORICO TAB */}
      {tab === 'historico' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold">Histórico de Simulados</h2>
          {state.simuladosHistorico.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              <FileCheck2 className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              Você ainda não finalizou nenhum simulado.
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                  <tr>
                    <th className="py-2 pr-4">Data</th>
                    <th className="py-2 pr-4">Modo</th>
                    <th className="py-2 pr-4">Filtro</th>
                    <th className="py-2 pr-4 text-right">C / E / B</th>
                    <th className="py-2 pr-4 text-right">Líquida</th>
                    <th className="py-2 text-right">Tempo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {state.simuladosHistorico.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-4">{formatDataBR(s.data)}</td>
                      <td className="py-2.5 pr-4 capitalize">{s.modo}</td>
                      <td className="py-2.5 pr-4">
                        {s.disciplinaFiltro === 'todas' ? 'Todas' : DISCIPLINA_MAP[s.disciplinaFiltro]?.nomeCurto || s.disciplinaFiltro}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono">
                        <span className="text-emerald-600">{s.certas}</span> /{' '}
                        <span className="text-rose-600">{s.erradas}</span> /{' '}
                        <span className="text-slate-400">{s.branco}</span>
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono font-bold">{s.pontuacaoLiquida}</td>
                      <td className="py-2.5 text-right font-mono text-slate-500">{formatDuracao(s.duracaoSeg)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* IMPORT TAB */}
      {tab === 'import' && (
        <div className="space-y-5">
          {importMsg && (
            <div
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                importMsg.type === 'ok'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
              }`}
            >
              <span>{importMsg.text}</span>
              <button onClick={() => setImportMsg(null)}><X className="h-4 w-4" /></button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <form onSubmit={handleAddManual} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold">Cadastrar Questão Real (Unitária)</h2>
              <p className="text-xs text-slate-500">Para incluir itens reais de outras provas que você baixou ou resolveu.</p>
              <div className="grid grid-cols-3 gap-2">
                <input placeholder="Órgão (ex: ANA)" value={manualQ.orgao} onChange={(e) => setManualQ({ ...manualQ, orgao: e.target.value })} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950" />
                <input placeholder="Ano" value={manualQ.ano} onChange={(e) => setManualQ({ ...manualQ, ano: e.target.value })} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950" />
                <input placeholder="Nº item" value={manualQ.numeroItem} onChange={(e) => setManualQ({ ...manualQ, numeroItem: e.target.value })} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950" />
              </div>
              <input placeholder="Cargo (ex: Especialista em Regulação)" value={manualQ.cargo} onChange={(e) => setManualQ({ ...manualQ, cargo: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <div className="grid grid-cols-2 gap-2">
                <select value={manualQ.disciplinaId} onChange={(e) => setManualQ({ ...manualQ, disciplinaId: e.target.value })} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950">
                  {DISCIPLINAS.map((d) => <option key={d.id} value={d.id}>{d.nomeCurto}</option>)}
                </select>
                <select value={manualQ.gabarito} onChange={(e) => setManualQ({ ...manualQ, gabarito: e.target.value })} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950">
                  <option value="C">Gabarito: Certo (C)</option>
                  <option value="E">Gabarito: Errado (E)</option>
                  <option value="X">Anulada (X)</option>
                </select>
              </div>
              <textarea rows={2} placeholder="Texto associado (opcional)" value={manualQ.textoAssociado} onChange={(e) => setManualQ({ ...manualQ, textoAssociado: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <textarea rows={3} placeholder="Enunciado literal da questão..." value={manualQ.enunciado} onChange={(e) => setManualQ({ ...manualQ, enunciado: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700">
                Salvar questão no meu banco local
              </button>
            </form>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold">Importar Lote via JSON</h2>
              <p className="text-xs text-slate-500">
                Cole um array JSON com questões reais (ex.: saída do script <code>npm run import:prova</code>). Campos obrigatórios: <code>orgao</code>, <code>enunciado</code>, <code>gabarito</code> (C/E/X).
              </p>
              <textarea
                rows={10}
                value={importJson}
                onChange={(e) => setImportJson(e.target.value)}
                placeholder={`[\n  {\n    "orgao": "ANA",\n    "ano": 2024,\n    "cargo": "Especialista em Regulação",\n    "numeroItem": 61,\n    "disciplinaId": "regulacao",\n    "enunciado": "...",\n    "gabarito": "C"\n  }\n]`}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <button onClick={handleImportJson} className="w-full rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
                Importar lote JSON
              </button>
              <div className="rounded-lg bg-slate-50 p-3 text-[11px] text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                Dica: para importar PDFs oficiais diretamente no repositório, consulte o guia em <code>docs/BANCO_QUESTOES.md</code>.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
