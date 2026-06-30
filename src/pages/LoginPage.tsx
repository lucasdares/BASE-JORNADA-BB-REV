import { useState } from "react";
import { ArrowLeft, Briefcase, Clock, GraduationCap } from "lucide-react";

type LoginPageProps = {
  onLogin: (email: string, password: string) => Promise<void>;
  onSignup: (name: string, email: string, password: string) => Promise<void>;
};

export function LoginPage({ onLogin, onSignup }: LoginPageProps) {
  const [step, setStep] = useState(1);
  const [isLogin, setIsLogin] = useState(false);
  const [time, setTime] = useState("");
  const [routine, setRoutine] = useState("");
  const [goal, setGoal] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const pick = (setter: (value: string) => void, value: string) => {
    setter(value);
    window.setTimeout(() => setStep((current) => current + 1), 180);
  };

  const progress = ((step - 1) / 3) * 100;

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-bb-blue px-4 py-12 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-blue-600 opacity-50 blur-3xl" />
        <div className="absolute -bottom-40 left-20 h-96 w-96 rounded-full bg-blue-400 opacity-30 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center">
        {step > 1 && step < 4 && (
          <button type="button" onClick={() => setStep((current) => current - 1)} className="absolute left-4 top-0 flex items-center text-sm font-medium text-white/70 transition hover:text-white">
            <ArrowLeft className="mr-1 h-5 w-5" />
            Voltar
          </button>
        )}
        <div className="mb-8 flex h-16 w-16 -rotate-6 items-center justify-center rounded-2xl bg-white shadow-xl">
          <span className="rotate-6 text-2xl font-bold text-bb-blue">BB</span>
        </div>
        {step < 4 && (
          <div className="mb-8 w-full px-4">
            <div className="h-2 overflow-hidden rounded-full bg-blue-100">
              <div className="h-full bg-bb-gold transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-xs font-bold uppercase tracking-wider text-blue-200">
              <span>Perfil</span>
              <span>Plano</span>
            </div>
          </div>
        )}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-md">
        {step === 1 && (
          <OnboardingStep
            title="Sua rotina hoje é trabalho + estudo ou foco total?"
            subtitle="Ajustamos seu cronograma em segundos para você não perder tempo."
            items={[
              ["Menos de 2 horas", "Rotina corrida, mas dá pra passar sim"],
              ["De 2 a 4 horas", "Ótimo ritmo pra evoluir rápido"],
              ["Mais de 4 horas", "Você está à frente da maioria"],
            ]}
            selected={time}
            onPick={(value) => pick(setTime, value)}
          />
        )}

        {step === 2 && (
          <OnboardingStep
            title="Isso define como você vai passar."
            subtitle="Personalizamos sua estratégia com base na sua disponibilidade."
            items={[
              ["Trabalho e estudo", "Otimizamos cada minuto seu."],
              ["Só estudo", "Acelere sua aprovação máxima."],
            ]}
            selected={routine}
            onPick={(value) => pick(setRoutine, value)}
          />
        )}

        {step === 3 && (
          <OnboardingStep
            title="Qual vaga é sua mira?"
            subtitle="O app já deixa a trilha pronta para o seu cargo."
            items={[
              ["Agente Comercial", "Vendas, atendimento e conhecimentos bancários."],
              ["Agente de Tecnologia", "TI, dados, programação e segurança."],
            ]}
            selected={goal}
            onPick={(value) => pick(setGoal, value)}
          />
        )}

        {step === 4 && (
          <form
            className="rounded-3xl border border-white/10 bg-white p-6 shadow-2xl"
            onSubmit={(event) => {
              event.preventDefault();
              const action = isLogin ? onLogin(email, password) : onSignup(name || "Aluno BB", email, password);
              action.catch((error) => {
                alert(error instanceof Error ? error.message : "Erro ao acessar sua conta.");
              });
            }}
          >
            <h2 className="mb-2 text-center text-3xl font-extrabold tracking-tight text-slate-950">
              {isLogin ? "Entrar na plataforma" : "Crie sua conta gratuita"}
            </h2>
            <p className="mb-6 text-center text-sm text-slate-500">
              {isLogin ? "Use seu e-mail para voltar ao painel." : "Seu cronograma inicial será salvo neste navegador."}
            </p>
            {!isLogin && (
              <label className="mb-4 block">
                <span className="mb-2 block text-sm font-bold text-slate-700">Nome</span>
                <input required value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-bb-blue focus:ring-4 focus:ring-blue-50" placeholder="Seu nome" />
              </label>
            )}
            <label className="mb-4 block">
              <span className="mb-2 block text-sm font-bold text-slate-700">E-mail</span>
              <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-bb-blue focus:ring-4 focus:ring-blue-50" placeholder="voce@email.com" />
            </label>
            <label className="mb-6 block">
              <span className="mb-2 block text-sm font-bold text-slate-700">Senha</span>
              <input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-bb-blue focus:ring-4 focus:ring-blue-50" placeholder="mínimo 6 caracteres" />
            </label>
            <button type="submit" className="w-full rounded-2xl bg-bb-blue px-6 py-4 text-lg font-black text-white shadow-sm transition hover:bg-blue-800">
              {isLogin ? "Entrar" : "Liberar meu painel"}
            </button>
            <button type="button" onClick={() => setIsLogin((current) => !current)} className="mt-5 w-full text-center text-sm font-bold text-bb-blue">
              {isLogin ? "Quero criar minha conta" : "Já sou aluno. Fazer login."}
            </button>
          </form>
        )}

        {step === 1 && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setStep(4);
              }}
              className="text-sm font-medium text-blue-200 transition hover:text-white"
            >
              Já sou aluno. Fazer login.
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

type OnboardingStepProps = {
  title: string;
  subtitle: string;
  items: Array<[string, string]>;
  selected: string;
  onPick: (value: string) => void;
};

function OnboardingStep({ title, subtitle, items, selected, onPick }: OnboardingStepProps) {
  const icons = [Clock, Briefcase, GraduationCap];
  return (
    <div className="animate-fade-in">
      <h2 className="mb-2 text-center text-3xl font-extrabold tracking-tight text-white text-balance">{title}</h2>
      <p className="mb-8 text-center text-blue-100">{subtitle}</p>
      <div className="space-y-3">
        {items.map(([label, sub], index) => {
          const Icon = icons[index] ?? Clock;
          const active = selected === label;
          return (
            <button
              key={label}
              type="button"
              onClick={() => onPick(label)}
              className={`flex w-full items-center rounded-2xl border-2 p-4 text-left transition duration-200 ${
                active ? "scale-[1.02] border-bb-gold bg-bb-gold text-bb-blue" : "border-white/20 bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <div className={`mr-4 flex h-12 w-12 items-center justify-center rounded-full ${active ? "bg-white/50" : "bg-white/10"}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <div className="text-lg font-bold">{label}</div>
                <div className={`text-sm ${active ? "text-blue-900" : "text-blue-200"}`}>{sub}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
