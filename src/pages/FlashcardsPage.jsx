import { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  RotateCw,
  Layers,
  X,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext.jsx';
import { DISCIPLINAS, DISCIPLINA_MAP, formatDataBR } from '../utils/constants.js';
import { SM2_OPTIONS, calcularProximoSM2, formatIntervalo, isDueToday } from '../utils/sm2.js';

const BTN_COLOR = {
  rose: 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200',
  amber: 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200',
  emerald: 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200',
  sky: 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200',
};

export default function FlashcardsPage() {
  const { state, revisarFlashcard, criarFlashcard, editarFlashcard, excluirFlashcard } = useStudy();
  const [tab, setTab] = useState('revisar'); // revisar | todos
  const [disciplinaFiltro, setDisciplinaFiltro] = useState('todas');
  const [virado, setVirado] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState({ disciplinaId: 'protecao-dados', frente: '', verso: '' });

  const filaHoje = useMemo(() => {
    return state.flashcards.filter((fc) => {
      if (disciplinaFiltro !== 'todas' && fc.disciplinaId !== disciplinaFiltro) return false;
      return isDueToday(fc);
    });
  }, [state.flashcards, disciplinaFiltro]);

  const todosFiltrados = useMemo(() => {
    return state.flashcards.filter((fc) => {
      if (disciplinaFiltro !== 'todas' && fc.disciplinaId !== disciplinaFiltro) return false;
      return true;
    });
  }, [state.flashcards, disciplinaFiltro]);

  const cardAtual = filaHoje[0] || null;

  const handleAvaliar = (quality) => {
    if (!cardAtual) return;
    revisarFlashcard(cardAtual.id, quality);
    setVirado(false);
  };

  const abrirNovo = () => {
    setEditandoId(null);
    setForm({ disciplinaId: disciplinaFiltro !== 'todas' ? disciplinaFiltro : 'protecao-dados', frente: '', verso: '' });
    setModalAberto(true);
  };

  const abrirEditar = (fc) => {
    setEditandoId(fc.id);
    setForm({ disciplinaId: fc.disciplinaId, frente: fc.frente, verso: fc.verso });
    setModalAberto(true);
  };

  const handleSalvarForm = (e) => {
    e.preventDefault();
    if (!form.frente.trim() || !form.verso.trim()) return;
    if (editandoId) {
      editarFlashcard(editandoId, form);
    } else {
      criarFlashcard(form);
    }
    setModalAberto(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Flashcards (Revisão Espaçada SM-2)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {filaHoje.length} card(s) pendente(s) para revisão hoje · Total: {state.flashcards.length} cards (inclui novidades 2025/2026 do edital).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab('revisar')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === 'revisar'
                ? 'bg-brand-600 text-white'
                : 'border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
            }`}
          >
            Revisar Hoje ({filaHoje.length})
          </button>
          <button
            onClick={() => setTab('todos')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === 'todos'
                ? 'bg-brand-600 text-white'
                : 'border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
            }`}
          >
            Gerenciar Todos
          </button>
          <button
            onClick={abrirNovo}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" /> Novo Card
          </button>
        </div>
      </div>

      {/* Discipline Filter */}
      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => {
            setDisciplinaFiltro('todas');
            setVirado(false);
          }}
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            disciplinaFiltro === 'todas'
              ? 'bg-brand-600 text-white'
              : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'
          }`}
        >
          Todas
        </button>
        {DISCIPLINAS.map((d) => (
          <button
            key={d.id}
            onClick={() => {
              setDisciplinaFiltro(d.id);
              setVirado(false);
            }}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              disciplinaFiltro === d.id
                ? 'bg-brand-600 text-white'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'
            }`}
          >
            {d.nomeCurto}
          </button>
        ))}
      </div>

      {/* REVIEW TAB */}
      {tab === 'revisar' && (
        <div className="mx-auto max-w-2xl">
          {!cardAtual ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-10 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
              <h2 className="mt-3 text-lg font-bold text-emerald-900 dark:text-emerald-200">
                Tudo revisado por hoje!
              </h2>
              <p className="mt-1 text-sm text-emerald-800/80 dark:text-emerald-300/80">
                Você zerou a fila de revisão espaçada para este filtro. Volte amanhã ou crie novos cards a partir dos seus erros nos simulados.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div
                onClick={() => setVirado((v) => !v)}
                className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:border-brand-400 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span
                    className="rounded-full px-2.5 py-0.5 font-semibold text-white"
                    style={{ backgroundColor: DISCIPLINA_MAP[cardAtual.disciplinaId]?.cor || '#475569' }}
                  >
                    {DISCIPLINA_MAP[cardAtual.disciplinaId]?.nomeCurto || cardAtual.disciplinaId}
                  </span>
                  <span className="text-slate-400">
                    {cardAtual.origem === 'estudo_edital' ? 'Resumo de edital' : cardAtual.origem}
                  </span>
                </div>

                <div className="mt-6 min-h-[150px] flex flex-col justify-center">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {virado ? 'Resposta / Verso' : 'Pergunta / Frente'}
                  </div>
                  <p className="mt-2 whitespace-pre-line text-base leading-relaxed font-medium text-slate-900 dark:text-slate-100 sm:text-lg">
                    {virado ? cardAtual.verso : cardAtual.frente}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-3 text-xs text-slate-400 dark:border-slate-800">
                  <RotateCw className="h-3.5 w-3.5" />
                  Clique no card para {virado ? 'ver a pergunta' : 'revelar a resposta'}
                </div>
              </div>

              {virado && (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {SM2_OPTIONS.map((opt) => {
                    const prev = calcularProximoSM2(cardAtual, opt.quality);
                    return (
                      <button
                        key={opt.key}
                        onClick={() => handleAvaliar(opt.quality)}
                        className={`rounded-xl border p-3 text-center transition ${BTN_COLOR[opt.color]}`}
                      >
                        <div className="text-sm font-bold">{opt.label}</div>
                        <div className="mt-0.5 font-mono text-[11px] opacity-80">
                          {formatIntervalo(prev.intervalo)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ALL CARDS TAB */}
      {tab === 'todos' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {todosFiltrados.map((fc) => (
            <div key={fc.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start justify-between gap-2">
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white"
                  style={{ backgroundColor: DISCIPLINA_MAP[fc.disciplinaId]?.cor || '#475569' }}
                >
                  {DISCIPLINA_MAP[fc.disciplinaId]?.nomeCurto}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => abrirEditar(fc)}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                    title="Editar"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => excluirFlashcard(fc.id)}
                    className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                    title="Excluir"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-sm font-semibold">{fc.frente}</p>
              <p className="mt-1.5 line-clamp-3 text-xs text-slate-500 dark:text-slate-400">{fc.verso}</p>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] text-slate-400 dark:border-slate-800">
                <span>Intervalo: {fc.intervalo ? `${fc.intervalo}d` : 'novo'}</span>
                <span>Próx.: {fc.proximaRevisao ? formatDataBR(fc.proximaRevisao) : 'Hoje'}</span>
              </div>
            </div>
          ))}
          {todosFiltrados.length === 0 && (
            <div className="col-span-full py-10 text-center text-sm text-slate-500">
              <Layers className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              Nenhum flashcard encontrado.
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSalvarForm}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">{editandoId ? 'Editar Flashcard' : 'Novo Flashcard'}</h3>
              <button type="button" onClick={() => setModalAberto(false)} className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">Disciplina</label>
              <select
                value={form.disciplinaId}
                onChange={(e) => setForm({ ...form, disciplinaId: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {DISCIPLINAS.map((d) => (
                  <option key={d.id} value={d.id}>{d.nomeCurto}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">Frente (Pergunta)</label>
              <textarea
                rows={3}
                value={form.frente}
                onChange={(e) => setForm({ ...form, frente: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">Verso (Resposta)</label>
              <textarea
                rows={4}
                value={form.verso}
                onChange={(e) => setForm({ ...form, verso: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Salvar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
