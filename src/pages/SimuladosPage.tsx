import { useState } from "react";
import { Check, Clock3, FileQuestion, Lock, Target, X } from "lucide-react";
import { LockOverlay } from "../components/LockOverlay";
import { questionBanks } from "../data/materials";
import { openCheckout } from "../lib/env";

type SimuladosPageProps = {
  isPremium: boolean;
  onRequirePremium: () => void;
};

type Tab = keyof typeof questionBanks;

export function SimuladosPage({ isPremium, onRequirePremium }: SimuladosPageProps) {
  const [tab, setTab] = useState<Tab>("basicos");
  const tabs: Array<[Tab, string]> = [
    ["basicos", "Conhecimentos Básicos"],
    ["especificos", "Conhecimentos Específicos"],
    ["provas", "Provas Anteriores"],
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-6 pb-24">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Treino de Elite</h1>
        <p className="mt-2 text-slate-500">Domine a banca Cesgranrio com simulados cronometrados e provas reais dos últimos concursos.</p>
      </header>

      <div className="mb-8 flex flex-col gap-2 rounded-xl bg-slate-100 p-1 md:flex-row">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={`flex-1 rounded-lg px-4 py-3 text-sm font-bold shadow-sm transition ${tab === id ? "bg-white text-bb-blue ring-1 ring-slate-200" : "text-slate-500 hover:bg-slate-200/50 hover:text-slate-700"}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {questionBanks[tab].map((bank) => {
          const locked = bank.orderBump ? !bank.unlocked : !bank.unlocked && !isPremium;
          return (
            <article key={bank.name} className={`relative rounded-2xl border p-6 shadow-sm transition duration-300 ${bank.orderBump ? "border-orange-200 bg-orange-50/30" : "border-slate-200 bg-white"} ${locked ? "hover:shadow-md" : "cursor-pointer hover:border-bb-blue"}`}>
              {locked && <LockOverlay orderBump={bank.orderBump} label={bank.orderBump ? "Liberar R$ 9,90" : "Premium"} onClick={() => bank.orderBump ? openCheckout() : onRequirePremium()} />}
              <div className={locked ? "opacity-80" : ""}>
                <div className="mb-4 flex items-start justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl border ${bank.orderBump ? "border-orange-200 bg-orange-100 text-orange-600" : "border-blue-100 bg-blue-50 text-bb-blue"}`}>
                    <FileQuestion className="h-6 w-6" />
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs font-bold ${bank.orderBump ? "border-orange-200 bg-orange-100 text-orange-600" : "border-slate-200 bg-slate-100 text-slate-600"}`}>
                    {bank.count} {bank.orderBump ? "modelos" : "questões"}
                  </span>
                </div>
                <h3 className="mb-2 text-lg font-bold leading-tight text-slate-800">{bank.name}</h3>
                <p className="text-sm leading-relaxed text-slate-500">
                  {bank.link.startsWith("COLE_O_LINK") ? "Placeholder recuperado do deploy. Adicione aqui o link final do material." : "Link recuperado do bundle original."}
                </p>
                <div className="mt-6 border-t border-slate-100 pt-4">
                  <div className="mb-4 flex justify-between text-sm">
                    <span className="flex items-center font-medium text-emerald-600"><Check className="mr-1 h-4 w-4" />0%</span>
                    <span className="flex items-center font-medium text-red-500"><X className="mr-1 h-4 w-4" />0%</span>
                    <span className="flex items-center font-medium text-slate-400"><Clock3 className="mr-1 h-4 w-4" />0%</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (locked) return;
                      if (bank.link.startsWith("COLE_O_LINK")) alert("Placeholder pronto: substitua o link em src/data/materials.ts.");
                      else window.open(bank.link, "_blank", "noopener,noreferrer");
                    }}
                    className="w-full rounded-xl bg-bb-blue px-4 py-3 text-sm font-black text-white transition hover:bg-blue-800"
                  >
                    Iniciar treino
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-bb-gold text-bb-blue">
            <Target className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-950">Arena de Provas estilo Cesgranrio</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">A estrutura preserva os grupos originais: básicos, específicos, provas anteriores e modelos de redação como order bump.</p>
            <button type="button" onClick={openCheckout} className="mt-4 inline-flex items-center rounded-xl border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-black text-orange-600">
              <Lock className="mr-2 h-4 w-4" />
              Modelos de Redação
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
