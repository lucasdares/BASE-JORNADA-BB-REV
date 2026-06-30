import { Play, X } from "lucide-react";
import { useState } from "react";
import { videoSeasons } from "../data/materials";

type CinePageProps = {
  isOpen: boolean;
  onClose: () => void;
  isPremium: boolean;
  onRequirePremium: () => void;
};

export function CinePage({ isOpen, onClose, isPremium, onRequirePremium }: CinePageProps) {
  const [playing, setPlaying] = useState<string | null>(null);
  if (!isOpen) return null;

  const handlePlay = (videoId: string) => {
    if (!isPremium) {
      onRequirePremium();
      return;
    }
    setPlaying(videoId);
  };

  return (
    <>
      <div className="fixed inset-0 z-[100] overflow-y-auto bg-zinc-950 text-white">
        <button type="button" onClick={onClose} className="absolute right-6 top-6 z-50 rounded-full border border-white/10 bg-black/50 p-3 text-zinc-400 shadow-2xl backdrop-blur-md transition hover:bg-black/80 hover:text-white md:right-8 md:top-8">
          <X className="h-6 w-6" />
        </button>
        <section className="relative h-[50vh] w-full shrink-0 overflow-hidden bg-[#00173d] md:h-[60vh]">
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-bb-blue/40 via-transparent to-transparent opacity-80" />
          <div className="absolute bottom-0 left-0 right-0 z-20 p-6 md:p-12">
            <div className="mx-auto max-w-5xl">
              <span className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-widest text-bb-gold drop-shadow-lg">
                <Play className="h-4 w-4" />
                Original BB Flix
              </span>
              <h1 className="mb-4 text-4xl font-black leading-tight drop-shadow-xl md:text-6xl">
                Maratona da
                <br />
                <span className="text-bb-gold">Aprovação Bancária</span>
              </h1>
              <p className="mb-8 max-w-lg text-sm text-zinc-300 drop-shadow-md md:text-base">
                Chega de garimpar o YouTube. Selecionamos, filtramos e organizamos as melhores aulas de elite. Direto ao ponto, sem anúncios, foco total no edital.
              </p>
              <button type="button" onClick={() => handlePlay("JjmVvF5mtnc")} className="z-30 flex items-center gap-2 rounded-md bg-white px-6 py-3 font-bold text-black transition hover:bg-zinc-200 md:px-8">
                <Play className="h-5 w-5 fill-black" />
                {isPremium ? "Assistir Temporada 1" : "Desbloquear VIP"}
              </button>
            </div>
          </div>
        </section>

        <div className="relative z-30 mx-auto -mt-8 max-w-5xl p-6 pb-24 md:p-12">
          <section className="mb-12 rounded-2xl border border-white/10 bg-black/60 p-6 shadow-2xl backdrop-blur-xl md:p-8">
            <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-bb-blue/50 bg-bb-blue/30 text-bb-gold shadow-inner">
                <Play className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-black tracking-tight text-white">Raio-X do Edital</h2>
                <p className="mt-1 text-sm text-zinc-400">Sumário completo. Tudo que você precisa dominar para garantir sua mesa no banco.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {videoSeasons.map((season) => (
                <div key={season.id} className="rounded-xl border border-white/5 bg-white/5 p-5 transition hover:border-white/20">
                  <h3 className="mb-4 text-sm font-bold text-bb-gold">{season.title}</h3>
                  <ul className="space-y-3">
                    {season.aulas.map((lesson) => (
                      <li key={lesson.id}>
                        <button type="button" onClick={() => handlePlay(lesson.videoId)} className="flex items-start gap-2.5 text-left text-xs text-zinc-300 transition hover:text-white">
                          <Play className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
                          <span className="leading-snug">
                            {lesson.title} <span className="ml-1 text-zinc-500">({lesson.duration})</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="relative">
            {!isPremium && (
              <div className="absolute inset-0 z-50 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-zinc-950/60 p-6 text-center backdrop-blur-md">
                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.4)]">
                  <Play className="h-10 w-10 text-red-500" />
                </div>
                <h3 className="mb-4 text-3xl font-black text-white drop-shadow-lg md:text-4xl">Acesso VIP Trancado</h3>
                <p className="mb-8 max-w-lg text-lg text-zinc-300 drop-shadow-md">Você está vendo apenas a vitrine. Faça o upgrade agora para destravar a plataforma de streaming completa.</p>
                <button type="button" onClick={onRequirePremium} className="w-full rounded-xl bg-gradient-to-r from-bb-gold to-yellow-500 px-10 py-5 text-lg font-black text-black shadow-[0_0_40px_rgba(252,240,0,0.4)] transition hover:scale-105 md:w-auto">
                  DESTRAVAR TODO O ACERVO AGORA
                </button>
              </div>
            )}
            <div className={`space-y-8 ${isPremium ? "" : "pointer-events-none select-none opacity-30 blur-[8px]"}`}>
              {videoSeasons.map((season) => (
                <div key={season.id}>
                  <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-zinc-100 md:text-xl">{season.title}</h2>
                  <div className="custom-scrollbar flex snap-x gap-5 overflow-x-auto pb-8 pt-2">
                    {season.aulas.map((lesson) => (
                      <button key={lesson.id} type="button" onClick={() => handlePlay(lesson.videoId)} className="group relative aspect-video min-w-[260px] shrink-0 snap-start overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#002868] via-[#001533] to-black transition duration-300 hover:-translate-y-2 hover:border-bb-gold/50 hover:shadow-[0_10px_30px_rgba(0,61,165,0.4)] md:min-w-[300px]">
                        <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-bb-blue opacity-40 blur-3xl transition group-hover:opacity-70" />
                        <div className="absolute left-3 right-3 top-3 z-10 flex items-start justify-between">
                          <div className="flex h-6 w-6 items-center justify-center rounded bg-bb-blue shadow-sm">
                            <span className="text-[10px] font-black text-bb-gold">BB</span>
                          </div>
                          {lesson.tag && <span className="rounded bg-red-600 px-2 py-1 text-[9px] font-black uppercase tracking-wider text-white">{lesson.tag}</span>}
                        </div>
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-4 pt-6">
                          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/5 shadow-xl backdrop-blur-sm transition group-hover:scale-110 group-hover:border-bb-gold group-hover:bg-bb-gold">
                            <Play className="ml-1 h-5 w-5 fill-current text-white transition group-hover:text-black" />
                          </div>
                          <h3 className="px-2 text-center text-sm font-bold leading-snug text-white drop-shadow-md md:text-base">{lesson.title}</h3>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black via-black/80 to-transparent p-3">
                          <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-zinc-400">Duração: {lesson.duration}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {playing && isPremium && (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black/95 backdrop-blur-xl">
          <div className="absolute top-0 z-10 flex w-full items-center justify-between bg-gradient-to-b from-black/80 to-transparent p-6">
            <div className="flex items-center gap-2 text-white">
              <Play className="h-5 w-5 text-bb-gold" />
              <span className="font-bold tracking-wide drop-shadow-md">Modo Foco: CineConcurso</span>
            </div>
            <button type="button" onClick={() => setPlaying(null)} className="rounded-full border border-white/10 bg-white/10 p-3 backdrop-blur-md transition hover:bg-white/20" title="Fechar aula">
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          <div className="mt-12 aspect-video w-full max-w-5xl overflow-hidden rounded-xl border border-white/10 px-4 shadow-[0_0_50px_rgba(0,61,165,0.3)] md:mt-0 md:px-0">
            <iframe className="h-full w-full bg-zinc-900" src={`https://www.youtube.com/embed/${playing}?autoplay=1&rel=0&modestbranding=1&showinfo=0`} title="Aprovação BB - Vídeo Aula VIP" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
        </div>
      )}
    </>
  );
}
