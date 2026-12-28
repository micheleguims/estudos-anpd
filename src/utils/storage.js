import { FLASHCARDS_INICIAIS } from '../data/flashcardsIniciais.js';

export const STORAGE_KEY = 'estudos_anpd_cargo1_v1';
export const SCHEMA_VERSION = 1;

export function criarCicloInicial() {
  return [
    { disciplinaId: 'protecao-dados', peso: 4 },
    { disciplinaId: 'estatistica-prog', peso: 4 },
    { disciplinaId: 'ml-ia', peso: 4 },
    { disciplinaId: 'ciencia-dados', peso: 4 },
    { disciplinaId: 'regulacao', peso: 3 },
    { disciplinaId: 'portugues', peso: 3 },
    { disciplinaId: 'nocoes-regulacao', peso: 2 },
    { disciplinaId: 'direito-adm', peso: 2 },
    { disciplinaId: 'economia', peso: 2 },
    { disciplinaId: 'etica', peso: 1 },
  ];
}

export function getInitialState() {
  return {
    version: SCHEMA_VERSION,
    tema: 'light',
    sidebarRecolhida: false,
    // { [topicoId]: { status: 'nao_iniciado'|'em_estudo'|'revisar'|'dominado', revisoes: 0, ultimaRevisao: null, nota: '' } }
    editalProgresso: {},
    // Histórico de simulados realizados
    simuladosHistorico: [],
    // Questões reais importadas manualmente pela usuária via interface
    questoesCustom: [],
    // IDs marcados pela usuária como "Fora do meu edital"
    questoesOcultas: [],
    // Configurações do simulado / estudo adaptativo
    configSimulado: {
      autoFlashcardErro: true,
      autoFlashcardBranco: false,
    },
    // Map de desempenho acumulado por questão
    // { [questaoId]: { disciplinaId, ultimaResposta: 'C'|'E'|'B', acertou: bool, acertos: 0, erros: 0, brancos: 0, data } }
    questoesStatus: {},
    // Ciclo de estudos e sessões
    cicloConfig: {
      metaHorasSemanais: 16,
      indiceAtual: 0,
      itens: criarCicloInicial(),
    },
    sessoesEstudo: [],
    // Flashcards SM-2
    flashcards: FLASHCARDS_INICIAIS.map((fc) => ({
      ...fc,
      intervalo: 0,
      repeticoes: 0,
      fatorFacilidade: 2.5,
      proximaRevisao: null,
      ultimaRevisao: null,
    })),
    // Progresso e anotações de legislação
    legislacaoProgresso: {
      // [normaId]: { artigosLidos: [], nota: '', textoCustom: '' }
    },
    atualizadoEm: new Date().toISOString(),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw);
    const base = getInitialState();
    return {
      ...base,
      ...parsed,
      sidebarRecolhida: Boolean(parsed.sidebarRecolhida),
      questoesOcultas: Array.isArray(parsed.questoesOcultas) ? parsed.questoesOcultas : [],
      configSimulado: {
        ...base.configSimulado,
        ...(parsed.configSimulado || {}),
      },
      cicloConfig: {
        ...base.cicloConfig,
        ...(parsed.cicloConfig || {}),
        itens:
          Array.isArray(parsed.cicloConfig?.itens) && parsed.cicloConfig.itens.length > 0
            ? parsed.cicloConfig.itens
            : base.cicloConfig.itens,
      },
      flashcards: Array.isArray(parsed.flashcards) ? parsed.flashcards : base.flashcards,
    };
  } catch {
    return getInitialState();
  }
}

export function saveState(state) {
  try {
    const payload = { ...state, atualizadoEm: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('Não foi possível salvar no localStorage:', err);
  }
}

export function validateBackup(obj) {
  if (!obj || typeof obj !== 'object') {
    return { ok: false, erro: 'Arquivo JSON inválido.' };
  }
  if (typeof obj.editalProgresso !== 'object' && !Array.isArray(obj.flashcards)) {
    return { ok: false, erro: 'Este JSON não parece ser um backup da ferramenta Estudos ANPD.' };
  }
  return { ok: true };
}

export function getStorageSizeKB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || '';
    return Number((new Blob([raw]).size / 1024).toFixed(1));
  } catch {
    return 0;
  }
}
