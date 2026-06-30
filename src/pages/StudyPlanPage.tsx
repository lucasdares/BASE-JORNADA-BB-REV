import { useMemo, useState } from "react";
import { BookOpen, CalendarDays, Check, ClipboardCheck, FileText, Target } from "lucide-react";
import { StatCard } from "../components/StatCard";
import { subjects, type Subject, type ViewId } from "../data/materials";
import { pdfUrl, todayKey } from "../lib/storage";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useProgress } from "../hooks/useProgress";

type Profile = {
  cargo: "comercial" | "tecnologia";
  experiencia: "iniciante" | "intermediario" | "avancado";
  horasDia: number;
  horasFimSemana: number;
  diasDisponiveis: number[];
  turnoPreferido: "manha" | "tarde" | "noite" | "flexivel";
  metaQuestoesSemana: number;
  pontosFracos: string[];
  rotina: string;
};

type StudyPlanPageProps = {
  setView: (view: ViewId) => void;
};

const weekdays = [
  { id: 1, curto: "Seg" },
  { id: 2, curto: "Ter" },
  { id: 3, curto: "Qua" },
  { id: 4, curto: "Qui" },
  { id: 5, curto: "Sex" },
  { id: 6, curto: "Sáb" },
  { id: 0, curto: "Dom" },
];

const defaultProfile: Profile = {
  cargo: "comercial",
  experiencia: "iniciante",
  horasDia: 90,
  horasFimSemana: 180,
  diasDisponiveis: [1, 2, 3, 4, 5, 6],
  turnoPreferido: "noite",
  metaQuestoesSemana: 180,
  pontosFracos: ["portugues", "matematica"],
  rotina: "Trabalho/estudo durante o dia e consigo estudar com mais foco à noite.",
};

export function StudyPlanPage({ setView }: StudyPlanPageProps) {
  const [profile, setProfile] = useLocalStorage<Profile>("bb_rota_posse_perfil_v3", defaultProfile);
  const [editing, setEditing] = useState(false);
  const { progress, toggle, reset } = useProgress("bb_rota_posse_checklist_v3");
  const plan = useMemo(() => buildPlan(profile), [profile]);
  const totalTasks = plan.reduce((sum, day) => sum + day.tarefas.length, 0);
  const doneTasks = plan.reduce((sum, day) => sum + day.tarefas.filter((task) => progress[task.id]).length, 0);
  const completion = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const today = plan.find((day) => day.dataISO === todayKey()) ?? plan.find((day) => day.tarefas.some((task) => !progress[task.id])) ?? plan[0];
  const weeklyHours = Math.round((((profile.diasDisponiveis.filter((day) => day !== 0 && day !== 6).length * profile.horasDia) + (profile.diasDisponiveis.filter((day) => day === 0 || day === 6).length * profile.horasFimSemana)) / 60) * 10) / 10;
  const subjectsForCargo = subjects.filter((subject) => subject.cargo === "ambos" || subject.cargo === profile.cargo);
  const priorities = subjectsForCargo
    .map((subject) => ({ ...subject, prioridade: scoreSubject(subject, profile) }))
    .sort((a, b) => b.prioridade - a.prioridade)
    .slice(0, 6);

  if (editing) {
    return (
      <div className="mx-auto max-w-5xl p-6 pb-24">
        <header className="mb-8">
          <span className="mb-4 inline-flex rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-bold text-bb-blue">Diagnóstico inteligente do Meu Cronograma</span>
          <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">Antes do cronograma, me diga como é sua rotina.</h1>
          <p className="mt-3 max-w-3xl text-lg leading-relaxed text-slate-500">O cronograma será montado com base no cargo, tempo real disponível, experiência e pontos fracos.</p>
        </header>
        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <div className="space-y-7">
              <div>
                <label className="mb-3 block text-sm font-black uppercase tracking-widest text-slate-500">Cargo alvo</label>
                <div className="grid gap-3 md:grid-cols-2">
                  {[
                    ["comercial", "Agente Comercial"],
                    ["tecnologia", "Agente de Tecnologia"],
                  ].map(([id, label]) => (
                    <button key={id} type="button" onClick={() => setProfile({ ...profile, cargo: id as Profile["cargo"] })} className={`rounded-2xl border p-4 text-left font-bold transition ${profile.cargo === id ? "border-bb-blue bg-blue-50 text-bb-blue" : "border-slate-200 bg-white text-slate-600 hover:border-blue-200"}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-5 md:grid-cols-3">
                <Field label="Minutos por dia útil" value={profile.horasDia} onChange={(value) => setProfile({ ...profile, horasDia: value })} />
                <Field label="Minutos no fim de semana" value={profile.horasFimSemana} onChange={(value) => setProfile({ ...profile, horasFimSemana: value })} />
                <Field label="Questões por semana" value={profile.metaQuestoesSemana} onChange={(value) => setProfile({ ...profile, metaQuestoesSemana: value })} />
              </div>
              <div>
                <label className="mb-3 block text-sm font-black uppercase tracking-widest text-slate-500">Dias disponíveis</label>
                <div className="grid grid-cols-4 gap-2 md:grid-cols-7">
                  {weekdays.map((day) => {
                    const active = profile.diasDisponiveis.includes(day.id);
                    return (
                      <button key={day.id} type="button" onClick={() => setProfile({ ...profile, diasDisponiveis: active ? profile.diasDisponiveis.filter((value) => value !== day.id) : [...profile.diasDisponiveis, day.id].sort((a, b) => a - b) })} className={`rounded-2xl border px-3 py-3 text-sm font-black transition ${active ? "border-bb-blue bg-bb-blue text-white" : "border-slate-200 bg-white text-slate-500 hover:border-blue-200"}`}>
                        {day.curto}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="mb-3 block text-sm font-black uppercase tracking-widest text-slate-500">Onde você mais sente dificuldade?</label>
                <div className="grid gap-2 md:grid-cols-2">
                  {subjectsForCargo.map((subject) => {
                    const active = profile.pontosFracos.includes(subject.id);
                    return (
                      <button key={subject.id} type="button" onClick={() => setProfile({ ...profile, pontosFracos: active ? profile.pontosFracos.filter((id) => id !== subject.id) : [...profile.pontosFracos, subject.id] })} className={`rounded-2xl border p-3 text-left text-sm font-bold transition ${active ? "border-orange-200 bg-orange-50 text-orange-700" : "border-slate-200 bg-white text-slate-600 hover:border-orange-100"}`}>
                        {subject.nome}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button type="button" onClick={() => { reset(); setEditing(false); }} className="w-full rounded-2xl bg-bb-blue px-6 py-4 font-black text-white shadow-sm transition hover:bg-blue-800">
                Gerar meu cronograma
              </button>
            </div>
          </div>
          <aside className="space-y-4">
            <InfoBox title="O que o cronograma vai montar" items={["distribuição de matérias por prioridade e peso de prova", "checklist diário com teoria, questões e correção ativa", "mini-simulados semanais e reta final de revisão", "links diretos para as apostilas em PDF quando disponíveis"]} />
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-black text-slate-900">Regra tática</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">Cronograma bom é o que cabe na vida real. Melhor pouco bem feito do que plano heroico abandonado.</p>
            </div>
          </aside>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl p-6 pb-24">
      <header className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <span className="mb-3 inline-flex rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700">Cronograma personalizado ativo</span>
          <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">Meu Cronograma</h1>
          <p className="mt-3 max-w-3xl text-lg leading-relaxed text-slate-500">
            Cronograma gerado para <strong>{profile.cargo === "comercial" ? "Agente Comercial" : "Agente de Tecnologia"}</strong>, com base na sua rotina e nos seus pontos fracos.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={() => setEditing(true)} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 font-black text-slate-600 transition hover:border-bb-blue hover:text-bb-blue">Editar diagnóstico</button>
          <button type="button" onClick={reset} className="rounded-2xl border border-red-100 bg-red-50 px-5 py-3 font-black text-red-600 transition hover:border-red-200">Recriar checklist</button>
        </div>
      </header>

      <div className="mb-8 grid gap-4 md:grid-cols-4">
        <StatCard icon={CalendarDays} value={plan.length} label="dias no ciclo atual" />
        <StatCard icon={Target} value={`${weeklyHours}h`} label="de estudo por semana" tone="bg-orange-50 text-orange-500" />
        <StatCard icon={Check} value={`${doneTasks}/${totalTasks}`} label="checklists concluídos" tone="bg-emerald-50 text-emerald-500" />
        <StatCard icon={ClipboardCheck} value={`${completion}%`} label="progresso geral" tone="bg-violet-50 text-violet-500" />
      </div>

      <section className="mb-8 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex rounded-lg bg-bb-gold px-3 py-1 text-xs font-black uppercase tracking-widest text-bb-blue">Hoje</span>
            <h2 className="mt-2 text-2xl font-black text-slate-950">{today.foco}</h2>
            <p className="mt-1 text-sm font-medium text-slate-500">{today.diaSemana}, {today.dataLabel} • {today.etapa}</p>
          </div>
          <span className="inline-flex items-center rounded-2xl bg-slate-100 px-4 py-2 text-sm font-black text-slate-600">{today.minutos || 15} min previstos</span>
        </div>
        <div className="space-y-3">{today.tarefas.map((task) => <TaskCard key={task.id} task={task} done={Boolean(progress[task.id])} onToggle={() => toggle(task.id)} setView={setView} compact />)}</div>
      </section>

      <section className="mb-8 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="mb-2 text-xl font-black text-slate-950">Raio-X do Edital</h2>
        <p className="mb-5 text-sm text-slate-500">Regra de eliminação: é obrigatório acertar pelo menos 50% em Conhecimentos Básicos e 50% em Conhecimentos Específicos.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <InfoBox title="Matérias Base" items={["Português: interpretação, ortografia, crase, sintaxe e concordância", "Inglês: vocabulário básico e interpretação", "Matemática: porcentagem, regra de três, conjuntos, funções e matrizes", "Atualidades: bancos digitais, Pix, criptoativos, fintechs e Open Finance"]} />
          <InfoBox title="Específicos" items={profile.cargo === "comercial" ? ["Informática: Windows, Office, segurança e redes sociais", "Vendas e negociação: venda consultiva, ética, CDC, LGPD e inclusão", "Conhecimentos bancários: SFN, produtos, câmbio e PLD", "Matemática financeira: juros, equivalência, Price e SAC"] : ["TI: Python, dados, IA, bancos SQL/NoSQL, algoritmos e desenvolvimento", "Probabilidade e estatística: variáveis, Bayes e inferência", "Conhecimentos bancários: SFN, moeda, PLD e ética"]} />
        </div>
      </section>

      <section className="mb-8 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="mb-1 text-xl font-black text-slate-950">Mapa de prioridade</h2>
        <p className="mb-5 text-sm text-slate-500">O algoritmo puxa mais vezes o que pesa mais e o que você marcou como fraco.</p>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {priorities.map((subject) => (
            <div key={subject.id} className={`rounded-2xl border p-4 ${subject.cor}`}>
              <p className="font-black">{subject.nome}</p>
              <p className="mt-1 text-xs font-bold opacity-80">Prioridade {subject.prioridade} • peso {subject.peso}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-black text-slate-950">Cronograma diário</h2>
        {plan.slice(0, 21).map((day) => {
          const dayDone = day.tarefas.filter((task) => progress[task.id]).length;
          return (
            <article key={day.id} className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50 p-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-bb-blue font-black text-bb-gold">
                    <span className="text-lg leading-none">{day.dataLabel.slice(0, 2)}</span>
                    <span className="text-[10px] uppercase leading-none">{day.dataLabel.slice(3)}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-950">{day.foco}</h3>
                    <p className="mt-1 text-sm font-medium capitalize text-slate-500">{day.diaSemana} • {day.etapa}</p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-500">{day.estrategia}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-xl border border-slate-100 bg-white px-3 py-2 text-xs font-black text-slate-500 shadow-sm">{dayDone}/{day.tarefas.length} feito</span>
                  <span className="rounded-xl border border-slate-100 bg-white px-3 py-2 text-xs font-black text-slate-500 shadow-sm">{day.minutos || 15} min</span>
                </div>
              </div>
              <div className="space-y-3 p-4 md:p-5">{day.tarefas.map((task) => <TaskCard key={task.id} task={task} done={Boolean(progress[task.id])} onToggle={() => toggle(task.id)} setView={setView} />)}</div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-700">{label}</span>
      <input type="number" min={0} step={15} value={value} onChange={(event) => onChange(Number(event.target.value) || 0)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 outline-none transition focus:border-bb-blue focus:ring-4 focus:ring-blue-50" />
    </label>
  );
}

function InfoBox({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-[2rem] border border-yellow-100 bg-yellow-50 p-6">
      <h3 className="text-lg font-black text-slate-900">{title}</h3>
      <ul className="mt-4 space-y-3 text-sm font-medium leading-relaxed text-slate-600">
        {items.map((item) => <li key={item}>• {item}</li>)}
      </ul>
    </div>
  );
}

type Task = ReturnType<typeof buildPlan>[number]["tarefas"][number];

function TaskCard({ task, done, onToggle, setView, compact = false }: { task: Task; done: boolean; onToggle: () => void; setView: (view: ViewId) => void; compact?: boolean }) {
  return (
    <div className={`group flex flex-col gap-4 rounded-2xl border p-4 transition md:flex-row md:items-center md:justify-between ${done ? "border-emerald-100 bg-emerald-50/50" : "border-slate-200 bg-white hover:border-blue-200 hover:shadow-sm"}`}>
      <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 items-start gap-4 text-left">
        <span className="mt-1 shrink-0">{done ? <Check className="h-7 w-7 text-emerald-500" /> : <BookOpen className="h-7 w-7 text-slate-300 group-hover:text-bb-blue" />}</span>
        <span className="min-w-0">
          <span className={`block text-base font-extrabold leading-tight md:text-lg ${done ? "text-slate-400 line-through" : "text-slate-900"}`}>{task.titulo}</span>
          <span className={`mt-1 block text-sm leading-relaxed ${done ? "text-slate-400" : "text-slate-500"}`}>{task.detalhe}</span>
          {!compact && task.materia && <span className="mt-3 inline-flex rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-black uppercase tracking-widest text-bb-blue">{task.materia.modulo}</span>}
        </span>
      </button>
      <div className="flex shrink-0 items-center justify-between gap-3 md:justify-end">
        <span className="inline-flex items-center rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-500">{task.minutos} min</span>
        <button
          type="button"
          onClick={() => {
            if (task.pdf) window.open(pdfUrl(task.pdf), "_blank", "noopener,noreferrer");
            else setView("biblioteca");
          }}
          className="inline-flex items-center rounded-xl border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-bold text-bb-blue transition hover:border-bb-blue hover:bg-white"
        >
          <FileText className="mr-2 h-4 w-4" />
          {task.pdf ? "Apostila" : "Biblioteca"}
        </button>
      </div>
    </div>
  );
}

function buildPlan(profile: Profile) {
  const cycleLength = profile.experiencia === "iniciante" ? 56 : profile.experiencia === "intermediario" ? 42 : 30;
  const filtered = subjects.filter((subject) => subject.cargo === "ambos" || subject.cargo === profile.cargo).sort((a, b) => scoreSubject(b, profile) - scoreSubject(a, profile));
  const questionsPerDay = Math.max(8, Math.round(profile.metaQuestoesSemana / Math.max(profile.diasDisponiveis.length, 1)));
  let studyIndex = 0;

  return Array.from({ length: cycleLength }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);
    const dataISO = date.toISOString().slice(0, 10);
    const day = date.getDay();
    const available = profile.diasDisponiveis.includes(day);
    const weekend = day === 0 || day === 6;
    const minutes = available ? (weekend ? profile.horasFimSemana : profile.horasDia) : 0;
    const finalWeek = index >= cycleLength - 7;
    const stage = finalWeek ? "Reta final" : index < cycleLength * 0.35 ? "Base e diagnóstico" : index < cycleLength * 0.72 ? "Aprofundamento" : "Revisão e questões";

    if (!available || minutes < 30) {
      return {
        id: dataISO,
        dataISO,
        dataLabel: formatDate(dataISO),
        diaSemana: formatWeekday(dataISO),
        foco: "Descanso estratégico",
        estrategia: "Sem estudo pesado. Use só 10 a 15 minutos para manter o cérebro aquecido, se der.",
        minutos: 0,
        etapa: "Manutenção",
        tarefas: [
          { id: `${dataISO}-manutencao`, titulo: "Revisão leve opcional", detalhe: "Olhe 5 erros antigos ou releia um resumo curto.", minutos: 15, pdf: undefined, materia: undefined },
        ],
      };
    }

    const main = filtered[studyIndex % filtered.length];
    const secondary = filtered[(studyIndex + 1) % filtered.length];
    const topic = main.topicos[studyIndex % main.topicos.length];
    const secondaryTopic = secondary.topicos[(studyIndex + 1) % secondary.topicos.length];
    const isSimulationDay = studyIndex > 0 && studyIndex % Math.max(profile.diasDisponiveis.length, 1) === Math.max(profile.diasDisponiveis.length, 1) - 1;
    studyIndex += 1;

    const tarefas = isSimulationDay || finalWeek
      ? [
          { id: `${dataISO}-simulado`, titulo: finalWeek ? "Mini-simulado de reta final" : "Simulado parcial da semana", detalhe: `Resolva ${Math.max(questionsPerDay, 35)} questões misturadas em condição de prova.`, minutos: Math.min(Math.max(Math.round(minutes * 0.45), 45), 120), pdf: main.pdf, materia: main },
          { id: `${dataISO}-correcao`, titulo: "Correção ativa e caderno de erros", detalhe: "Classifique cada erro: conteúdo, interpretação, distração ou falta de tempo.", minutos: Math.min(Math.max(Math.round(minutes * 0.3), 30), 75), pdf: undefined, materia: undefined },
          { id: `${dataISO}-revisao`, titulo: `Revisar ponto fraco: ${main.nome}`, detalhe: `Volte no tópico "${topic}" e transforme em 3 flashcards.`, minutos: Math.min(Math.max(Math.round(minutes * 0.25), 25), 60), pdf: main.pdf, materia: main },
        ]
      : [
          { id: `${dataISO}-teoria`, titulo: `Teoria ativa: ${main.nome}`, detalhe: `Estude ${topic}. Leia com marcação e feche com um resumo de 5 linhas.`, minutos: Math.min(Math.max(Math.round(minutes * 0.38), 30), 75), pdf: main.pdf, materia: main },
          { id: `${dataISO}-questoes`, titulo: `Bateria Cesgranrio: ${main.nome}`, detalhe: `Resolva ${questionsPerDay} questões. Corrija na hora e marque o motivo de cada erro.`, minutos: Math.min(Math.max(Math.round(minutes * 0.34), 25), 70), pdf: main.pdf, materia: main },
          { id: `${dataISO}-revisao`, titulo: `Revisão cruzada: ${secondary.nome}`, detalhe: `Faça leitura rápida de ${secondaryTopic} e anote 3 pegadinhas prováveis.`, minutos: Math.min(Math.max(Math.round(minutes * 0.2), 20), 45), pdf: secondary.pdf, materia: secondary },
        ];

    return {
      id: dataISO,
      dataISO,
      dataLabel: formatDate(dataISO),
      diaSemana: formatWeekday(dataISO),
      foco: main.nome,
      estrategia: finalWeek ? "Priorize revisão, simulado curto e correção. Nada de abrir assunto novo sem necessidade." : `Estudo no turno ${profile.turnoPreferido}, com foco em ${main.modulo}.`,
      minutos: minutes,
      etapa: stage,
      tarefas,
    };
  });
}

function scoreSubject(subject: Subject, profile: Profile) {
  const weak = profile.pontosFracos.includes(subject.id) ? 12 : 0;
  const base = profile.experiencia === "iniciante" && subject.modulo === "Base" ? 4 : 0;
  const advanced = profile.experiencia === "avancado" && subject.modulo !== "Base" ? 4 : 0;
  return subject.peso + weak + base + advanced;
}

function formatDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

function formatWeekday(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "long" });
}
