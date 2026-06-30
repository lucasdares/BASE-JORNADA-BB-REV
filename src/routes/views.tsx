import { DashboardPage } from "../pages/DashboardPage";
import { LibraryPage } from "../pages/LibraryPage";
import { MentorPage } from "../pages/MentorPage";
import { MindMapsPage } from "../pages/MindMapsPage";
import { SimuladosPage } from "../pages/SimuladosPage";
import { StudyPlanPage } from "../pages/StudyPlanPage";
import type { ViewId } from "../data/materials";

type RenderViewProps = {
  view: ViewId;
  setView: (view: ViewId) => void;
  isPremium: boolean;
  onRequirePremium: () => void;
};

export function renderView({ view, setView, isPremium, onRequirePremium }: RenderViewProps) {
  switch (view) {
    case "dashboard":
      return <DashboardPage setView={setView} isPremium={isPremium} onRequirePremium={onRequirePremium} />;
    case "trilha":
      return <StudyPlanPage setView={setView} />;
    case "biblioteca":
      return <LibraryPage isPremium={isPremium} onRequirePremium={onRequirePremium} />;
    case "simulados":
      return <SimuladosPage isPremium={isPremium} onRequirePremium={onRequirePremium} />;
    case "professor":
      return <MentorPage isPremium={isPremium} onRequirePremium={onRequirePremium} />;
    case "mapas":
      return <MindMapsPage isPremium={isPremium} onRequirePremium={onRequirePremium} />;
    case "cine":
      return <DashboardPage setView={setView} isPremium={isPremium} onRequirePremium={onRequirePremium} />;
    default:
      return <DashboardPage setView={setView} isPremium={isPremium} onRequirePremium={onRequirePremium} />;
  }
}
