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

  const toggleSidebar = useCallback(() => {
    setState((prev) => ({ ...prev, sidebarRecolhida: !prev.sidebarRecolhida }));
  }, []);

  const toggleOcultarQuestao = useCallback((id) => {
    setState((prev) => {
      const lista = prev.questoesOcultas || [];
      const jaOculta = lista.includes(id);
      return {
        ...prev,
        questoesOcultas: jaOculta ? lista.filter((x) => x !== id) : [...lista, id],
      };
    });
  }, []);

  const restaurarQuestoesOcultas = useCallback(() => {
    setState((prev) => ({ ...prev, questoesOcultas: [] }));
  }, []);

  const updateConfigSimulado = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      configSimulado: { ...(prev.configSimulado || {}), ...patch },
    }));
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

  // Helper puro: cria ou reativa flashcard SM-2 para uma questão errada/em branco sem duplicar
  const upsertFlashcardsFromQuestoes = (flashcardsAtuais, itens, configSimulado) => {
    const autoErro = configSimulado?.autoFlashcardErro !== false;
    const autoBranco = Boolean(configSimulado?.autoFlashcardBranco);
    if (!autoErro && !autoBranco) return flashcardsAtuais;

    let lista = [...flashcardsAtuais];
    let mudou = false;

    for (const { questao, resposta } of itens) {
      if (!questao || questao.gabarito === 'X') continue;
      const isBranco = !resposta || resposta === 'B';
      const isErro = !isBranco && resposta !== questao.gabarito;
      if ((isErro && autoErro) || (isBranco && autoBranco)) {
        const idx = lista.findIndex((fc) => fc.questaoId === questao.id);
        if (idx !== -1) {
          // Já existe: não duplica, apenas puxa de volta para "Revisar hoje"
          lista[idx] = {
            ...lista[idx],
            proximaRevisao: null,
            intervalo: 0,
            repeticoes: 0,
          };
          mudou = true;
        } else {
          const tipoLabel = isErro ? 'auto-erro' : 'auto-branco';
          lista.unshift({
            id: `fc-auto-${questao.id}`,
            questaoId: questao.id,
            disciplinaId: questao.disciplinaId,
            origem: `${questao.orgao} ${questao.ano} #${questao.numeroItem} (${tipoLabel})`,
            frente: `[${questao.orgao} ${questao.ano} · Item ${questao.numeroItem}] ${questao.enunciado}`,
            verso: `Gabarito oficial Cebraspe: ${questao.gabarito === 'C' ? 'CERTO' : 'ERRADO'}.${
              questao.textoAssociado ? `\n\nContexto: ${questao.textoAssociado.slice(0, 320)}${questao.textoAssociado.length > 320 ? '...' : ''}` : ''
            }`,
            intervalo: 0,
            repeticoes: 0,
            fatorFacilidade: 2.5,
            proximaRevisao: null,
            ultimaRevisao: null,
          });
          mudou = true;
        }
      }
    }
    return mudou ? lista : flashcardsAtuais;
  };

  // --- SIMULADOS ---
  const registrarResultadoQuestaoUnica = useCallback((questao, resposta) => {
    if (!questao || questao.gabarito === 'X') return;
    const now = new Date().toISOString();
    const isBranco = !resposta || resposta === 'B';
    const acertou = !isBranco && resposta === questao.gabarito;
    setState((prev) => {
      const old = prev.questoesStatus[questao.id] || {};
      const nextStatus = {
        ...prev.questoesStatus,
        [questao.id]: {
          disciplinaId: questao.disciplinaId,
          ultimaResposta: isBranco ? 'B' : resposta,
          acertou,
          acertos: (old.acertos || 0) + (acertou ? 1 : 0),
          erros: (old.erros || 0) + (!isBranco && !acertou ? 1 : 0),
          brancos: (old.brancos || 0) + (isBranco ? 1 : 0),
          data: now,
        },
      };
      const nextFlashcards = upsertFlashcardsFromQuestoes(
        prev.flashcards,
        [{ questao, resposta: isBranco ? 'B' : resposta }],
        prev.configSimulado,
      );
      return { ...prev, questoesStatus: nextStatus, flashcards: nextFlashcards };
    });
  }, []);

  const registrarSimulado = useCallback((simulado, statusMapPatch = {}, itensParaAutoCard = []) => {
    setState((prev) => {
      const nextStatus = { ...prev.questoesStatus };
      for (const [id, patch] of Object.entries(statusMapPatch)) {
        const old = nextStatus[id] || {};
        // Se a questão já foi contabilizada individualmente no Modo Treino, apenas mantém o snapshot mais recente
        const jaContabilizada = patch.jaContabilizada;
        if (jaContabilizada && old.data && old.ultimaResposta === patch.ultimaResposta) {
          nextStatus[id] = { ...old, disciplinaId: patch.disciplinaId || old.disciplinaId };
        } else {
          const isBranco = patch.ultimaResposta === 'B';
          const acertou = Boolean(patch.acertou);
          nextStatus[id] = {
            disciplinaId: patch.disciplinaId || old.disciplinaId,
            ultimaResposta: patch.ultimaResposta,
            acertou,
            acertos: (old.acertos || 0) + (acertou ? 1 : 0),
            erros: (old.erros || 0) + (!isBranco && !acertou ? 1 : 0),
            brancos: (old.brancos || 0) + (isBranco ? 1 : 0),
            data: patch.data,
          };
        }
      }
      const nextFlashcards =
        itensParaAutoCard.length > 0
          ? upsertFlashcardsFromQuestoes(prev.flashcards, itensParaAutoCard, prev.configSimulado)
          : prev.flashcards;

      return {
        ...prev,
        simuladosHistorico: [simulado, ...prev.simuladosHistorico].slice(0, 100),
        questoesStatus: nextStatus,
        flashcards: nextFlashcards,
      };
    });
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
    toggleSidebar,
    toggleOcultarQuestao,
    restaurarQuestoesOcultas,
    updateConfigSimulado,
    updateTopico,
    registrarRevisaoTopico,
    registrarResultadoQuestaoUnica,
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
