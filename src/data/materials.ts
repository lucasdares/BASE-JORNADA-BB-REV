import type { LucideIcon } from "lucide-react";
import {
  Banknote,
  BookOpen,
  Brain,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardCheck,
  Code2,
  FileText,
  GraduationCap,
  Landmark,
  LibraryBig,
  MonitorPlay,
  ShieldCheck,
  Target,
  Trophy,
} from "lucide-react";
import { env } from "../lib/env";

export type ViewId =
  | "dashboard"
  | "trilha"
  | "biblioteca"
  | "cine"
  | "simulados"
  | "professor"
  | "mapas";

export type Subject = {
  id: string;
  nome: string;
  modulo: string;
  cargo: "ambos" | "comercial" | "tecnologia";
  peso: number;
  pdf?: string;
  cor: string;
  topicos: string[];
};

export type PdfMaterial = {
  id: number;
  titulo: string;
  modulo: string;
  fileName: string;
  isPremiumOnly: boolean;
};

export type QuestionBank = {
  name: string;
  count: number;
  unlocked: boolean;
  link: string;
  orderBump?: boolean;
};

export type VideoLesson = {
  id: string;
  title: string;
  videoId: string;
  duration: string;
  tag?: string;
};

export type VideoSeason = {
  id: string;
  title: string;
  aulas: VideoLesson[];
};

export const brand = {
  blue: "#003da5",
  gold: "#fcf000",
  checkout: env.checkoutUrl,
  orderBump: env.checkoutUrl,
  whatsapp: env.supportWhatsapp,
  supportEmail: env.supportEmail,
  publicDomain: env.publicDomain,
  pdfBasePath: "/apostilas_por_materia",
};

export const navItems: Array<{
  id: ViewId;
  label: string;
  icon: LucideIcon;
  isVip?: boolean;
}> = [
  { id: "dashboard", label: "Painel de Comando", icon: Target },
  { id: "trilha", label: "Meu Cronograma", icon: CalendarDays },
  { id: "biblioteca", label: "Apostilas", icon: LibraryBig },
  { id: "cine", label: "CineConcurso VIP", icon: MonitorPlay, isVip: true },
  { id: "simulados", label: "Arena de Provas", icon: Trophy },
  { id: "professor", label: "Ajuda com mentor", icon: GraduationCap },
  { id: "mapas", label: "Mapas Mentais", icon: Brain },
];

export const subjects: Subject[] = [
  {
    id: "portugues",
    nome: "Português Cesgranrio",
    modulo: "Base",
    cargo: "ambos",
    peso: 10,
    pdf: "01_Portugues_Cesgranrio_O_Mapa_da_Interpretacao.pdf",
    cor: "bg-blue-50 text-blue-700 border-blue-100",
    topicos: ["interpretação de texto", "inferência", "coesão", "reescrita sem mudança de sentido"],
  },
  {
    id: "gramatica",
    nome: "Crase e Concordância",
    modulo: "Base",
    cargo: "ambos",
    peso: 7,
    pdf: "02_A_Gramatica_que_Pontua_Crase_e_Concordancia.pdf",
    cor: "bg-indigo-50 text-indigo-700 border-indigo-100",
    topicos: ["crase", "concordância verbal", "concordância nominal", "reescritura gramatical"],
  },
  {
    id: "matematica",
    nome: "Matemática Básica",
    modulo: "Base",
    cargo: "ambos",
    peso: 5,
    pdf: "03_Matematica_Sem_Trauma_Regra_de_3_e_Porcentagem.pdf",
    cor: "bg-emerald-50 text-emerald-700 border-emerald-100",
    topicos: ["porcentagem", "regra de três", "razões e proporções", "problemas contextualizados"],
  },
  {
    id: "atualidades",
    nome: "Atualidades Financeiras",
    modulo: "Base",
    cargo: "ambos",
    peso: 5,
    pdf: "04_Atualidades_Financeiras_O_Guia_do_Dinheiro_Digital.pdf",
    cor: "bg-cyan-50 text-cyan-700 border-cyan-100",
    topicos: ["Pix", "Open Finance", "Drex", "fintechs e dinheiro digital"],
  },
  {
    id: "ingles",
    nome: "Inglês Instrumental",
    modulo: "Base",
    cargo: "ambos",
    peso: 5,
    cor: "bg-slate-50 text-slate-700 border-slate-200",
    topicos: ["vocabulário financeiro", "interpretação básica", "cognatos", "ideia central do texto"],
  },
  {
    id: "sfn",
    nome: "Sistema Financeiro Nacional",
    modulo: "Conhecimentos Bancários",
    cargo: "ambos",
    peso: 8,
    pdf: "05_SFN_A_Estrutura_do_Sistema_Financeiro_Nacional.pdf",
    cor: "bg-amber-50 text-amber-700 border-amber-100",
    topicos: ["CMN", "Banco Central", "CVM", "órgãos normativos e supervisores"],
  },
  {
    id: "produtos",
    nome: "Produtos Bancários",
    modulo: "Conhecimentos Bancários",
    cargo: "comercial",
    peso: 8,
    pdf: "06_Produtos_Bancarios_O_que_o_BB_Vende.pdf",
    cor: "bg-orange-50 text-orange-700 border-orange-100",
    topicos: ["contas", "cartões", "crédito", "seguros, consórcios e investimentos"],
  },
  {
    id: "cambio-pld",
    nome: "Câmbio e PLD",
    modulo: "Conhecimentos Bancários",
    cargo: "ambos",
    peso: 7,
    pdf: "07_Cambio_e_Prevencao_a_Lavagem_de_Dinheiro_PLD.pdf",
    cor: "bg-red-50 text-red-700 border-red-100",
    topicos: ["mercado de câmbio", "lavagem de dinheiro", "KYC", "fases da lavagem"],
  },
  {
    id: "vendas",
    nome: "Técnicas de Vendas",
    modulo: "Específicos Comercial",
    cargo: "comercial",
    peso: 15,
    pdf: "08_Tecnicas_de_Vendas_Da_Abordagem_ao_Pos_Venda.pdf",
    cor: "bg-violet-50 text-violet-700 border-violet-100",
    topicos: ["abordagem", "diagnóstico", "objeções", "pós-venda"],
  },
  {
    id: "negociacao",
    nome: "Negociação e Ética",
    modulo: "Específicos Comercial",
    cargo: "comercial",
    peso: 8,
    pdf: "09_Negociacao_e_Etica_Comercial_Bancaria.pdf",
    cor: "bg-purple-50 text-purple-700 border-purple-100",
    topicos: ["negociação integrativa", "ética comercial", "suitability", "venda casada"],
  },
  {
    id: "informatica",
    nome: "Informática Básica",
    modulo: "Específicos Comercial",
    cargo: "comercial",
    peso: 15,
    pdf: "10_Informatica_Basica_Cesgranrio_Windows_e_Office.pdf",
    cor: "bg-sky-50 text-sky-700 border-sky-100",
    topicos: ["Windows", "Office", "Excel", "e-mail e segurança operacional"],
  },
  {
    id: "seguranca-lgpd",
    nome: "Segurança da Informação e LGPD",
    modulo: "Específicos Comercial",
    cargo: "comercial",
    peso: 8,
    pdf: "11_Seguranca_da_Informacao_e_LGPD.pdf",
    cor: "bg-teal-50 text-teal-700 border-teal-100",
    topicos: ["confidencialidade", "integridade", "LGPD", "phishing"],
  },
  {
    id: "mat-financeira",
    nome: "Matemática Financeira",
    modulo: "Específicos Comercial",
    cargo: "comercial",
    peso: 5,
    pdf: "12_Matematica_Financeira_Juros_e_Amortizacao_Price_SAC.pdf",
    cor: "bg-lime-50 text-lime-700 border-lime-100",
    topicos: ["juros simples", "juros compostos", "SAC", "Price"],
  },
  {
    id: "ti",
    nome: "Tecnologia da Informação",
    modulo: "Específicos TI",
    cargo: "tecnologia",
    peso: 35,
    pdf: "13_Guia_Mestre_Agente_de_Tecnologia_TI.pdf",
    cor: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-100",
    topicos: ["Python e ciência de dados", "banco de dados", "estruturas de dados", "desenvolvimento e segurança"],
  },
  {
    id: "estatistica",
    nome: "Probabilidade e Estatística",
    modulo: "Específicos TI",
    cargo: "tecnologia",
    peso: 5,
    cor: "bg-rose-50 text-rose-700 border-rose-100",
    topicos: ["probabilidade", "variáveis", "Bayes", "inferência estatística"],
  },
];

export const pdfMaterials: PdfMaterial[] = [
  { id: 1, titulo: "Português Cesgranrio: O Mapa da Interpretação", modulo: "Módulo 1: A Base de Ouro", fileName: "01_Portugues_Cesgranrio_O_Mapa_da_Interpretacao.pdf", isPremiumOnly: false },
  { id: 2, titulo: "A Gramática que Pontua: Crase e Concordância", modulo: "Módulo 1: A Base de Ouro", fileName: "02_A_Gramatica_que_Pontua_Crase_e_Concordancia.pdf", isPremiumOnly: false },
  { id: 3, titulo: "Matemática Sem Trauma: Regra de 3 e Porcentagem", modulo: "Módulo 1: A Base de Ouro", fileName: "03_Matematica_Sem_Trauma_Regra_de_3_e_Porcentagem.pdf", isPremiumOnly: true },
  { id: 4, titulo: "Atualidades Financeiras: O Guia do Dinheiro Digital", modulo: "Módulo 1: A Base de Ouro", fileName: "04_Atualidades_Financeiras_O_Guia_do_Dinheiro_Digital.pdf", isPremiumOnly: true },
  { id: 5, titulo: "SFN: A Estrutura do Sistema Financeiro Nacional", modulo: "Módulo 2: O Coração da Prova", fileName: "05_SFN_A_Estrutura_do_Sistema_Financeiro_Nacional.pdf", isPremiumOnly: true },
  { id: 6, titulo: "Produtos Bancários: O que o BB Vende?", modulo: "Módulo 2: O Coração da Prova", fileName: "06_Produtos_Bancarios_O_que_o_BB_Vende.pdf", isPremiumOnly: true },
  { id: 7, titulo: "Câmbio e Prevenção à Lavagem de Dinheiro (PLD)", modulo: "Módulo 2: O Coração da Prova", fileName: "07_Cambio_e_Prevencao_a_Lavagem_de_Dinheiro_PLD.pdf", isPremiumOnly: true },
  { id: 8, titulo: "Técnicas de Vendas: Da Abordagem ao Pós-Venda", modulo: "Módulo 3: O Diferencial Competitivo", fileName: "08_Tecnicas_de_Vendas_Da_Abordagem_ao_Pos_Venda.pdf", isPremiumOnly: true },
  { id: 9, titulo: "Negociação e Ética Comercial Bancária", modulo: "Módulo 3: O Diferencial Competitivo", fileName: "09_Negociacao_e_Etica_Comercial_Bancaria.pdf", isPremiumOnly: true },
  { id: 10, titulo: "Informática Básica Cesgranrio: Windows e Office", modulo: "Módulo 3: O Diferencial Competitivo", fileName: "10_Informatica_Basica_Cesgranrio_Windows_e_Office.pdf", isPremiumOnly: true },
  { id: 11, titulo: "Segurança da Informação e LGPD", modulo: "Módulo 3: O Diferencial Competitivo", fileName: "11_Seguranca_da_Informacao_e_LGPD.pdf", isPremiumOnly: true },
  { id: 12, titulo: "Matemática Financeira: Juros e Amortização (Price/SAC)", modulo: "Módulo 3: O Diferencial Competitivo", fileName: "12_Matematica_Financeira_Juros_e_Amortizacao_Price_SAC.pdf", isPremiumOnly: true },
  { id: 13, titulo: "Guia Mestre: Agente de Tecnologia (TI)", modulo: "Módulo Especial: TI", fileName: "13_Guia_Mestre_Agente_de_Tecnologia_TI.pdf", isPremiumOnly: true },
];

export const supportFolders = [
  { title: "PDFs Resumo", icon: FileText, color: "text-orange-500", bgColor: "bg-orange-50", borderColor: "border-orange-100", items: pdfMaterials.length, requiresPremium: false, diasBloqueio: 0 },
  { title: "Mapas Mentais", icon: Brain, color: "text-emerald-500", bgColor: "bg-emerald-50", borderColor: "border-emerald-100", items: 4, requiresPremium: true, diasBloqueio: 7, link: "https://drive.google.com/file/d/1HG6SFmMDwR8Nw1evV8D4aZoyqEsFsZrz/view?usp=sharing" },
  { title: "Simulados Cronometrados", icon: ClipboardCheck, color: "text-purple-500", bgColor: "bg-purple-50", borderColor: "border-purple-100", items: 5, requiresPremium: true, diasBloqueio: 7, link: "COLE_O_LINK_DOS_SIMULADOS_AQUI" },
];

export const questionBanks: Record<"basicos" | "especificos" | "provas", QuestionBank[]> = {
  basicos: [
    { name: "Língua Portuguesa", count: 150, unlocked: true, link: "https://drive.google.com/file/d/1q4ZhIVLYn_34traJV0WYjnATDFgGGJi0/view?usp=drive_link" },
    { name: "Matemática", count: 100, unlocked: true, link: "https://drive.google.com/file/d/1RiE5ZvbABOea6KAaNPoZaNCo1KWAwaOg/view?usp=sharing" },
    { name: "Inglês", count: 50, unlocked: false, link: "https://drive.google.com/file/d/1hYuMJp0bdeR4Ilc7VqEdvrvVM7Atx5ku/view?usp=drive_link" },
    { name: "Modelos de Redação", count: 10, unlocked: false, orderBump: true, link: brand.orderBump },
  ],
  especificos: [
    { name: "Matemática Financeira", count: 100, unlocked: false, link: "https://drive.google.com/file/d/19syhJ_YVL5SohY3N8vRqYj3V8vlL9bBz/view?usp=drive_link" },
    { name: "Conhecimentos Bancários", count: 200, unlocked: false, link: "https://drive.google.com/file/d/1tKLOV6wn9FqF6j4l8OrNTzTj5eKP9RuH/view?usp=sharing" },
    { name: "Informática", count: 150, unlocked: false, link: "https://drive.google.com/file/d/1oxY_tG4vWTjzZGEE6uuVYmCTqxriPwvL/view?usp=drive_link" },
    { name: "Vendas e Negociação", count: 100, unlocked: false, link: "https://drive.google.com/file/d/1m105YEp-Nhw9tasGhJz8kN8kHIrHRd2E/view?usp=sharing" },
    { name: "Atendimento ao Cliente", count: 50, unlocked: false, link: "COLE_O_LINK_AQUI" },
  ],
  provas: [
    { name: "Prova BB 2023 - Agente Comercial", count: 70, unlocked: true, link: "https://drive.google.com/file/d/15nc6ZOdMWqmli-zBP7uR3ZgPxPhcwDMb/view?usp=sharing" },
    { name: "Prova BB 2021 - Agente Comercial", count: 70, unlocked: false, link: "https://drive.google.com/file/d/1QTRnP48v2CcuA7hT-CKY6Wdr6nr_9q9y/view?usp=sharing" },
    { name: "Prova BB 2018 - Escriturário", count: 70, unlocked: false, link: "https://drive.google.com/file/d/1PnaA7M56PkZfKsc1Gv2XtqCzMWomzU-a/view?usp=sharing" },
    { name: "Prova BB 2015 - Escriturário", count: 70, unlocked: false, link: "COLE_O_LINK_AQUI" },
  ],
};

export const videoSeasons: VideoSeason[] = [
  {
    id: "t1",
    title: "Temporada 1: O Alicerce",
    aulas: [
      { id: "1.1", title: "Língua Portuguesa: Gramática e Padrão da Banca", videoId: "JjmVvF5mtnc", duration: "35 min", tag: "Essencial" },
      { id: "1.2", title: "Língua Portuguesa: Interpretação de Texto", videoId: "Zb3hWFxipiQ", duration: "22 min" },
      { id: "1.3", title: "Matemática: A Base de Tudo (Intensivão)", videoId: "B7rJHpTecY8", duration: "45 min" },
      { id: "1.4", title: "Matemática: Lógica e Conjuntos Passo a Passo", videoId: "FZkAkOZ2VGI", duration: "50 min" },
    ],
  },
  {
    id: "t2",
    title: "Temporada 2: O Sistema Nervoso",
    aulas: [
      { id: "2.1", title: "Conhecimentos Bancários: Estrutura do SFN", videoId: "QYINo30yDvA", duration: "28 min", tag: "Top 1" },
      { id: "2.2", title: "Produtos e Serviços Bancários Atualizados", videoId: "50rfynNIVw0", duration: "38 min" },
      { id: "2.3", title: "Atualidades: Inovação e Open Finance", videoId: "SFIfMD5ajw8", duration: "32 min", tag: "Novo" },
      { id: "2.4", title: "Atualidades: Fintechs e Bigtechs", videoId: "1t5VyW9zTLo", duration: "40 min" },
    ],
  },
  {
    id: "t3",
    title: "Temporada 3: Multiplicando o Caixa",
    aulas: [
      { id: "3.1", title: "Matemática Financeira: Juros sem Decoreba", videoId: "WFN5dxBTMgA", duration: "35 min" },
      { id: "3.2", title: "Taxas: Nominal, Efetiva e Real", videoId: "DsAyoVnBv8I", duration: "26 min" },
      { id: "3.3", title: "Sistemas de Amortização (SAC e Price)", videoId: "DtFea0ffLws", duration: "40 min", tag: "Cai Muito" },
    ],
  },
  {
    id: "t4",
    title: "Temporada 4: A Arte de Bater Metas",
    aulas: [
      { id: "4.1", title: "Vendas: Abordagem e Pós-venda", videoId: "zSpjn_Vijqo", duration: "22 min" },
      { id: "4.2", title: "Marketing de Relacionamento e LTV", videoId: "dtFlOaTLtFc", duration: "25 min" },
      { id: "4.3", title: "Gatilhos Mentais no BB", videoId: "CLrioXgkQxk", duration: "20 min" },
      { id: "4.4", title: "Defesa do Consumidor e LGPD", videoId: "2wHIeon0sao", duration: "28 min" },
    ],
  },
  {
    id: "t5",
    title: "Temporada 5: Domínio Digital",
    aulas: [
      { id: "5.1", title: "Informática: Segurança da Informação", videoId: "MuaF4oGWuLw", duration: "30 min", tag: "Perigo" },
      { id: "5.2", title: "Dominando Windows 10 e Navegadores", videoId: "s6H2GqNaPlw", duration: "24 min" },
      { id: "5.3", title: "Office Avançado (Foco Excel)", videoId: "vZrX2JWBY-Y", duration: "35 min" },
    ],
  },
  {
    id: "t6",
    title: "Temporada 6: A Cereja do Bolo",
    aulas: [
      { id: "6.1", title: "Redação Nota 100: Esqueletos Prontos", videoId: "y2W4bCXu0gY", duration: "40 min", tag: "Especial" },
      { id: "6.2", title: "Inglês: Leitura Dinâmica (Skimming/Scanning)", videoId: "C-Mc6SlvrfM", duration: "25 min" },
    ],
  },
];

export const recoveredExact = [
  "HTML do deploy Vite, título, favicon e nomes dos bundles.",
  "CSS publicado, paleta #003da5/#fcf000 e classes de layout Tailwind usadas no app.",
  "Bundle JavaScript com textos, menus, links, Firebase config, telas, labels e listas internas.",
  "14 PDFs da pasta apostilas_por_materia, incluindo índice e apostilas 01 a 13.",
  "Links de WhatsApp, Kirvano, Google Drive, YouTube e placeholders COLE_O_LINK_AQUI encontrados no bundle.",
  "Estrutura real de navegação: landing, login/onboarding, dashboard, cronograma, biblioteca, simulados, mentor, mapas e CineConcurso.",
];

export const placeholders = [
  "Autenticação reconstruída em localStorage; o deploy original usava Firebase Auth/Firestore.",
  "Mentor e mapas mentais usam respostas locais seguras; o deploy original chamava Gemini direto pelo browser.",
  "Inglês Instrumental, Probabilidade e Estatística e Atendimento ao Cliente não tinham PDFs no deploy; foram mantidos como cards prontos para arquivo/link.",
  "Simulados Cronometrados tinha placeholder COLE_O_LINK_DOS_SIMULADOS_AQUI no deploy; mantido como pasta estruturada.",
  "Prova BB 2015 tinha placeholder COLE_O_LINK_AQUI no deploy; mantida como item bloqueado/editável.",
  "Admin, perfil e dark mode não apareceram no bundle publicado; não foram inventados como rotas separadas.",
];

export const quickStats = [
  { label: "PDFs recuperados", value: "14", icon: FileText },
  { label: "Questões mapeadas", value: "+1000", icon: ClipboardCheck },
  { label: "Temporadas VIP", value: "6", icon: MonitorPlay },
  { label: "Trilha gerável", value: "21-70 dias", icon: Target },
];

export const moduleHighlights = [
  { icon: Landmark, title: "Conhecimentos Bancários", text: "SFN, produtos, câmbio, PLD e a lógica comercial do Banco do Brasil." },
  { icon: Banknote, title: "Matemática Financeira", text: "Juros, equivalência, Price, SAC e questões no padrão Cesgranrio." },
  { icon: BriefcaseBusiness, title: "Vendas e Atendimento", text: "Abordagem, objeções, pós-venda, ética e defesa do consumidor." },
  { icon: ShieldCheck, title: "Segurança e LGPD", text: "Confidencialidade, integridade, phishing, proteção de dados e boas práticas." },
  { icon: Code2, title: "Agente de TI", text: "Python, dados, bancos, algoritmos, desenvolvimento e segurança." },
  { icon: BookOpen, title: "Base de Ouro", text: "Português, gramática, matemática básica, inglês e atualidades financeiras." },
];
