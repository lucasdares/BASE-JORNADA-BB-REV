import { Download, ExternalLink, FileText, FolderOpen, Lock } from "lucide-react";
import { LockOverlay } from "../components/LockOverlay";
import { pdfMaterials, supportFolders } from "../data/materials";
import { openCheckout } from "../lib/env";
import { pdfUrl } from "../lib/storage";

type LibraryPageProps = {
  isPremium: boolean;
  onRequirePremium: () => void;
  diasDesdeCompra?: number;
};

export function LibraryPage({ isPremium, onRequirePremium, diasDesdeCompra = 0 }: LibraryPageProps) {
  const openPdf = (fileName: string, premium: boolean) => {
    if (premium && !isPremium) {
      onRequirePremium();
      return;
    }
    window.open(pdfUrl(fileName), "_blank", "noopener,noreferrer");
  };

  const downloadPdf = (fileName: string, premium: boolean) => {
    if (premium && !isPremium) {
      onRequirePremium();
      return;
    }
    const link = document.createElement("a");
    link.href = pdfUrl(fileName) ?? "";
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-6 pb-24">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Biblioteca e Simulados</h1>
        <p className="mt-2 text-slate-500">Seu acervo completo de materiais complementares.</p>
      </header>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {supportFolders.map((folder) => {
          const Icon = folder.icon;
          const locked = folder.requiresPremium && !isPremium;
          const waiting = Boolean(isPremium && folder.diasBloqueio > 0 && diasDesdeCompra < folder.diasBloqueio);
          return (
            <button
              key={folder.title}
              type="button"
              onClick={() => {
                if (locked) onRequirePremium();
                else if (waiting) alert(`Nossa equipe pedagógica está finalizando este material. Disponível em ${folder.diasBloqueio - diasDesdeCompra} dia(s).`);
                else if (folder.link && !folder.link.startsWith("COLE_O_LINK")) window.open(folder.link, "_blank", "noopener,noreferrer");
              }}
              className={`relative overflow-hidden rounded-2xl border bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md ${folder.borderColor}`}
            >
              {(locked || waiting) && (
                <div className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-slate-500 shadow-sm">
                  <Lock className="h-4 w-4" />
                </div>
              )}
              <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${folder.bgColor} ${folder.color}`}>
                <Icon className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-black text-slate-900">{folder.title}</h3>
              <p className="mt-1 text-sm font-semibold text-slate-500">{folder.items} itens</p>
              <p className="mt-4 text-sm leading-relaxed text-slate-500">
                {locked ? "Conteúdo premium protegido." : waiting ? "Liberação pedagógica programada." : "Disponível para acesso imediato."}
              </p>
            </button>
          );
        })}
      </section>

      <section>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
            <FolderOpen className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-950">PDFs Resumo Master</h2>
            <p className="text-sm text-slate-500">Arquivos recuperados do deploy/backup, prontos para substituir por versões finais quando necessário.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {pdfMaterials.map((material) => {
            const locked = material.isPremiumOnly && !isPremium;
            return (
              <article key={material.id} className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-bb-blue hover:shadow-md">
                {locked && <LockOverlay onClick={onRequirePremium} />}
                <div className={locked ? "opacity-70" : ""}>
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-bb-blue">
                      <FileText className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-500">{material.isPremiumOnly ? "Premium" : "Grátis"}</span>
                  </div>
                  <h3 className="text-lg font-bold leading-tight text-slate-900">{material.titulo}</h3>
                  <p className="mt-2 text-sm font-semibold text-bb-blue">{material.modulo}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">
                    Apostila organizada por matéria, com resumo, tópicos mais cobrados e estrutura pronta para revisão.
                  </p>
                  <div className="mt-5 flex gap-2">
                    <button type="button" onClick={() => openPdf(material.fileName, material.isPremiumOnly)} className="inline-flex flex-1 items-center justify-center rounded-xl bg-bb-blue px-4 py-3 text-sm font-black text-white transition hover:bg-blue-800">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Acessar
                    </button>
                    <button type="button" onClick={() => downloadPdf(material.fileName, material.isPremiumOnly)} className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-sm font-black text-slate-600 transition hover:border-bb-blue hover:text-bb-blue">
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-[2rem] border border-blue-100 bg-blue-50 p-6">
        <h2 className="font-black text-slate-950">Materiais de apoio prontos para completar</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Mapas mentais, simulados cronometrados e alguns links do deploy original já estavam como Google Drive ou placeholders. Eles foram mantidos como cards estruturados para troca rápida.
        </p>
        <button type="button" onClick={openCheckout} className="mt-5 inline-flex rounded-2xl bg-bb-blue px-5 py-3 text-sm font-black text-white transition hover:bg-blue-800">
          Ver acesso completo
        </button>
      </section>
    </div>
  );
}
