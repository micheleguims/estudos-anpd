import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  CheckCircle2,
  Circle,
  BookOpen,
  Star,
  StickyNote,
  FilePlus2,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext.jsx';
import { getDataUrl } from '../utils/constants.js';

function highlightText(text, query) {
  const q = query.trim();
  if (!q || q.length < 2) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={i} className="law-highlight">{part}</mark>
    ) : (
      part
    ),
  );
}

export default function LegislacaoPage({ params }) {
  const { state, toggleArtigoLido, updateLegislacaoMeta } = useStudy();
  const [manifest, setManifest] = useState(null);
  const [selectedId, setSelectedId] = useState(() => params?.get('norma') || 'lgpd');
  const [normaData, setNormaData] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [busca, setBusca] = useState('');
  const [filtroArtigo, setFiltroArtigo] = useState('');
  const [apenasDestaque, setApenasDestaque] = useState(false);
  const [mostrarNota, setMostrarNota] = useState(false);
  const [mostrarColar, setMostrarColar] = useState(false);

  useEffect(() => {
    fetch(getDataUrl('data/legislacoes-manifest.json'))
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => {
        setManifest(m);
        if (m && !params?.get('norma') && m.normas.length > 0) {
          setSelectedId(m.normas[0].id);
        }
      })
      .catch(() => null);
  }, [params]);

  const selectedMeta = useMemo(
    () => manifest?.normas.find((n) => n.id === selectedId) || null,
    [manifest, selectedId],
  );

  useEffect(() => {
    if (!selectedMeta) return;
    setApenasDestaque(false);
    setFiltroArtigo('');
    setBusca('');
    setMostrarColar(false);
    if (!selectedMeta.offlineDisponivel) {
      setNormaData(null);
      return;
    }
    setCarregando(true);
    fetch(getDataUrl(`data/legislacoes/${selectedMeta.id}.json`))
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setNormaData(d);
        setCarregando(false);
      })
      .catch(() => {
        setNormaData(null);
        setCarregando(false);
      });
  }, [selectedMeta]);

  const grupos = useMemo(() => {
    if (!manifest) return [];
    const map = new Map();
    for (const n of manifest.normas) {
      if (!map.has(n.eixo)) map.set(n.eixo, []);
      map.get(n.eixo).push(n);
    }
    return [...map.entries()];
  }, [manifest]);

  const progressoNorma = state.legislacaoProgresso[selectedId] || {
    artigosLidos: [],
    nota: '',
    textoCustom: '',
  };

  const paragrafosExibidos = useMemo(() => {
    if (!normaData) return [];
    const q = busca.trim().toLowerCase();
    const artTarget = filtroArtigo.trim().replace(/^art\.?\s*/i, '');
    const destaqueSet = new Set(normaData.artigosDestaque || []);

    return normaData.paragrafos.filter((p) => {
      if (apenasDestaque && destaqueSet.size > 0) {
        if (!p.artigo || !destaqueSet.has(p.artigo)) return false;
      }
      if (artTarget) {
        if (p.artigo !== artTarget) return false;
      }
      if (q && !p.texto.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [normaData, busca, filtroArtigo, apenasDestaque]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Biblioteca de Legislações — Cargo 1</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {manifest ? `${manifest.totalOffline}/${manifest.totalNormas} normas oficiais disponíveis offline (redação vigente, trechos revogados removidos).` : 'Carregando normas...'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar list of laws */}
        <aside className="space-y-4 lg:col-span-4 xl:col-span-3">
          {grupos.map(([eixo, lista]) => (
            <div key={eixo} className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="px-2 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">{eixo}</div>
              <div className="space-y-1">
                {lista.map((n) => {
                  const ativo = n.id === selectedId;
                  const lidos = state.legislacaoProgresso[n.id]?.artigosLidos?.length || 0;
                  return (
                    <button
                      key={n.id}
                      onClick={() => setSelectedId(n.id)}
                      className={`flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                        ativo
                          ? 'bg-brand-50 text-brand-800 ring-1 ring-brand-300 dark:bg-brand-950/60 dark:text-brand-200 dark:ring-brand-800'
                          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold">{n.titulo}</div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-400">
                          {n.offlineDisponivel ? (
                            <span className="text-emerald-600 dark:text-emerald-400">Offline · {n.totalArtigos} arts.</span>
                          ) : (
                            <span className="text-amber-600 dark:text-amber-400">Link oficial</span>
                          )}
                          {lidos > 0 && <span>· {lidos} lidos</span>}
                        </div>
                      </div>
                      {n.artigosDestaque?.length > 0 && (
                        <Star className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        {/* Main reader */}
        <section className="space-y-4 lg:col-span-8 xl:col-span-9">
          {selectedMeta && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 dark:border-slate-800 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold">{selectedMeta.titulo}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{selectedMeta.subtitulo}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    onClick={() => setMostrarNota((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                      progressoNorma.nota
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'
                        : 'border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <StickyNote className="h-3.5 w-3.5" /> Notas
                  </button>
                  <button
                    onClick={() => setMostrarColar((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" /> Colar texto
                  </button>
                  <a
                    href={selectedMeta.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
                  >
                    Fonte oficial <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {mostrarNota && (
                <div className="mt-4">
                  <textarea
                    rows={3}
                    value={progressoNorma.nota || ''}
                    onChange={(e) => updateLegislacaoMeta(selectedId, { nota: e.target.value })}
                    placeholder="Suas anotações, prazos e pegadinhas desta norma..."
                    className="w-full rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-xs outline-none focus:border-amber-500 dark:border-amber-900/60 dark:bg-amber-950/20"
                  />
                </div>
              )}

              {mostrarColar && (
                <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                  <p className="text-xs text-slate-500">
                    Cole aqui o texto integral copiado do site oficial (DOU/ANPD/Planalto). Fica salvo no seu navegador.
                  </p>
                  <textarea
                    rows={6}
                    value={progressoNorma.textoCustom || ''}
                    onChange={(e) => updateLegislacaoMeta(selectedId, { textoCustom: e.target.value })}
                    placeholder="Cole o texto oficial aqui..."
                    className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              )}

              {/* Reader Controls for Offline Laws */}
              {selectedMeta.offlineDisponivel && normaData && (
                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={busca}
                      onChange={(e) => setBusca(e.target.value)}
                      placeholder="Buscar nesta lei (ex.: multa, encarregado, consulta pública)..."
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <input
                    type="text"
                    value={filtroArtigo}
                    onChange={(e) => setFiltroArtigo(e.target.value)}
                    placeholder="Ir p/ Art. (ex: 20)"
                    className="w-32 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950"
                  />
                  {normaData.artigosDestaque?.length > 0 && (
                    <button
                      onClick={() => setApenasDestaque((v) => !v)}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold ${
                        apenasDestaque
                          ? 'bg-amber-500 text-slate-950'
                          : 'border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" /> Foco do edital
                    </button>
                  )}
                </div>
              )}

              {/* Content area */}
              <div className="law-content mt-5">
                {carregando ? (
                  <div className="py-12 text-center text-sm text-slate-400">Carregando texto oficial...</div>
                ) : !selectedMeta.offlineDisponivel ? (
                  progressoNorma.textoCustom ? (
                    <div className="max-h-[65vh] overflow-y-auto whitespace-pre-line rounded-xl bg-slate-50 p-5 text-sm leading-relaxed dark:bg-slate-950">
                      {progressoNorma.textoCustom}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center dark:border-slate-700 dark:bg-slate-950">
                      <BookOpen className="mx-auto h-9 w-9 text-amber-500" />
                      <h3 className="mt-3 text-sm font-bold">Texto não baixado automaticamente</h3>
                      <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                        {selectedMeta.observacao || 'Acesse a página oficial da norma para leitura atualizada ou clique em "Colar texto" acima para salvar uma cópia offline no navegador.'}
                      </p>
                      <a
                        href={selectedMeta.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                      >
                        Abrir na página oficial <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )
                ) : (
                  <div className="max-h-[68vh] space-y-2 overflow-y-auto pr-2">
                    {paragrafosExibidos.slice(0, 450).map((p, i) => {
                      const destaque = p.artigo && normaData?.artigosDestaque?.includes(p.artigo);
                      const lido = p.artigo && progressoNorma.artigosLidos.includes(p.artigo);

                      if (p.tipo === 'titulo') {
                        return (
                          <h3 key={i} className="pt-4 pb-1 text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                            {highlightText(p.texto, busca)}
                          </h3>
                        );
                      }

                      if (p.tipo === 'artigo') {
                        return (
                          <div
                            key={i}
                            className={`mt-3 flex items-start gap-2 rounded-lg p-2.5 text-sm ${
                              destaque
                                ? 'bg-amber-50/80 ring-1 ring-amber-200 dark:bg-amber-950/30 dark:ring-amber-900/50'
                                : 'bg-slate-50/80 dark:bg-slate-950/60'
                            }`}
                          >
                            <button
                              onClick={() => toggleArtigoLido(selectedId, p.artigo)}
                              title={lido ? 'Marcar como não lido' : 'Marcar artigo como lido'}
                              className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-600"
                            >
                              {lido ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                              ) : (
                                <Circle className="h-4 w-4" />
                              )}
                            </button>
                            <p className={lido ? 'text-slate-500 line-through decoration-slate-300 dark:text-slate-400' : 'text-slate-900 dark:text-slate-100'}>
                              {highlightText(p.texto, busca)}
                            </p>
                          </div>
                        );
                      }

                      return (
                        <p
                          key={i}
                          className={`text-sm text-slate-700 dark:text-slate-300 ${
                            p.tipo === 'inciso' ? 'pl-8' : p.tipo === 'alinea' ? 'pl-12' : 'pl-6'
                          }`}
                        >
                          {highlightText(p.texto, busca)}
                        </p>
                      );
                    })}
                    {paragrafosExibidos.length > 450 && (
                      <div className="rounded-lg bg-slate-100 p-3 text-center text-xs text-slate-500 dark:bg-slate-800">
                        Exibindo os primeiros 450 de {paragrafosExibidos.length} parágrafos. Use a busca ou o filtro "Ir p/ Art." para ir direto ao dispositivo desejado.
                      </div>
                    )}
                    {paragrafosExibidos.length === 0 && (
                      <div className="py-10 text-center text-xs text-slate-400">
                        Nenhum dispositivo encontrado para este filtro.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
