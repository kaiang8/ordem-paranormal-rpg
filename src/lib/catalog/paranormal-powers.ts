/** Poderes paranormais do livro básico (Transcender). "Afinidade" = escolhido pela 2ª vez com afinidade. */
export type ParanormalPower = {
  name: string;
  element: "Conhecimento" | "Energia" | "Morte" | "Sangue" | "Variável";
  description: string;
  affinity: string;
  prereq?: string;
};
export const paranormalPowers: ParanormalPower[] = [
  {
    name: "Aprender Ritual",
    element: "Variável",
    description:
      "Aprende um ritual de 1º círculo (de até 2º a partir de NEX 45%, de até 3º a partir de 75%) e pode trocar um ritual conhecido por outro. Pode ser escolhido várias vezes; conta como poder do elemento do ritual.",
    affinity: "",
  },
  {
    name: "Resistir a Elemento",
    element: "Variável",
    description:
      "Escolha Conhecimento, Energia, Morte ou Sangue: resistência 10 contra ele. Conta como poder desse elemento.",
    affinity: "Resistência passa a 20.",
  },
  {
    name: "Expansão de Conhecimento",
    element: "Conhecimento",
    description: "Aprende um poder de classe de outra classe (cumprindo os pré-requisitos).",
    affinity: "Aprende um segundo poder de outra classe.",
    prereq: "Conhecimento 1",
  },
  {
    name: "Percepção Paranormal",
    element: "Conhecimento",
    description:
      "Ao procurar pistas, pode rolar de novo um dado com resultado menor que 10 (fica com o novo).",
    affinity: "Até dois dados.",
  },
  {
    name: "Precognição",
    element: "Conhecimento",
    description: "+2 na Defesa e em testes de resistência.",
    affinity: "Imune a desprevenido.",
    prereq: "Conhecimento 1",
  },
  {
    name: "Sensitivo",
    element: "Conhecimento",
    description: "+5 em Diplomacia, Intimidação e Intuição.",
    affinity: "Em testes opostos com essas perícias, o oponente sofre –1d20.",
  },
  {
    name: "Visão do Oculto",
    element: "Conhecimento",
    description: "+5 em Percepção e enxerga no escuro.",
    affinity: "Ignora camuflagem.",
  },
  {
    name: "Afortunado",
    element: "Energia",
    description: "Uma vez por rolagem, rola de novo um 1 em qualquer dado que não seja d20.",
    affinity: "Também uma vez por teste rola de novo um 1 no d20.",
  },
  {
    name: "Campo Protetor",
    element: "Energia",
    description: "Ao usar esquiva, 1 PE para +5 na Defesa.",
    affinity:
      "Também +5 em Reflexos e, até seu próximo turno, passar em Reflexos que reduziria o dano à metade anula o dano.",
    prereq: "Energia 1",
  },
  {
    name: "Causalidade Fortuita",
    element: "Energia",
    description:
      "Em investigações, a DT para procurar pistas cai –5 para você até achar uma pista.",
    affinity: "A redução vale sempre.",
  },
  {
    name: "Golpe de Sorte",
    element: "Energia",
    description: "+1 na margem de ameaça dos seus ataques.",
    affinity: "+1 no multiplicador de crítico.",
    prereq: "Energia 1",
  },
  {
    name: "Manipular Entropia",
    element: "Energia",
    description:
      "2 PE para um alvo em alcance curto (não você) rolar de novo um dos dados de um teste de perícia.",
    affinity: "O alvo rola de novo todos os dados que você escolher.",
    prereq: "Energia 1",
  },
  {
    name: "Encarar a Morte",
    element: "Morte",
    description: "Em cenas de ação, limite de PE por turno +1 (não afeta DT).",
    affinity: "+2 (total +3).",
  },
  {
    name: "Escapar da Morte",
    element: "Morte",
    description:
      "Uma vez por cena, dano que o deixaria com 0 PV o deixa com 1 PV (não vale contra dano massivo).",
    affinity: "Evita todo o dano; contra dano massivo, fica com 1 PV.",
    prereq: "Morte 1",
  },
  {
    name: "Potencial Aprimorado",
    element: "Morte",
    description: "+1 PE por NEX (aumenta conforme o NEX sobe; some no bônus de PE).",
    affinity: "+2 PE por NEX no total.",
  },
  {
    name: "Potencial Reaproveitado",
    element: "Morte",
    description:
      "Uma vez por rodada, ao passar num teste de resistência, ganha 2 PE temporários cumulativos (somem no fim da cena).",
    affinity: "3 PE temporários.",
  },
  {
    name: "Surto Temporal",
    element: "Morte",
    description: "Uma vez por cena, no seu turno, 3 PE para uma ação padrão extra.",
    affinity: "Uma vez por turno.",
    prereq: "Morte 2",
  },
  {
    name: "Anatomia Insana",
    element: "Sangue",
    description: "50% de chance (par em 1d4) de ignorar o dano extra de crítico ou ataque furtivo.",
    affinity: "Imune a críticos e ataques furtivos.",
    prereq: "Sangue 2",
  },
  {
    name: "Arma de Sangue",
    element: "Sangue",
    description:
      "Ação de movimento e 2 PE: garras, chifres ou lâmina de sangue (arma simples, leve, corpo a corpo, 1d6 de Sangue, sem empunhar) até o fim da cena. Ao agredir, 1 PE para um ataque extra com ela.",
    affinity: "A arma fica permanente e causa 1d10.",
  },
  {
    name: "Sangue de Ferro",
    element: "Sangue",
    description: "+2 PV por NEX (aumenta conforme o NEX sobe; some no bônus de PV).",
    affinity: "+5 em Fortitude e imune a venenos e doenças.",
  },
  {
    name: "Sangue Fervente",
    element: "Sangue",
    description: "Machucado, ganha +1 em Agilidade ou Força (escolha a cada ativação).",
    affinity: "+2.",
    prereq: "Sangue 2",
  },
  {
    name: "Sangue Vivo",
    element: "Sangue",
    description:
      "Na primeira vez que fica machucado na cena, ganha cura acelerada 2 (nunca acima da metade dos PV; acaba no fim da cena ou ao deixar de estar machucado).",
    affinity: "Cura acelerada 5.",
    prereq: "Sangue 1",
  },
];
