import { PenTool, FileText, CheckCircle2, ArrowRight } from 'lucide-react';
import { EDITAL } from '../utils/constants.js';

export default function DiscursivaPage({ navigate }) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          Planejado para a v2
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Treino de Discursiva (20 linhas)</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Módulo reservado para a próxima etapa do projeto — já com as regras oficiais do Edital nº 1/2026 documentadas abaixo.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
            <PenTool className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <h2 className="text-base font-bold">Estrutura oficial da Prova Discursiva — Cargo 1</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Conforme o edital do Cebraspe, a prova discursiva será aplicada junto com a objetiva em <strong>18/04/2027</strong> e contará com duas questões discursivas curtas:
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-brand-600 dark:text-brand-400">
              <FileText className="h-4 w-4" /> Questão 1 — Básicos
            </div>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
              {EDITAL.concurso.provaDiscursiva.redacaoBasicos}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
              <FileText className="h-4 w-4" /> Questão 2 — Específicos
            </div>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
              {EDITAL.concurso.provaDiscursiva.situacaoEspecificos}
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            O que entrará na v2
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Editor com contador real de linhas (limite de 20 linhas) e cronômetro
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Espelho de autoavaliação no padrão Cebraspe (conteúdo + descontos gramaticais)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Importação de temas reais de discursivas anteriores (ANATEL, ANA, BCB)
            </li>
          </ul>
        </div>

        <div className="mt-6">
          <button
            onClick={() => navigate('simulados')}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Voltar para Simulados Cebraspe <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
