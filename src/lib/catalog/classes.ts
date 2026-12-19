/**
 * Classes do livro básico: habilidades fixas por NEX, poderes de classe e trilhas.
 * Descrições resumidas com palavras próprias; "+1d20" = um dado a mais no teste.
 */
export type CatalogAbility = { name: string; description: string; prereq?: string };
export type LevelAbility = CatalogAbility & { nex: number };
export type Track = { name: string; summary: string; abilities: LevelAbility[] };
export type ClassCatalog = {
  name: string;
  /** Habilidades de classe que chegam com o NEX (inclui marcos como "Poder de classe"). */
  abilities: LevelAbility[];
  powers: CatalogAbility[];
  tracks: Track[];
};

const attributeIncrease = (nex: number): LevelAbility => ({
  nex,
  name: "Aumento de Atributo",
  description: "Aumente um atributo em +1 (máximo 5 por este meio).",
});
const trackMarker = (nex: number): LevelAbility => ({
  nex,
  name: "Habilidade de Trilha",
  description:
    nex === 10
      ? "Escolha uma trilha da classe e receba o primeiro poder dela. Os próximos chegam em NEX 40%, 65% e 99%."
      : "Novo poder da sua trilha.",
});
const classPowerMarker = (nex: number, cls: string): LevelAbility => ({
  nex,
  name: `Poder de ${cls}`,
  description: `Escolha um poder de ${cls.toLowerCase()} (ou Transcender, Treinamento em Perícia).`,
});
const trainingDegree = (nex: number, amount: string): LevelAbility => ({
  nex,
  name: "Grau de Treinamento",
  description: `Escolha ${amount} perícias treinadas: cada uma sobe um grau (treinado → veterano → expert).`,
});
const versatility = (cls: string): LevelAbility => ({
  nex: 50,
  name: "Versatilidade",
  description: `Escolha entre um poder de ${cls.toLowerCase()} ou o primeiro poder de outra trilha de ${cls.toLowerCase()}.`,
});
const commonPowers: CatalogAbility[] = [
  {
    name: "Transcender",
    description:
      "Receba um poder paranormal à escolha, mas não ganhe Sanidade neste aumento de NEX. Pode ser escolhido várias vezes.",
  },
  {
    name: "Treinamento em Perícia",
    description:
      "Fique treinado em duas perícias. A partir de NEX 35% pode subir treinadas para veterano; a partir de 70%, veteranas para expert. Pode ser escolhido várias vezes.",
  },
];
const progression = (cls: string, every: number[]) =>
  every.map((nex) => classPowerMarker(nex, cls));

const combatente: ClassCatalog = {
  name: "Combatente",
  abilities: [
    {
      nex: 5,
      name: "Ataque Especial",
      description:
        "Ao atacar, gaste 2 PE para +5 no ataque ou no dano. Com mais NEX, cada +1 PE dá outro +5 (repartido entre ataque e dano): NEX 25% 3 PE/+10, 55% 4 PE/+15, 85% 5 PE/+20.",
    },
    trackMarker(10),
    ...progression("Combatente", [15, 30, 45, 60, 75, 90]),
    attributeIncrease(20),
    trainingDegree(35, "2 + Intelecto"),
    trackMarker(40),
    attributeIncrease(50),
    versatility("Combatente"),
    trackMarker(65),
    trainingDegree(70, "2 + Intelecto"),
    attributeIncrease(80),
    attributeIncrease(95),
    trackMarker(99),
  ],
  powers: [
    { name: "Armamento Pesado", description: "Proficiência com armas pesadas.", prereq: "For 2" },
    {
      name: "Artista Marcial",
      description:
        "Ataques desarmados causam 1d6 (letal, contam como arma ágil); 1d8 em NEX 35% e 1d10 em NEX 70%.",
    },
    {
      name: "Ataque de Oportunidade",
      description:
        "Quando um ser sai voluntariamente de um espaço adjacente, gaste uma reação e 1 PE para um ataque corpo a corpo contra ele.",
    },
    {
      name: "Combater com Duas Armas",
      description:
        "Empunhando duas armas (uma leve) e usando agredir, faça um ataque com cada; até seu próximo turno sofre –1d20 nos ataques.",
      prereq: "Agi 3, treinado em Luta ou Pontaria",
    },
    {
      name: "Combate Defensivo",
      description:
        "Ao agredir, pode lutar na defensiva: –1d20 nos ataques e +5 na Defesa até seu próximo turno.",
      prereq: "Int 2",
    },
    {
      name: "Golpe Demolidor",
      description:
        "Ao usar quebrar ou atacar um objeto, gaste 1 PE para causar dois dados extras do dano da arma.",
      prereq: "For 2, treinado em Luta",
    },
    {
      name: "Golpe Pesado",
      description: "Armas corpo a corpo causam um dado de dano a mais do mesmo tipo.",
    },
    {
      name: "Incansável",
      description:
        "Uma vez por cena, gaste 2 PE para uma ação de investigação extra usando Força ou Agilidade como atributo.",
    },
    {
      name: "Presteza Atlética",
      description:
        "Ao facilitar a investigação, gaste 1 PE para usar Força ou Agilidade no teste; passando, o próximo aliado que usar seu bônus ganha +1d20.",
    },
    {
      name: "Proteção Pesada",
      description: "Proficiência com proteções pesadas.",
      prereq: "NEX 30%",
    },
    {
      name: "Reflexos Defensivos",
      description: "+2 na Defesa e em testes de resistência.",
      prereq: "Agi 2",
    },
    {
      name: "Saque Rápido",
      description:
        "Saca ou guarda itens como ação livre; com contagem de munição, recarrega uma arma de disparo como ação livre uma vez por rodada.",
      prereq: "treinado em Iniciativa",
    },
    {
      name: "Segurar o Gatilho",
      description:
        "Ao acertar com arma de fogo, pode atacar de novo o mesmo alvo pagando 2 PE por ataque já feito no turno, até errar ou chegar ao limite de PE.",
      prereq: "NEX 60%",
    },
    {
      name: "Sentido Tático",
      description:
        "Ação de movimento e 2 PE: bônus na Defesa e em resistências igual ao Intelecto até o fim da cena.",
      prereq: "Int 2, treinado em Percepção e Tática",
    },
    {
      name: "Tanque de Guerra",
      description: "Com proteção pesada, a Defesa e a resistência a dano dela aumentam em +2.",
      prereq: "Proteção Pesada",
    },
    {
      name: "Tiro Certeiro",
      description:
        "Com arma de disparo, soma Agilidade no dano e ignora a penalidade contra alvos em corpo a corpo.",
      prereq: "treinado em Pontaria",
    },
    {
      name: "Tiro de Cobertura",
      description:
        "Ação padrão e 1 PE: Pontaria contra a Vontade do alvo; vencendo, até seu próximo turno ele não sai do lugar e sofre –5 nos ataques. Efeito de medo.",
    },
    ...commonPowers,
  ],
  tracks: [
    {
      name: "Aniquilador",
      summary: "Especialista em abater alvos com a arma favorita.",
      abilities: [
        {
          nex: 10,
          name: "A Favorita",
          description: "Escolha uma arma favorita; a categoria dela cai em I.",
        },
        {
          nex: 40,
          name: "Técnica Secreta",
          description:
            "A favorita cai II categorias. Ao atacar com ela, gaste 2 PE (+2 por efeito extra) para: Amplo (atinge mais um alvo adjacente ao original) ou Destruidor (+1 no multiplicador de crítico).",
        },
        {
          nex: 65,
          name: "Técnica Sublime",
          description:
            "Novos efeitos da Técnica Secreta: Letal (+2 na margem de ameaça; escolhido duas vezes, +5) e Perfurante (ignora até 5 de RD).",
        },
        {
          nex: 99,
          name: "Máquina de Matar",
          description:
            "A favorita cai III categorias, ganha +2 na margem de ameaça e um dado de dano a mais.",
        },
      ],
    },
    {
      name: "Comandante de Campo",
      summary: "Coordena e potencializa os aliados em combate.",
      abilities: [
        {
          nex: 10,
          name: "Inspirar Confiança",
          description:
            "Reação e 2 PE: um aliado em alcance curto rola de novo um teste que acabou de fazer.",
        },
        {
          nex: 40,
          name: "Estrategista",
          description:
            "Ação padrão e 1 PE por aliado (até seu Intelecto) em alcance curto: cada um ganha uma ação de movimento extra no próximo turno.",
        },
        {
          nex: 65,
          name: "Brecha na Guarda",
          description:
            "Uma vez por rodada, quando um aliado causa dano a um inimigo em seu alcance curto, reação e 2 PE para você ou outro aliado atacar esse inimigo. Inspirar Confiança e Estrategista passam a alcance médio.",
        },
        {
          nex: 99,
          name: "Oficial Comandante",
          description:
            "Ação padrão e 5 PE: cada aliado que você vê em alcance médio ganha uma ação padrão extra no próximo turno.",
        },
      ],
    },
    {
      name: "Guerreiro",
      summary: "Transformou o corpo numa arma de combate corpo a corpo.",
      abilities: [
        {
          nex: 10,
          name: "Técnica Letal",
          description: "+2 na margem de ameaça com todos os ataques corpo a corpo.",
        },
        {
          nex: 40,
          name: "Revidar",
          description:
            "Ao bloquear, reação e 2 PE para um ataque corpo a corpo contra quem atacou.",
        },
        {
          nex: 65,
          name: "Força Opressora",
          description:
            "Ao acertar corpo a corpo, 1 PE para derrubar ou empurrar como ação livre (empurrar: +5 a cada 10 de dano causado). Derrubando, 1 PE para atacar o alvo caído.",
        },
        {
          nex: 99,
          name: "Potência Máxima",
          description:
            "No Ataque Especial com armas corpo a corpo, todos os bônus numéricos dobram.",
        },
      ],
    },
    {
      name: "Operações Especiais",
      summary: "Ações calculadas e mais ações por rodada.",
      abilities: [
        {
          nex: 10,
          name: "Iniciativa Aprimorada",
          description: "+5 em Iniciativa e uma ação de movimento extra na primeira rodada.",
        },
        {
          nex: 40,
          name: "Ataque Extra",
          description: "Uma vez por rodada, ao atacar, gaste 2 PE para um ataque adicional.",
        },
        {
          nex: 65,
          name: "Surto de Adrenalina",
          description: "Uma vez por rodada, 5 PE para uma ação padrão ou de movimento extra.",
        },
        {
          nex: 99,
          name: "Sempre Alerta",
          description: "Uma ação padrão extra no início de cada cena de combate.",
        },
      ],
    },
    {
      name: "Tropa de Choque",
      summary: "Resistente, se coloca entre os aliados e o perigo.",
      abilities: [
        {
          nex: 10,
          name: "Casca Grossa",
          description: "+1 PV a cada 5% de NEX; ao bloquear, soma o Vigor na RD.",
        },
        {
          nex: 40,
          name: "Cai Dentro",
          description:
            "Quando um oponente em alcance curto ataca um aliado, reação e 1 PE: ele faz Vontade (DT Vig) ou ataca você. Quem passa fica imune até o fim da cena.",
        },
        {
          nex: 65,
          name: "Duro de Matar",
          description:
            "Ao sofrer dano não paranormal, reação e 2 PE para reduzi-lo à metade (a partir de NEX 85%, vale para dano paranormal).",
        },
        {
          nex: 99,
          name: "Inquebrável",
          description:
            "Machucado: +5 na Defesa e RD 5. Morrendo: não fica indefeso e ainda age (as regras de morte continuam valendo).",
        },
      ],
    },
  ],
};

const especialista: ClassCatalog = {
  name: "Especialista",
  abilities: [
    {
      nex: 5,
      name: "Eclético",
      description: "Num teste de perícia, gaste 2 PE para ter os benefícios de ser treinado nela.",
    },
    {
      nex: 5,
      name: "Perito",
      description:
        "Escolha duas perícias treinadas (menos Luta e Pontaria). Nelas, gaste 2 PE para somar +1d6. Com mais NEX: 25% 3 PE/+1d8, 55% 4 PE/+1d10, 85% 5 PE/+1d12.",
    },
    trackMarker(10),
    ...progression("Especialista", [15, 30, 45, 60, 75, 90]),
    attributeIncrease(20),
    trainingDegree(35, "5 + Intelecto"),
    trackMarker(40),
    {
      nex: 40,
      name: "Engenhosidade",
      description:
        "No Eclético, +2 PE para os benefícios de veterano; em NEX 75%, +4 PE para os de expert.",
    },
    attributeIncrease(50),
    versatility("Especialista"),
    trackMarker(65),
    trainingDegree(70, "5 + Intelecto"),
    attributeIncrease(80),
    attributeIncrease(95),
    trackMarker(99),
  ],
  powers: [
    {
      name: "Artista Marcial",
      description:
        "Ataques desarmados causam 1d6 (letal, contam como arma ágil); 1d8 em NEX 35% e 1d10 em NEX 70%.",
    },
    {
      name: "Balística Avançada",
      description: "Proficiência com armas táticas de fogo e +2 no dano com armas de fogo.",
    },
    {
      name: "Conhecimento Aplicado",
      description:
        "Num teste de perícia (menos Luta e Pontaria), gaste 2 PE para usar Intelecto como atributo.",
      prereq: "Int 2",
    },
    {
      name: "Hacker",
      description: "+5 em Tecnologia para invadir sistemas, e hackear leva só uma ação completa.",
      prereq: "treinado em Tecnologia",
    },
    {
      name: "Mãos Rápidas",
      description: "Pague 1 PE para fazer um teste de Crime como ação livre.",
      prereq: "Agi 3, treinado em Crime",
    },
    {
      name: "Mochila de Utilidades",
      description:
        "Um item à escolha (não arma) conta uma categoria abaixo e ocupa 1 espaço a menos.",
    },
    {
      name: "Movimento Tático",
      description:
        "1 PE para ignorar a penalidade de terreno difícil e de escalar até o fim do turno.",
      prereq: "treinado em Atletismo",
    },
    {
      name: "Na Trilha Certa",
      description:
        "Ao achar uma pista, gaste 1 PE para +1d20 no próximo teste; custos e bônus acumulam a cada sucesso seguido.",
    },
    {
      name: "Nerd",
      description:
        "Uma vez por cena, 2 PE e Atualidades DT 20: passando, recebe uma informação útil para a cena.",
    },
    {
      name: "Ninja Urbano",
      description:
        "Proficiência com armas táticas corpo a corpo e de disparo (não de fogo) e +2 no dano com elas.",
    },
    {
      name: "Pensamento Ágil",
      description:
        "Uma vez por rodada, numa investigação, 2 PE para uma ação extra de procurar pistas.",
    },
    {
      name: "Perito em Explosivos",
      description:
        "Soma Intelecto na DT dos seus explosivos e pode excluir da explosão alvos iguais ao seu Intelecto.",
    },
    {
      name: "Primeira Impressão",
      description:
        "+2d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição da cena.",
    },
    ...commonPowers,
  ],
  tracks: [
    {
      name: "Atirador de Elite",
      summary: "Neutraliza ameaças de longe com precisão.",
      abilities: [
        {
          nex: 10,
          name: "Mira de Elite",
          description:
            "Proficiência com armas de fogo de balas longas; soma Intelecto no dano com elas.",
        },
        {
          nex: 40,
          name: "Disparo Letal",
          description:
            "Ao mirar, 1 PE para +2 na margem de ameaça do próximo ataque (até o fim do próximo turno).",
        },
        {
          nex: 65,
          name: "Disparo Impactante",
          description:
            "Com arma de fogo de calibre grosso, 2 PE para fazer derrubar, desarmar, empurrar ou quebrar à distância.",
        },
        {
          nex: 99,
          name: "Atirar para Matar",
          description: "Crítico com arma de fogo causa dano máximo, sem rolar.",
        },
      ],
    },
    {
      name: "Infiltrador",
      summary: "Neutraliza alvos desprevenidos sem alarde.",
      abilities: [
        {
          nex: 10,
          name: "Ataque Furtivo",
          description:
            "Uma vez por rodada, ao atingir um alvo desprevenido (corpo a corpo ou alcance curto) ou que você flanqueia, 1 PE para +1d6 de dano. +2d6 em NEX 40%, +3d6 em 65%, +4d6 em 99%.",
        },
        {
          nex: 40,
          name: "Gatuno",
          description:
            "+5 em Atletismo e Crime; anda o deslocamento normal ao se esconder, sem penalidade.",
        },
        {
          nex: 65,
          name: "Assassinar",
          description:
            "Ação de movimento e 3 PE para analisar um alvo em alcance curto: o próximo Ataque Furtivo contra ele dobra os dados extras e, se causar dano, o deixa inconsciente ou morrendo (Fortitude DT Agi evita).",
        },
        {
          nex: 99,
          name: "Sombra Fugaz",
          description:
            "3 PE para não sofrer o –3d20 em Furtividade depois de atacar ou chamar atenção.",
        },
      ],
    },
    {
      name: "Médico de Campo",
      summary: "Primeiros socorros no meio do caos. Exige treino em Medicina e kit de medicina.",
      abilities: [
        {
          nex: 10,
          name: "Paramédico",
          description:
            "Ação padrão e 2 PE: cura 2d10 PV em você ou num aliado adjacente. +1d10 (por +1 PE) em NEX 40%, 65% e 99%.",
        },
        {
          nex: 40,
          name: "Equipe de Trauma",
          description:
            "Ação padrão e 2 PE: remove uma condição negativa (menos morrendo) de um aliado adjacente.",
        },
        {
          nex: 65,
          name: "Resgate",
          description:
            "Uma vez por rodada, chega até um aliado machucado ou morrendo em alcance curto como ação livre. Ao curá-lo ou tirar condições, vocês ganham +5 na Defesa até seu próximo turno. Carregar alguém ocupa metade dos espaços.",
        },
        {
          nex: 99,
          name: "Reanimação",
          description:
            "Uma vez por cena, ação completa e 10 PE: traz de volta alguém que morreu nesta cena (menos por dano massivo).",
        },
      ],
    },
    {
      name: "Negociador",
      summary: "Influencia pessoas com lábia ou intimidação.",
      abilities: [
        {
          nex: 10,
          name: "Eloquência",
          description:
            "Ação completa e 1 PE por alvo em alcance curto: Diplomacia, Enganação ou Intimidação contra a Vontade; vencendo, ficam fascinados enquanto você se concentra. Hostis ou em combate ganham +5 e testam de novo a cada rodada.",
        },
        {
          nex: 40,
          name: "Discurso Motivador",
          description:
            "Ação padrão e 4 PE: você e os aliados em alcance curto ganham +1d20 em perícias até o fim da cena (+2d20 por 8 PE a partir de NEX 65%).",
        },
        {
          nex: 65,
          name: "Eu Conheço um Cara",
          description:
            "Uma vez por missão, pede um favor à sua rede de contatos (equipamento novo, abrigo, resgate…), a critério do mestre.",
        },
        {
          nex: 99,
          name: "Truque de Mestre",
          description:
            "5 PE para imitar uma habilidade que viu um aliado usar na cena, ignorando pré-requisitos mas pagando os custos.",
        },
      ],
    },
    {
      name: "Técnico",
      summary: "Mantém, improvisa e sabota equipamentos.",
      abilities: [
        {
          nex: 10,
          name: "Inventário Otimizado",
          description: "Soma Intelecto à Força para calcular a carga (some no bônus de carga).",
        },
        {
          nex: 40,
          name: "Remendão",
          description:
            "Ação completa e 1 PE: tira a condição quebrado de um equipamento adjacente até o fim da cena. Equipamentos gerais contam uma categoria abaixo para você.",
        },
        {
          nex: 65,
          name: "Improvisar",
          description:
            "Ação completa e 2 PE (+2 por categoria): cria uma versão funcional de um equipamento geral, que vira inútil no fim da cena.",
        },
        {
          nex: 99,
          name: "Preparado para Tudo",
          description:
            "Ação de movimento e 3 PE por categoria: “lembra” que tinha um item (não arma) no fundo da bolsa.",
        },
      ],
    },
  ],
};

const ocultista: ClassCatalog = {
  name: "Ocultista",
  abilities: [
    {
      nex: 5,
      name: "Escolhido pelo Outro Lado",
      description:
        "Conjura rituais de 1º círculo (2º em NEX 25%, 3º em 55%, 4º em 85%). Começa com três rituais de 1º círculo e aprende um ritual de círculo que possa lançar a cada novo NEX (fora do limite de rituais conhecidos).",
    },
    trackMarker(10),
    ...progression("Ocultista", [15, 30, 45, 60, 75, 90]),
    attributeIncrease(20),
    trainingDegree(35, "3 + Intelecto"),
    trackMarker(40),
    attributeIncrease(50),
    versatility("Ocultista"),
    trackMarker(65),
    trainingDegree(70, "3 + Intelecto"),
    attributeIncrease(80),
    attributeIncrease(95),
    trackMarker(99),
  ],
  powers: [
    {
      name: "Camuflar Ocultismo",
      description:
        "Ação livre para tornar invisíveis seus símbolos e sigilos. Ao conjurar, +2 PE para dispensar componentes e gestos (só concentração); perceber exige Ocultismo DT 25.",
    },
    {
      name: "Criar Selo",
      description:
        "Fabrica selos paranormais de rituais que conhece: uma ação de interlúdio e PE igual ao custo do ritual. Máximo de selos ao mesmo tempo igual à Presença.",
    },
    {
      name: "Envolto em Mistério",
      description:
        "+5 em Enganação e Intimidação contra pessoas não treinadas em Ocultismo (o mestre define quem se encaixa).",
    },
    {
      name: "Especialista em Elemento",
      description: "Escolha um elemento: a DT dos seus rituais dele aumenta em +2.",
    },
    {
      name: "Ferramentas Paranormais",
      description:
        "Reduz em I a categoria de um item paranormal e ativa itens paranormais sem pagar PE.",
    },
    {
      name: "Fluxo de Poder",
      description:
        "Mantém dois efeitos sustentados com uma só ação livre, pagando o custo de cada um.",
      prereq: "NEX 60%",
    },
    {
      name: "Guiado pelo Paranormal",
      description: "Uma vez por cena, 2 PE para uma ação de investigação extra.",
    },
    {
      name: "Identificação Paranormal",
      description: "+10 em Ocultismo para identificar criaturas, objetos ou rituais.",
    },
    {
      name: "Improvisar Componentes",
      description:
        "Uma vez por cena, ação completa e Investigação DT 15 para achar componentes ritualísticos de um elemento à escolha (se o mestre permitir).",
    },
    {
      name: "Intuição Paranormal",
      description: "Ao facilitar a investigação, soma Intelecto ou Presença no teste.",
    },
    {
      name: "Mestre em Elemento",
      description: "Rituais do elemento escolhido custam –1 PE.",
      prereq: "Especialista em Elemento no mesmo elemento, NEX 45%",
    },
    {
      name: "Ritual Potente",
      description: "Soma Intelecto no dano ou na cura dos seus rituais.",
      prereq: "Int 2",
    },
    {
      name: "Ritual Predileto",
      description: "Um ritual que você conhece custa –1 PE (acumula com outras reduções).",
    },
    {
      name: "Tatuagem Ritualística",
      description: "Rituais de alcance pessoal que têm você como alvo custam –1 PE.",
    },
    ...commonPowers,
  ],
  tracks: [
    {
      name: "Conduíte",
      summary: "Amplia e acelera conjurações e interfere em rituais alheios.",
      abilities: [
        {
          nex: 10,
          name: "Ampliar Ritual",
          description: "+2 PE ao conjurar para aumentar o alcance em um passo ou dobrar a área.",
        },
        {
          nex: 40,
          name: "Acelerar Ritual",
          description: "Uma vez por rodada, +4 PE no custo para conjurar como ação livre.",
        },
        {
          nex: 65,
          name: "Anular Ritual",
          description:
            "Alvo de um ritual, gaste PE igual ao que foi pago e faça Ocultismo oposto ao conjurador; vencendo, anula o ritual.",
        },
        { nex: 99, name: "Canalizar o Medo", description: "Aprende o ritual Canalizar o Medo." },
      ],
    },
    {
      name: "Flagelador",
      summary: "Transforma dor em poder ritual.",
      abilities: [
        {
          nex: 10,
          name: "Poder do Flagelo",
          description:
            "Ao conjurar, paga PE com PV na taxa de 2 PV por PE; esses PV só voltam com descanso.",
        },
        {
          nex: 40,
          name: "Abraçar a Dor",
          description: "Ao sofrer dano não paranormal, reação e 2 PE para reduzi-lo à metade.",
        },
        {
          nex: 65,
          name: "Absorver Agonia",
          description:
            "Ao levar inimigos a 0 PV com um ritual, ganha PE temporários iguais ao círculo do ritual.",
        },
        { nex: 99, name: "Medo Tangível", description: "Aprende o ritual Medo Tangível." },
      ],
    },
    {
      name: "Graduado",
      summary: "Conhece mais rituais e os torna mais difíceis de resistir.",
      abilities: [
        {
          nex: 10,
          name: "Saber Ampliado",
          description:
            "Aprende um ritual de 1º círculo e mais um a cada círculo novo (fora do limite de rituais).",
        },
        {
          nex: 40,
          name: "Grimório Ritualístico",
          description:
            "Cria um grimório (1 espaço) com rituais de 1º ou 2º círculo iguais ao seu Intelecto, mais um a cada círculo novo. Para usar, empunhe e gaste uma ação completa folheando. Perdido, refaz com duas ações de interlúdio.",
        },
        {
          nex: 65,
          name: "Rituais Eficientes",
          description: "A DT de todos os seus rituais aumenta em +5 (some no bônus de DT).",
        },
        { nex: 99, name: "Conhecendo o Medo", description: "Aprende o ritual Conhecendo o Medo." },
      ],
    },
    {
      name: "Intuitivo",
      summary: "Mente preparada para resistir ao Outro Lado.",
      abilities: [
        {
          nex: 10,
          name: "Mente Sã",
          description: "Resistência paranormal +5 (+5 em resistências contra efeitos paranormais).",
        },
        {
          nex: 40,
          name: "Presença Poderosa",
          description:
            "Soma Presença ao limite de PE por turno, só para conjurar rituais (não para DT).",
        },
        {
          nex: 65,
          name: "Inabalável",
          description:
            "Resistência a dano mental e paranormal 10. Passando em Vontade contra efeito paranormal que reduz dano à metade, não sofre dano.",
        },
        { nex: 99, name: "Presença do Medo", description: "Aprende o ritual Presença do Medo." },
      ],
    },
    {
      name: "Lâmina Paranormal",
      summary: "Mistura conjuração com combate.",
      abilities: [
        {
          nex: 10,
          name: "Lâmina Maldita",
          description:
            "Aprende Amaldiçoar Arma (se já conhece, custa –1 PE). Ao conjurá-lo, pode atacar com a arma usando Ocultismo no lugar de Luta ou Pontaria.",
        },
        {
          nex: 40,
          name: "Gladiador Paranormal",
          description:
            "Ao acertar um ataque corpo a corpo, ganha 2 PE temporários (máximo por cena igual ao limite de PE; somem no fim da cena).",
        },
        {
          nex: 65,
          name: "Conjuração Marcial",
          description:
            "Uma vez por rodada, ao lançar um ritual de ação padrão, 2 PE para um ataque corpo a corpo como ação livre.",
        },
        { nex: 99, name: "Lâmina do Medo", description: "Aprende o ritual Lâmina do Medo." },
      ],
    },
  ],
};

export const classCatalogs: ClassCatalog[] = [combatente, especialista, ocultista];
export function classCatalog(name: string) {
  return classCatalogs.find((entry) => entry.name === name) ?? null;
}
