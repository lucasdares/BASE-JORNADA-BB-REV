import { Check, Lock, X } from "lucide-react";
import { openCheckout } from "../lib/env";

type PremiumModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
};

export function PremiumModal({ isOpen, onClose, onUpgrade }: PremiumModalProps) {
  if (!isOpen) return null;

  const items = [
    "Acesso vitalício a 100% da Trilha Estratégica",
    "Banco com +1000 questões comentadas (Cesgranrio)",
    "Simulados cronometrados com ranking",
    "Mentor Particular disponível 24h",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <button type="button" onClick={onClose} className="absolute right-4 top-4 text-slate-400 transition hover:text-slate-600">
          <X className="h-6 w-6" />
        </button>
        <div className="bg-bb-blue p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-bb-gold shadow-lg">
            <Lock className="h-8 w-8 text-bb-blue" />
          </div>
          <h2 className="mb-2 text-2xl font-bold text-white">Acelere sua Aprovação</h2>
          <p className="text-blue-100">Não deixe sua vaga escapar por falta de preparação completa.</p>
        </div>
        <div className="p-8">
          <ul className="mb-8 space-y-4">
            {items.map((item) => (
              <li key={item} className="flex items-start">
                <Check className="mr-3 mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                <span className="font-medium text-slate-700">{item}</span>
              </li>
            ))}
          </ul>
          <div className="mb-6 text-center">
            <p className="mb-1 text-sm text-slate-500">Garanta seu acesso vitalício por apenas</p>
            <p className="text-4xl font-bold text-slate-900">R$ 49,90</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onUpgrade();
              openCheckout();
            }}
            className="w-full rounded-xl bg-bb-gold py-4 text-lg font-bold text-bb-blue shadow-md transition hover:bg-yellow-300"
          >
            Quero Garantir Minha Vaga Agora
          </button>
        </div>
      </div>
    </div>
  );
}
