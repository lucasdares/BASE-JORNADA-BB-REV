import { MessageCircle } from "lucide-react";
import { supportHref } from "../lib/env";

export function WhatsAppButton() {
  return (
    <a
      href={supportHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className="group fixed bottom-20 right-6 z-40 md:bottom-8"
    >
      <div className="flex items-center">
        <div className="mr-3 hidden rounded-lg border border-slate-200 bg-white/90 px-3 py-1.5 opacity-0 shadow-sm backdrop-blur-sm transition-opacity group-hover:opacity-100 md:block">
          <span className="whitespace-nowrap text-xs font-bold text-slate-700">Suporte VIP</span>
        </div>
        <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_8px_30px_rgb(16,185,129,0.4)] transition hover:scale-110 hover:bg-emerald-600 active:scale-95">
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500 opacity-20" />
          <MessageCircle className="relative z-10 h-7 w-7" />
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
            1
          </span>
        </div>
      </div>
    </a>
  );
}
