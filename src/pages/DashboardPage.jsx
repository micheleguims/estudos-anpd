import { useMemo } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  FileCheck2,
  Layers,
  AlertCircle,
  ArrowRight,
  Play,
  BookOpen,
  TrendingUp,
  Target,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext.jsx';
import {
  EDITAL,
  DISCIPLINAS,
  calcularProgressoEdital,
  calcularRaioXQuestoes,
  diasAte,
  formatDataBR,
} from '../utils/constants.js';

export default function DashboardPage({ navigate }) {
  const { state, flashcardsPendentesHoje } = useStudy();

  const progresso = useMemo(
    () => calcularProgressoEdital(state.editalProgresso),
    [state.editalProgresso],
  );

  const raioX = useMemo(
    () => calcularRaioXQuestoes(state.questoesStatus),
    [state.questoesStatus],
  );

  const diasProva = diasAte(EDITAL.concurso.cronograma.dataProva);
  const diasFimInscricao = diasAte(EDITAL.concurso.cronograma.inscricaoFim);
  const inscricaoAberta = diasAte(EDITAL.concurso.cronograma.inscricaoInicio) <= 0 && diasFimInscricao >= 0;

  const horasSemana = useMemo(() => {
    const limite = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const totalSeg = state.sessoesEstudo
      .filter((s) => new Date(s.data).getTime() >= limite)
      .reduce((acc, s) => acc + (s.duracaoSeg || 0), 0);
    return totalSeg / 3600;
  }, [state.sessoesEstudo]);

  const mediaLiquida = useMemo(() => {
    if (state.simuladosHistorico.length === 0) return null;
    const somaPct = state.simuladosHistorico.reduce((acc, sim) => {
      const validos = sim.totalValidos || sim.totalQuestoes || 1;
      return acc + (sim.pontuacaoLiquida / validos) * 100;
    }, 0);
    return Math.round(somaPct / state.simuladosHistorico.length);
  }, [state.simuladosHistorico]);

  const meta = state.cicloConfig.metaHorasSemanais || 16;
  const pctSemana = Math.min(100, Math.round((horasSemana / meta) * 100));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-900 via-brand-800 to-slate-900 p-6 text-white shadow-lg">
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-white/15">
              <span>{EDITAL.concurso.edital}</span>
              <span>•</span>
              <span>Banca Cebraspe</span>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Cargo 1 — Dados e Regulação
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              Especialista em Regulação de Proteção de Dados · 10 vagas imediatas + CR · 50 itens Básicos + 70 Específicos (1 errada anula 1 certa).
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-4 rounded-xl bg-white/10 px-5 py-4 backdrop-blur-xs ring-1 ring-white/15">
            <CalendarClock className="h-8 w-8 text-emerald-400" />
            <div>
              <div className="font-mono text-3xl font-extrabold leading-none">
                {diasProva > 0 ? diasProva : 0}
              </div>
              <div className="mt-1 text-xs font-medium text-slate-300">
                dias até 18/04/2027
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Registration alert */}
      {inscricaoAberta && (
        <div className="flex flex-col gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              <strong>Inscrições abertas!</strong> De {formatDataBR(EDITAL.concurso.cronograma.inscricaoInicio)} até{' '}
              <strong>{formatDataBR(EDITAL.concurso.cronograma.inscricaoFim)}</strong> ({diasFimInscricao} dias restantes).
            </span>
          </div>
          <a
            href={EDITAL.concurso.pdfOficialUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold underline hover:text-amber-700 dark:hover:text-amber-100"
          >
            Abrir PDF oficial do edital <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Edital Dominado</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold">{progresso.pctDominado}%</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {progresso.dominados}/{progresso.total} itens
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${progresso.pctDominado}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Básicos: {progresso.basicos.pct}%</span>
            <span>Específicos: {progresso.especificos.pct}%</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Últimos 7 dias</span>
            <Clock className="h-4 w-4 text-brand-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold">{horasSemana.toFixed(1)}h</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">meta: {meta}h</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${pctSemana}%` }} />
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            {state.sessoesEstudo.length} sessões registradas no total
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Flashcards Hoje</span>
            <Layers className="h-4 w-4 text-violet-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold">{flashcardsPendentesHoje}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              de {state.flashcards.length} cards
            </span>
          </div>
          <button
            onClick={() => navigate('flashcards')}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 hover:underline dark:text-violet-400"
          >
            {flashcardsPendentesHoje > 0 ? 'Revisar fila de hoje' : 'Ver todos os flashcards'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Média Líquida (Cebraspe)</span>
            <TrendingUp className="h-4 w-4 text-sky-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold">{mediaLiquida !== null ? `${mediaLiquida}%` : '—'}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {state.simuladosHistorico.length} simulados
            </span>
          </div>
          <button
            onClick={() => navigate('simulados')}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:underline dark:text-sky-400"
          >
            Abrir simulados reais <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          onClick={() => navigate('ciclo')}
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-brand-400 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-500"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
            <Play className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold">Iniciar sessão no ciclo</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Cronômetro + registro automático</div>
          </div>
        </button>

        <button
          onClick={() => navigate('simulados')}
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-emerald-400 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold">Treinar questões Cebraspe</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Provas oficiais ANATEL, BCB e SERPRO</div>
          </div>
        </button>

        <button
          onClick={() => navigate('legislacao')}
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-amber-400 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-amber-500"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold">Ler legislação seca</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">LGPD, Lei 15.211/2025, MCI e mais</div>
          </div>
        </button>
      </div>

      {/* Raio-X de Pontos Fracos */}
      {raioX.pontosFracos.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold">
                <Target className="h-4 w-4 text-rose-500" /> Raio-X de Pontos Fracos (Questões Cebraspe)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Baseado nas {raioX.totalRespondidas} respostas registradas ({raioX.totalErros} erros, {raioX.totalBrancos} em branco).
              </p>
            </div>
            <button
              onClick={() => navigate('simulados')}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300"
            >
              Treinar erros <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {raioX.pontosFracos.slice(0, 6).map((item) => (
              <button
                key={item.disciplinaId}
                onClick={() => navigate('simulados', { disciplina: item.disciplinaId })}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-left transition hover:border-rose-300 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="truncate">{item.nomeCurto}</span>
                  <span className={`font-mono ${item.pctLiquida >= 50 ? 'text-emerald-600' : item.pctLiquida >= 0 ? 'text-amber-600' : 'text-rose-600'}`}>
                    {item.pctLiquida}% líq.
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{item.erros} erro(s) ({item.pctErro}%)</span>
                  <span>{item.brancos} branco(s)</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Progress per Discipline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">Progresso por Disciplina — Cargo 1</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clique em uma disciplina para abrir os tópicos correspondentes no Edital Verticalizado.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Mínimos oficiais: 10 Bás. · 21 Esp. · 36 Total
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
          {DISCIPLINAS.map((d) => {
            const st = progresso.porDisciplina[d.id];
            return (
              <button
                key={d.id}
                onClick={() => navigate('edital', { disciplina: d.id })}
                className="group rounded-lg p-2 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex min-w-0 items-center gap-2 font-medium">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: d.cor }} />
                    <span className="truncate group-hover:text-brand-600 dark:group-hover:text-brand-400">
                      {d.nomeCurto}
                    </span>
                    <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {d.bloco === 'basicos' ? 'Bás' : 'Esp'}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-xs text-slate-600 dark:text-slate-300">
                    {st.dominados}/{st.total} ({st.pctDominado}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="flex h-full">
                    <div
                      className="h-full bg-emerald-500 transition-all"
                      style={{ width: `${st.total ? (st.dominados / st.total) * 100 : 0}%` }}
                    />
                    <div
                      className="h-full bg-amber-400 transition-all"
                      style={{ width: `${st.total ? (st.revisar / st.total) * 100 : 0}%` }}
                    />
                    <div
                      className="h-full bg-sky-400 transition-all"
                      style={{ width: `${st.total ? (st.emEstudo / st.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Dominado</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" /> Revisar</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-sky-400" /> Em estudo</span>
        </div>
      </div>
    </div>
  );
}
