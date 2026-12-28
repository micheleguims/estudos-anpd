import { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Save,
  Trash2,
  Calendar,
  Settings,
  Plus,
  Minus,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext.jsx';
import {
  DISCIPLINAS,
  DISCIPLINA_MAP,
  EDITAL,
  TIPOS_SESSAO,
  calcularRaioXQuestoes,
  formatDataBR,
  formatDuracao,
} from '../utils/constants.js';

const PRESETS = [
  { id: 'livre', label: 'Livre', segundos: 0 },
  { id: 'pomo50', label: '50 / 10', segundos: 50 * 60 },
  { id: 'pomo25', label: '25 / 5', segundos: 25 * 60 },
];

export default function CicloPage() {
  const { state, updateCicloConfig, registrarSessao, removerSessao } = useStudy();
  const { cicloConfig, sessoesEstudo } = state;

  const [preset, setPreset] = useState('pomo50');
  const [segundos, setSegundos] = useState(50 * 60);
  const [tempoDecorrido, setTempoDecorrido] = useState(0);
  const [rodando, setRodando] = useState(false);

  const itemAtual = cicloConfig.itens[cicloConfig.indiceAtual % cicloConfig.itens.length];
  const [disciplinaId, setDisciplinaId] = useState(itemAtual?.disciplinaId || 'protecao-dados');
  const [tipo, setTipo] = useState('Teoria');
  const [minutosManual, setMinutosManual] = useState('');
  const [obs, setObs] = useState('');
  const [editarPesos, setEditarPesos] = useState(false);

  useEffect(() => {
    if (itemAtual?.disciplinaId && !rodando && tempoDecorrido === 0) {
      setDisciplinaId(itemAtual.disciplinaId);
    }
  }, [itemAtual?.disciplinaId, rodando, tempoDecorrido]);

  useEffect(() => {
    if (!rodando) return undefined;
    const t = setInterval(() => {
      setTempoDecorrido((d) => d + 1);
      if (preset !== 'livre') {
        setSegundos((s) => {
          if (s <= 1) {
            setRodando(false);
            return 0;
          }
          return s - 1;
        });
      }
    }, 1000);
    return () => clearInterval(t);
  }, [rodando, preset]);

  const trocarPreset = (id) => {
    setRodando(false);
    setPreset(id);
    const p = PRESETS.find((x) => x.id === id);
    setSegundos(p.segundos);
    setTempoDecorrido(0);
  };

  const resetarTimer = () => {
    setRodando(false);
    const p = PRESETS.find((x) => x.id === preset);
    setSegundos(p.segundos);
    setTempoDecorrido(0);
  };

  const handleSalvarSessao = (e) => {
    e.preventDefault();
    const duracaoSeg = minutosManual
      ? Math.max(60, Math.round(Number(minutosManual) * 60))
      : tempoDecorrido;
    if (duracaoSeg <= 0) return;
    registrarSessao({
      data: new Date().toISOString(),
      disciplinaId,
      tipo,
      duracaoSeg,
      obs: obs.trim(),
    });
    setObs('');
    setMinutosManual('');
    resetarTimer();
  };

  const ajustarPeso = (idx, delta) => {
    const novos = cicloConfig.itens.map((it, i) =>
      i === idx ? { ...it, peso: Math.max(1, Math.min(8, it.peso + delta)) } : it,
    );
    updateCicloConfig({ itens: novos });
  };

  const resumoSemana = useMemo(() => {
    const limite = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const mapa = {};
    let totalSeg = 0;
    for (const s of sessoesEstudo) {
      if (new Date(s.data).getTime() >= limite) {
        mapa[s.disciplinaId] = (mapa[s.disciplinaId] || 0) + (s.duracaoSeg || 0);
        totalSeg += s.duracaoSeg || 0;
      }
    }
    return { mapa, totalSeg };
  }, [sessoesEstudo]);

  const marcos = [
    { data: EDITAL.concurso.cronograma.inscricaoInicio, label: 'Abertura das inscrições' },
    { data: EDITAL.concurso.cronograma.inscricaoFim, label: 'Encerramento das inscrições' },
    { data: '2027-02-28', label: 'Meta: fechar 1ª leitura do edital' },
    { data: '2027-03-28', label: 'Meta: reta final (simulados completos 120 itens)' },
    { data: EDITAL.concurso.cronograma.dataProva, label: 'Prova Objetiva e Discursiva ANPD' },
  ];

  const totalPesos = cicloConfig.itens.reduce((acc, it) => acc + it.peso, 0);

  const raioX = useMemo(
    () => calcularRaioXQuestoes(state.questoesStatus),
    [state.questoesStatus],
  );

  const sugestaoPeso = useMemo(() => {
    const pior = raioX.pontosFracos.find((p) => p.erros >= 2 && p.pctErro >= 35);
    if (!pior) return null;
    const item = cicloConfig.itens.find((it) => it.disciplinaId === pior.disciplinaId);
    if (!item || item.peso >= 6) return null;
    return { ...pior, pesoAtual: item.peso, pesoSugerido: Math.min(6, item.peso + 1) };
  }, [raioX, cicloConfig.itens]);

  const aplicarSugestaoPeso = () => {
    if (!sugestaoPeso) return;
    const novos = cicloConfig.itens.map((it) =>
      it.disciplinaId === sugestaoPeso.disciplinaId ? { ...it, peso: sugestaoPeso.pesoSugerido } : it,
    );
    updateCicloConfig({ itens: novos });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ciclo de Estudos & Cronômetro</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Organize sua rotação até 18/04/2027 com peso maior para Específicos (70 itens) e Proteção de Dados.
          </p>
        </div>
        <button
          onClick={() => setEditarPesos((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
        >
          <Settings className="h-3.5 w-3.5" /> {editarPesos ? 'Concluir ajustes' : 'Ajustar pesos e meta'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Timer + Registration */}
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Próxima do ciclo: <span className="text-brand-600 dark:text-brand-400">{DISCIPLINA_MAP[itemAtual?.disciplinaId]?.nomeCurto}</span>
              </div>
              <div className="flex gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => trocarPreset(p.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      preset === p.id
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="my-6 text-center">
              <div className="font-mono text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-7xl">
                {preset === 'livre' ? formatDuracao(tempoDecorrido) : formatDuracao(segundos)}
              </div>
              <div className="mt-2 text-xs text-slate-500">
                Tempo registrado nesta sessão: <span className="font-mono font-semibold">{formatDuracao(tempoDecorrido)}</span>
              </div>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  onClick={() => setRodando((r) => !r)}
                  className={`inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold text-white shadow-sm transition ${
                    rodando ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {rodando ? <><Pause className="h-4 w-4" /> Pausar</> : <><Play className="h-4 w-4" /> Iniciar</>}
                </button>
                <button
                  onClick={resetarTimer}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950"
                >
                  <RotateCcw className="h-4 w-4" /> Zerar
                </button>
              </div>
            </div>

            <form onSubmit={handleSalvarSessao} className="space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={disciplinaId}
                  onChange={(e) => setDisciplinaId(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  {DISCIPLINAS.map((d) => (
                    <option key={d.id} value={d.id}>{d.nomeCurto}</option>
                  ))}
                </select>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  {TIPOS_SESSAO.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <input
                  type="number"
                  min="1"
                  max="600"
                  value={minutosManual}
                  onChange={(e) => setMinutosManual(e.target.value)}
                  placeholder="Ou digite minutos manual"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={obs}
                  onChange={(e) => setObs(e.target.value)}
                  placeholder="Observação rápida (ex.: LGPD arts. 1º a 22, 20 questões ANATEL)..."
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <button
                  type="submit"
                  disabled={!minutosManual && tempoDecorrido === 0}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" /> Registrar e avançar ciclo
                </button>
              </div>
            </form>
          </div>

          {/* Weekly history */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Histórico de Sessões</h2>
              <span className="font-mono text-xs font-semibold text-brand-600 dark:text-brand-400">
                7 dias: {(resumoSemana.totalSeg / 3600).toFixed(1)}h / {cicloConfig.metaHorasSemanais}h
              </span>
            </div>
            {sessoesEstudo.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">Nenhuma sessão registrada ainda.</p>
            ) : (
              <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                {sessoesEstudo.slice(0, 15).map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: DISCIPLINA_MAP[s.disciplinaId]?.cor || '#64748b' }} />
                        <span className="font-semibold">{DISCIPLINA_MAP[s.disciplinaId]?.nomeCurto || s.disciplinaId}</span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {s.tipo}
                        </span>
                      </div>
                      {s.obs && <div className="mt-0.5 truncate text-xs text-slate-500">{s.obs}</div>}
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <div className="text-right">
                        <div className="font-mono text-xs font-bold">{Math.round(s.duracaoSeg / 60)} min</div>
                        <div className="text-[10px] text-slate-400">{formatDataBR(s.data)}</div>
                      </div>
                      <button
                        onClick={() => removerSessao(s.id)}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                        title="Remover sessão"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Cycle Queue & Timeline */}
        <div className="space-y-4">
          {sugestaoPeso && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50/80 p-4 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="font-bold">Recalibração sugerida pelos seus erros</div>
              <p className="mt-1">
                <strong>{sugestaoPeso.nomeCurto}</strong> está com <strong>{sugestaoPeso.pctErro}% de erro</strong> ({sugestaoPeso.erros} erros). Sugerimos subir o peso de {sugestaoPeso.pesoAtual} para {sugestaoPeso.pesoSugerido}.
              </p>
              <button
                onClick={aplicarSugestaoPeso}
                className="mt-2.5 rounded-lg bg-amber-600 px-3 py-1.5 font-bold text-white hover:bg-amber-700"
              >
                Aplicar sugestão
              </button>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">Fila do Ciclo</h2>
            {editarPesos && (
              <div className="mt-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-950">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Meta semanal (horas):
                </label>
                <input
                  type="number"
                  min="2"
                  max="70"
                  value={cicloConfig.metaHorasSemanais}
                  onChange={(e) => updateCicloConfig({ metaHorasSemanais: Number(e.target.value) || 10 })}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            )}
            <div className="mt-3 space-y-1.5">
              {cicloConfig.itens.map((it, idx) => {
                const d = DISCIPLINA_MAP[it.disciplinaId];
                const isNext = idx === cicloConfig.indiceAtual % cicloConfig.itens.length;
                const pct = totalPesos ? Math.round((it.peso / totalPesos) * 100) : 0;
                const horasIdeal = ((it.peso / (totalPesos || 1)) * cicloConfig.metaHorasSemanais).toFixed(1);
                return (
                  <div
                    key={it.disciplinaId}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs transition ${
                      isNext
                        ? 'bg-emerald-50 ring-1 ring-emerald-400/50 dark:bg-emerald-950/40'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <button
                      onClick={() => updateCicloConfig({ indiceAtual: idx })}
                      className="flex min-w-0 items-center gap-2 text-left"
                    >
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: d?.cor }} />
                      <span className={`truncate ${isNext ? 'font-bold text-emerald-800 dark:text-emerald-300' : 'font-medium'}`}>
                        {d?.nomeCurto}
                      </span>
                    </button>
                    {editarPesos ? (
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => ajustarPeso(idx, -1)} className="rounded bg-slate-200 p-0.5 dark:bg-slate-700">
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-4 text-center font-mono font-bold">{it.peso}</span>
                        <button onClick={() => ajustarPeso(idx, 1)} className="rounded bg-slate-200 p-0.5 dark:bg-slate-700">
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <span className="shrink-0 font-mono text-[11px] text-slate-500">
                        {horasIdeal}h ({pct}%)
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Calendar className="h-4 w-4 text-brand-500" /> Marcos até a Prova
            </h2>
            <ol className="mt-3 space-y-3 border-l-2 border-slate-200 pl-4 dark:border-slate-700">
              {marcos.map((m) => (
                <li key={m.label} className="relative text-xs">
                  <span className="absolute top-1 -left-[21px] h-2.5 w-2.5 rounded-full bg-brand-600 ring-2 ring-white dark:ring-slate-900" />
                  <div className="font-mono font-semibold text-brand-600 dark:text-brand-400">{formatDataBR(m.data)}</div>
                  <div className="text-slate-700 dark:text-slate-300">{m.label}</div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
