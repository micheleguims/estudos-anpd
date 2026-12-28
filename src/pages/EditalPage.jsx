import { useMemo, useState } from 'react';
import {
  Search,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  StickyNote,
  FileCheck2,
  BookOpen,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext.jsx';
import {
  DISCIPLINAS,
  STATUS_OPTIONS,
  STATUS_MAP,
  calcularProgressoEdital,
  calcularRaioXQuestoes,
  formatDataBR,
} from '../utils/constants.js';

export default function EditalPage({ params, navigate }) {
  const { state, updateTopico, registrarRevisaoTopico } = useStudy();
  const [bloco, setBloco] = useState('todos');
  const [disciplinaFiltro, setDisciplinaFiltro] = useState(() => params?.get('disciplina') || 'todas');
  const [statusFiltro, setStatusFiltro] = useState('todos');
  const [busca, setBusca] = useState('');
  const [abertas, setAbertas] = useState(() => {
    const initial = params?.get('disciplina');
    if (initial) return { [initial]: true };
    return { 'protecao-dados': true, 'estatistica-prog': true };
  });
  const [notaAberta, setNotaAberta] = useState({});

  const progresso = useMemo(
    () => calcularProgressoEdital(state.editalProgresso),
    [state.editalProgresso],
  );

  const raioX = useMemo(
    () => calcularRaioXQuestoes(state.questoesStatus),
    [state.questoesStatus],
  );

  const disciplinasFiltradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return DISCIPLINAS.filter((d) => {
      if (bloco !== 'todos' && d.bloco !== bloco) return false;
      if (disciplinaFiltro !== 'todas' && d.id !== disciplinaFiltro) return false;
      return true;
    })
      .map((d) => {
        const topicos = d.topicos
          .map((t) => {
            const subFiltrados = t.subtopicos.filter((s) => {
              const st = state.editalProgresso[s.id]?.status || 'nao_iniciado';
              if (statusFiltro !== 'todos' && st !== statusFiltro) return false;
              if (q && !`${s.numero} ${s.titulo} ${t.titulo}`.toLowerCase().includes(q)) return false;
              return true;
            });

            if (t.subtopicos.length > 0) {
              if (subFiltrados.length === 0) return null;
              return { ...t, subtopicos: subFiltrados };
            }

            const st = state.editalProgresso[t.id]?.status || 'nao_iniciado';
            if (statusFiltro !== 'todos' && st !== statusFiltro) return null;
            if (q && !`${t.numero} ${t.titulo}`.toLowerCase().includes(q)) return null;
            return t;
          })
          .filter(Boolean);

        return { ...d, topicos };
      })
      .filter((d) => d.topicos.length > 0);
  }, [bloco, disciplinaFiltro, statusFiltro, busca, state.editalProgresso]);

  const toggleDisciplina = (id) => {
    setAbertas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderItemRow = (item, isSub = false) => {
    const prog = state.editalProgresso[item.id] || {
      status: 'nao_iniciado',
      revisoes: 0,
      ultimaRevisao: null,
      nota: '',
    };
    const statusInfo = STATUS_MAP[prog.status] || STATUS_OPTIONS[0];
    const showNota = !!notaAberta[item.id];

    return (
      <div
        key={item.id}
        className={`rounded-lg border transition ${
          isSub
            ? 'ml-4 border-slate-100 bg-slate-50/70 dark:border-slate-800/80 dark:bg-slate-900/50 sm:ml-6'
            : 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900'
        } px-3.5 py-2.5`}
      >
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1 text-sm">
            <span className="mr-2 font-mono text-xs font-semibold text-brand-600 dark:text-brand-400">
              {item.numero}
            </span>
            <span className="text-slate-800 dark:text-slate-200">{item.titulo}</span>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <select
              value={prog.status}
              onChange={(e) => updateTopico(item.id, { status: e.target.value })}
              className={`rounded-full border-0 px-2.5 py-1 text-xs font-semibold outline-none ring-1 ring-inset ring-black/10 dark:ring-white/10 ${statusInfo.badge}`}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              onClick={() => registrarRevisaoTopico(item.id)}
              title={prog.ultimaRevisao ? `Última revisão: ${formatDataBR(prog.ultimaRevisao)}` : 'Registrar revisão'}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3 w-3" />
              <span className="font-mono">{prog.revisoes || 0}</span>
            </button>

            <button
              onClick={() => setNotaAberta((p) => ({ ...p, [item.id]: !p[item.id] }))}
              title="Anotações"
              className={`rounded-full p-1.5 transition ${
                prog.nota
                  ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
              }`}
            >
              <StickyNote className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {(prog.ultimaRevisao || showNota) && (
          <div className="mt-2 space-y-2 border-t border-slate-100 pt-2 dark:border-slate-800">
            {prog.ultimaRevisao && (
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Última revisão registrada em {formatDataBR(prog.ultimaRevisao)}
              </div>
            )}
            {showNota && (
              <textarea
                value={prog.nota || ''}
                onChange={(e) => updateTopico(item.id, { nota: e.target.value })}
                rows={2}
                placeholder="Suas anotações, pegadinhas Cebraspe ou links de resumo para este tópico..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950"
              />
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Edital Verticalizado — Cargo 1</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            100% fiel ao Item 17 do Edital nº 1/2026 (ANPD — Dados e Regulação). {progresso.dominados}/{progresso.total} itens dominados ({progresso.pctDominado}%).
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setAbertas(Object.fromEntries(DISCIPLINAS.map((d) => [d.id, true])))}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
          >
            Expandir tudo
          </button>
          <button
            onClick={() => setAbertas({})}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
          >
            Recolher tudo
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar tópico (ex.: LGPD, CRISP-DM, 15.211, regressão)..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <select
          value={bloco}
          onChange={(e) => {
            setBloco(e.target.value);
            setDisciplinaFiltro('todas');
          }}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="todos">Todos os blocos</option>
          <option value="basicos">Conhecimentos Básicos (50 itens)</option>
          <option value="especificos">Conhecimentos Específicos (70 itens)</option>
        </select>

        <select
          value={statusFiltro}
          onChange={(e) => setStatusFiltro(e.target.value)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="todos">Todos os status</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.key} value={opt.key}>{opt.label}</option>
          ))}
        </select>

        <div className="flex flex-wrap gap-1.5 md:col-span-4">
          <button
            onClick={() => setDisciplinaFiltro('todas')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              disciplinaFiltro === 'todas'
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Todas (10)
          </button>
          {DISCIPLINAS.filter((d) => bloco === 'todos' || d.bloco === bloco).map((d) => (
            <button
              key={d.id}
              onClick={() => {
                setDisciplinaFiltro(d.id);
                setAbertas((prev) => ({ ...prev, [d.id]: true }));
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                disciplinaFiltro === d.id
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {d.nomeCurto}
            </button>
          ))}
        </div>
      </div>

      {/* Discipline Accordions */}
      <div className="space-y-4">
        {disciplinasFiltradas.map((d) => {
          const isOpen = !!abertas[d.id] || !!busca.trim() || disciplinaFiltro === d.id;
          const st = progresso.porDisciplina[d.id];
          return (
            <section
              key={d.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                onClick={() => toggleDisciplina(d.id)}
                className="flex w-full flex-col gap-3 px-5 py-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  {isOpen ? (
                    <ChevronDown className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronRight className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.cor }} />
                      <h2 className="text-sm font-bold sm:text-base">{d.nome}</h2>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {d.bloco === 'basicos' ? 'Básicos' : 'Específicos'}
                      </span>
                      {raioX.porDisciplina[d.id]?.total > 0 && (
                        <span
                          className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            raioX.porDisciplina[d.id].pctErro >= 40
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                              : raioX.porDisciplina[d.id].pctLiquida >= 60
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          }`}
                        >
                          {raioX.porDisciplina[d.id].pctLiquida}% líq. · {raioX.porDisciplina[d.id].erros} erro(s)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 pl-8 sm:pl-0">
                  <div className="w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-2 rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${st.pctDominado}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {st.dominados}/{st.total} ({st.pctDominado}%)
                  </span>
                </div>
              </button>

              {isOpen && (
                <div className="space-y-3 border-t border-slate-100 p-4 dark:border-slate-800">
                  {/* Quick links to Simulados / Legislacao */}
                  <div className="flex flex-wrap gap-2 pb-1">
                    <button
                      onClick={() => navigate('simulados', { disciplina: d.id })}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300"
                    >
                      <FileCheck2 className="h-3.5 w-3.5" /> Questões Cebraspe desta disciplina
                    </button>
                    {d.legislacoes.length > 0 && (
                      <button
                        onClick={() => navigate('legislacao', { norma: d.legislacoes[0] })}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-300"
                      >
                        <BookOpen className="h-3.5 w-3.5" /> Ler legislações relacionadas ({d.legislacoes.length})
                      </button>
                    )}
                  </div>

                  {d.topicos.map((t) =>
                    t.subtopicos.length > 0 ? (
                      <div key={t.id} className="space-y-1.5">
                        <div className="px-2 pt-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          <span className="mr-1.5 font-mono text-brand-600 dark:text-brand-400">{t.numero}</span>
                          {t.titulo}
                        </div>
                        <div className="space-y-1.5">
                          {t.subtopicos.map((s) => renderItemRow(s, true))}
                        </div>
                      </div>
                    ) : (
                      renderItemRow(t, false)
                    ),
                  )}
                </div>
              )}
            </section>
          );
        })}

        {disciplinasFiltradas.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700">
            Nenhum tópico encontrado com os filtros selecionados.
          </div>
        )}
      </div>
    </div>
  );
}
