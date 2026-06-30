import { FormEvent, useState } from "react";
import { Brain, Sparkles, ZoomIn, ZoomOut } from "lucide-react";
import { mentalMap } from "../lib/ai";

type MindMapsPageProps = {
  isPremium: boolean;
  onRequirePremium: () => void;
};

export function MindMapsPage({ isPremium, onRequirePremium }: MindMapsPageProps) {
  const [topic, setTopic] = useState("");
  const [map, setMap] = useState(() => mentalMap("Sistema Financeiro Nacional"));
  const [zoom, setZoom] = useState(1);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!topic.trim()) return;
    if (!isPremium) {
      onRequirePremium();
      return;
    }
    setMap(mentalMap(topic));
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-5rem)] max-w-7xl flex-col p-6 md:h-screen">
      <header className="mb-6 flex shrink-0 items-center justify-between">
        <div>
          <h1 className="flex items-center text-3xl font-bold tracking-tight text-slate-900">
            <Brain className="mr-3 h-8 w-8 text-bb-blue" />
            Gerador de Mapas Mentais
          </h1>
          <p className="mt-2 text-slate-500">Digite qualquer tópico e a plataforma criará um mapa mental instantâneo para sua revisão.</p>
        </div>
      </header>

      <div className="relative flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {!isPremium && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/40 p-6 backdrop-blur-[2px]">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-bb-blue shadow-lg">
              <Sparkles className="h-8 w-8 text-bb-gold" />
            </div>
            <span className="mb-5 rounded-full bg-bb-gold px-4 py-1 text-sm font-bold uppercase tracking-wider text-bb-blue shadow-sm">Conteúdo Exclusivo</span>
            <button type="button" onClick={onRequirePremium} className="rounded-full bg-bb-blue px-8 py-4 text-lg font-black text-bb-gold shadow-[0_4px_15px_rgba(0,61,165,0.4)] transition hover:scale-105 hover:bg-blue-800">
              Liberar Acesso Completo
            </button>
          </div>
        )}

        <div className={`border-b border-slate-100 bg-slate-50 p-6 ${isPremium ? "" : "pointer-events-none opacity-40"}`}>
          <form onSubmit={submit} className="flex flex-col gap-4 md:flex-row">
            <input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Ex: Sistema Financeiro Nacional, Juros Compostos, Crase..." className="flex-1 rounded-xl border border-slate-200 bg-white px-6 py-4 outline-none transition focus:ring-2 focus:ring-bb-blue" disabled={!isPremium} />
            <button type="submit" disabled={!topic.trim() || !isPremium} className="flex shrink-0 items-center justify-center rounded-xl bg-bb-blue px-8 py-4 font-bold text-bb-gold transition hover:bg-blue-800 disabled:opacity-50">
              <Sparkles className="mr-2 h-5 w-5" />
              Gerar Mapa
            </button>
          </form>
        </div>

        <div className={`relative flex-1 overflow-hidden bg-slate-50/50 p-6 ${isPremium ? "" : "pointer-events-none opacity-40"}`}>
          <div className="absolute right-4 top-4 z-10 flex flex-col gap-2 rounded-full border border-slate-100 bg-white p-1.5 shadow-lg">
            <button type="button" onClick={() => setZoom((value) => Math.min(value + 0.15, 1.6))} className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-600 hover:bg-slate-200" title="Aproximar zoom">
              <ZoomIn className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => setZoom((value) => Math.max(value - 0.15, 0.7))} className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-600 hover:bg-slate-200" title="Afastar zoom">
              <ZoomOut className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => setZoom(1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-bb-blue text-sm font-bold text-bb-gold hover:bg-blue-800" title="Resetar visualização">R</button>
          </div>
          <div className="flex h-full min-h-[420px] items-center justify-center overflow-auto">
            <div className="origin-center transition-transform" style={{ transform: `scale(${zoom})` }}>
              <div className="flex items-center gap-8">
                <Node title={map[0].title} primary />
                <div className="grid gap-4">
                  {map.slice(1).map((node) => (
                    <div key={node.title} className="flex items-center gap-4">
                      <div className="h-px w-12 bg-slate-300" />
                      <Node title={node.title} childrenItems={node.children} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Node({ title, childrenItems = [], primary = false }: { title: string; childrenItems?: string[]; primary?: boolean }) {
  return (
    <div className={`max-w-[260px] rounded-2xl border p-4 shadow-sm ${primary ? "border-bb-blue bg-bb-blue text-white" : "border-slate-200 bg-white text-slate-700"}`}>
      <h3 className={`font-black ${primary ? "text-bb-gold" : "text-slate-950"}`}>{title}</h3>
      {childrenItems.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs font-semibold">
          {childrenItems.map((item) => <li key={item}>• {item}</li>)}
        </ul>
      )}
    </div>
  );
}
