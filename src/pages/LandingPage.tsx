import { ArrowRight, BookOpen, LineChart, ShieldCheck } from "lucide-react";

type LandingPageProps = {
  onStart: () => void;
};

export function LandingPage({ onStart }: LandingPageProps) {
  const cards = [
    {
      icon: BookOpen,
      title: "Bata o Edital Inteiro sem se Perder",
      desc: "Esqueça a confusão de PDFs soltos. Siga nosso passo a passo mastigado e cubra 100% da matéria no seu ritmo, com foco no que realmente cai.",
    },
    {
      icon: ShieldCheck,
      title: "Domine a Cesgranrio na Prática",
      desc: "Treine com questões reais e comentadas. Aprenda a identificar as pegadinhas da banca e entenda exatamente como o examinador pensa.",
    },
    {
      icon: LineChart,
      title: "Preveja sua Aprovação",
      desc: "Faça simulados cronometrados e veja sua nota de corte subir. Saiba exatamente o quão perto você está da sua nomeação todos os dias.",
    },
  ];

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-bb-blue px-6 text-center">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-96 w-96 animate-blob rounded-full bg-blue-600 opacity-50 blur-3xl" />
        <div className="absolute -left-40 top-40 h-96 w-96 animate-blob rounded-full bg-bb-gold opacity-20 blur-3xl [animation-delay:2s]" />
        <div className="absolute -bottom-40 left-20 h-96 w-96 animate-blob rounded-full bg-blue-400 opacity-30 blur-3xl [animation-delay:4s]" />
      </div>

      <div className="relative z-10 mx-auto my-12 flex max-w-4xl flex-col items-center">
        <div className="mb-8 inline-flex items-center justify-center rounded-2xl border border-white/20 bg-white/10 p-4 shadow-2xl backdrop-blur-md">
          <span className="text-5xl font-black text-bb-gold">BB</span>
        </div>
        <h1 className="mb-6 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-white md:text-5xl lg:text-6xl">
          Pare de estudar no escuro. Destrave a rota exata para a sua aprovação no{" "}
          <span className="relative inline-block text-bb-gold">
            Banco do Brasil
            <span className="absolute bottom-2 left-0 -z-10 h-3 w-full -skew-x-12 bg-bb-gold/30" />
          </span>
        </h1>
        <p className="mb-10 max-w-2xl text-xl font-medium leading-relaxed text-blue-100 md:text-2xl">
          Junte-se a mais de 1000 alunos. Crie sua conta agora e libere gratuitamente o edital verticalizado, simulados iniciais e a organização que falta nos seus estudos.
        </p>

        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={onStart}
            className="group relative inline-flex items-center justify-center overflow-hidden rounded-full border border-yellow-400 bg-bb-gold px-10 py-5 text-xl font-black text-bb-blue shadow-[0_0_30px_rgba(252,240,0,0.4)] transition duration-300 hover:scale-105 active:scale-95 md:text-2xl"
          >
            <span className="absolute h-0 w-0 rounded-full bg-white opacity-30 transition-all duration-500 ease-out group-hover:h-56 group-hover:w-full" />
            <span className="relative flex items-center">
              Destravar Meu Acesso Gratuito
              <ArrowRight className="ml-3 h-6 w-6 transition-transform group-hover:translate-x-1" />
            </span>
          </button>
          <span className="mt-4 rounded-full border border-blue-500/30 bg-black/20 px-4 py-2 text-sm font-medium text-blue-200 backdrop-blur-sm">
            Não pedimos cartão de crédito agora. Crie sua conta em 10 segundos.
          </span>
        </div>

        <button type="button" onClick={onStart} className="mt-8 text-sm font-medium text-blue-200 underline underline-offset-4 transition hover:text-white">
          Já possui uma conta? Entrar na plataforma
        </button>

        <div className="mt-20 grid w-full max-w-5xl grid-cols-1 gap-6 text-left md:grid-cols-3">
          {cards.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/10">
              <Icon className="mb-4 h-8 w-8 text-bb-gold" />
              <h3 className="mb-3 text-xl font-bold leading-snug text-white">{title}</h3>
              <p className="text-sm leading-relaxed text-blue-100">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
