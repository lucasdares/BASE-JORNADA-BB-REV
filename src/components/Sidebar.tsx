import { LogOut, Flame } from "lucide-react";
import { navItems, type ViewId } from "../data/materials";
import { useStreak } from "../hooks/useStreak";

type SidebarProps = {
  currentView: ViewId;
  setView: (view: ViewId) => void;
  onLogout: () => void;
};

export function Sidebar({ currentView, setView, onLogout }: SidebarProps) {
  const streak = useStreak();

  return (
    <>
      <button
        type="button"
        onClick={onLogout}
        title="Sair"
        className="fixed right-4 top-6 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-500 shadow-md backdrop-blur-md transition hover:text-slate-900 md:hidden"
      >
        <LogOut className="ml-0.5 h-4 w-4" />
      </button>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/80 bg-white/90 shadow-[0_-10px_20px_rgba(0,0,0,0.03)] backdrop-blur-xl md:hidden">
        <div className="custom-scrollbar flex h-16 items-center gap-1 overflow-x-auto px-2">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              className={`flex h-full min-w-[74px] flex-col items-center justify-center space-y-1.5 rounded-xl transition-all ${
                currentView === id ? "-translate-y-1 text-bb-blue" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Icon className={`h-5 w-5 ${currentView === id ? "stroke-[2.5px]" : "stroke-2"}`} />
              <span className={`w-full overflow-hidden text-ellipsis whitespace-nowrap text-center text-[9px] leading-tight ${currentView === id ? "font-bold" : "font-medium"}`}>
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <aside className="sticky top-0 z-30 hidden h-screen w-[280px] flex-col border-r border-slate-200/80 bg-white shadow-[10px_0_30px_-15px_rgba(0,0,0,0.05)] md:flex">
        <div className="border-b border-slate-100 p-8">
          <div className="mb-6 flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-bb-blue shadow-md">
              <span className="text-sm font-black tracking-tight text-bb-gold">BB</span>
            </div>
            <div>
              <h1 className="text-lg font-black leading-none tracking-tight text-slate-900">Aprovação BB</h1>
              <span className="text-xs font-medium text-slate-500">Plataforma Oficial</span>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-200/60 bg-slate-50 p-3">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-orange-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Ofensiva</span>
            </div>
            <span className="text-sm font-black tabular-nums text-slate-900">
              {streak.count} {streak.count === 1 ? "Dia" : "Dias"}
            </span>
          </div>
        </div>

        <nav className="custom-scrollbar flex-1 space-y-1.5 overflow-y-auto px-4 py-6">
          {navItems.map(({ id, label, icon: Icon, isVip }) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              className={`group flex w-full items-center rounded-xl px-4 py-3.5 transition-all duration-200 ${
                currentView === id
                  ? "bg-slate-900 font-bold text-white shadow-md shadow-slate-900/20"
                  : "font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className={`mr-3 h-5 w-5 shrink-0 ${currentView === id ? "text-white stroke-[2.5px]" : "text-slate-400 group-hover:text-slate-600"}`} />
              <span className="text-sm tracking-wide">{label}</span>
              {isVip && (
                <span className={`ml-auto rounded px-2 py-0.5 text-[9px] font-black uppercase tracking-wider transition-colors ${
                  currentView === id ? "bg-bb-gold text-bb-blue" : "bg-slate-200 text-slate-600 group-hover:bg-bb-gold group-hover:text-bb-blue"
                }`}>
                  VIP
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto border-t border-slate-100 bg-slate-50/50 p-6">
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-bold text-slate-500 transition hover:bg-slate-200/50 hover:text-slate-900"
          >
            <LogOut className="mr-2 h-4 w-4 shrink-0" />
            Encerrar Sessão
          </button>
        </div>
      </aside>
    </>
  );
}
