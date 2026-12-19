/** Origens do livro básico (Tabela 1.1): duas perícias treinadas e um poder (resumido). */
export type Origin = { name: string; skills: string[]; power: string; description: string };
export const origins: Origin[] = [
  {
    name: "Acadêmico",
    skills: ["Ciências", "Investigação"],
    power: "Saber é Poder",
    description: "Num teste com Intelecto, gaste 2 PE para ganhar +5.",
  },
  {
    name: "Agente de Saúde",
    skills: ["Intuição", "Medicina"],
    power: "Técnica Medicinal",
    description: "Quando cura alguém, soma seu Intelecto aos PV curados.",
  },
  {
    name: "Amnésico",
    skills: [],
    power: "Vislumbres do Passado",
    description:
      "Perícias: duas à escolha do mestre. Uma vez por sessão, teste de Intelecto (DT 10) para reconhecer pessoas ou lugares de antes da amnésia; passando, ganha 1d4 PE temporários e, se o mestre quiser, uma informação útil.",
  },
  {
    name: "Artista",
    skills: ["Artes", "Enganação"],
    power: "Magnum Opus",
    description:
      "Uma vez por missão, alguém numa cena de interação reconhece sua obra famosa: você ganha +5 em testes de Presença e perícias de Presença contra essa pessoa.",
  },
  {
    name: "Atleta",
    skills: ["Acrobacia", "Atletismo"],
    power: "110%",
    description:
      "Num teste de perícia de Força ou Agilidade (menos Luta e Pontaria), gaste 2 PE para ganhar +5.",
  },
  {
    name: "Chef",
    skills: ["Fortitude", "Profissão"],
    power: "Ingrediente Secreto",
    description:
      "Profissão (cozinheiro). No interlúdio, ao se alimentar, prepara um prato especial: você e quem comeu recebem o benefício de dois pratos (iguais acumulam).",
  },
  {
    name: "Criminoso",
    skills: ["Crime", "Furtividade"],
    power: "O Crime Compensa",
    description:
      "No fim da missão, escolha um item encontrado nela: na próxima missão ele entra no inventário sem contar no limite da patente.",
  },
  {
    name: "Cultista Arrependido",
    skills: ["Ocultismo", "Religião"],
    power: "Traços do Outro Lado",
    description:
      "Começa com um poder paranormal à escolha, mas com metade da Sanidade inicial da classe.",
  },
  {
    name: "Desgarrado",
    skills: ["Fortitude", "Sobrevivência"],
    power: "Calejado",
    description: "+1 PV a cada 5% de NEX (some no bônus de PV).",
  },
  {
    name: "Engenheiro",
    skills: ["Profissão", "Tecnologia"],
    power: "Ferramenta Favorita",
    description: "Um item à escolha (não arma) conta como uma categoria abaixo.",
  },
  {
    name: "Executivo",
    skills: ["Diplomacia", "Profissão"],
    power: "Processo Otimizado",
    description:
      "Em testes de perícia durante testes estendidos, ou ao revisar documentos, gaste 2 PE para ganhar +5.",
  },
  {
    name: "Investigador",
    skills: ["Investigação", "Percepção"],
    power: "Faro para Pistas",
    description: "Uma vez por cena, ao procurar pistas, gaste 1 PE para ganhar +5 no teste.",
  },
  {
    name: "Lutador",
    skills: ["Luta", "Reflexos"],
    power: "Mão Pesada",
    description: "+2 nas rolagens de dano de ataques corpo a corpo.",
  },
  {
    name: "Magnata",
    skills: ["Diplomacia", "Pilotagem"],
    power: "Patrocinador da Ordem",
    description: "Seu limite de crédito conta sempre como um acima do atual.",
  },
  {
    name: "Mercenário",
    skills: ["Iniciativa", "Intimidação"],
    power: "Posição de Combate",
    description:
      "No primeiro turno de cada cena de ação, gaste 2 PE para ganhar uma ação de movimento extra.",
  },
  {
    name: "Militar",
    skills: ["Pontaria", "Tática"],
    power: "Para Bellum",
    description: "+2 nas rolagens de dano com armas de fogo.",
  },
  {
    name: "Operário",
    skills: ["Fortitude", "Profissão"],
    power: "Ferramenta de Trabalho",
    description:
      "Escolha uma arma simples ou tática ligada à sua profissão: você sabe usá-la e ganha +1 em ataque, dano e margem de ameaça com ela.",
  },
  {
    name: "Policial",
    skills: ["Percepção", "Pontaria"],
    power: "Patrulha",
    description: "+2 na Defesa (some no bônus de Defesa).",
  },
  {
    name: "Religioso",
    skills: ["Religião", "Vontade"],
    power: "Acalentar",
    description:
      "+5 em Religião para acalmar; quem você acalma recupera 1d6 + sua Presença de Sanidade.",
  },
  {
    name: "Servidor Público",
    skills: ["Intuição", "Vontade"],
    power: "Espírito Cívico",
    description: "Ao fazer um teste para ajudar, gaste 1 PE para aumentar em +2 o bônus dado.",
  },
  {
    name: "Teórico da Conspiração",
    skills: ["Investigação", "Ocultismo"],
    power: "Eu Já Sabia",
    description: "Resistência a dano mental igual ao seu Intelecto.",
  },
  {
    name: "T.I.",
    skills: ["Investigação", "Tecnologia"],
    power: "Motor de Busca",
    description:
      "Com acesso à internet e se o mestre permitir, gaste 2 PE para trocar um teste de perícia por um de Tecnologia.",
  },
  {
    name: "Trabalhador Rural",
    skills: ["Adestramento", "Sobrevivência"],
    power: "Desbravador",
    description:
      "Em Adestramento ou Sobrevivência, gaste 2 PE para ganhar +5. Terreno difícil não reduz seu deslocamento.",
  },
  {
    name: "Trambiqueiro",
    skills: ["Crime", "Enganação"],
    power: "Impostor",
    description:
      "Uma vez por cena, gaste 2 PE para trocar um teste de perícia por um de Enganação.",
  },
  {
    name: "Universitário",
    skills: ["Atualidades", "Investigação"],
    power: "Dedicação",
    description:
      "+1 PE, e +1 PE em cada NEX ímpar (15%, 25%…). Seu limite de PE por turno sobe 1 (sem afetar a DT dos seus efeitos).",
  },
  {
    name: "Vítima",
    skills: ["Reflexos", "Vontade"],
    power: "Cicatrizes Psicológicas",
    description: "+1 de Sanidade a cada 5% de NEX (some no bônus de SAN).",
  },
];
export function originByName(name: string) {
  return origins.find((origin) => origin.name === name) ?? null;
}
