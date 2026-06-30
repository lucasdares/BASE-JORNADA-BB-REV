import {
  BookOpenCheck,
  Check,
  ChevronRight,
  Flame,
  GraduationCap,
  LibraryBig,
  Lock,
  MonitorPlay,
  RotateCcw,
  Target,
  Trophy,
} from "lucide-react";
import { ProgressBar } from "../components/ProgressBar";
import { moduleHighlights, quickStats, type ViewId } from "../data/materials";
import { useProgress } from "../hooks/useProgress";
import { useStreak } from "../hooks/useStreak";

type DashboardPageProps = {
  setView: (view: ViewId) => void;
  isPremium: boolean;
  onRequirePremium: () => void;
};

export function DashboardPage({ setView, isPremium, onRequirePremium }: DashboardPageProps) {
  const streak = useStreak();
  const { progress, toggle } = useProgress("bbProgresso");
  const missions = [
    { id: "missao1", title: "Conhecimentos Bancários", detail: "Módulo 1: Concluir Estrutura do SFN.", time: "Faltam ~12 min" },
    { id: "missao2", title: "Questões Cesgranrio", detail: "Resolver 20 questões de Português e corrigir os erros.", time: "Faltam ~30 min" },
    { id: "missao3", title: "Apostilas Resumo Master", detail: "Ler Apostila de Português.", time: "Faltam ~18 min" },
  ];
  const done = missions.filter((mission) => progress[mission.id]).length;
  const percent = Math.round((done / missions.length) * 100);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl space-y-10 p-6 pb-24">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/5 bg-gradient-to-br from-slate-900 via-[#00173d] to-[#002868] p-8 shadow-[0_20px_50px_-12px_rgba(0,30,80,0.5)] md:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-400/10 via-transparent to-transparent" />
          <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-bb-gold/10 opacity-50 blur-3xl" />
          <div className="relative z-10 grid gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-widest text-blue-100 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Painel de Comando Ativo
              </div>
              <h1 className="mb-4 text-3xl font-black leading-[1.1] tracking-tight text-white md:text-5xl">
                Bem-vindo de volta.
                <br />
                <span className="text-bb-gold">Seu concorrente já começou.</span>
              </h1>
              <p className="mb-8 max-w-xl text-base font-light leading-relaxed text-blue-100/80 md:text-lg">
                O tempo é o único ativo que você não recupera. Monitore seu progresso e mantenha a consistência diária para garantir sua nomeação.
              </p>
              <div className="flex flex-wrap gap-4">
                <HeroPill icon={Trophy} label="Patente Atual" value="Competitivo" tone="bg-bb-gold/20 text-bb-gold border-bb-gold/30" />
                <HeroPill icon={Flame} label="Ofensiva" value={`${streak.count} ${streak.count === 1 ? "Dia" : "Dias"} Seguidos`} tone="bg-blue-500/20 text-blue-300 border-blue-400/30" />
              </div>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-5">
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/20 p-6 shadow-inner backdrop-blur-md">
                <div className="relative z-10 mb-4 flex items-end justify-between">
                  <div>
                    <p className="mb-1 text-xs font-bold uppercase tracking-wider text-blue-200/70">Meta Semanal</p>
                    <p className="text-2xl font-black tabular-nums text-white">{percent}%</p>
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">Faltam {missions.length - done} tarefas</p>
                </div>
                <ProgressBar value={percent} className="bg-white/10" />
              </div>
              <div className="flex flex-1 flex-col justify-center rounded-2xl border border-white/10 bg-white/5 p-6 shadow-inner backdrop-blur-md">
                <h3 className="mb-5 flex items-center gap-2 border-b border-white/10 pb-3 text-xs font-bold uppercase tracking-widest text-blue-100">
                  <Target className="h-4 w-4 text-orange-400" />
                  Radar da Cesgranrio
                </h3>
                <div className="relative flex justify-between gap-2">
                  <div className="absolute left-4 right-4 top-3 -z-10 h-0.5 rounded-full bg-white/10" />
                  {["Estudos Internos", "Comissão Formada", "Escolha da Banca", "Edital Publicado"].map((stage, index) => (
                    <div key={stage} className="relative z-10 flex flex-1 flex-col items-center gap-2">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${index < 2 ? "border-emerald-400 bg-emerald-500" : index === 2 ? "border-bb-gold bg-bb-blue shadow-[0_0_15px_rgba(252,240,0,0.4)]" : "border-white/10 bg-slate-800 opacity-60"}`}>
                        {index < 2 && <Check className="h-4 w-4 text-white" />}
                      </div>
                      <span className="text-center text-[10px] font-semibold leading-tight text-white/70">{stage}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-5 rounded-lg border border-white/5 bg-black/20 p-2 text-center text-[11px] font-medium text-blue-200/60">
                  90% dos candidatos começam a estudar após a publicação do edital. Mantenha a vantagem tática.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {quickStats.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <Icon className="mb-3 h-6 w-6 text-bb-blue" />
                <p className="text-2xl font-black text-slate-950">{item.value}</p>
                <p className="text-sm font-semibold text-slate-500">{item.label}</p>
              </div>
            );
          })}
        </section>

        <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-800 md:text-xl">
                <BookOpenCheck className="h-5 w-5 text-bb-blue" />
                Plano Tático do Dia
              </h2>
              <span className="rounded-full bg-slate-200/60 px-3 py-1 text-sm font-bold text-slate-500">{done}/{missions.length} Concluídas</span>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {missions.map((mission) => {
                const completed = progress[mission.id];
                return (
                  <article key={mission.id} className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border p-6 shadow-sm transition duration-300 ${completed ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200 bg-white hover:-translate-y-1 hover:border-bb-blue hover:shadow-lg"}`}>
                    <div className={`absolute left-0 top-0 h-full w-1 ${completed ? "bg-emerald-500" : "bg-bb-blue"}`} />
                    <div className="mb-5 flex items-start justify-between">
                      <span className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${completed ? "border-emerald-200 bg-emerald-100 text-emerald-700" : "border-slate-200 bg-slate-100 text-slate-600"}`}>
                        {completed ? <Check className="h-3 w-3" /> : <Target className="h-3 w-3" />}
                        {completed ? "Concluída" : mission.time}
                      </span>
                      <GraduationCap className={`h-5 w-5 ${completed ? "text-emerald-500" : "text-slate-300 group-hover:text-bb-blue"}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className={`mb-1 text-lg font-bold leading-snug ${completed ? "text-emerald-900 line-through opacity-70" : "text-slate-900"}`}>{mission.title}</h3>
                      <p className={`mb-6 text-sm ${completed ? "text-emerald-700/70" : "text-slate-500"}`}>{mission.detail}</p>
                    </div>
                    {!completed && <ProgressBar value={85} className="mb-4" />}
                    <div className="flex gap-2">
                      {!completed && (
                        <button type="button" onClick={() => setView("trilha")} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-3 text-sm font-bold text-bb-blue transition group-hover:border-transparent group-hover:bg-bb-blue group-hover:text-white">
                          Voltar pro plano
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      )}
                      <button type="button" onClick={() => toggle(mission.id)} className={`flex items-center justify-center rounded-xl border px-4 py-3 text-sm font-bold transition ${completed ? "flex-1 border-emerald-200 bg-white text-emerald-600 hover:bg-emerald-50" : "border-emerald-100 bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white"}`}>
                        {completed ? <RotateCcw className="mr-2 h-4 w-4" /> : <Check className="h-4 w-4" />}
                        {completed ? "Refazer" : ""}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-md">
              <h2 className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4 text-xl font-bold text-slate-800">
                <LibraryBig className="h-6 w-6 text-bb-blue" />
                Recursos Exclusivos
              </h2>
              <ResourceCard title="CineConcurso" text="Aulas de elite formato maratona." premium onClick={() => (isPremium ? setView("cine") : onRequirePremium())} icon={MonitorPlay} />
              <ResourceCard title="Ajuda com mentor" text="Especialista no edital disponível 24h." onClick={() => (isPremium ? setView("professor") : onRequirePremium())} icon={GraduationCap} />
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 p-8 text-white shadow-xl">
              <h2 className="mb-6 flex items-center gap-3 border-b border-white/10 pb-4 text-xl font-bold">
                <BookOpenCheck className="h-6 w-6 text-bb-gold" />
                Apostilas
              </h2>
              <button type="button" onClick={() => setView("biblioteca")} className="group mb-4 flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10">
                <div className="flex items-center gap-4">
                  <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/20 p-2.5 text-emerald-400">
                    <BookOpenCheck className="h-5 w-5" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-sm font-semibold">Apostilas Resumo Master</h3>
                    <p className="mt-0.5 text-[10px] text-slate-400">Ler Apostila de Português</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-500 transition group-hover:text-white" />
              </button>
              <button type="button" onClick={() => setView("simulados")} className="group flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10">
                <div className="flex items-center gap-4">
                  <div className="rounded-lg border border-orange-500/20 bg-orange-500/20 p-2.5 text-orange-400">
                    <Trophy className="h-5 w-5" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-sm font-semibold">Simulados Inéditos</h3>
                    <p className="mt-0.5 text-[10px] text-slate-400">Teste sua nota de corte</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-500 transition group-hover:text-white" />
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {moduleHighlights.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <Icon className="mb-3 h-6 w-6 text-bb-blue" />
              <h3 className="font-black text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{text}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

function HeroPill({ icon: Icon, label, value, tone }: { icon: typeof Trophy; label: string; value: string; tone: string }) {
  return (
    <div className="flex min-w-[160px] items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-4 shadow-inner backdrop-blur-sm">
      <div className={`rounded-lg border p-2.5 ${tone}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-200/70">{label}</p>
        <p className="text-sm font-bold text-white">{value}</p>
      </div>
    </div>
  );
}

function ResourceCard({ title, text, icon: Icon, onClick, premium = false }: { title: string; text: string; icon: typeof MonitorPlay; onClick: () => void; premium?: boolean }) {
  return (
    <button type="button" onClick={onClick} className="group mb-4 flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-5 text-left shadow-lg transition hover:bg-slate-800">
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 transition group-hover:scale-105">
        {premium && <div className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-slate-900 bg-bb-gold" />}
        <Icon className="h-6 w-6 text-white" />
      </div>
      <div className="flex-1">
        <div className="mb-1 flex items-start justify-between">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-white">
            <Lock className="h-3.5 w-3.5 text-slate-400" />
            {title}
          </h3>
          {premium && <span className="rounded-full border border-blue-400/30 bg-blue-400/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-blue-400">Premium</span>}
        </div>
        <p className="text-xs leading-relaxed text-slate-400">{text}</p>
      </div>
    </button>
  );
}
