import type { Condition, ConditionEffect } from "../game";

/**
 * Condições do livro básico (Apêndice, com a errata). Descrições resumidas com palavras próprias;
 * "–O" do livro = –1d20. Ficam fixas no código e aparecem na biblioteca como "Livro".
 * Machucado e Morrendo não entram aqui porque a ficha já calcula sozinha.
 */
type Official = { name: string; description: string; effects: ConditionEffect[] };
const d = (target: string, value: number): ConditionEffect => ({ type: "dados", target, value });
const def = (value: number): ConditionEffect => ({ type: "defesa", target: "", value });
const move = (value: number): ConditionEffect => ({ type: "deslocamento", target: "", value });
const physical = (value: number) => [d("AGI", value), d("FOR", value), d("VIG", value)];
const mental = (value: number) => [d("INT", value), d("PRE", value)];
const desprevenido = [def(-5), d("Reflexos", -1)];

const list: Official[] = [
  {
    name: "Abalado",
    description: "–1d20 em testes. Se ficar abalado de novo, fica apavorado. Condição de medo.",
    effects: [d("todos", -1)],
  },
  {
    name: "Agarrado",
    description:
      "Desprevenido e imóvel, –1d20 em ataques e só ataca com armas leves. Ataques à distância contra quem está na manobra têm 50% de chance de acertar o alvo errado. Condição de paralisia.",
    effects: [...desprevenido, d("ataque", -1), move(-99)],
  },
  {
    name: "Alquebrado",
    description: "Habilidades e rituais custam +1 PE. Condição mental.",
    effects: [],
  },
  {
    name: "Apavorado",
    description:
      "–2d20 em testes de perícia e precisa fugir da fonte do medo; se não puder, age, mas não se aproxima dela por vontade própria. Condição de medo.",
    effects: [d("todos", -2)],
  },
  {
    name: "Asfixiado",
    description:
      "Não respira. Segura o fôlego por rodadas iguais ao Vigor; depois, Fortitude a cada rodada (DT 5, +5 por teste anterior). Ao falhar, cai inconsciente e perde 1d6 PV por rodada.",
    effects: [],
  },
  {
    name: "Atordoado",
    description: "Desprevenido e não pode fazer ações. Condição mental.",
    effects: desprevenido,
  },
  {
    name: "Caído",
    description:
      "No chão: –2d20 em ataques corpo a corpo, deslocamento de 1,5m, –5 na Defesa contra corpo a corpo e +5 contra ataques à distância.",
    effects: [d("Luta", -2)],
  },
  {
    name: "Cego",
    description:
      "Desprevenido e lento, não usa Percepção para observar e sofre –2d20 em testes de Agilidade e Força. Todos os alvos têm camuflagem total para ele. Condição de sentidos.",
    effects: [...desprevenido, d("AGI", -2), d("FOR", -2)],
  },
  {
    name: "Confuso",
    description:
      "Age ao acaso: role 1d6 no início do turno (1: anda numa direção aleatória; 2–3: não age; 4–5: ataca o ser mais próximo; 6: a condição acaba). Condição mental.",
    effects: [],
  },
  {
    name: "Debilitado",
    description:
      "–2d20 em testes de Agilidade, Força e Vigor. Se ficar debilitado de novo, fica inconsciente.",
    effects: physical(-2),
  },
  {
    name: "Desprevenido",
    description:
      "Despreparado para reagir: –5 na Defesa e –1d20 em Reflexos. Vale contra inimigos que você não percebe.",
    effects: desprevenido,
  },
  { name: "Doente", description: "Sob efeito de uma doença (o efeito depende dela).", effects: [] },
  {
    name: "Em chamas",
    description:
      "Sofre 1d6 de dano de fogo no início de cada turno. Uma ação padrão apaga o fogo; entrar na água também.",
    effects: [],
  },
  {
    name: "Enjoado",
    description: "Só faz uma ação padrão ou de movimento por rodada, não as duas.",
    effects: [],
  },
  {
    name: "Enredado",
    description: "Lento, vulnerável e –1d20 em testes de ataque. Condição de paralisia.",
    effects: [def(-2), d("ataque", -1)],
  },
  {
    name: "Envenenado",
    description:
      "O efeito depende do veneno: outra condição ou dano a cada rodada (o dano recorrente sempre acumula). Sem duração dita, dura a cena.",
    effects: [],
  },
  {
    name: "Esmorecido",
    description: "–2d20 em testes de Intelecto e Presença. Condição mental.",
    effects: mental(-2),
  },
  {
    name: "Exausto",
    description:
      "Debilitado, lento e vulnerável. Se ficar exausto de novo, fica inconsciente. Condição de fadiga.",
    effects: [...physical(-2), def(-2)],
  },
  {
    name: "Fascinado",
    description:
      "Atenção presa em algo: –2d20 em Percepção e só observa o que o fascinou. Qualquer ação hostil encerra; sacudir a pessoa gasta uma ação padrão. Condição mental.",
    effects: [d("Percepção", -2)],
  },
  {
    name: "Fatigado",
    description: "Fraco e vulnerável. Se ficar fatigado de novo, fica exausto. Condição de fadiga.",
    effects: [...physical(-1), def(-2)],
  },
  {
    name: "Fraco",
    description:
      "–1d20 em testes de Agilidade, Força e Vigor. Se ficar fraco de novo, fica debilitado.",
    effects: physical(-1),
  },
  {
    name: "Frustrado",
    description:
      "–1d20 em testes de Intelecto e Presença. Se ficar frustrado de novo, fica esmorecido. Condição mental.",
    effects: mental(-1),
  },
  {
    name: "Imóvel",
    description: "Todo deslocamento vira 0m. Condição de paralisia.",
    effects: [move(-99)],
  },
  {
    name: "Inconsciente",
    description: "Indefeso e sem ações, nem reações. Sacudir para acordar gasta uma ação padrão.",
    effects: [def(-10)],
  },
  {
    name: "Indefeso",
    description:
      "Conta como desprevenido, mas com –10 na Defesa, falha automaticamente em Reflexos e pode sofrer golpe de misericórdia.",
    effects: [def(-10)],
  },
  {
    name: "Lento",
    description:
      "Deslocamento pela metade (arredondando para baixo em 1,5m); não pode correr nem fazer investidas. Condição de paralisia.",
    effects: [],
  },
  {
    name: "Ofuscado",
    description: "–1d20 em testes de ataque e de Percepção. Condição de sentidos.",
    effects: [d("ataque", -1), d("Percepção", -1)],
  },
  {
    name: "Paralisado",
    description: "Imóvel e indefeso; só faz ações puramente mentais. Condição de paralisia.",
    effects: [move(-99), def(-10)],
  },
  { name: "Pasmo", description: "Não pode fazer ações. Condição mental.", effects: [] },
  {
    name: "Petrificado",
    description: "Inconsciente, com resistência a dano 10.",
    effects: [def(-10)],
  },
  {
    name: "Sangrando",
    description:
      "Ferimento aberto: no início do turno, Vigor DT 20. Passando, estabiliza e a condição acaba; falhando, perde 1d6 PV e continua sangrando.",
    effects: [],
  },
  {
    name: "Surdo",
    description:
      "Não usa Percepção para ouvir, –2d20 em Iniciativa e conta como em condição ruim para conjurar rituais. Condição de sentidos.",
    effects: [d("Iniciativa", -2)],
  },
  {
    name: "Surpreendido",
    description: "Não percebeu os inimigos: desprevenido e sem ações.",
    effects: desprevenido,
  },
  { name: "Vulnerável", description: "–2 na Defesa.", effects: [def(-2)] },
];

const slug = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

export const officialOwner = "livro";
export const officialConditions: Condition[] = list.map((entry) => ({
  id: `oficial-${slug(entry.name)}`,
  owner_id: officialOwner,
  name: entry.name,
  description: `${entry.description} Salvo indicação, termina no fim da cena.`,
  effects: entry.effects,
  source_id: null,
  updated_at: "",
}));
export function officialCondition(id: string) {
  return officialConditions.find((entry) => entry.id === id) ?? null;
}
