import { useState } from 'react';
import {
  LayoutDashboard,
  ListChecks,
  FileCheck2,
  Timer,
  Layers,
  BookOpen,
  PenTool,
  DatabaseBackup,
  Menu,
  X,
  Moon,
  Sun,
  ShieldCheck,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext.jsx';
import { EDITAL, diasAte } from '../utils/constants.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Painel', icon: LayoutDashboard },
  { id: 'edital', label: 'Edital Verticalizado', icon: ListChecks },
  { id: 'simulados', label: 'Simulados Cebraspe', icon: FileCheck2 },
  { id: 'ciclo', label: 'Ciclo & Cronômetro', icon: Timer },
  { id: 'flashcards', label: 'Flashcards (SM-2)', icon: Layers, badgeType: 'flashcards' },
  { id: 'legislacao', label: 'Legislações', icon: BookOpen },
  { id: 'discursiva', label: 'Discursiva', icon: PenTool, tag: 'v2' },
  { id: 'backup', label: 'Backup & Dados', icon: DatabaseBackup },
];

export default function Layout({ activeRoute, navigate, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { state, toggleTema, flashcardsPendentesHoje } = useStudy();
  const diasProva = diasAte(EDITAL.concurso.cronograma.dataProva);

  const handleNav = (id) => {
    navigate(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-brand-950 text-slate-100">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <button onClick={() => handleNav('dashboard')} className="flex items-center gap-3 text-left">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/30">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold leading-tight tracking-tight text-white">Estudos ANPD</div>
            <div className="text-[11px] font-medium text-slate-400">Cargo 1 · Dados e Regulação</div>
          </div>
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Fechar menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Countdown chip */}
      <div className="mx-4 mt-4 rounded-xl bg-white/5 px-3.5 py-2.5 ring-1 ring-white/10">
        <div className="flex items-baseline justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Prova em 18/04/2027</span>
          <span className="font-mono text-sm font-bold text-emerald-400">
            {diasProva > 0 ? `${diasProva}d` : diasProva === 0 ? 'HOJE' : 'Realizada'}
          </span>
        </div>
        <div className="mt-0.5 text-[11px] text-slate-400">Cebraspe · 120 itens C/E · 10 vagas</div>
      </div>

      {/* Navigation */}
      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/25'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className={`h-4 w-4 ${active ? 'text-emerald-400' : 'text-slate-400'}`} />
                {item.label}
              </span>
              {item.badgeType === 'flashcards' && flashcardsPendentesHoje > 0 && (
                <span className="rounded-full bg-emerald-500 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                  {flashcardsPendentesHoje}
                </span>
              )}
              {item.tag && (
                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                  {item.tag}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer theme toggle */}
      <div className="border-t border-white/10 p-3">
        <button
          onClick={toggleTema}
          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white"
        >
          <span className="flex items-center gap-2.5">
            {state.tema === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-sky-300" />}
            Tema {state.tema === 'dark' ? 'Escuro' : 'Claro'}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-slate-500">Local</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[82vw] shadow-2xl">{sidebarContent}</aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Mobile topbar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90 lg:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Abrir menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-bold tracking-tight">Estudos ANPD</span>
          <button
            onClick={toggleTema}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Alternar tema"
          >
            {state.tema === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
