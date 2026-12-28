import { useEffect, useState } from 'react';
import {
  Download,
  Upload,
  Trash2,
  Database,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext.jsx';
import { getStorageSizeKB } from '../utils/storage.js';
import { getDataUrl, formatDataBR } from '../utils/constants.js';

export default function BackupPage() {
  const { state, exportarBackup, importarBackup, resetarTudo, restaurarQuestoesOcultas } = useStudy();
  const [feedback, setFeedback] = useState(null);
  const [confirmStep, setConfirmStep] = useState(0);
  const [provasManifest, setProvasManifest] = useState(null);
  const [leisManifest, setLeisManifest] = useState(null);

  useEffect(() => {
    fetch(getDataUrl('data/provas-manifest.json'))
      .then((r) => (r.ok ? r.json() : null))
      .then(setProvasManifest)
      .catch(() => null);
    fetch(getDataUrl('data/legislacoes-manifest.json'))
      .then((r) => (r.ok ? r.json() : null))
      .then(setLeisManifest)
      .catch(() => null);
  }, []);

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = importarBackup(json);
      if (res.ok) {
        setFeedback({ type: 'ok', msg: 'Backup importado com sucesso! Seus dados foram restaurados.' });
      } else {
        setFeedback({ type: 'err', msg: res.erro });
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Erro ao ler o arquivo. Verifique se é um JSON válido.' });
    }
    e.target.value = '';
  };

  const sizeKB = getStorageSizeKB();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Backup & Dados Locais</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Seu progresso fica salvo automaticamente no navegador (<code>localStorage</code>). Exporte backups periódicos em JSON para levar entre computadores ou guardar com segurança.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
          }`}
        >
          {feedback.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Export / Import */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
            <Download className="h-5 w-5" />
          </div>
          <h2 className="mt-3 text-base font-bold">Exportar Backup (.json)</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Salva progresso do edital, revisões, anotações, histórico de simulados, sessões do ciclo, flashcards e textos colados de legislação.
          </p>
          <button
            onClick={exportarBackup}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" /> Baixar backup agora
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
            <Upload className="h-5 w-5" />
          </div>
          <h2 className="mt-3 text-base font-bold">Importar Backup (.json)</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Restaura seus estudos a partir de um arquivo exportado anteriormente (ideal para alternar entre seus dois notebooks).
          </p>
          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            <Upload className="h-4 w-4" /> Selecionar arquivo JSON
            <input type="file" accept=".json,application/json" onChange={handleImportFile} className="hidden" />
          </label>
        </div>
      </div>

      {/* Stats */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Database className="h-4 w-4 text-brand-500" /> Resumo do armazenamento local
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
            <div className="text-xs text-slate-500 dark:text-slate-400">Tamanho salvo</div>
            <div className="mt-1 font-mono text-lg font-bold">{sizeKB} KB</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
            <div className="text-xs text-slate-500 dark:text-slate-400">Simulados</div>
            <div className="mt-1 font-mono text-lg font-bold">{state.simuladosHistorico.length}</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
            <div className="text-xs text-slate-500 dark:text-slate-400">Sessões</div>
            <div className="mt-1 font-mono text-lg font-bold">{state.sessoesEstudo.length}</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
            <div className="text-xs text-slate-500 dark:text-slate-400">Flashcards</div>
            <div className="mt-1 font-mono text-lg font-bold">{state.flashcards.length}</div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Última atualização: {formatDataBR(state.atualizadoEm)} · Questões customizadas: {state.questoesCustom.length} · Ocultas ("fora do edital"): {(state.questoesOcultas || []).length}
          </span>
          {(state.questoesOcultas || []).length > 0 && (
            <button
              onClick={() => {
                restaurarQuestoesOcultas();
                setFeedback({ type: 'ok', msg: 'Questões ocultadas restauradas!' });
              }}
              className="font-semibold text-brand-600 underline hover:text-brand-700 dark:text-brand-400"
            >
              Restaurar ocultas
            </button>
          )}
        </div>
      </div>

      {/* Loaded datasets summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold">Banco de Questões Cebraspe</h3>
          {provasManifest ? (
            <div className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              <p>Total extraído de PDFs oficiais: <strong>{provasManifest.totalQuestoes}</strong></p>
              <p>Aderentes ao Cargo 1 (alta/média): <strong>{provasManifest.totalAderentes}</strong></p>
              <p>Cadernos processados: <strong>{provasManifest.provas.length}</strong></p>
              <p className="text-[11px] text-slate-400">Atualizado em {formatDataBR(provasManifest.atualizadoEm)}</p>
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-400">Carregando manifesto...</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold">Biblioteca de Legislações</h3>
          {leisManifest ? (
            <div className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              <p>Disponíveis offline: <strong>{leisManifest.totalOffline}/{leisManifest.totalNormas}</strong></p>
              <p>Links oficiais / manual: <strong>{leisManifest.totalManuais}</strong></p>
              <p className="text-[11px] text-slate-400">Atualizado em {formatDataBR(leisManifest.atualizadoEm)}</p>
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-400">Carregando manifesto...</p>
          )}
        </div>
      </div>

      {/* GitHub Pages hint */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
        <div className="font-bold text-slate-800 dark:text-slate-100">Publicação no GitHub Pages</div>
        <p className="mt-1">
          O projeto já inclui <code>vite.config.js</code> com <code>base: '/estudos-anpd/'</code> e o workflow{' '}
          <code>.github/workflows/deploy.yml</code>. Após enviar para o GitHub, basta ativar em{' '}
          <strong>Settings → Pages → Source: GitHub Actions</strong>.
        </p>
        <a
          href="https://github.com/micheleguims/estudos-anpd"
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline dark:text-brand-400"
        >
          Abrir repositório no GitHub <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Danger zone */}
      <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 dark:border-rose-900/60 dark:bg-rose-950/20">
        <h3 className="text-sm font-bold text-rose-800 dark:text-rose-300">Zona de risco — Apagar dados locais</h3>
        <p className="mt-1 text-xs text-rose-700/80 dark:text-rose-300/80">
          Restaura a ferramenta ao estado inicial (não apaga as provas nem as legislações oficiais do app, apenas seu progresso pessoal no navegador).
        </p>
        {confirmStep === 0 ? (
          <button
            onClick={() => setConfirmStep(1)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" /> Resetar meu progresso
          </button>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                resetarTudo();
                setConfirmStep(0);
                setFeedback({ type: 'ok', msg: 'Progresso local restaurado para o estado inicial.' });
              }}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Confirmar exclusão total
            </button>
            <button
              onClick={() => setConfirmStep(0)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
