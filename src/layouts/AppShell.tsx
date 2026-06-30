import type { ReactNode } from "react";
import { Sidebar } from "../components/Sidebar";
import { WhatsAppButton } from "../components/WhatsAppButton";
import type { ViewId } from "../data/materials";

type AppShellProps = {
  view: ViewId;
  setView: (view: ViewId) => void;
  onLogout: () => void;
  children: ReactNode;
};

export function AppShell({ view, setView, onLogout, children }: AppShellProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 font-sans">
      <Sidebar currentView={view} setView={setView} onLogout={onLogout} />
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">{children}</main>
      <WhatsAppButton />
    </div>
  );
}
