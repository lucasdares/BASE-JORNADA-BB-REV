import { Lock } from "lucide-react";

type LockOverlayProps = {
  label?: string;
  onClick: () => void;
  orderBump?: boolean;
};

export function LockOverlay({ label = "Premium", onClick, orderBump = false }: LockOverlayProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-2xl bg-white/45 backdrop-blur-[1.5px] transition hover:bg-white/30"
    >
      <div className={`mb-2 flex h-12 w-12 items-center justify-center rounded-full shadow-lg ${orderBump ? "bg-orange-500" : "bg-bb-blue"}`}>
        <Lock className={`h-6 w-6 ${orderBump ? "text-white" : "text-bb-gold"}`} />
      </div>
      <span className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-wider shadow-sm ${orderBump ? "bg-orange-500 text-white" : "bg-bb-gold text-bb-blue"}`}>
        {label}
      </span>
    </button>
  );
}
