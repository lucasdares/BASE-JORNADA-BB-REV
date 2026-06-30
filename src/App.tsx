import { useEffect, useState } from "react";
import { PremiumModal } from "./components/PremiumModal";
import { AppShell } from "./layouts/AppShell";
import { CinePage } from "./pages/CinePage";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { renderView } from "./routes/views";
import type { ViewId } from "./data/materials";
import { useAuth } from "./hooks/useAuth";

export function App() {
  const [screen, setScreen] = useState<"loading" | "landing" | "login" | "app">("loading");
  const [view, setViewState] = useState<ViewId>("dashboard");
  const [premiumModal, setPremiumModal] = useState(false);
  const [cineOpen, setCineOpen] = useState(false);
  const [cineLoading, setCineLoading] = useState(false);
  const { user, isLoading, isAuthenticated, isPremium, login, signup, logout, upgrade } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    const timer = window.setTimeout(() => {
      setScreen(isAuthenticated ? "app" : "landing");
    }, 900);
    return () => window.clearTimeout(timer);
  }, [isAuthenticated, isLoading]);

  const setView = (next: ViewId) => {
    if (next === "cine") {
      setCineLoading(true);
      window.setTimeout(() => {
        setCineOpen(true);
        setCineLoading(false);
      }, 420);
      return;
    }
    setViewState(next);
  };

  if (screen === "loading") return <LoadingScreen />;

  if (screen === "landing") {
    return <LandingPage onStart={() => setScreen("login")} />;
  }

  if (screen === "login") {
    return (
      <LoginPage
        onLogin={async (email, password) => {
          await login(email, password);
          setScreen("app");
        }}
        onSignup={async (name, email, password) => {
          await signup(name, email, password);
          setScreen("app");
        }}
      />
    );
  }

  return (
    <>
      <AppShell
        view={view}
        setView={setView}
        onLogout={() => {
          void logout();
          setScreen("landing");
          setViewState("dashboard");
        }}
      >
        {renderView({ view, setView, isPremium, onRequirePremium: () => setPremiumModal(true) })}
      </AppShell>
      <PremiumModal isOpen={premiumModal} onClose={() => setPremiumModal(false)} onUpgrade={upgrade} />
      {cineLoading && <CineLoading />}
      <CinePage isOpen={cineOpen} onClose={() => setCineOpen(false)} isPremium={isPremium} onRequirePremium={() => setPremiumModal(true)} />
      {user && <span className="sr-only">Aluno conectado: {user.email}</span>}
    </>
  );
}

function LoadingScreen() {
  const messages = [
    "Aguarde... estamos te conectando",
    "Verificando credenciais de acesso...",
    "Sincronizando Meu Cronograma...",
    "Carregando Inteligência de Estudos...",
  ];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % messages.length), 1500);
    return () => window.clearInterval(timer);
  }, [messages.length]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#00142E]">
      <div className="absolute h-96 w-96 animate-pulse rounded-full bg-bb-blue blur-[100px]" />
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative mb-8">
          <div className="absolute -inset-4 animate-spin rounded-full border-2 border-dashed border-bb-gold/30" />
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-bb-blue shadow-2xl shadow-bb-blue/50">
            <span className="text-3xl font-black text-bb-gold">BB</span>
          </div>
        </div>
        <p className="h-8 px-6 text-center text-sm font-medium text-white/80 md:text-base">{messages[index]}</p>
        <div className="relative mt-6 h-1 w-48 overflow-hidden rounded-full bg-white/10">
          <div className="absolute bottom-0 top-0 w-1/2 animate-[pulse_1.5s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-bb-gold to-transparent" />
        </div>
      </div>
    </div>
  );
}

function CineLoading() {
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/95 text-white">
      <div className="flex flex-col items-center px-6 text-center">
        <div className="relative mb-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-bb-blue shadow-[0_0_40px_rgba(0,61,165,0.55)]">
            <span className="text-lg font-black text-bb-gold">BB</span>
          </div>
          <div className="absolute -right-2 -top-2 h-5 w-5 animate-ping rounded-full bg-bb-gold" />
          <div className="absolute -right-2 -top-2 h-5 w-5 rounded-full bg-bb-gold" />
        </div>
        <p className="text-xs font-black uppercase tracking-[0.25em] text-bb-gold">CineConcurso VIP</p>
        <h2 className="mt-2 text-2xl font-black tracking-tight">Preparando sua sala de aula</h2>
        <p className="mt-2 text-sm text-slate-400">Carregando maratona, player e trilhas...</p>
      </div>
    </div>
  );
}
