import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { loadState, saveState, getInitialState, validateBackup } from '../utils/storage.js';
import { calcularProximoSM2, isDueToday } from '../utils/sm2.js';

const StudyContext = createContext(null);

export function StudyProvider({ children }) {
  const [state, setState] = useState(() => loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.tema === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.tema]);

  const toggleTema = useCallback(() => {
    setState((prev) => ({ ...prev, tema: prev.tema === 'dark' ? 'light' : 'dark' }));
  }, []);

  // --- EDITAL ---
  const updateTopico = useCallback((topicoId, patch) => {
    setState((prev) => {
      const current = prev.editalProgresso[topicoId] || {
        status: 'nao_iniciado',
        revisoes: 0,
        ultimaRevisao: null,
        nota: '',
      };
      return {
        ...prev,
        editalProgresso: {
          ...prev.editalProgresso,
          [topicoId]: { ...current, ...patch },
        },
      };
    });
  }, []);

  const registrarRevisaoTopico = useCallback((topicoId) => {
    setState((prev) => {
      const current = prev.editalProgresso[topicoId] || {
        status: 'em_estudo',
        revisoes: 0,
        ultimaRevisao: null,
        nota: '',
      };
      return {
        ...prev,
        editalProgresso: {
          ...prev.editalProgresso,
          [topicoId]: {
            ...current,
            revisoes: (current.revisoes || 0) + 1,
            ultimaRevisao: new Date().toISOString(),
            status: current.status === 'nao_iniciado' ? 'revisar' : current.status,
          },
        },
      };
    });
  }, []);

  // --- SIMULADOS ---
  const registrarSimulado = useCallback((simulado, statusMapPatch = {}) => {
    setState((prev) => ({
      ...prev,
      simuladosHistorico: [simulado, ...prev.simuladosHistorico].slice(0, 100),
      questoesStatus: {
        ...prev.questoesStatus,
        ...statusMapPatch,
      },
    }));
  }, []);

  const adicionarQuestoesCustom = useCallback((novas) => {
    setState((prev) => {
      const byId = new Map(prev.questoesCustom.map((q) => [q.id, q]));
      for (const q of novas) {
        byId.set(q.id, q);
      }
      return { ...prev, questoesCustom: [...byId.values()] };
    });
  }, []);

  const removerQuestaoCustom = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      questoesCustom: prev.questoesCustom.filter((q) => q.id !== id),
    }));
  }, []);

  // --- CICLO & SESSÕES ---
  const updateCicloConfig = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      cicloConfig: { ...prev.cicloConfig, ...patch },
    }));
  }, []);

  const registrarSessao = useCallback((sessao, avancarCiclo = true) => {
    setState((prev) => {
      const total = prev.cicloConfig.itens.length || 1;
      const proxIndice = avancarCiclo ? (prev.cicloConfig.indiceAtual + 1) % total : prev.cicloConfig.indiceAtual;
      return {
        ...prev,
        sessoesEstudo: [{ ...sessao, id: sessao.id || `ses-${Date.now()}` }, ...prev.sessoesEstudo],
        cicloConfig: { ...prev.cicloConfig, indiceAtual: proxIndice },
      };
    });
  }, []);

  const removerSessao = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      sessoesEstudo: prev.sessoesEstudo.filter((s) => s.id !== id),
    }));
  }, []);

  // --- FLASHCARDS ---
  const revisarFlashcard = useCallback((id, quality) => {
    setState((prev) => ({
      ...prev,
      flashcards: prev.flashcards.map((fc) =>
        fc.id === id ? { ...fc, ...calcularProximoSM2(fc, quality) } : fc,
      ),
    }));
  }, []);

  const criarFlashcard = useCallback((dados) => {
    const novo = {
      id: `fc-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      disciplinaId: dados.disciplinaId || 'protecao-dados',
      origem: dados.origem || 'usuario',
      frente: dados.frente.trim(),
      verso: dados.verso.trim(),
      intervalo: 0,
      repeticoes: 0,
      fatorFacilidade: 2.5,
      proximaRevisao: null,
      ultimaRevisao: null,
    };
    setState((prev) => ({
      ...prev,
      flashcards: [novo, ...prev.flashcards],
    }));
    return novo;
  }, []);

  const editarFlashcard = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      flashcards: prev.flashcards.map((fc) => (fc.id === id ? { ...fc, ...patch } : fc)),
    }));
  }, []);

  const excluirFlashcard = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      flashcards: prev.flashcards.filter((fc) => fc.id !== id),
    }));
  }, []);

  // --- LEGISLAÇÃO ---
  const toggleArtigoLido = useCallback((normaId, artigo) => {
    setState((prev) => {
      const atual = prev.legislacaoProgresso[normaId] || { artigosLidos: [], nota: '', textoCustom: '' };
      const jaLido = atual.artigosLidos.includes(artigo);
      return {
        ...prev,
        legislacaoProgresso: {
          ...prev.legislacaoProgresso,
          [normaId]: {
            ...atual,
            artigosLidos: jaLido
              ? atual.artigosLidos.filter((a) => a !== artigo)
              : [...atual.artigosLidos, artigo],
          },
        },
      };
    });
  }, []);

  const updateLegislacaoMeta = useCallback((normaId, patch) => {
    setState((prev) => {
      const atual = prev.legislacaoProgresso[normaId] || { artigosLidos: [], nota: '', textoCustom: '' };
      return {
        ...prev,
        legislacaoProgresso: {
          ...prev.legislacaoProgresso,
          [normaId]: { ...atual, ...patch },
        },
      };
    });
  }, []);

  // --- BACKUP ---
  const exportarBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const data = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `estudos-anpd-backup-${data}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importarBackup = useCallback((jsonObj) => {
    const valid = validateBackup(jsonObj);
    if (!valid.ok) return valid;
    const base = getInitialState();
    setState({
      ...base,
      ...jsonObj,
      cicloConfig: {
        ...base.cicloConfig,
        ...(jsonObj.cicloConfig || {}),
      },
      flashcards: Array.isArray(jsonObj.flashcards) ? jsonObj.flashcards : base.flashcards,
    });
    return { ok: true };
  }, []);

  const resetarTudo = useCallback(() => {
    setState(getInitialState());
  }, []);

  const flashcardsPendentesHoje = useMemo(
    () => state.flashcards.filter((fc) => isDueToday(fc)).length,
    [state.flashcards],
  );

  const value = {
    state,
    flashcardsPendentesHoje,
    toggleTema,
    updateTopico,
    registrarRevisaoTopico,
    registrarSimulado,
    adicionarQuestoesCustom,
    removerQuestaoCustom,
    updateCicloConfig,
    registrarSessao,
    removerSessao,
    revisarFlashcard,
    criarFlashcard,
    editarFlashcard,
    excluirFlashcard,
    toggleArtigoLido,
    updateLegislacaoMeta,
    exportarBackup,
    importarBackup,
    resetarTudo,
  };

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy deve ser usado dentro de StudyProvider');
  return ctx;
}
