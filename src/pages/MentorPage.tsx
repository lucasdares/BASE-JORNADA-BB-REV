import { FormEvent, useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { mentorReply } from "../lib/ai";

type Message = {
  id: string;
  role: "professor" | "user";
  content: string;
};

type MentorPageProps = {
  isPremium: boolean;
  onRequirePremium: () => void;
};

export function MentorPage({ isPremium, onRequirePremium }: MentorPageProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "professor",
      content:
        "Olá! Sou seu mentor especialista no Banco do Brasil. Não fique travado em nenhuma matéria: me pergunte sobre Conhecimentos Bancários, Matemática, Redação ou qualquer ponto do edital que você não entendeu. Como posso acelerar seus estudos hoje?",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!input.trim() || typing) return;
    if (!isPremium) {
      onRequirePremium();
      return;
    }
    const question = input.trim();
    setMessages((current) => [...current, { id: Date.now().toString(), role: "user", content: question }]);
    setInput("");
    setTyping(true);
    window.setTimeout(() => {
      setMessages((current) => [...current, { id: `${Date.now()}-reply`, role: "professor", content: mentorReply(question) }]);
      setTyping(false);
    }, 650);
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-5rem)] max-w-4xl flex-col p-6 md:h-screen">
      <header className="mb-6 shrink-0">
        <h1 className="flex items-center text-3xl font-bold tracking-tight text-slate-900">
          <Bot className="mr-3 h-8 w-8 text-bb-blue" />
          Ajuda com Mentor
        </h1>
        <p className="mt-2 text-slate-500">Tire qualquer dúvida sobre o edital e receba uma explicação didática em segundos.</p>
      </header>

      <div className="relative flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {!isPremium && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/40 p-6 backdrop-blur-sm">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-bb-blue shadow-lg">
              <Sparkles className="h-8 w-8 text-bb-gold" />
            </div>
            <span className="mb-5 rounded-full bg-bb-gold px-4 py-1 text-sm font-bold uppercase tracking-wider text-bb-blue shadow-sm">Conteúdo Exclusivo</span>
            <button type="button" onClick={onRequirePremium} className="w-[90%] max-w-xs rounded-full bg-bb-blue px-8 py-4 text-lg font-black text-bb-gold shadow-[0_4px_15px_rgba(0,61,165,0.4)] transition hover:scale-105 hover:bg-blue-800">
              Liberar Acesso Completo
            </button>
          </div>
        )}
        <div className={`flex-1 space-y-6 overflow-y-auto p-4 ${isPremium ? "" : "pointer-events-none opacity-40"}`}>
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`flex max-w-[80%] ${message.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${message.role === "user" ? "ml-3 bg-slate-100" : "mr-3 bg-bb-blue"}`}>
                  {message.role === "user" ? <User className="h-5 w-5 text-slate-500" /> : <Bot className="h-5 w-5 text-bb-gold" />}
                </div>
                <div className={`rounded-2xl p-4 ${message.role === "user" ? "rounded-tr-none bg-slate-100 text-slate-800" : "rounded-tl-none border border-blue-100 bg-blue-50 text-slate-800"}`}>
                  <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                </div>
              </div>
            </div>
          ))}
          {typing && <p className="ml-14 text-sm font-medium text-slate-500">Digitando...</p>}
          <div ref={endRef} />
        </div>
        <form onSubmit={submit} className={`border-t border-slate-100 bg-white p-4 ${isPremium ? "" : "pointer-events-none opacity-40"}`}>
          <div className="flex items-center space-x-2">
            <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Digite sua dúvida sobre o edital..." className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-6 py-3 outline-none transition focus:border-transparent focus:ring-2 focus:ring-bb-blue" disabled={typing || !isPremium} />
            <button type="submit" disabled={!input.trim() || typing || !isPremium} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-bb-blue text-bb-gold transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50">
              <Send className="ml-1 h-5 w-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
