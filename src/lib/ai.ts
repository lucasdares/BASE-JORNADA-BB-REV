export function mentorReply(question: string) {
  const text = question.toLowerCase();
  if (text.includes("redação")) {
    return "Para redação Cesgranrio, trabalhe com tese clara no primeiro parágrafo, dois argumentos objetivos e proposta de fechamento sem prometer solução mágica. Treine temas ligados a atendimento bancário, inclusão financeira, tecnologia e ética.";
  }
  if (text.includes("juros") || text.includes("price") || text.includes("sac")) {
    return "Em matemática financeira, primeiro identifique se a questão pede juros simples, compostos ou amortização. Na tabela Price a prestação é constante; no SAC a amortização é constante e a prestação cai. Faça um mini-resumo com fórmula, quando usar e uma questão corrigida.";
  }
  if (text.includes("sfn") || text.includes("banco central") || text.includes("cmn")) {
    return "No SFN, memorize a hierarquia: CMN normatiza, Banco Central supervisiona instituições financeiras e executa política monetária, CVM cuida do mercado de valores mobiliários. A Cesgranrio costuma trocar verbos como regular, fiscalizar e executar.";
  }
  if (text.includes("português") || text.includes("crase") || text.includes("interpretação")) {
    return "Em Português, a banca cobra mais leitura precisa do que decoreba. Para interpretação, procure comando, tese e inferência autorizada pelo texto. Para crase, teste a troca por palavra masculina: se virar 'ao', há grande chance de crase.";
  }
  return "Boa pergunta. Minha orientação: transforme esse tema em três passos de estudo: 1) leia o resumo da apostila, 2) resolva 15 questões Cesgranrio, 3) registre os erros por motivo. Esse ciclo mostra rápido se falta conteúdo, atenção ou tempo de prova.";
}

export function mentalMap(topic: string) {
  const cleanTopic = topic.trim() || "Sistema Financeiro Nacional";
  return [
    {
      title: cleanTopic,
      children: ["Conceito central", "O que a Cesgranrio cobra", "Pegadinhas", "Como revisar"],
    },
    {
      title: "Conceito central",
      children: ["definições", "palavras-chave", "exemplo prático"],
    },
    {
      title: "O que a Cesgranrio cobra",
      children: ["interpretação do enunciado", "diferenças sutis", "aplicação em caso concreto"],
    },
    {
      title: "Pegadinhas",
      children: ["troca de competência", "exceções", "termos parecidos"],
    },
    {
      title: "Como revisar",
      children: ["flashcards", "caderno de erros", "10 questões em 20 minutos"],
    },
  ];
}
