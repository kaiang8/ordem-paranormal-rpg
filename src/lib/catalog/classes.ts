/**
 * Classes conforme o homebrew "Ordem Símia v0.6" (que reescreve e amplia o livro básico):
 * habilidades, poderes de classe, trilhas e poderes gerais com o texto do suplemento.
 * Marcos de progressão (aumento de atributo, grau de treinamento, versatilidade) seguem o livro.
 * status: "" pronto; "rework", "incompleto" ou "em teste" como marcado no suplemento.
 */
export type CatalogAbility = {
  name: string;
  description: string;
  prereq?: string;
  status?: string;
};
export type LevelAbility = CatalogAbility & { nex: number };
export type Track = { name: string; summary: string; status?: string; abilities: LevelAbility[] };
export type ClassCatalog = {
  name: string;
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
const powerMarker = (nex: number, cls: string): LevelAbility => ({
  nex,
  name: `Poder de ${cls}`,
  description: `Escolha um poder de ${cls.toLowerCase()} ou um poder geral.`,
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
function progression(cls: string, amount: string, base: LevelAbility[]): LevelAbility[] {
  return [
    ...base,
    trackMarker(10),
    ...[15, 30, 45, 60, 75, 90].map((nex) => powerMarker(nex, cls)),
    attributeIncrease(20),
    trainingDegree(35, amount),
    trackMarker(40),
    attributeIncrease(50),
    versatility(cls),
    trackMarker(65),
    trainingDegree(70, amount),
    attributeIncrease(80),
    attributeIncrease(95),
    trackMarker(99),
  ].sort((a, b) => a.nex - b.nex);
}
export const generalPowers: CatalogAbility[] = [
  {
    name: "Artista Marcial",
    description:
      "Seus ataques desarmados causam 1d6 pontos de dano, podem causar dano letal e contam como armas ágeis. Em NEX 35%, o dano aumenta para 1d8 e, em NEX 70%, para 1d10.",
    status: "",
  },
  {
    name: "Combater com Duas Armas",
    description:
      "Se estiver usando duas armas e fizer a ação agredir, você pode fazer dois ataques, um com cada arma. Se fizer isso, sofre –1D20 em todos os testes de ataque até o seu próximo turno. Pré-requisitos: AGI 3, treinado em Luta ou Pontaria.",
    status: "",
  },
  {
    name: "Saque Rápido",
    description:
      "Você pode sacar ou guardar itens como uma ação livre (em vez de ação de movimento). Além disso, a ação que você gasta para recarregar uma arma de disparo diminui em uma categoria (ação completa para padrão, padrão para movimento, movimento para livre).",
    status: "",
  },
  {
    name: "Vitalidade aprimorada",
    description:
      "Sua recuperação em cenas de interlúdio aumenta para +3 em PV e PE. Esta habilidade também se multiplica por outras ações de interlúdio.",
    status: "",
  },
  {
    name: "Vitalidade perfeita",
    description:
      "Você recebe +5 para resistir a um acerto de dano massivo e para ficar acordado ao cair.",
    status: "",
  },
  {
    name: "Acrobático",
    description:
      "Você possui um talento natural para piruetas, cambalhotas e outras acrobacias complexas. Você recebe treinamento em Acrobacia ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, terreno difícil não reduz seu deslocamento nem o impede de realizar investidas. Pré-requisito: AGI 2.",
    status: "",
  },
  {
    name: "Ás do Volante",
    description:
      "Você é um apaixonado por velocidade, e tem a coragem (ou falta de juízo) necessária para executar qualquer manobra. Você recebe treinamento em Pilotagem ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, uma vez por rodada, quando um veículo que você está pilotando sofre dano, você pode fazer um teste de Pilotagem (DT igual ao resultado do teste de ataque ou à DT do efeito que causou o dano). Se passar, evita esse dano. Pré-requisito: AGI 2.",
    status: "",
  },
  {
    name: "Atlético",
    description:
      "Você possui um corpo atlético, resultado de uma fortuita disposição genética ou árduo treinamento. Você recebe treinamento em Atletismo ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, recebe +3m em seu deslocamento. Pré-requisito: FOR 2.",
    status: "",
  },
  {
    name: "Atraente",
    description:
      "Seja por pura beleza física ou por sua postura e atitude, você atrai olhares por onde passa. Você recebe +5 em testes de Artes, Diplomacia, Enganação, e Intimidação contra pessoas que possam se sentir fisicamente atraídas por você. Pré-requisito: PRE 2.",
    status: "",
  },
  {
    name: "Dedos Ágeis",
    description:
      "Você possui uma motricidade fina precisa, particularmente útil para manipular ferramentas delicadas. Você recebe treinamento em Crime ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, pode arrombar com uma ação padrão, furtar com uma ação livre (apenas uma vez por rodada) e sabotar com uma ação completa. Pré-requisito: AGI 2.",
    status: "",
  },
  {
    name: "Detector de Mentiras",
    description:
      "Você possui uma aptidão para perceber os sutis sinais de alguém que está mentindo. Você recebe treinamento em Intuição ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, outros seres sofrem uma penalidade de –10 em testes de Enganação para mentir para você. Pré-requisito: PRE 2.",
    status: "",
  },
  {
    name: "Especialista em Emergências",
    description:
      "Você recebeu treinamento como socorrista de emergência, e sabe como tratar um paciente em situações de urgência. Você recebe treinamento em Medicina ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, pode aplicar cicatrizantes e medicamentos como uma ação de movimento e, uma vez por rodada, pode sacar um desses itens como uma ação livre. Pré-requisito: INT 2.",
    status: "",
  },
  {
    name: "Estigmado",
    description:
      "A adrenalina causada pela dor faz você se manter focado no que está acontecendo. Sempre que sofre dano mental de efeitos de medo, você pode converter esse dano em perda de pontos de vida (se sofre 5 pontos de dano mental de medo você pode, em vez disso, perder 5 pontos de vida).",
    status: "",
  },
  {
    name: "Foco em Perícia",
    description:
      "Você se dedicou a estudar e treinar os vários pormenores de uma área de conhecimento específica. Escolha uma perícia (exceto Luta e Pontaria). Quando faz um teste dessa perícia, você rola +2D2O. Você pode escolher este poder outras vezes para perícias diferentes. Pré- requisito: treinado na perícia escolhida.",
    status: "",
  },
  {
    name: "Inventário Organizado",
    description:
      "Você sabe como organizar sua mochila e seu equipamento de forma organizada e racional. Você soma seu Intelecto no limite de espaços que pode carregar. Para você, itens muito leves ou pequenos, que normalmente ocupam meio espaço (0,5), em vez disso ocupam 1/4 de espaço (0,25). Pré-requisito: INT 2.",
    status: "",
  },
  {
    name: "Informado",
    description:
      "Você passa bastante tempo consumindo fofocas… bem, notícias sobre o mundo ao seu redor. Você recebe treinamento em Atualidades ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, pode usar Atualidades no lugar de qualquer outra perícia para testes envolvendo informações, desde que aprovado pelo mestre. Pré-requisito: INT 2.",
    status: "",
  },
  {
    name: "Interrogador",
    description:
      "Você sabe como usar o medo para extrair todo tipo de informação das outras pessoas. Você recebe treinamento em Intimidação ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, pode fazer testes de Intimidação para coagir como uma ação padrão, mas apenas uma vez por cena contra a mesma pessoa. Pré-requisito: FOR 2.",
    status: "",
  },
  {
    name: "Mentiroso Nato",
    description:
      "Você é um cara de pau, capaz de mentir descaradamente sem que ninguém perceba. Você recebe treinamento em Enganação ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, a penalidade que você sofre por mentiras muito implausíveis diminui para –1D2O. Pré- requisito: PRE 2.",
    status: "",
  },
  {
    name: "Observador",
    description:
      "Você possui uma combinação de sentidos apurados para perceber pistas e intelecto afiado para processá-las. Você recebe treinamento em Investigação ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, soma seu Intelecto em Intuição. Pré-requisito: INT 2.",
    status: "",
  },
  {
    name: "Pai de Pet",
    description:
      "Você adora animais, e cuida de seus pets como se fossem seus filhos. Você recebe treinamento em Adestramento ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, possui um animal de estimação que o auxilia e o acompanha em suas aventuras. Em termos de jogo, é um aliado que fornece +2 em duas perícias a sua escolha . Pré-requisito: PRE 2.",
    status: "",
  },
  {
    name: "Palavras de Devoção",
    description:
      "Você combina uma fé verdadeira com o conhecimento dos ritos e tradições de sua religião. Você recebe treinamento em Religião ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, uma vez por cena, pode gastar 3 PE e uma ação completa para executar uma oração para um número de pessoas até o dobro de sua Presença. Até o fim da cena, todos os participantes dessa oração recebem resistência a dano mental 5. Pré-requisito: PRE 2.",
    status: "",
  },
  {
    name: "Parceiro",
    description:
      "Em algum momento da sua vida, você conquistou uma amizade fiel e verdadeira; alguém disposto a até mesmo a se arriscar para lhe ajudar. Você possui um parceiro, uma pessoa que o acompanha e o auxilia em suas missões. Escolha os detalhes dele, como nome, aparência e personalidade. Em termos de jogo, é um aliado de um tipo à sua escolha. O parceiro obedece às suas ordens e se arrisca para ajudá-lo, mas, se for maltratado, pode parar de segui-lo (de acordo com o mestre). Se perder seu aliado, você precisa gastar uma folga da Ordem para receber outro. Pré- requisitos: treinado em Diplomacia, NEX 30%.",
    status: "",
  },
  {
    name: "Pensamento Tático",
    description:
      "Você possui uma mente voltada para análises táticas e pensamento estratégico. Você recebe treinamento em Tática ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, quando você passa em um teste de Tática para analisar terreno, você e seus aliados em alcance médio recebem uma ação de movimento adicional na primeira rodada do próximo combate neste terreno (desde que ele ocorra até o fim do dia). Pré-requisito: INT 2.",
    status: "",
  },
  {
    name: "Personalidade Esotérica",
    description:
      "Você sempre teve uma afinidade com assuntos esotéricos. Você recebe +3 PE e recebe treinamento em Ocultismo. Se já for treinado nesta perícia, recebe +3 nela. Pré- requisito: PRE 2.",
    status: "",
  },
  {
    name: "Persuasivo",
    description:
      "Você possui uma personalidade diplomática e sabe obter o que deseja por meio de argumentação e conversa. Você recebe treinamento em Diplomacia ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, ao fazer um teste para persuasão, a penalidade que você sofre por perguntar ou pedir coisas custosas ou perigosas diminui em –5. Pré-requisito: PRE 2.",
    status: "",
  },
  {
    name: "Pesquisador Científico",
    description:
      "Você possui um profundo respeito pela ciência e acredita que ela é a resposta para muitos de seus questionamentos. Você recebe treinamento em Ciências ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, você pode usar Ciências no lugar de Ocultismo e Sobrevivência para identificar criaturas e animais, respectivamente. Pré-requisito: INT 2.",
    status: "",
  },
  {
    name: "Proativo",
    description:
      "Seu negócio é fazer as coisas, e não deixar para depois. Você recebe treinamento em Iniciativa ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, ao rolar um 19 ou 20 em pelo menos um dos dados de um teste de Iniciativa, você recebe uma ação padrão adicional em seu primeiro turno. Pré-requisito: AGI 2.",
    status: "",
  },
  {
    name: "Provisões de Emergência",
    description:
      "Você é um sujeito precavido e mantém uma reserva secreta para quando as coisas ficarem ruins. Você possui um esconderijo com equipamentos e suprimentos escondidos para uma situação de emergência. Uma vez por missão, você pode usar uma ação de interlúdio para recuperar o conteúdo de seu esconderijo (pessoalmente ou através de algum contato). Você recebe novos equipamentos a sua escolha equivalente à sua patente no início desta missão (como se tivesse uma nova fase de preparação de missão).",
    status: "",
  },
  {
    name: "Racionalidade Inflexível",
    description:
      "Suas convicções e sua visão de mundo são baseadas em argumentos racionais e lógicos. Você pode usar Intelecto no lugar de Presença como atributo-chave de Vontade e para calcular seus pontos de esforço. Pré-requisito: INT 3.",
    status: "",
  },
  {
    name: "Rato de Computador",
    description:
      "Você adora computadores e outros dispositivos tecnológicos. Você recebe treinamento em Tecnologia ou, se já for treinado nesta perícia, recebe +3 nela. Você pode hackear, localizar arquivo ou operar dispositivo como uma ação completa e, uma vez por cena de investigação, se tiver acesso a um computador, pode fazer um teste de Tecnologia para procurar pistas sem gastar uma rodada de investigação. Pré-requisito: INT 2.",
    status: "",
  },
  {
    name: "Resposta Rápida",
    description:
      "Seus reflexos são tão apurados que o permitem agir antes mesmo de você perceber as ameaças de forma consciente. Você recebe treinamento em Reflexos ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, ao falhar em um teste de Percepção para evitar ficar desprevenido, você pode gastar 2 PE para rolar novamente o teste usando Reflexos. Pré- requisito: AGI 2.",
    status: "",
  },
  {
    name: "Talentoso",
    description:
      "Você possui inclinação para todas as formas de expressão artística. Você recebe treinamento em Artes ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, quando faz um teste de Artes para impressionar, o bônus em perícias que você recebe aumenta em +1 para cada 5 pontos adicionais em que o resultado de seu teste passar a DT. Pré-requisito: PRE 2.",
    status: "",
  },
  {
    name: "Teimosia Obstinada",
    description:
      "As pessoas chamam você de teimoso. Mas elas estão erradas! Você recebe treinamento em Vontade ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, quando faz um teste de Vontade contra um efeito que cause uma condição mental ou tente modificar sua categoria de atitude (como o ritual Enfeitiçar), você pode gastar 2 PE para receber +5 neste teste. Pré-requisito: PRE 2.",
    status: "",
  },
  {
    name: "Tenacidade",
    description:
      "Seu corpo desenvolveu a capacidade de suportar rigores extremos. Você recebe treinamento em Fortitude ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, ao estar morrendo, mas consciente (com pelo menos 1 PV), você pode fazer um teste de Fortitude (DT 20 + 10 por teste anterior na mesma cena) como ação livre.",
    status: "",
  },
  {
    name: "Sentidos Aguçados",
    description:
      "Todos os seus sentidos são mais aguçados que o normal. Você recebe treinamento em Percepção ou, se já for treinado nessa perícia, recebe +3 nela. Além disso, não fica desprevenido contra inimigos que não possa ver e, sempre que erra um ataque devido a camuflagem, pode rolar mais uma vez o dado da chance de falha. Pré-requisito: PRE 2.",
    status: "",
  },
  {
    name: "Sobrevivencialista",
    description:
      "Você aprecia — ou aprecia enfrentar — a natureza. Você recebe treinamento em Sobrevivência ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, você recebe +2 em testes para resistir a efeitos de clima e terreno difícil natural não reduz seu deslocamento nem impede que você execute investidas. Pré-requisito: INT 2.",
    status: "",
  },
  {
    name: "Sorrateiro",
    description:
      "Você sabe ser discreto em qualquer situação. Você recebe treinamento em Furtividade ou, se já for treinado nesta perícia, recebe +3 nela. Além disso, você não sofre penalidades por se mover normalmente enquanto está furtivo, nem por seguir alguém em ambientes sem esconderijos ou sem movimento. Pré-requisito: AGI 2.",
    status: "",
  },
  {
    name: "Vitalidade Reforçada",
    description:
      "Você possui uma capacidade superior de suportar ferimentos. Você recebe +1 PV para cada 5% de NEX (ou para cada nível, se estiver usando a regra de nível de experiência) e +2 em Fortitude. Pré-requisito: VIG 2.",
    status: "",
  },
  {
    name: "Vontade Inabalável",
    description:
      "Sua mente é preparada para suportar os mais rigorosos traumas. Você recebe +1 PE para cada 10% de NEX (ou para cada 2 níveis, se estiver usando a regra de nível de experiência) e +2 em Vontade. Pré-requisito: PRE 2.",
    status: "",
  },
];
const combatente: ClassCatalog = {
  name: "Combatente",
  abilities: progression("Combatente", "2 + Intelecto", [
    ...[
      {
        nex: 5,
        name: "Ataque Especial",
        description:
          "Quando faz um ataque, você pode gastar 2 PE para receber +5 no teste de ataque ou +1 dado na rolagem de dano. Conforme avança de NEX, você pode gastar +1 PE para receber mais bônus de +5 ou +1 dado de dano (veja a Tabela 1.3 do Livro de Regras). Você pode aplicar cada bônus de +5 em ataque ou dado de dano. Por exemplo, em NEX 55%, você pode gastar 4 PE para receber +5 no teste de ataque e +2 dados na rolagem de dano.",
        status: "rework",
      },
      {
        nex: 5,
        name: "Estilo de batalha",
        description:
          "Conforme o Combatente avançar de NEX e de acordo com a forma que ele costuma agir e lutar em suas batalhas, ele irá desenvolver seu próprio estilo de luta pessoal que pode variar desde bõnus passivos a até mesmo técnicas ativas em combate( A ser feito entre o Jogador e o mestre).",
        status: "incompleto",
      },
    ],
  ]),
  powers: [
    {
      name: "Armamento Pesado",
      description: "Você recebe proficiência com armas pesadas. Pré-requisito: For 2",
      status: "",
    },
    {
      name: "Ataque de Oportunidade",
      description:
        "Sempre que um ser sair voluntariamente de um espaço adjacente ao seu, você pode gastar uma reação e 1 PE para fazer um ataque corpo a corpo contra ele.",
      status: "",
    },
    {
      name: "Combate Defensivo",
      description:
        "Quando usa a ação agredir, você pode combater defensivamente. Se fizer isso, até seu próximo turno, sofre –1d20 em todos os testes de ataque, mas recebe +5 na Defesa. Pré-requisito: Int 2.",
      status: "",
    },
    {
      name: "Golpe Demolidor",
      description:
        "Quando usa a manobra quebrar ou atacar um objeto, você pode gastar 1 PE para causar dois dados de dano extra do mesmo tipo de sua arma. Pré-requisitos: For +2, treinado em Luta.",
      status: "",
    },
    {
      name: "Golpe Pesado",
      description: "O dano de suas armas corpo a corpo aumenta em mais um dado do mesmo tipo.",
      status: "",
    },
    {
      name: "Incansável",
      description:
        "Uma vez por cena, você pode gastar 2 PE para fazer uma ação de investigação ou de facilitar a investigação adicional, mas deve usar Força ou Agilidade como atributo-base do teste.",
      status: "rework",
    },
    {
      name: "Presteza Atlética",
      description:
        "Quando faz um teste de facilitar a investigação, você pode gastar 1 PE para usar Força ou Agilidade no lugar do atributo-base da perícia. Se passar no teste, o próximo aliado que usar seu bônus também recebe +5 no teste.",
      status: "rework",
    },
    {
      name: "Proteção Pesada",
      description: "Você recebe proficiência com Proteções Pesadas. Pré-requisito: NEX 30%.",
      status: "",
    },
    {
      name: "Reflexos Defensivos",
      description:
        "Você recebe +5 em Defesa e em testes de resistência contra inimigos em alcance curto. Pré-requisitos: Agi 2.",
      status: "",
    },
    {
      name: "Segurar o Gatilho",
      description:
        "Sempre que acerta um ataque com uma arma de fogo, pode fazer outro ataque com a mesma arma contra o mesmo alvo, pagando 2 PE por cada ataque já realizado no turno. Ou seja, pode fazer o primeiro ataque extra gastando 2 PE e, se acertar, pode fazer um segundo ataque extra gastando mais 4 PE e assim por diante, até errar um ataque ou atingir o limite de seus PE por rodada. Pré-requisito: NEX 60%.",
      status: "",
    },
    {
      name: "Sentido Tático",
      description:
        "Você pode gastar uma ação padrão e 2 PE para analisar o ambiente. Se fizer isso, recebe +5 em Defesa e em testes de resistência até o final da cena. Pré-requisitos: treinado em Percepção e Tática.",
      status: "",
    },
    {
      name: "Tanque de Guerra",
      description:
        "Se estiver usando uma proteção pesada, a Defesa que ela fornece aumentam em +3 e a resistência a dano em +5. Pré-requisito: Proteção Pesada.",
      status: "rework",
    },
    {
      name: "Tiro Certeiro",
      description:
        "Se estiver usando uma arma de fogo, você soma sua Agilidade nas rolagens de dano e ignora a penalidade contra alvos envolvidos em combate corpo a corpo (mesmo se não usar a ação mirar). Pré-requisito: treinado em Pontaria.",
      status: "",
    },
    {
      name: "Tiro de Cobertura",
      description:
        "Você pode gastar uma ação padrão e 1 PE para disparar uma arma de fogo na direção de um personagem no alcance da arma apenas para forçá-lo a se proteger. Faça um teste de Pontaria contra a Vontade do alvo. Se vencer, até o início do seu próximo turno o alvo não pode sair do lugar onde está e sofre –5 em testes de ataque. A critério do mestre, o alvo recebe +5 no teste de Vontade se estiver em um lugar extremamente perigoso, como uma casa em chamas ou um barco afundando. Este é um efeito de medo.",
      status: "",
    },
    {
      name: "Reflexo Evasivo",
      description:
        "Você recebe 5 de RD físico contra inimigos em alcance curto. Pré- requisitos: Reflexos Defensivos.",
      status: "",
    },
    {
      name: "Renovação Brutal",
      description:
        "Você se sente aliviado por neutralizar uma ameaça.Quando acertar um golpe que leve um alvo ao inimigo a 0 PV, você recupera 2 PE.",
      status: "",
    },
    {
      name: "Disparo rápido",
      description:
        "Ao portar uma arma de fogo leve,no começo de um combate você pode atacar um alvo em seu alcance como ação livre ignorando a iniciativa.Após isso a iniciativa volta ao normal. Pré-requisitos: Agi 3.",
      status: "",
    },
    {
      name: "Corpo calejado",
      description:
        "De tanto apanhar seu corpo se torna mais resistente, você passa a adicionar seu vigor em sua defesa. Pré-requisito: NEX 30%.",
      status: "",
    },
    {
      name: "Tanque Camuflado",
      description:
        "Já muito acostumado a viver armadurado, para você as proteções são como uma segunda pele. Você não recebe nenhuma penalidade por usar proteção pesada. Requer Tanque de Guerra.",
      status: "",
    },
    {
      name: "Rajada de Disparos",
      description:
        "Você pode gastar 3 PE e uma ação completa para fazer 3 ataques com uma arma de disparo que não seja de fogo. Você coloca 3 projéteis na arma ao mesmo tempo, perdendo muita precisão, mas compensando no dano ao fazer isto, recebe -5 em testes de ataque dos 3 ataques",
      status: "",
    },
    {
      name: "Armante",
      description:
        "Você e sua arma são parceiros de longa data, formando um par perfeito. Você recebe +3 em rolagens de dano com sua arma e vantagem de + 1d20 nos testes de ataque com sua arma favorita. Requer A Favorita.",
      status: "",
    },
    {
      name: "Golpe Imparável",
      description:
        "Quando usa ataque especial, pode gastar +2 PE para ignorar metade da resistência a dano. Requer NEX 75 %.",
      status: "em teste",
    },
    {
      name: "Espírito de Luta",
      description:
        "Sua alma clama pela batalha. No início de cada cena de combate você recebe PVs temporários equivalentes aos seus PE por rodada.",
      status: "",
    },
    {
      name: "Armadura endurecida",
      description:
        "O inimigo bate em você e ele que se machuca, toda vez que um inimigo te atinge com um ataque corpo-a-corpo e você estiver usando uma proteção de qualquer tipo, ele leva dano físico equivalente ao valor de defesa dado pela armadura. Requer NEX 45%.",
      status: "",
    },
    {
      name: "Tudo que Vai, Volta",
      description:
        "Sempre que um aliado adjacente sofrer um ataque corpo-a-corpo, você pode gastar 2 PE para fazer um ataque no inimigo que o atacou como uma reação. Requer NEX 40% e ser Veterano em Reflexos.",
      status: "",
    },
    {
      name: "Escudeiro",
      description:
        "Todos os escudos para você tem o espaço reduzido em -1 e a defesa aumentada em +2. Pré-requisitos: For 2.",
      status: "",
    },
    {
      name: "A Parede",
      description:
        "Você é muito grande, como uma verdadeira muralha. Você passa a ser da categoria de tamanho Grande, recebendo todos seus bônus e penalidades. Além disso, todos seus ataques corpo a corpo têm seu dano aumentado em um passo. Pré-requisitos: For 3 e Vig 3.",
      status: "",
    },
    {
      name: "Ataque Volátil",
      description:
        "Sempre que atacar com uma arma de duas mãos, você pode gastar 2 PE para dobrar o seu bônus de força no próximo ataque.",
      status: "",
    },
    {
      name: "Ataque Destruidor",
      description:
        "Sempre que usar ataque especial,você adiciona +1 dado de dano ao seu ataque pelos 2 PE gastos e +1 dado de dano por cada PE gasto nessa habilidade. Pré-requisitos: NEX 60%.",
      status: "",
    },
    {
      name: "Adrenalina",
      description:
        "Se você estiver no estado machucado, você ganha +5 em testes de luta e tem sua margem de ameaça reduzida em 1. Pré-requisitos: NEX 30%.",
      status: "rework",
    },
    {
      name: "Manobra especial",
      description:
        "Gastando 2 PE, você pode realizar uma manobra como ação livre durante um combate.",
      status: "",
    },
    {
      name: "Derrubar e Atacar",
      description:
        "Caso consiga derrubar um oponente, você pode gastar sua reação para o atacar mais uma vez na mesma ação.",
      status: "",
    },
    {
      name: "Procurar e destruir",
      description:
        "Se um alvo estiver em cobertura em até alcance médio, você pode gastar uma ação completa para anular a cobertura do alvo e atirar nele.",
      status: "",
    },
    {
      name: "Justiça para todos",
      description:
        "Ao utilizar uma arma que tenha o modificador automático,você pode gastar uma munição a mais e sofrer -1d20 em seus testes de pontaria para transformar a sua área de tiro em um cone de 6 metros. Pré-requisitos: NEX 45%.",
      status: "",
    },
    {
      name: "Desvanecer",
      description:
        "Ao usar um escudo grande pode usar sua reação para adicionar seu valor de bloqueio em um ataque inimigo que tenha um aliado adjacente a você como alvo.",
      status: "",
    },
    {
      name: "Crítico preciso",
      description:
        "Caso acerte um crítico corpo a corpo, você pode gastar 2 PE para acertar uma parte vital do alvo e causar um efeito dependendo do tipo de dano da sua arma. Armas de impacto deixam o inimigo fraco ou lento por 1 rodada, Armas perfurantes causam 1 dado de dano extra e armas cortantes causam sangramento no alvo.",
      status: "",
    },
    {
      name: "Arremessador",
      description:
        "Você treinou para arremessar suas armas corpo a corpo contra um inimigo, ganhando +5 de pontaria para arremessar armas corpo a corpo e aumenta o dano em um passo ao arremesar essa maneira. Pré-requisitos: Ser treinado em pontaria, AGI 2.",
      status: "rework",
    },
    {
      name: "Fúria insana",
      description:
        "Mesmo enlouquecendo, você não para de atacar. Você deve continuar utilizando a ação de atacar enquanto está no estado de enlouquecendo e ganha +1 dado de dano pela raiva e pelo ódio.",
      status: "",
    },
    {
      name: "Reflexos aprimorados",
      description: "Você passa a ter 2 reações por rodada. Pré-requisitos: NEX 60%, AGI 3",
      status: "",
    },
    {
      name: "Um por um",
      description:
        "Ao reduzir a vida de um inimigo a 0, você pode atacar outro alvo em seu alcance como ação livre. Pré-requisitos: NEX 60%.",
      status: "",
    },
    {
      name: "Manter o foco",
      description:
        "Após uma cena de combate, você recebe +5 em percepção e iniciativa até o fim da próxima cena.",
      status: "",
    },
    {
      name: "Apego Angustiado",
      description:
        "Não importa o quão profundos sejam seus ferimentos, você escolhe a agonia enlouquecedora da dor a perder a consciência diante da própria morte. Você não fica inconsciente por estar morrendo, mas sempre que terminar uma rodada nesta condição e consciente, perde 2 pontos de Sanidade que não podem ser reduzidos.",
      status: "rework",
    },
    {
      name: "Caminho para Forca",
      description:
        "Se for para alguém do seu grupo ser pego, que seja você. Você pode substituir um companheiro que esteja até 3 m de distância de você quando ele for alvejado por um poder ou habilidade que requeira um teste de reflexo ou manobra de luta, você também pode gastar 1 PE para fornecer +1 d20 extra (para um total de +2d2O) nos testes dos outros personagens e quando usar a ação sacrifício em cenas de perseguição e quando usa a ação chamar atenção em uma cena de furtividade, você pode gastar 1 PE para diminuir a visibilidade de todos os seus aliados próximos em –2 (em vez de –1).",
      status: "rework",
    },
    {
      name: "Ciente das Cicatrizes",
      description:
        "Acostumado a manusear armas, você aprendeu também a identificar as marcas que elas deixam. Quando faz um teste para encontrar uma pista relacionada a armas ou ferimentos (como um teste para necropsia ou para identificar uma arma amaldiçoada), você pode usar Luta ou Pontaria no lugar da perícia original. Pré- requisito: treinado em Luta ou Pontaria.",
      status: "",
    },
    {
      name: "Correria Desesperada",
      description:
        "Você já esteve diante de coisas que não podem ser derrotadas e aprendeu da forma mais trágica que às vezes fugir é a única chance de vitória. Você recebe +3m em seu deslocamento e +1d20 em testes que envolvam correr rápido seja para fugir ou para alcançar algo ou alguém.",
      status: "rework",
    },
    {
      name: "Instinto de Batalha",
      description:
        "Você desenvolveu um sexto sentido para prever quando o perigo se aproxima. Quando uma cena de Batalha (ou semelhante) tem início, você recebe +2 em todos os testes de perícia que fizer durante a cena. Pré-requisito: treinado em Intuição",
      status: "rework",
    },
    {
      name: "Mochileiro",
      description:
        "Você já precisou levar bastante coisa o suficiente para saber como carregar tudo que precisa. Seu limite de carga aumenta em 5 espaços por ponto de VIG e você pode se beneficiar de uma vestimenta adicional. Pré-requisito: Vig 2.",
      status: "rework",
    },
    {
      name: "Paranoia Defensiva",
      description:
        "Você sabe que eles estão lá fora, e fará tudo ao seu alcance para mantê-los assim. Uma vez por cena, você pode gastar uma rodada e 2 PE. Se fizer isso, você e cada aliado presente escolhe entre receber +5 na Defesa contra o próximo ataque que sofrer na cena ou receber um bônus de +5 em um único teste de perícia feito até o fim da cena.",
      status: "",
    },
    {
      name: "Valentão",
      description:
        "Em algum momento, a vida lhe ensinou que a brutalidade pode ser amedrontadora, e agora esse é seu principal idioma. Você pode usar Força no lugar de Presença para Intimidação. Além disso, uma vez por cena, pode gastar 1 PE para fazer um teste de Intimidação para assustar como uma ação livre.",
      status: "",
    },
    {
      name: "Chuva de Sangue",
      description:
        "Quando faz um ataque contra uma criatura e utiliza PE nele, seus ataques contra essa mesma criatura recebem +1 na margem de ameaça. Pré-requisito: NEX 30%.",
      status: "",
    },
    {
      name: "Estocada",
      description:
        "Se você estiver empunhando duas armas corpo a corpo e realizar uma investida, pode gastar 2 PE para fazer um ataque adicional com sua arma secundária. Pré-requisito: Combater com Duas Armas, NEX 30%.",
      status: "",
    },
    {
      name: "Estamina Feroz",
      description: "Você pode gastar 1 PE para aumentar seu deslocamento em +6m por uma rodada.",
      status: "",
    },
    {
      name: "Inimigo de (Elemento)",
      description:
        "Escolha um elemento. Quando enfrenta uma criatura do elemento escolhido, dobra o bônus de dano da habilidade Rastrear o Paranormal. O nome desta habilidade varia de acordo com o elemento de criaturas escolhida. Você pode escolher este poder mais uma vez para escolher um segundo elemento. Pré-requisito: Trilha Caçador e NEX 10%.",
      status: "",
    },
    {
      name: "Oportunista",
      description:
        "Você recebe vantagem em todos os testes de ataque e mais um dado em rolagens de dano contra oponentes caídos, flanqueados ou indefesos.",
      status: "",
    },
  ],
  tracks: [
    {
      name: "Aniquilador",
      summary:
        "Você é treinado para abater alvos com eficiência e velocidade. Suas armas são suas melhores amigas e você cuida tão bem delas quanto de seus companheiros de equipe. Talvez até melhor.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "A Favorita",
          description:
            "Escolha uma arma para ser sua favorita, como katana ou fuzil de assalto. A categoria da arma escolhida é reduzida em I.",
        },
        {
          nex: 40,
          name: "Técnica Secreta",
          description:
            "A categoria da arma favorita passa a ser reduzida em II. Quando faz um ataque com ela, você pode gastar 2 PE para executar um dos efeitos abaixo como parte do ataque. Você pode adicionar mais efeitos gastando +2 PE por efeito adicional: - Amplo: O ataque pode atingir um alvo adicional em seu alcance e adjacente ao original (use o mesmo teste de ataque para ambos). - Destruidor: Aumenta o multiplicador de crítico da arma em +1.",
        },
        {
          nex: 65,
          name: "Técnica Sublime",
          description:
            "A categoria da arma favorita passa a ser reduzida em III. Você adiciona os seguintes efeitos à lista de sua Técnica Secreta: - Letal: Aumenta a margem de ameaça em +2. Você pode escolher este efeito duas vezes para aumentar a margem de ameaça em +5. - Perfurante: Ignora até 5 pontos de resistência a dano de qualquer tipo do alvo. Você pode escolher este efeito duas vezes para ignorar até 12 pontos de resistência a dano de qualquer tipo de alvo.",
        },
        {
          nex: 99,
          name: "Máquina de Matar",
          description:
            "A categoria da arma favorita passa a ser reduzida em IV, ela recebe +2 na margem de ameaça e seu dano aumenta em um dado do mesmo tipo.",
        },
      ],
    },
    {
      name: "Comandante de Campo",
      summary:
        "Sem um oficial uma batalha não passa de uma briga de bar. Você é treinado para coordenar e auxiliar seus companheiros em combate, tomando decisões rápidas e tirando melhor proveito da situação e do talento de seus aliados.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Inspirar Confiança",
          description:
            "Sua liderança inspira seus aliados. Você pode gastar uma reação e 2 PE para fazer um aliado em alcance curto rolar novamente um teste recém realizado.",
        },
        {
          nex: 40,
          name: "Estrategista",
          description:
            "Você pode direcionar aliados em alcance curto. Gaste uma ação padrão e 1 PE por aliado que quiser direcionar (limitado pelo seu Intelecto). No próximo turno dos aliados afetados, eles ganham uma ação de movimento adicional ou +5 em seus testes.",
        },
        {
          nex: 65,
          name: "Brecha na Guarda",
          description:
            "Uma vez por rodada, quando um aliado causar dano em um inimigo que esteja em seu alcance curto, você pode gastar uma reação e 2 PE para que você ou outro aliado em alcance curto faça um ataque adicional contra o mesmo inimigo. Além disso, o alcance de inspirar confiança e estrategista aumenta para médio.",
        },
        {
          nex: 99,
          name: "Oficial Comandante",
          description:
            "Você pode gastar uma ação padrão e 5 PE para que cada aliado que você possa ver em alcance médio receba uma ação padrão adicional no próximo turno dele.",
        },
      ],
    },
    {
      name: "Guerreiro",
      summary:
        "Você treinou sua musculatura e movimentos a ponto de transformar seu corpo em uma verdadeira arma. Com golpes corpo a corpo tão poderosos quanto uma bala, você encara os perigos de frente.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Técnica Letal",
          description:
            "Você recebe um aumento de +2 na margem de ameaça com todos os seus ataques corpo a corpo.",
        },
        {
          nex: 40,
          name: "Revidar",
          description:
            "Sempre que Reagir a um ataque, você pode gastar uma reação e 2 PE para fazer um ataque corpo a corpo no inimigo que o atacou.",
        },
        {
          nex: 65,
          name: "Força Opressora",
          description:
            "Quando acerta um ataque corpo a corpo, você pode gastar 1 PE para realizar uma manobra derrubar ou empurrar contra o alvo do ataque como ação livre. Se escolher empurrar, recebe um bônus de +5 para cada 10 pontos de dano que causou no alvo. Se escolher derrubar e vencer no teste oposto, você pode gastar 1 PE para fazer um ataque adicional contra o alvo caído.",
        },
        {
          nex: 99,
          name: "Potência Máxima",
          description:
            "Quando usa seu Ataque Especial com armas corpo a corpo, todos os bônus numéricos são dobrados. Por exemplo, se usar 5 PE para receber +5 no ataque e + 3 dados no dano, você recebe +10 no ataque e +6 dados no dano.",
        },
      ],
    },
    {
      name: "Operações Especiais",
      summary:
        "Você é um combatente eficaz. Suas ações são calculadas e otimizadas, sempre antevendo os movimentos inimigos e se posicionando da maneira mais inteligente no campo de batalha.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Iniciativa Aprimorada",
          description:
            "Você recebe +5 em Iniciativa e uma ação padrão adicional na primeira rodada( Não acumula com o poder da Origem Mercenário).",
        },
        {
          nex: 40,
          name: "Ataque Extra",
          description:
            "Uma vez por rodada, quando faz um ataque, você pode gastar 2 PE para fazer um ataque adicional.",
        },
        {
          nex: 65,
          name: "Surto de Adrenalina",
          description:
            "Uma vez por rodada, você pode gastar 5 PE para realizar uma rodada extra ( Ação padrão + Ação de movimento).",
        },
        {
          nex: 99,
          name: "Sempre Alerta",
          description: "Você recebe uma ação padrão adicional nas cenas de combate.",
        },
      ],
    },
    {
      name: "Tropa de Choque",
      summary:
        "Você é duro na queda. Treinou seu corpo para resistir a traumas físicos, tornando-o praticamente inquebrável, e por isso não teme se colocar entre seus aliados e o perigo.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Casca Grossa",
          description:
            "Você recebe +2 PV para cada 5% de NEX e, quando faz um bloqueio, soma seu Vigor na resistência a dano recebida.",
        },
        {
          nex: 40,
          name: "Cai Dentro",
          description:
            "Sempre que um oponente em alcance curto ataca um de seus aliados, você pode gastar uma reação e 1 PE para fazer com que esse oponente faça um teste de Vontade (DT Vig ). Se falhar, o oponente deve atacar você em vez de seu aliado. Este poder só funciona se você puder ser efetivamente atacado e estiver no alcance do ataque (por exemplo, adjacente a um oponente atacando em corpo a corpo ou dentro do alcance de uma arma de ataque à distância).",
        },
        {
          nex: 65,
          name: "Duro de Matar",
          description:
            "Ao sofrer dano não paranormal, você pode gastar uma reação e 2 PE para reduzir esse dano à metade. Em NEX 85%, você pode usar esta habilidade para reduzir dano paranormal.",
        },
        {
          nex: 99,
          name: "Inquebrável",
          description:
            "Enquanto estiver machucado, você recebe +5 na Defesa e resistência a dano 10. Enquanto estiver morrendo, em vez do normal, você não fica indefeso e ainda pode realizar ações. Você ainda segue as regras de morte normalmente.",
        },
      ],
    },
    {
      name: "Caçador",
      summary:
        "Em um mundo cheio de predadores sobrenaturais, você decidiu não ser mais uma presa. Valendo-se de relatos de segunda mão, notícias de jornais e relatórios de incidentes inexplicáveis, você reúne informações sobre como caçar as coisas que espreitam na escuridão.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Rastrear o Paranormal",
          description:
            "Você estudou criaturas paranormais o suficiente para saber como identificar seus sinais e seguir seus rastros. Você recebe treinamento em Sobrevivência ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, pode usar essa perícia no lugar de Ocultismo para identificar criaturas e no lugar de Investigação e Percepção para perceber e encontrar rastros, pistas e criaturas que tenham traços paranormais. Você pode gastar uma ação de movimento e 1 PE para analisar uma Criatura ou personagem em alcance curto. Até o fim da cena, você recebe +1d6 nas rolagens de dano contra essa criatura ou personagem. Em 40% esse dano aumenta para 1d8, em 65% para 1d10, e em 99% para 1d12.",
        },
        {
          nex: 40,
          name: "Estudar Fraquezas",
          description:
            "Você acredita que todo ser, mesmo aqueles do Outro Lado, tem uma fraqueza. E você vai encontrá-la… você precisa! Você pode gastar uma ação de interlúdio estudando as fraquezas de um ser específico, como uma criatura paranormal ou um membro de um culto. Para isso, você precisa de uma pista diretamente ligada ao ser, como uma parte do seu corpo ou de suas vestes, alguma cena que você presenciou ou até mesmo um relato.Ao fim dos estudos, você recebe uma informação útil sobre o ser. Isso pode ser uma característica relevante (“a criatura é do elemento Sangue”) ou uma informação sobre seus hábitos (“apesar de matar qualquer coisa, ela parece preferir idosos”). Além das informações, para cada pista você recebe +1 em margem de ameaça contra a criatura até o fim da missão. Cada pista fornece apenas uma informação e, a critério do mestre, informações diferentes podem exigir pistas específicas.",
        },
        {
          nex: 65,
          name: "Terreno Propício",
          description:
            "Você pode escolher entre um terreno urbano ou natural no início de cada missão, enquanto estiver no terreno escolhido você soma +5 em seus testes de Acrobacia, Atletismo, Furtividade, Percepção e Sobrevivência. Além disso, enquanto estiver nesse terreno você pode gastar 2 PE para somar novamente o valor da sua Agilidade na Defesa até o fim da cena.",
        },
        {
          nex: 99,
          name: "Estudar a Presa",
          description:
            "Você sabe que eles são mais fortes e que para derrotá-los precisará revelar todos os seus segredos. Quando usa Estudar Fraquezas contra uma criatura paranormal ou um cultista, você pode transformar o tipo desse ser em sua “presa”. Contra seres desse tipo, você recebe +2d20 em testes de perícia, +1 na margem de ameaça e no multiplicador de crítico e resistência a dano 5. Você só pode ter um tipo de ser como presa ao mesmo tempo.",
        },
      ],
    },
    {
      name: "Monstruoso",
      summary:
        "Muito se fala sobre os ocultistas escolherem o caminho de tornarem sua mente uma porta para o paranormal, na tentativa de usá- -lo contra ele mesmo, mas de vez em quando, um combatente é corajoso ou insano o bastante para fazer o mesmo com seu corpo. Você propositalmente desfigura e altera seu corpo para que as Entidades o invadam com maior intensidade; contudo, para sua infelicidade, os métodos para isso costumam ser brutais. Combatentes dessa trilha que chegam aos níveis mais altos de exposição inevitavelmente perdem o controle e se tornam inimigos da Ordem.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Ser Amaldiçoado",
          description:
            "Em suas veias corre uma maldição paranormal que aos poucos o está transformando em um monstro. Você se torna treinado em Ocultismo (se já for treinado, em vez disso recebe +2 nessa perícia). Escolha um elemento paranormal entre Sangue, Morte, Conhecimento ou Energia. Uma vez por dia, você precisa executar uma etapa ritualística desse elemento (por exemplo, beber sangue humano para Sangue, inalar cinzas de mortos para Morte, tatuar palavras que causam medo para Conhecimento ou receber choques de cabos elétricos para Energia). Se fizer isso, até o fim do dia você recebe os efeitos descritos a seguir, conforme o elemento escolhido. Caso contrário, você sofre de fome e sede nesse dia, Por fim, se adquirir afinidade com um elemento, deverá escolher aquele selecionado para esta habilidade: SANGUE: Suas presas ficam protuberantes e seus olhos se tornam vermelhos. Você recebe resistência a balístico e Sangue 5 e faro aprimorado, quando faz um ataque corpo a corpo bem-sucedido, soma seu Vigor na rolagem de dano, mas sofre desvantagem em Ciências e Intuição. MORTE: Você fica pálido e seu metabolismo se torna bem mais lento. Você recebe resistência a perfuração e Morte 5 e imunidade a efeitos de fadiga e soma sua presença em seu total de pontos de vida por NEX%, mas sofre desvantagem em Diplomacia e Enganação. CONHECIMENTO: Seus olhos são banhados em um dourado sobrenatural. Você recebe resistência a balístico e Conhecimento 5 e visão no escuro e soma seu Intelecto na Defesa, mas sofre desvantagem em Atletismo e Acrobacia. ENERGIA: Sua pele ganha cicatrizes de queimaduras elétricas com múltiplas cores. Você recebe resistência a corte, eletricidade, fogo e Energia 5 e soma sua Agilidade na RD recebida ao reagir a um ataque, mas sofre desvantagem em Investigação e Percepção.",
        },
        {
          nex: 40,
          name: "Ser Macabro",
          description:
            "Conforme sua humanidade é substituída pela Entidade, as mudanças em seu corpo e mente se intensificam. A resistência a dano que você recebe por executar a etapa ritualística de seu elemento aumenta para 10, enquanto a penalidade em perícias aumenta para –2d20. Por fim, quando executa sua etapa ritualística, você recebe os efeitos adicionais incluídos na descrição de seu elemento, a seguir: SANGUE:Você veste poucas roupas, expondo o máximo de sua pele sensível ao ambiente que puder. Seu corpo já está repleto de cicatrizes e feridas, muitas causadas por você mesmo para saborear a dor. Devorar qualquer coisa que não seja carne ou sangue não é capaz de conter sua fome. Você pode usar Força ou Vigor para calcular seus pontos de esforço (em vez de Presença). Além disso, pode gastar uma ação de movimento e 1 ou mais PE (limitado por sua Força) para recuperar 1d8 PV por PE gasto. MORTE: Roupas modernas e complexas não parecem fazer sentido pra você. Seus trajes são anacrônicos e simples, às vezes adornado de cristais, esqueletos de pequenas criaturas pendurados, pedras, raízes e plantas mortas. Você recebe vantagem em Intimidação e pode usar Vigor para calcular seus pontos de esforço (em vez de Presença). Além disso, ganha 1 turno adicional em morrendo ao invés do normal e não precisa mais comer ou beber para viver, mas ainda sofre da fome paranormal causada por essa trilha. CONHECIMENTO: Você está sempre vestindo joias de ouro puro ou roupas com ouro em suas linhas. Seu corpo está quase inteiramente coberto de palavras que evocam medo, como famosas últimas frases ou pedidos de socorro. Você já sabe que é superior a todos eles. Seu Intelecto aumenta em +1. Além disso, você pode usar Intelecto como atributo-chave para Enganação e para calcular seus pontos de esforço (em vez de Presença). ENERGIA: Você está sempre vestindo roupas complexas e modernas, com luzes brilhantes e dispositivos conectados a baterias e à sua pele para receber pequenos choques estimulantes. Você pode usar Agilidade como atributo-chave para calcular seus pontos de esforço (em vez de Presença). Além disso, quando acerta um ataque corpo a corpo, pode gastar 1 ou mais PE (limitado por sua Agilidade). Se fizer isso, seu ataque causa +1d6 pontos de dano de Energia para cada 1 PE gasto.",
        },
        {
          nex: 65,
          name: "Ser Assustador",
          description:
            "Como um parasita, você sente a Entidade andar por todo o seu corpo, fazendo de você uma morada. A resistência a dano que você recebe por executar a etapa ritualística de seu elemento aumenta para 15, mas você perde 1 ponto de atributo de acordo com sua afinidade ( Sangue-Intelecto, Energia-Vigor, Conhecimento-Força e Morte-Presença). Por fim, quando executa sua etapa ritualística, você recebe os seguintes efeitos adicionais associados ao seu elemento: SANGUE: Você dilacerou seus próprios órgãos sensitivos, como olhos, nariz e orelhas, para que possa sentir com total intensidade o sabor e a dor da sua existência. Arames farpados e lâminas enroladas em seu corpo permitem que você não pare de sentir. A esse ponto, a palavra “não” já parece ser um conceito inútil para suas decisões: você está disposto a aceitar tudo, provar de tudo, sofrer tudo. Você recebe o poder paranormal Anatomia Insana. Além disso, recebe uma arma natural que pode ser seus dentes, unhas ou até mesmo chifres (dano 1d8, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, você pode gastar 1 PE para fazer um ataque corpo a corpo extra com a arma natural. MORTE: O Lodo preto da Morte faz parte do seu consumo diário, ele se espalha pelo seu organismo apodrecendo seu sistema, mantendo-o vivo através da morte. Não é incomum você ser considerado um <acumulador de lixo: é difícil diferenciar um animal vivo de um galho morto, pois perante a Morte todas as coisas são iguais. No início de cada turno em que estiver morrendo, você pode fazer um teste de Vigor (DT 15). Se passar, encerra a condição morrendo e acorda com 1 PV. Além disso, sempre que faz um acerto crítico em combate ou reduz um inimigo a 0 PV, você recupera 3 PE. CONHECIMENTO: Você injeta e ingere ouro líquido esporadicamente e não há mais espaço para tatuagens. Ler, reler e escrever novos registros faz parte da sua rotina extremamente organizada e metódica. Você pode deixar de ser treinado em uma de suas perícias para receber um número de dados de bônus igual ao seu Intelecto. Até o fim da cena, sempre que fizer um teste, você pode gastar um desses dados de bônus para receber +5 nesse teste. Você recupera todas as perícias treinadas perdidas dessa forma ao final de seu próximo interlúdio. Além disso, você recebe o poder paranormal Expansão de Conhecimento. ENERGIA: A intensidade dos choques aumenta, além de ter conectado em suas veias pequenos tubos para gotejamento de ácido. Respirar através de uma máscara de gás para inalar alucinógenos a todo momento deixa tudo mais divertido, colorido e caótico. Sua resistência a dano passa a se aplicar também a dano químico. Além disso, você pode extrair energia de fontes elétricas; para isso, deve gastar uma ação de movimento e tocar uma fonte de eletricidade. Você recupera uma quantidade de PE conforme o tipo de fonte: 1d4 PE para um dispositivo portátil, como um tablet ou celular, 2d4 PE para um dispositivo grande, como uma moto ou um carro elétrico, e 4d4 para uma fonte do tamanho de uma casa. Usar este efeito descarrega completamente a fonte e sobrecarrega seus circuitos, que se tornam incapazes de transmitir energia.",
        },
        {
          nex: 99,
          name: "Ser Aterrorizante",
          description:
            "Você foi transformado no habitat perfeito para a entidade que reside no interior de seu corpo e mente. Os efeitos por executar sua etapa ritualística se tornam permanentes (mas você ainda precisa executá-la para evitar sentir fome e sede) e você passa a ser considerado uma criatura paranormal para efeitos de habilidades e itens. Além disso, a resistência a dano que você recebe por essa trilha aumenta para 20 e você recebe os seguintes efeitos adicionais associados ao seu elemento: SANGUE: Você se move como uma criatura bestial; não existe sensibilidade ou empatia. Apenas o instinto e a necessidade de consumir mais. Se o resultado é devorar, essa é a decisão correta. Pensamentos são esporádicos e raros, como pequenos sustos de humanidade que são engolidos pelo fluxo que banha o Outro Lado. Seu Intelecto diminui em –1 e sua Força aumenta em +1. Sempre que causa dano com sua arma natural em um ser, você recupera 5 PV (esse ganho também é multiplicado em um acerto crítico). Além disso, você aprende o ritual Forma Monstruosa. Entretanto, seu desejo de assumir essa forma pode sobrepujar sua própria vontade; sempre que sofre dano, você deve fazer um teste de Vontade (DT 10 + o dano sofrido). Se falhar e não estiver sob efeito de Forma Monstruosa, sua próxima ação padrão deve ser conjurar esse ritual (se não puder, você perde a ação). MORTE: Você está morto, mas ainda é forçado a existir. Sua aparência é a de um cadáver apodrecido, todos os seus órgãos foram consumidos pela Morte e, por dedicar sua existência inteira à entidade, você se tornou imortal. Preso na eternidade de cada segundo, você ainda é arrastado pela Realidade pela percepção alheia, pois mesmo que sua mente tenha se tornado o próprio tempo, todas as coisas precisam de um fim. Sua Presença diminui em –1 e seu Vigor aumenta em +1. Você recebe imunidade a dano de Morte e se torna imortal (se morrer, você volta à vida no dia seguinte, sendo “restaurado” pelo Lodo). Entretanto, se for reduzido a 0 PV por dano de fogo ou Energia, seu Lodo é destruído e você não retorna à vida. Por fim, você aprende o ritual Fim Inevitável. CONHECIMENTO: Sua boca desapareceu após você costurá-la com fios dourados, pois ninguém é digno do seu ensinamento. Seus olhos aumentaram e ficaram mais profundos, com escleras negras. Todos os seus membros se alongaram e ficaram mais finos. Suas tatuagens e textos se converteram em sigilos do Outro Lado. A verdade que você deve esquecer está atrás de uma porta dourada, e você consegue enxergá-la, mas sabe que ao abri-la, irá perder tudo. Sua Força diminui em –1 e seu Intelecto aumenta em +1. Além disso, você recebe Percepção às Cegas e aprende um ritual de Conhecimento de 4º círculo a sua escolha. Entretanto, sempre que conjura esse ritual, você perde a memória de tudo que vivenciou desde o início da cena. ENERGIA: Tudo faz parte de você e você é tudo. Você se tornou uma metamorfose ambulante, assumindo uma forma plasmática que não pode ser descrita nem como líquida, sólida ou gasosa. Seu corpo flutua alguns centímetros acima do chão e não é mais possível segurar objetos, afinal tudo que você toca também se torna parte de você enquanto está em contato. Seus traços físicos mudam constantemente e você não pode ser mais descrito com apenas uma aparência definitiva. Decisões lógicas não fazem mais parte da sua vida, o Caos é inevitável. Sua Força diminui em –1 e sua Agilidade aumenta em +1. Você possui o descritor Incorpóreo. Por fim, você aprende o ritual Deflagração de Energia. Entretanto, você não pode mais se beneficiar de itens vestidos e, por não ter corpo físico, só consegue manipular objetos com sua mente.",
        },
      ],
    },
    {
      name: "Duelista",
      summary:
        "Você dedicou sua vida a arte de lutar, se aperfeiçoando para o combate, aprendendo a polir seus movimentos e explorar a defesa dos seus oponentes.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "En Garde",
          description:
            "Quando em um combate corpo a corpo com um inimigo e sem nenhum aliado adjacente você entra em um duelo , se focando exclusivamente nos movimentos do seu alvo ganhando + 2 em testes de ataque e +2 de defesa contra ele. Além disso ganha a reação especial Aparar permitindo realizar um teste de luta contra o do alvo para tentar desviar o ataque dele, tendo que tirar 5 a mais que o ataque do alvo para desviar o ataque completamente.",
        },
        {
          nex: 40,
          name: "Quebrar Defesa",
          description:
            "Você pode gastar 1 ação de movimento e 2 PE para achar uma brecha na defesa do alvo, até sua próxima rodada sua margem de ameaça contra esse alvo é reduzida em em 1 e caso acerta um critico usando uma arma com o modificador ágil enquanto o alvo está afetado por essa habilidade seu ataque ganha + 1 dado de dano. Além disso o bônus de En Garde aumenta de +2 para +5.",
        },
        {
          nex: 65,
          name: "Esgrima gloriosa",
          description:
            "Uma vez por turno ao acertar um critico, você pode realizar outro ataque corpo a corpo adicional contra o mesmo alvo. Em NEX 85% caso acerte o ataque adicional pode realizar um terceiro.",
        },
        {
          nex: 99,
          name: "Verdadeira Arte",
          description:
            "Seu multiplicador de critico aumente em +1 quando empunhar uma arma com o modificador ágil e o bônus de En garde aumenta para +10.",
        },
      ],
    },
    {
      name: "Paramilitar",
      summary:
        "Seja por ter feito parte de uma unidade militar ou por ter uma grande paixão por armas de fogo ou até mesmo pela eficiência delas, em algum momento você se tornou hábil com elas em combate.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Disparos Precisos",
          description:
            "Ao empunhar uma arma de fogo em alcance curto contra um inimigo, você aumente a margem de ameaça de suas armas em +2 e se torna capaz de realizar investidas com armas de fogo.",
        },
        {
          nex: 40,
          name: "Reflexos de Guerrilha",
          description:
            "Sempre que um alvo entrar ou sair de seu alcance curto ou quando um aliado adjacente a você for atacado, você pode gastar 2 PE e uma reação para dar um tiro contra este inimigo.",
        },
        {
          nex: 65,
          name: "Rápido no Gatilho",
          description:
            "Você pode realizar um ataque adicional por turno, contanto que seja com outra arma que você carregue, seja ela corpo a corpo ou a distância.",
        },
        {
          nex: 99,
          name: "Mestre de Armas",
          description:
            "Ao utilizar o ataque especial com armas de fogo, os valores dos seus bônus são dobrados. Além disso , armas de fogo e suas munições tem sua categoria reduzida em 1 para você.",
        },
      ],
    },
    {
      name: "Pugilista",
      summary:
        "Contrariando toda lógica possível da Ordem, você se aprimorou ao máximo e utiliza de todo o seu potencial para deter os males vindos do Paranormal, como? Com seus próprios punhos e força de vontade!",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Combatente Marcial",
          description:
            "Você recebe o poder geral Artista Marcial, porém ao invés do normal, em 25% este dano aumenta para 1d8, em 40% para 1d10 e em 65% para 2d6.",
        },
        {
          nex: 40,
          name: "Persistência",
          description:
            "Se acertar um golpe em um alvo, você pode gastar +2 PE para realizar mais um ataque desarmado ou com soqueira extra no mesmo alvo (gastando 2 PE no segundo golpe, 4 PE no terceiro, 6 PE no quarto e assim em diante), até errar um ataque, decidir parar, atingir seu limite de PE ou esgotar seus PE.",
        },
        {
          nex: 65,
          name: "Técnica Marcial",
          description:
            "Ao usar a ação agredir, você pode gastar 2 PE para usar um dos 3 golpes abaixo: Desnortear: Você dá um golpe inesperado, acertando a cabeça de seu inimigo, o que o deixa desnorteado ficando desprevenido por uma rodada. Rasteira: Você faz uma rasteira, o que deixa o inimigo caído e incapaz de executar reações por 1 turno. Golpe de Impacto: Você dá um golpe com toda a sua força em uma direção, empurrando o alvo em 6 metros. Ao utilizar Técnica Marcial o alvo deve realizar um teste de Fortitude para Golpe de Impacto e Desnortear ou teste de Reflexo para Rasteira. O DT é igual a sua luta + sua For/Agi, o que você usar para atacar. Para cada 10 de dano causado pelo ataque o DT aumente em +2.",
        },
        {
          nex: 99,
          name: "Mestre Marcial",
          description:
            "Seus ataques desarmados tem a margem de ameaça aumentada em +2 e você recebe 2 novos golpes que gastam 3 PE, os golpes são: Golpe Esmagador: Você acerta o ponto vital do alvo com um golpe preciso e avassalador, deixando o alvo Atordoado. Golpe Penetrante: Você atravessa a defesa do alvo com um golpe penetrante e preciso, ignorando 10 pontos da resistência a dano e causando + 2d6 de dano extra. Ambos podem ser evitados por um teste bem sucedido de Fortitude do alvo.",
        },
      ],
    },
    {
      name: "Agente Secreto",
      summary:
        "Às vezes, um governo precisa lidar com um problema de forma discreta — por precisar operar fora de sua jurisdição, para não assustar a população ou por vários outros motivos. Quando esse é o caso, usam-se agentes secretos, indivíduos treinados para trabalhar sozinhos ou em pequenos grupos, que contam apenas com suas próprias habilidades, determinação e sorrisos carismáticos. Você se tornou um desses agentes e, por suas capacidades, foi escolhido para a missão mais confidencial de todas — trabalhar com a Ordo Realitas para proteger a humanidade contra o Outro Lado.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Carteirada",
          description:
            "Escolha uma perícia entre Diplomacia ou Enganação. Você recebe treinamento na perícia escolhida ou, se já for treinado, recebe +2 nela. Como parte do esforço conjunto da sua agência e da Ordem, no início de cada missão você recebe documentos que lhe fornecem privilégios jurídicos especiais. Esses documentos podem incluir a sua identidade verdadeira ou não, e podem ser individuais ou incluir os demais membros da sua equipe (conforme apropriado à missão). Os benefícios específicos desses documentos ficam a critério do mestre, mas em geral incluem acesso a locais restritos ou proibidos, permissão para portar armas de fogo e autoridade para assumir a jurisdição de investigações da polícia. Pessoas comuns não conseguem perceber que seus documentos são falsos, mas membros de agências de segurança ou indivíduos veteranos em Crime podem desconfiar de sua veracidade. Os documentos contam como itens operacionais que não ocupam espaço — mas cuidado para não perdê- los em locais onde novos não podem ser fornecidos!",
        },
        {
          nex: 40,
          name: "O Sorriso",
          description:
            "Em seu trabalho como agente, você aprendeu que se manter contido com um sorriso “sincero” e palavras gentis são ferramentas muito eficientes em uma investigação. Você recebe +3 em Diplomacia e Enganação e, quando falha em um teste de uma dessas perícias, pode gastar 2 PE para repetir a rolagem (apenas uma vez por teste), mas deve aceitar o novo resultado, mesmo que seja pior que o primeiro. Por fim, uma vez por cena, você pode fazer um teste de Diplomacia para acalmar a si mesmo saindo sozinho de qualquer condição mental (incluindo enlouquecendo).",
        },
        {
          nex: 65,
          name: "Método Investigativo",
          description:
            "Acostumado a vasculhar locais em segredo, você aprendeu a ser rápido ou “controlar a situação” antes que coisas ruins aconteçam. A urgência de qualquer cena de investigação em que você esteja presente aumenta em 1 rodada. Além disso, quando o mestre faz uma rolagem na tabela de eventos de investigação, você pode gastar 2 PE para transformar o resultado em “sem evento”. Você pode usar este efeito mais de uma vez na mesma cena, mas a cada uso adicional seu custo aumenta em +2 PE.",
        },
        {
          nex: 99,
          name: "Multifacetado",
          description:
            "Viver sob vários disfarces tem sido útil, mas você faz isso há tanto tempo que talvez nem se lembre mais quem é de verdade. Essas habilidades que surgem quando você precisa foram aprendidas em disfarces anteriores, ou são apenas sua mente buscando uma saída? Uma vez por cena, você pode gastar 5 pontos de Sanidade para receber todas as habilidades de até NEX 65% de uma trilha de combatente ou especialista à sua escolha (você deve cumprir quaisquer pré- requisitos específicos da trilha). Você pode usar essas habilidades até o fim da cena, mas não pode escolher a mesma trilha mais de uma vez na mesma missão. Os pontos de Sanidade gastos para ativar essa habilidade só podem ser recuperados ao fim da missão.",
        },
      ],
    },
  ],
};
const especialista: ClassCatalog = {
  name: "Especialista",
  abilities: progression("Especialista", "5 + Intelecto", [
    ...[
      {
        nex: 5,
        name: "Eclético",
        description:
          "Quando faz um teste de uma perícia, você pode gastar 2 PE para receber os benefícios de ser treinado nesta perícia.",
        status: "",
      },
      {
        nex: 5,
        name: "Perito",
        description:
          "Escolha duas perícias nas quais você é treinado (exceto Luta e Pontaria), você pode escolher uma terceira perícia em NEX 35% e uma quarta em NEX 70%. Quando faz um teste de uma dessas perícias, você pode gastar 2 PE para somar +1d6 no resultado do teste. Conforme avança de NEX, você pode gastar +1 PE para aumentar o dado de bônus (veja a Tabela 1.4). Por exemplo, em NEX 55%, pode gastar 4 PE para receber +1d10 no teste",
        status: "rework",
      },
    ],
    {
      nex: 40,
      name: "Engenhosidade",
      description:
        "No Eclético, +2 PE para os benefícios de veterano; em NEX 75%, +4 PE para os de expert (livro básico).",
    },
  ]),
  powers: [
    {
      name: "Balística Avançada",
      description:
        "Você recebe vantagem em testes de pontaria com armas de fogo e adiciona sua agilidade nas rolagens de dano com essas armas.",
      status: "",
    },
    {
      name: "Conhecimento Aplicado",
      description:
        "Quando faz um teste de perícia (exceto Luta e Pontaria), você pode gastar 2 PE para mudar o atributo-base da perícia para Int. Pré-requisito: Int 2.",
      status: "",
    },
    {
      name: "Hacker",
      description:
        "Você recebe +5 em testes de Tecnologia para invadir sistemas e diminui o tempo necessário para hackear qualquer sistema ou adquirir informações e dados online para uma ação completa. Pré-requisito: treinado em Tecnologia.",
      status: "",
    },
    {
      name: "Mãos Rápidas",
      description:
        "Ao fazer um teste de Crime, você pode pagar 1 PE para fazê-lo como uma ação livre. Pré-requisitos: Agi 3, treinado em Crime.",
      status: "",
    },
    {
      name: "Mochila de Utilidades",
      description:
        "Um tipo de item a sua escolha (exceto armas) conta como uma categoria abaixo e ocupa 1 espaço a menos.",
      status: "",
    },
    {
      name: "Movimento Tático",
      description:
        "Você pode gastar 1 PE para ignorar a penalidade em deslocamento por terreno difícil e por escalar até o final do turno, além disso pode se levantar caso derrubado como ação livre. Pré-requisito: treinado em Atletismo ou Acrobacia.",
      status: "",
    },
    {
      name: "Na Trilha Certa",
      description:
        "Sempre que tiver sucesso em um teste para procurar pistas, você pode gastar 1 PE para receber +1d20 no próximo teste. Os custos e os bônus são cumulativos (se passar num segundo teste, pode pagar 2 PE para receber um total de +2d20 no próximo teste, e assim por diante).",
      status: "",
    },
    {
      name: "Nerd",
      description:
        "Você é um repositório de conhecimento útil (e inútil). Uma vez por cena, pode gastar 2 PE para fazer um teste de Atualidades (DT 20). Se passar, recebe uma informação útil para essa cena (se for uma investigação, uma dica para uma pista; se for um combate, uma fraqueza de um inimigo, e assim por diante). A fonte da informação pode ser desde um livro antigo que você leu na biblioteca até um episódio de sua série de ficção favorita.",
      status: "",
    },
    {
      name: "Ninja Urbano",
      description:
        "Você recebe vantagem com armas de ataque corpo a corpo e +3 em rolagens de dano com essas armas.",
      status: "",
    },
    {
      name: "Pensamento Ágil",
      description:
        "Uma vez por rodada, durante uma cena de investigação, você pode gastar 2 PE para fazer uma ação de procurar pistas adicionais.",
      status: "",
    },
    {
      name: "Perito em Explosivos",
      description:
        "Você soma seu Intelecto ou Agilidade na DT para resistir aos seus explosivos e pode excluir dos efeitos da explosão um número de alvos igual ao seu valor de Int ou Agi.",
      status: "rework",
    },
    {
      name: "Primeira Impressão",
      description:
        "Você recebe +2d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição que fizer em uma cena, além disso todos os npcs serão mais agradáveis com você durante tal cena.",
      status: "",
    },
    {
      name: "Presença inspiradora",
      description:
        "Sua presença inspira seus aliados, aumentando o bônus em todos os testes de seus aliados pelo valor de sua presença. Pré-requisitos: Pre 3, NEX 45%.",
      status: "",
    },
    {
      name: "Inspiração",
      description:
        "Durante cada sessão você pode receber 1 ponto de inspiração por algo que ocorreu decidido pelo mestre, esses pontos podem ser guardados até o limite da sua presença. Ao utilizá-los em um teste o teste conta como um sucesso garantido.",
      status: "",
    },
    {
      name: "Investigador paranormal",
      description:
        "Você é um bom conhecedor do elementos do outro lado, recebe +5 em testes de investigação ou ocultismo quando for uma investigação relacionada ao outro lado.",
      status: "",
    },
    {
      name: "Racionalizar",
      description:
        "Após enfrentar um mesmo tipo de criatura 3 vezes, mesmo que você não tenha o NEX mínimo para ser imune à Presença Perturbadora dela, você reduz o dano Mental à metade e se passar nesse mesmo teste reduz o dano à zero.",
      status: "",
    },
    {
      name: "Pronto pra Tudo",
      description:
        "Escolha um Item Operacional, ele tem a categoria reduzida em I, caso seja de categoria 0, ele consome um espaço a menos.",
      status: "",
    },
    {
      name: "Profissão da Vida",
      description:
        "Você, uma vez por cena, pode gastar +1 PE para dobrar o efeito de seu poder de origem. Por exemplo, um Acadêmico pode gastar 3 PE para receber +10 em um teste baseado em Intelecto. Assim como um Desgarrado com NEX 25% recebe +5 PVs extras até o final da cena ou perdê-los.",
      status: "",
    },
    {
      name: "Bombardeiro",
      description:
        "Quando uma granada que causa dano, você aumenta a área de efeito dela para raio de 9m e o passo de cada dado de dano aumenta em 1, caso cause 6d6, causará 6d8, cada 1d6 se tornará 1d8. Requer Perito em Explosivos.",
      status: "",
    },
    {
      name: "Cabeça Dura",
      description:
        "Você usa de sua inteligência para facilitar sua vida no campo de batalha. Você substitui agilidade na sua defesa por intelecto e ganha seu intelecto em RD de danos ao reagir a um ataque. Requer Int 3.",
      status: "rework",
    },
    {
      name: "Colcha de Retalhos",
      description:
        "Você junta suas migalhas para se reconstruir perante a batalha. Quando chega a 0 de PE, recupera 1d8 PE 1 vez por cena.",
      status: "",
    },
    {
      name: "Doutor",
      description:
        "Você é extremamente estudado e letrado nos conhecimentos mundanos, você pode gastar 1 PE para rolar qualquer teste de Atualidades ou Ciências recém realizado novamente.",
      status: "",
    },
    {
      name: "Foco em Perícia",
      description:
        "Você recebe +1d e +2 em testes de uma perícia, este bônus não funciona para testes de ataque. Você pode pegar este poder múltiplas vezes, para perícias diferentes. Requer Veterano na perícia escolhida.",
      status: "",
    },
    {
      name: "Perito Medicinal",
      description:
        "Adiciona + 2 dados do mesmo tipo para suas curas, a todas as curas que fizer. Requer Paramédico e NEX 40%.",
      status: "",
    },
    {
      name: "Lendas e Histórias",
      description:
        "Você possui um acervo mental de relatos, canções e folclore, sendo um arquivo vivo de assuntos gerais. Além de outros benefícios a critério do mestre, você pode gastar 2 PE para rolar um teste recém realizado de Ciência, Ocultismo, Atualidades ou Religião para informação, identificar criaturas ou identificar itens. Pré-requisito: Int 2.",
      status: "",
    },
    {
      name: "Mestre do improviso",
      description:
        "Não existe nada que você não consiga fazer, ou que pelo menos não possa tentar. Você pode fazer testes de perícias somente treinadas, mesmo não sendo treinado nelas. Além disto, uma vez por cena, pode utilizar eclético sem gastar PE.",
      status: "",
    },
    {
      name: "Ler sinais",
      description:
        "Você consegue ler os padrões das pessoas, sabendo quando estão mentindo, por isso recebe +5 em Intuição e ao ser bem-sucedido em um teste de intuição contra um alvo, você recebe +5 em testes de percepção e de interrogar contra ele.",
      status: "",
    },
    {
      name: "Motivação violenta",
      description:
        "Ao utilizar sua presença inspiradora, todos seus aliados recebem o bônus da habilidade também no dano de suas armas, causando 1 dado a mais de dano em seus ataques. Pré-requisitos: Presença inspiradora.",
      status: "",
    },
    {
      name: "Vai, tenta de novo",
      description:
        "Quando um inimigo erra um ataque contra você, você recebe 2 PE temporário, estes PE são cumulativos e desaparecem no fim da cena. Pré-requisitos: Agi 3 e Veterano em Reflexos.",
      status: "",
    },
    {
      name: "Esquiva estratégica",
      description:
        "Ao usar a reação esquivar você pode gastar 2 PE para receber 3 RD por ponto de AGI. Pré-requisitos: AGI 3 e 45% NEX.",
      status: "",
    },
    {
      name: "Mira focada",
      description:
        "Caso acerte um alvo com uma arma de fogo enquanto mira, você pode gastar 2 PE para adicionar +5 no seu próximo teste de pontaria contra este mesmo alvo. Pré- requisitos: Trilha atirador de elite e 45% NEX.",
      status: "",
    },
    {
      name: "Epifania",
      description:
        "Você analisa o ambiente ao seu redor gastando 2 PE, conseguindo ganhar uma dica singela do mestre para algo que possa dar uma vantagem em batalha ou investigação.",
      status: "",
    },
    {
      name: "Tratamento seguro",
      description:
        "Quando estiver salvando um aliado da condição morrendo, você e o aliado ganham +5 de defesa. Pré-requisitos: Paramédico e 45% NEX.",
      status: "",
    },
    {
      name: "Verdadeira arte",
      description:
        "Você recebe +5 em artes e se torna capaz de usar artes em testes interpessoais ao invés de diplomacia ou enganação.",
      status: "",
    },
    {
      name: "Mente calejada",
      description:
        "Você já viu demais do outro lado, sua mente já consegue lidar com ele melhor do que antes. Você ganha +5 RD mental. Pré-requisitos: 45% NEX.",
      status: "",
    },
    { name: "Perícia", description: "Você se torna perito em + 3 perícias.", status: "" },
    {
      name: "Trapaça",
      description:
        "Você tem que viver, tem muito para fazer ainda, você não vai morrer. Caso você esteja morrendo pode gastar 3 PE e fazer um teste de enganação contra a percepção do alvo, você engana o mesmo que acredita que você está morto e lhe ignora até que você seja levantado ou de fato morra.",
      status: "",
    },
    {
      name: "Mecânico",
      description:
        "Ao realizar a ação manutenção em um interlúdio, o item consertado tem sua RD e PV dobrados. Além disso, pode usar esta ação para adicionar ou alterar uma modificação em um acessório, gastando 4 PE. Pré-requisitos: Trilha Técnico.",
      status: "",
    },
    {
      name: "Resoluto",
      description:
        "Ao curar alguém do estado de enlouquecendo, o aliado recupera +1d10 SAN e fica com resistência mental 10 até o fim da cena(este poder só pode acontecer uma vez por cena para cada aliado). Pré-requisito: PRE 3, treinado em diplomacia.",
      status: "",
    },
    {
      name: "Dedicação",
      description:
        "Em cenas de investigação, o seu limite de PE aumenta em +3.Pré-requisito: INT 3.",
      status: "",
    },
    {
      name: "Remoer Memórias",
      description:
        "Sua mente está constantemente revivendo memórias do passado, sejam elas boas ou ruins. Uma vez por cena, quando faz um teste de perícia baseada em Intelecto ou Presença, você pode gastar 2 PE para substituir esse teste por um teste de Intelecto com DT 15. Pré-requisito: Int 1.",
      status: "",
    },
    {
      name: "Acolher o Terror",
      description:
        "Você já sofreu tanto medo que às vezes aceitar o terror é como voltar para casa. Você pode se entregar para o medo uma vez adicional por missão.",
      status: "",
    },
    {
      name: "Contatos Oportunos",
      description:
        "Ao longo de sua vida, você fez amizades úteis com pessoas de vários tipos em muitos lugares. Você pode usar uma ação de interlúdio para acionar seus contatos locais. Você recebe um aliado de um tipo à sua escolha (veja OPRPG, p. 170), que lhe acompanha até o fim da missão ou até ser dispensado ou ganhar um bônus de acordo com o contato que você chamar( Fica a cargo do Jogador e do Mestre). Você só pode ter um desses aliados ou bônus por vez, e o mestre tem a palavra final sobre a disponibilidade de cada aliado. Pré-requisito: treinado em Crime.",
      status: "rework",
    },
    {
      name: "Disfarce Sutil",
      description:
        "Você sabe como se disfarçar rapidamente, usando pequenos detalhes para alterar sua aparência. Quando faz um disfarce em si mesmo usando Enganação, você pode gastar 1 PE para se disfarçar como uma ação completa e sem necessidade de um kit de disfarces (se usar um kit, recebe +5 no teste). Pré-requisitos: PRE 2, treinado em Enganação.",
      status: "",
    },
    {
      name: "Esconderijo Desesperado",
      description:
        "Você já esteve diante de coisas que não podem ser derrotadas e aprendeu da forma mais trágica que às vezes se esconder é a única chance de vitória. Você não sofre desvantagem em testes de Furtividade por se mover ao seu deslocamento normal. Além disso, em cenas de furtividade, sempre que passa em um teste para esconder-se, sua visibilidade diminui em –2 (em vez de apenas –1).",
      status: "",
    },
    {
      name: "Especialista Diletante",
      description:
        "A vida lhe ensinou que todo tipo de conhecimento pode ser útil. Você aprende um poder que não pertença à sua classe (exceto poderes de trilha ou paranormais), à sua escolha, cujos pré-requisitos possa cumprir. Pré-requisito: NEX 30%.",
      status: "",
    },
    {
      name: "Flashback",
      description:
        "Um novo trauma recente desbloqueia um conhecimento adormecido. Talvez fosse uma memória enterrada fundo em sua mente, ou uma habilidade desenvolvida por seu cérebro como um mecanismo de defesa. Escolha uma origem que não seja a sua. Você recebe o poder dessa origem.",
      status: "",
    },
    {
      name: "Leitura Fria",
      description:
        "Você estudou técnicas de “leitura fria”, a capacidade de analisar e compreender uma pessoa através de suas mais sutis reações. Uma vez em cada interlúdio ou cena de interpretação, se passar alguns minutos interagindo com uma pessoa, ou mesmo observando-a no mesmo ambiente, você pode fazer três perguntas pessoais sobre ela, tais como “Qual seu filme favorito?”, “Qual sua profissão?” “Tem algum animal de estimação?”. O mestre pode responder com a verdade ou se negar a responder, mas, para cada pergunta não respondida, você recebe +2 em testes de intuição, diplomacia, enganação e percepção que dura até o fim da missão. Esse poder só pode ser usado uma vez em cada pessoa por missão, e apenas em NPCs. Pré-requisito: treinado em Intuição.",
      status: "rework",
    },
    {
      name: "Mãos Firmes",
      description:
        "Quando há um caçador à espreita, derrubar sequer uma agulha pode ser o suficiente para revelar sua localização. E você não quer que isso aconteça. Quando faz um teste de Furtividade para esconder-se ou para executar uma ação discreta que envolva manipular um objeto (como em uma cena de furtividade), você pode gastar 2 PE para receber +5 nesse teste. Pré-requisito: treinado em Furtividade.",
      status: "rework",
    },
    {
      name: "Resistir à Pressão",
      description:
        "A ansiedade de correr contra o relógio o deixa mais eficiente. Uma vez por cena de investigação, você pode gastar 3 PE para coordenar os esforços de seus companheiros. A urgência da investigação aumenta em 1 rodada, e durante esta rodada adicional todos os personagens (incluindo você) recebem +3 em testes de perícia. Pré- requisito: treinado em Investigação.",
      status: "rework",
    },
    {
      name: "Mestre das Armadilhas",
      description:
        "Pode gastar 2 PE para montar armadilhas com uma ação de movimento, além disso kits de montagem de armadilha tem seu espaço reduzido em 1 .",
      status: "",
    },
    {
      name: "Emboscada",
      description:
        "Você pode gastar 2 PE para realizar uma ação padrão adicional em seu turno. Você só pode usar este poder na primeira rodada de um combate após pegar o alvo desprevenido. Pré-requisito: treinado em Furtividade, NEX 30%.",
      status: "",
    },
    {
      name: "Companhia Animal",
      description:
        "Você tem um animal junto a você. Você recebe vantagem e +5 em testes de Adestramento com esse animal. Pré-requisito: Treinado em Adestramento.",
      status: "",
    },
    {
      name: "Medicina de Emergência",
      description:
        "Você pode gastar uma Ação Padrão e 2 PE para improvisar suprimentos médicos de acordo com o cenário podendo achar bandagens ou ervas que curam ou desintoxicam em você ou num aliado adjacente. curando 1d4 PVs para cada item conseguido dessa forma ou removendo uma condição (Exceto morrendo, enlouquecendo e de Medo) que esteja afetando o alvo . Pré-requisito: Treinado em Medicina ou Sobrevivência, NEX 30%.",
      status: "",
    },
    {
      name: "Olho de Águia",
      description:
        "Você ganha vantagem em testes de Percepção que dependam da visão e consegue atacar até um passo a mais do alcance permitido por sua arma a distância sem penalidades.",
      status: "",
    },
    {
      name: "Seguir Rastros",
      description:
        "Você ganha vantagem em testes de Sobrevivência. Além disso, passa a poder utilizar Sobrevivência ao invés de percepção.",
      status: "",
    },
    {
      name: "Preciso",
      description:
        "Quando usa uma arma leve ou ágil, você passar a usar seu Intelecto nos testes de ataque e nas rolagens de dano. Pré-requisito: Int 2.",
      status: "",
    },
    {
      name: "Armas Criativas",
      description:
        "Você não sofre mais penalidades ao utilizar uma arma improvisada. Além disso, ela desfere mais um dado do mesmo tipo de dano.",
      status: "",
    },
    {
      name: "Furtivo e Letal",
      description:
        "Ataques furtivos causados em alcance médio do alvo causam d8 ao invés de d6. Pré-requisito: Trilha Atirador de Elite e Habilidade Ataque Furtivo.",
      status: "",
    },
    {
      name: "Bater e Reposicionar",
      description:
        "Ao atacar um alvo que esteja flanqueando ou atacar um alvo que esteja desprevenido, o usuário pode gastar 2 PE, inibindo o alvo de esquivar ou contra-atacar. Pré-requisito: Trilha Infiltrador e NEX 30%.",
      status: "",
    },
    {
      name: "Carteirada Acadêmica",
      description:
        "Ninguém deveria poder barrar uma pessoa devidamente instruída, e você quer garantir que nunca passará por isso. Você pode utilizar qualquer “carteirada” acadêmica que possua (diplomas, premiações, honrarias, etc.) para conseguir acesso a locais restritos ou convencer qualquer um de sua credibilidade como, por exemplo, em um teste de persuadir usando Diplomacia ou mentindo usando Enganação. Gaste 2 PE e argumente com sua carteirada ao fazer o teste com algum dos objetivos citados. Se fizer isso, recebe +5 no teste. Pré-requisitos: Origem correspondente.",
      status: "",
    },
  ],
  tracks: [
    {
      name: "Atirador de Elite",
      summary:
        "Um tiro, uma morte. Ao contrário dos combatentes, você é perito em neutralizar ameaças de longe, terminando uma briga antes mesmo que ela comece. Você trata sua arma como uma ferramenta de precisão, sendo capaz de executar façanhas incríveis.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Mira de Elite",
          description:
            "Você pode gastar 2 PE para mirar como ação livre, ganhando + 1 dado de dano ao mirar e soma seu Int ou Agi em rolagens de dano com essas armas.",
        },
        {
          nex: 40,
          name: "Disparo Letal",
          description:
            "Quando faz a ação mirar você pode gastar 1 PE para aumentar em +2 a margem de ameaça do próximo ataque que fizer até o final de seu próximo turno. Além disso, você pode fazer a ação mirar com uma ação livre em vez de uma ação de movimento sem gastar PE.",
        },
        {
          nex: 65,
          name: "Disparo Impactante",
          description:
            "Você pode gastar 2 PE para fazer as manobras derrubar, desarmar, empurrar e quebrar usando um ataque a distância.",
        },
        {
          nex: 99,
          name: "Atirar para Matar",
          description:
            "Quando faz um acerto crítico com uma arma de fogo, você causa dano máximo, sem precisar rolar dados.",
        },
      ],
    },
    {
      name: "Infiltrador",
      summary:
        "Você é um perito em infiltração e sabe neutralizar alvos desprevenidos sem causar alarde. Combinando talento acrobático, destreza manual e conhecimento técnico você é capaz de superar qualquer barreira de defesa, mesmo quando a missão parece impossível.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Ataque Furtivo",
          description:
            "Você sabe atingir os pontos vitais de um inimigo distraído. Uma vez por rodada, quando atinge um alvo desprevenido com um ataque corpo a corpo ou em alcance curto, ou um alvo que você esteja flanqueando, você pode gastar 1 PE para causar +1d6 pontos de dano do mesmo tipo da arma. A cada 10% de NEX o dano adicional aumenta para +1d6.",
        },
        {
          nex: 40,
          name: "Gatuno",
          description:
            "Você recebe +5 em Acrobacia, Crime e Furtividade e pode percorrer seu deslocamento normal quando se esconder sem penalidade (veja a perícia Furtividade).",
        },
        {
          nex: 65,
          name: "Assassinar",
          description:
            "Você pode gastar uma ação de movimento e 3 PE para analisar um alvo em alcance curto. Até o fim de seu próximo turno, seu primeiro Ataque Furtivo que causar dano a ele tem seus dados de dano extras dessa habilidade dobrados. Além disso, se sofrer dano de seu ataque, o alvo fica inconsciente ou morrendo, à sua escolha (Fortitude DT Agi evita)",
        },
        {
          nex: 99,
          name: "Sombra Fugaz",
          description:
            "Quando faz um teste de Furtividade após atacar ou fazer outra ação chamativa, você pode gastar 3 PE para não sofrer a penalidade de –15 no teste.",
        },
      ],
    },
    {
      name: "Médico de Campo",
      summary:
        "Você é treinado em técnicas de primeiros socorros e tratamento de emergência, o que torna você um membro valioso para qualquer grupo de agentes. Ao contrário dos profissionais de saúde convencionais, você está acostumado com o campo de batalha e sabe tomar decisões rápidas no meio do caos. Especial: para escolher esta trilha, você precisa ser treinado em Medicina.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Paramédico",
          description:
            "Você pode usar uma ação padrão e 2 PE para curar 2d10 pontos de vida de um aliado adjacente. Você pode curar +1d10 PV respectivamente em NEX 40%, 65% e 99%, gastando +1 PE por dado adicional de cura.",
        },
        {
          nex: 40,
          name: "Equipe de Trauma",
          description:
            "Você pode usar uma ação padrão e 2 PE para remover uma condição negativa (exceto morrendo) de um aliado adjacente.",
        },
        {
          nex: 65,
          name: "Resgate",
          description:
            "Uma vez por rodada, se estiver em alcance curto de um aliado machucado ou morrendo, você pode se aproximar do aliado com uma ação livre (desde que seja capaz de fazê-lo usando seu deslocamento normal). Além disso, sempre que curar PV ou remover condições do aliado, você e o aliado recebem +5 na Defesa até o início de seu próximo turno. Por fim, para você, o total de espaços ocupados por carregar um personagem é reduzido pela metade.",
        },
        {
          nex: 99,
          name: "Reanimação",
          description:
            "Uma vez por cena, você pode gastar uma ação completa e 10 PE para trazer de volta a vida um personagem que tenha morrido na mesma cena (exceto morte por dano massivo).",
        },
      ],
    },
    {
      name: "Negociador",
      summary:
        "Você é um diplomata habilidoso e consegue influenciar outras pessoas, seja por lábia ou intimidação. Sua capacidade de avaliar situações com rapidez e eficiência pode tirar o grupo de apuros que nem a mais poderosa das armas poderia resolver.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Eloquência",
          description:
            "Você pode usar uma ação padrão e 1 PE por alvo em alcance curto para afetar outros personagens com sua fala. Faça um teste de Diplomacia, Enganação, Artes ou Intimidação contra a Vontade dos alvos. Se você vencer, os alvos ficam fascinados enquanto você se concentrar (uma ação padrão por rodada). Um alvo que esteja envolvido em combate recebe +5 em seu teste de resistência e tem direito a um novo teste por rodada, sempre que você se concentra.",
        },
        {
          nex: 40,
          name: "Discurso Motivador",
          description:
            "Você pode gastar uma ação padrão e 3 PE para inspirar seus aliados com suas palavras. Você e todos os seus aliados em alcance curto ganham +1d em testes de perícia até o fim da cena. A partir de NEX 65%, você pode gastar 6 PE para fornecer um bônus total de +2d em testes de perícia ou +1d em testes de perícia e +1d em rolagens de dano.",
        },
        {
          nex: 65,
          name: "Eu Conheço um Cara",
          description:
            "Uma vez por missão, você pode ativar sua rede de contatos para pedir um favor, como por exemplo trocar todo o equipamento do seu grupo (como se tivesse uma segunda fase de preparação de missão), conseguir um local de descanso ou mesmo ser resgatado de uma cena. O mestre tem a palavra final de quando é possível usar essa habilidade e quais favores podem ser obtidos.",
        },
        {
          nex: 99,
          name: "Truque de Mestre",
          description:
            "Acostumado a uma vida de fingimento e manipulação, você pode gastar 2 PE para simular o efeito de qualquer habilidade que você tenha visto um de seus aliados usar durante a cena. Você ignora os pré-requisitos da habilidade, mas ainda precisa pagar todos os seus custos, incluindo ações, PE e materiais, e ela usa os seus parâmetros de jogo, como se você estivesse usando a habilidade em questão.",
        },
      ],
    },
    {
      name: "Técnico",
      summary:
        "Sua principal habilidade é a manutenção e reparo do valioso equipamento que seu time carrega em missão. Seu conhecimento técnico também permite que improvise ferramentas com o que tiver à disposição e sabote os itens usados por seus inimigos.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Inventário Otimizado",
          description:
            "Você soma seu Intelecto à sua Força para calcular sua capacidade de carga. Por exemplo, se você tem Força 1 e Intelecto 3, seu inventário tem 20 espaços.",
        },
        {
          nex: 40,
          name: "Remendão",
          description:
            "Você pode gastar uma ação completa e 1 PE para remover a condição quebrado de um equipamento adjacente até o final da cena. Além disso, qualquer equipamento geral tem sua categoria reduzida em I para você.",
        },
        {
          nex: 65,
          name: "Oficina de Campo",
          description:
            "Você pode gastar uma ação de interlúdio e 4 PE para adicionar uma modificação a um número de itens igual a metade do seu valor de inteligência. As modificações podem ser diferentes entre si e duram até o fim da próxima cena em que o item for utilizado.",
        },
        {
          nex: 99,
          name: "Preparado para Tudo",
          description:
            "Você sempre tem o que precisa para qualquer situação. Sempre que precisar de um item qualquer (exceto armas), pode gastar uma ação de movimento e 3 PE por categoria do item para lembrar que colocou ele no fundo da bolsa! Depois de encontrado, o item segue normalmente as regras de inventário.",
        },
      ],
    },
    {
      name: "Muambeiro",
      summary:
        "Você sempre foi bom em lidar com equipamentos, e aprendeu como produzir ou encontrar, os itens certos em qualquer ocasião. Esse talento pode ser fundamental para manter todos em sua equipe vivos.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Mascate",
          description:
            "Você aprendeu um ofício útil e desenvolveu métodos para ter sempre à mão o que precisa para praticá-lo. Você recebe treinamento em uma Profissão à sua escolha entre armeiro, engenheiro ou químico (Se já for treinado recebe +5 nela ), e recebe +5 em sua capacidade de carga. Além disso, quando fabrica um item improvisado a DT é reduzida em –10 (em vez de –5).",
        },
        {
          nex: 40,
          name: "Fabricação Própria",
          description:
            "Você desenvolveu suas próprias técnicas para fabricar equipamentos rapidamente. Você leva apenas metade do tempo para fabricar itens mundanos. Ou seja, com uma ação de manutenção pode fabricar duas munições, explosivos e demais consumíveis, e precisa de apenas uma ação de manutenção para armas, proteções e demais equipamentos gerais (itens paranormais não são afetados por esta habilidade) e recebe +5 em sua capacidade de carga.",
        },
        {
          nex: 65,
          name: "Laboratório de Campo",
          description:
            "Sua habilidade em reparar e fabricar itens permite que você lide com a complexidade de dispositivos paranormais. Você recebe treinamento em uma outra Profissão à sua escolha entre armeiro, engenheiro ou químico ou, se já for treinado em uma dessas perícias, recebe +5 nela. Além disso, você pode usar fabricação em campo para fabricar e consertar itens paranormais (fabricar um item paranormal exige três ações de interlúdio que não precisam ser consecutivas.",
        },
        {
          nex: 99,
          name: "Achado Conveniente",
          description:
            "Entre protótipos e itens encontrados durante a missão, sua mochila sempre pode ter a ferramenta certa para a ocasião. Você pode gastar uma ação completa e 5 PE para “produzir” um item de até categoria III. O item pode ser um protótipo em que você estava trabalhando, um item encontrado anteriormente na missão ou qualquer outra justificativa aprovada pelo mestre. O item permanece em funcionamento até o fim da cena, quando então deixa de funcionar permanentemente (fica sem energia ou munição, uma peça fundamental se gasta ou quebra etc).",
        },
      ],
    },
    {
      name: "Perseverante",
      summary:
        "Você sabe que é um sobrevivente. Talvez tenha sido o único a escapar com vida de uma grande tragédia, ou simplesmente possua o espírito necessário para perseverar onde todos os outros caíram. Em filmes de terror, os monstros e assassinos costumam pegar suas vítimas isoladas uma a uma com facilidade, até se depararem com uma protagonista resiliente e que parece nunca desistir. Seja por experiência ou instinto, você tem certeza que se estivesse em um desses filmes, seria o último sobrevivente a sair vivo no final",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Soluções Improvisadas",
          description:
            "Você não é um sobrevivente à toa. Quando as coisas dão errado, você consegue pensar em alguma solução inusitada. Você pode gastar 2 PE para rolar novamente um teste recém-realizado (apenas uma vez por teste) e ficar com o melhor resultado entre as duas rolagens.",
        },
        {
          nex: 40,
          name: "Fuga Obstinada",
          description:
            "Seu instinto de sobrevivência lhe impulsiona para desprender as mais desesperadas fugas. Você recebe vantagem em testes de perícia para lidar com qualquer coisa hostil (seja em uma perseguição, batalha ou outra coisa). Além disso, em cenas de perseguição, se você for a presa, pode acumular até 4 falhas antes de ser pego.",
        },
        {
          nex: 65,
          name: "Determinação Inquestionável",
          description:
            "Nos momentos mais sombrios, você consegue encontrar em seu interior a força para perseverar. Uma vez por cena, você pode gastar 3 PE e uma ação padrão para remover uma condição de medo, mental ou de paralisia que esteja lhe afligindo. A critério do mestre, certas condições, como paralisia causada por uma doença, não podem ser removidas por essa habilidade.",
        },
        {
          nex: 99,
          name: "Só Mais um Passo",
          description:
            "Você não chegou até aqui para morrer, e fará qualquer coisa para escapar com vida. Uma vez por rodada, quando sofre dano que reduziria seus PV a 0, você pode gastar 5 PE para, em vez disso, ficar com 1 PV. Esta habilidade não funciona contra dano massivo.",
        },
      ],
    },
    {
      name: "Bibliotecário",
      summary:
        "Poucas pessoas lêem tanto quanto você, mas diferente do que imaginam, passar a vida cercado de conhecimento não o torna menos apto. Na verdade, seu vasto conhecimento é muitas vezes a única solução para situações desesperadoras. Alguém precisa ser a chave dos segredos. Alguém precisa saber, mesmo que isso signifique perder.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Conhecimento Prático",
          description:
            "Você pode se lembrar de muitas informações úteis de suas leituras. Quando faz um teste de perícia (exceto Luta e Pontaria), você pode gastar 2 PE para mudar o atributo-base da perícia para Int. Se possuir o poder Conhecimento Aplicado, em vez disso seu custo é reduzido em –1 PE.",
        },
        {
          nex: 40,
          name: "Leitor Contumaz",
          description:
            "Você consome livros de forma obstinada. Cada dado de bônus que você recebe pela ação de interlúdio ler aumenta para 1d8 e você pode aplicar esse bônus em testes de qualquer perícia. Além disso, quando usa este bônus em um teste, você pode gastar 2 PE para aumentá-lo em +1 dado (de 1d8 para 2d8). Além disso pode realizar a ação de interlúdio ler sem gastar sua ação de interlúdio uma vez por interlúdio.",
        },
        {
          nex: 65,
          name: "Rato de Biblioteca",
          description:
            "Acostumado com bibliotecas, você sabe como extrair informações de qualquer lugar repleto de livros. Se estiver em um ambiente com muitos livros (como uma livraria, uma biblioteca ou um antiquário) ou se carregar livros com você, você pode gastar alguns minutos (ou, se estiver em uma cena de investigação, uma rodada) para receber os benefícios de uma ação de interlúdio à sua escolha entre ler e revisar caso. Você só pode usar essa habilidade uma vez por cena.",
        },
        {
          nex: 99,
          name: "A Força do Saber",
          description:
            "Tanto tempo passado entre livros e textos fortaleceu sua mente. Seu Intelecto aumenta em +1 e você soma o valor desse atributo em seu total de PE por NEX. Além disso, escolha uma perícia qualquer. Você troca o atributo-base dessa perícia para Intelecto.",
        },
      ],
    },
    {
      name: "Artista Marcial",
      summary:
        "Você se especializou em formas e técnicas de combate corpo a corpo para transformar a si mesmo em uma arma letal.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Especialista Marcial",
          description:
            "Você recebe treinamento na perícia luta ou, se já for treinado, recebe vantagem em todos os testes relacionados a ela. Além disso você recebe um poder de combatente a sua escolha.",
        },
        {
          nex: 40,
          name: "Mestre de armas",
          description:
            "Seus ataques com arma com o modificador ágil têm a margem de ameaça aumentado em +1. Além disso sempre que acertar 1 ataque com sua arma pode gastar 2 PE para fazer outro ataque contra o mesmo alvo.",
        },
        {
          nex: 65,
          name: "Arma viva",
          description:
            "O dano de suas armas com o modificador ágil aumenta em +1 passo. Além disso enquanto empunhar pelo menos 1 arma com o modificador ágil você ganha +5 de RD e pode gastar 2 PE para realizar uma manobra como ação livre.",
        },
        {
          nex: 99,
          name: "Grão-Mestre",
          description:
            "Ao entrar em combate você recebe +5 de luta e +1 dado de dano na arma, seu RD aumenta para +10 e sua margem de ameaça aumenta para +2.",
        },
      ],
    },
    {
      name: "Detetive",
      summary:
        "Você é mestre em encontrar pistas e traços que evidenciam seja lá o que estiver procurando, sua alta valia na Ordem se dá pelo seu preparo, atenção apurada e facilidade em encontrar pistas importantes para a resolução dos casos. Suas habilidades também se estendem a conhecimentos específicos como ciência forense.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Instinto Investigativo",
          description:
            "Você recebe treinamento na perícia investigação ou, se já for treinado, recebe +2 nela. Além disso tem mais facilidade de perceber certos detalhes em documentos e cenas de investigação e em fazer conexões entre eles, 1 vez por cena ou ao analisar um documento pode usar 2 PE para rolar um teste extra de investigação e receber uma informação a mais ou uma direção de onde procurar tal informação na cena ou no documento, o DT é 20 e a informação fica mais precisa a cada +5 além do DT.",
        },
        {
          nex: 40,
          name: "Caçador de Pistas",
          description:
            "Você pode gastar 2 PE para procurar pistas em um lugar que já tenha sido vasculhado, além disso você recebe uma ação de investigação extra no primeiro turno de uma cena de investigação.",
        },
        {
          nex: 65,
          name: "Pesquisa Forense",
          description:
            "Além disso, se tiver um utensílio de investigação e gastar 3 PE você pode encontrar uma pista adicional não presente ou visível a olho nu, como digitais, pegadas, traços de DNA, sangue e etc. Analisar esses itens exige uma ação de revisar caso em um interlúdio e um teste de Investigação ou Tecnologia DT 20 para reconhecer de quem seria isso. Além disso, ao utilizar a ação de interlúdio revisar caso pode receber até 3 pistas ao invés de 1.",
        },
        {
          nex: 99,
          name: "Elementar Meu Caro",
          description:
            "Uma vez por rodada, você pode gastar uma ação investigativa e 3 PE para procurar pistas profundamente em um lugar, fazendo isso, você acha todos os itens e pistas presentes naquele lugar sem precisar realizar testes. Além disso, ao usar perito, eclético, engenhosidade, ou adaptabilidade você gasta 1 PE a menos que o normal.",
        },
      ],
    },
    {
      name: "Demolicionista",
      summary:
        "Você é fissurado em criar explosivos e detonar o que ver pela frente. Para você, quanto mais rápido vocês puderem lidar e resolver as situações com o Paranormal melhor, já que isso é sinônimo de cada vez mais Kabooms!",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Criatividade Explosiva",
          description:
            "Escolha um tipo de granada, ela é de uma categoria menor e caso seja uma granada de dano, ela tem seu dano aumentado em 1 dado.",
        },
        {
          nex: 40,
          name: "Arremesso Especial",
          description:
            "Você pode gastar 2 PE +1 PE por alvo extra para excluir alvos escolhidos da zona de explosão de suas granadas, fazendo com que passem automaticamente em seus testes para resistir a suas granadas.",
        },
        {
          nex: 65,
          name: "Mais Potência",
          description:
            "Você pode gastar 2 PE e uma ação completa para aprimorar suas granadas durante essa cena, Granadas Incendiárias viram Incinerarias; Atordoantes viram Paralisantes; Granadas de Fumaça viram de Gás Lacrimogêneo e de Fragmentação viram de Ultra Fragmentação. Além disso a DT para resistir a explosivos usados por você aumenta em +5.",
        },
        {
          nex: 99,
          name: "Efeito Borboleta",
          description:
            "Uma vez por cena, você pode gastar 4 PE e uma ação completa para lançar 2 granadas simultaneamente. Além disso granadas tem seu peso reduzido em 0.5 para você.",
        },
      ],
    },
  ],
};
const ocultista: ClassCatalog = {
  name: "Ocultista",
  abilities: progression("Ocultista", "3 + Intelecto", [
    ...[
      {
        nex: 5,
        name: "Escolhido pelo Outro Lado",
        description:
          "Você teve uma experiência paranormal e foi marcado pelo Outro Lado, absorvendo o conhecimento e poder necessários para realizar rituais. Você pode lançar rituais de 1º círculo. À medida que aumenta seu NEX, pode lançar rituais de círculos maiores (2º círculo em NEX 25%,3º círculo em NEX 55% e 4º círculo em NEX 85%). Você começa com três rituais de 1º círculo. Sempre que avança de NEX, aprende um ritual de qualquer círculo que possa lançar. Esses rituais não contam no seu limite de rituais conhecidos.",
        status: "",
      },
    ],
  ]),
  powers: [
    {
      name: "Camuflar Ocultismo",
      description:
        "Você pode gastar uma ação livre para esconder símbolos e sigilos que estejam desenhados ou gravados em objetos ou em sua pele, tornando-os invisíveis para outras pessoas além de você mesmo. Além disso, quando lança um ritual, pode gastar +2 PE para lançá-lo sem usar componentes ritualísticos e sem gesticular (o que permite conjurar um ritual com as mãos presas), usando apenas concentração. Outros seres só perceberão que você lançou uma ritual se passarem num teste de Ocultismo (DT 25).",
      status: "",
    },
    {
      name: "Criar Selo",
      description:
        "Você sabe fabricar selos amaldiçoados e consumíveis paranormais. Escolha um ritual que você conheça para gravar no selo. O processo de fabricação gasta uma hora e um número de PE iguais ao custo de conjurar o ritual. No final do processo, faça um teste de Ocultismo (DT 15 + PE gastos). Se passar, você cria o selo. Você pode ter um número máximo de selos criados a qualquer momento igual à sua Presença. O resultado do teste de ocultismo influência na qualidade do item ou selo criado.",
      status: "",
    },
    {
      name: "Envolto em Mistério",
      description:
        "Sua aparência e postura assombrosas o permitem manipular e assustar pessoas ignorantes ou supersticiosas. O mestre define o que exatamente você pode fazer e quem se encaixa nessa descrição. Como regra geral, você recebe +10 em Enganação e Intimidação contra pessoas não treinadas em Ocultismo.",
      status: "",
    },
    {
      name: "Aura paranormal",
      description:
        "Sua afinidade com o outro lado começa a afetar sua presença, ao escolher este poder você escolhe entre uma das 4 auras paranormais possíveis, entre elas temos: Aura dominadora, Aura sedutora, Aura transparente e Aura sensitiva. *Dominadora: A aura que você libera faz o ar ficar pesado e pode deixar os seus inimigos de joelhos e até mesmo sufocar o ar de seus pulmões ou congelá-los no lugar e torná-los imóveis. Você recebe passivamente +5 em intimidação, além disso inimigos tem desvantagens em teste de vontade em sua presença e tem condição ruim ao conjurar rituais em sua presença, além disso ao ativar a aura, eles passam a ter condição terrível ao invés de ruim e enquanto ativa a cada rodada os inimigos devem fazer um teste de vontade para resistir aos efeitos dela, a cada falha eles ficam esmorecidos, depois pasmos e por ultimo paralisados. Ao passar no teste 2 vezes se tornam imunes a esse efeito. Esses efeitos só funcionam em alcance curto. *Sedutora: Você cria uma aura ao seu redor que é chamativa, atraente e mágica, cativando a atenção facilmente. Passivamente você ganha +5 em diplomacia e enganação, além do mais torna a categoria de atitude daqueles ao seu redor 1 categoria acima contanto que não estejam lutando ativamente contra você, ao ativar essa aura todos ao seu redor devem fazer um teste de vontade para resistir a condição “Fascinado” ao passar no teste as pessoas se tornam imune a este efeito pelo resto da cena, enquanto a aura estiver ativa personagens humanos sofrem desvantagem em ataques contra você. *Transparente: Sua existência se torna transparente para o mundo como se você fosse inexistente, fazendo com que seja difícil percebê-lo por meios normais ou paranormais. Você recebe +5 em furtividade passivamente e +5 enquanto ela estiver ativa, além disso se torna imune a rituais ou efeitos de rastreamento, e ao ativar a mesma deixa a sua aura embaçada e borrada, criando uma chance de um ataque inimigo simplesmente errar. Enquanto a aura estiver ativa, todo ataque corpo-a-corpo ou a distância contra você tem 10% de chance de falhar (1 em 1d10). *Sensitiva: Você se especializa em entender e rastrear qualquer vestígio de energia paranormal. Você recebe +5 de percepção, além de +5 em qualquer teste de identificação, também se tornando capaz de sentir presenças paranormais instantaneamente em até alcance curto. Além disso ao ativar a aura pode realizar um teste de ocultismo sendo assim capaz de prever qual ritual ou poder será utilizado pelo alvo antes mesmo dele ser usado, assim ganhando vantagem no teste de resistência contra o mesmo Todas as auras têm efeitos ativos, para ativar a aura é necessário o uso de 3 PE e ela se torna sustentada. Pré- requisitos: 3 PRE e 50% NEX.",
      status: "",
    },
    {
      name: "Especialista em Elemento",
      description:
        "Escolha um elemento. A DT para resistir aos seus rituais desse elemento aumenta em +2 e ganha +5 em testes de resistência contra rituais deste elemento.",
      status: "",
    },
    {
      name: "Mestre em Elemento",
      description:
        "Escolha um elemento. O custo para lançar rituais desse elemento diminui em -1 PE. Além disso, você ganha 5 de RD contra dano desse elemento. Pré-requisitos: Especialista em Elemento no elemento escolhido, NEX 45%.",
      status: "",
    },
    {
      name: "Senhor do Elemento",
      description:
        "Seus rituais deste elemento têm seu custo reduzido em -1 PE (cumulativo com outras reduções) e causam +1 dado de dano do mesmo tipo de acordo com o círculo do ritual. Requer Mestre em Elemento e NEX 70%.",
      status: "",
    },
    {
      name: "Ferramentas Paranormais",
      description:
        "Você pode ativar equipamentos paranormais sem pagar seu custo em PE um número de vezes igual a sua presença por cena.",
      status: "",
    },
    {
      name: "Fluxo de Poder",
      description:
        "Você pode manter dois efeitos sustentados de rituais ativos simultaneamente com apenas uma ação livre, pagando o custo de cada efeito separadamente. Pré-requisito: NEX 60%.",
      status: "",
    },
    {
      name: "Guiado pelo Paranormal",
      description:
        "Uma vez por cena, você pode gastar 2 PE para fazer uma ação de investigação adicional onde você tem +5 nessa ação.",
      status: "",
    },
    {
      name: "Identificação Paranormal",
      description:
        "Você recebe +10 em testes de Ocultismo para identificar criaturas, objetos ou rituais.",
      status: "",
    },
    {
      name: "Improvisar Componentes",
      description:
        "Uma vez por cena, você pode gastar uma ação completa para fazer um teste de Investigação (DT 15). Se passar, encontra objetos que podem servir como componentes ritualísticos de um elemento à sua escolha. O mestre define se é possível usar esse poder na cena atual.",
      status: "",
    },
    {
      name: "Intuição Paranormal",
      description: "É possível trocar investigação por ocultismo gastando 2 PE.",
      status: "",
    },
    {
      name: "Ritual Potente",
      description:
        "Você soma seu Intelecto ou presença nas rolagens de dano ou nos efeitos de cura de seus rituais. Pré-requisito: INT 2 ou PRE 2.",
      status: "",
    },
    {
      name: "Ritual Predileto",
      description:
        "Escolha um ritual que você conhece. Você reduz em –1 PE o custo do ritual. Essa redução se acumula com reduções fornecidas por outras fontes. Além disso a ação necessária para realizá-lo desce em um passo, porém não é possível escolher como predileto, rituais que ultrapassem o segundo círculo.",
      status: "",
    },
    {
      name: "Tatuagem Ritualística",
      description:
        "Símbolos marcados em sua pele reduzem em –1 PE o custo de rituais de alcance pessoal ou toque.",
      status: "",
    },
    {
      name: "Familiaridade paranormal",
      description:
        "Ao encontrar criaturas do mesmo elemento que tem afinidade, passando no teste de vontade você não toma dano mental ao invés de tomar metade. Pré-requisito: NEX 50%, Afinidade paranormal.",
      status: "",
    },
    {
      name: "Conjurador aplicado",
      description: "Seu limite de PE aumente em +3 permanentemente. Pré-requisito: PRE 3.",
      status: "",
    },
    {
      name: "Tratamento oculto",
      description:
        "Você pode usar ocultismo ao invés de medicina em testes de primeiros socorros, além disso o DT para tirar de morrendo sobe em +2 ao invés de +5 quando você utiliza esse poder.",
      status: "",
    },
    {
      name: "Exorcismo",
      description:
        "Você pode utilizar Ocultismo ao invés de Diplomacia para acalmar, além disso o DT para tirar de enlouquecendo sobe em+2 ao invés de +5 quando você utiliza esse poder.",
      status: "",
    },
    {
      name: "Tática Defensiva",
      description: "Você pode usar Intelecto, ao invés de Agilidade, em rolagens de Reflexo.",
      status: "",
    },
    {
      name: "Corrente Curativa",
      description:
        "Quando lança um ritual que cure um ser, você pode gastar +2 PE para que outro ser em alcance curto (incluindo você mesmo) recupere uma quantidade de pontos de vida igual à metade dos PV da cura original.",
      status: "",
    },
    {
      name: "Encantamento flexível",
      description:
        "Gastando 2 PE a mais se torna possível utilizar um ritual pessoal em mais de um alvo ao mesmo tempo. Pré-requisito: NEX 45%.",
      status: "",
    },
    {
      name: "Defesa Paranormal",
      description:
        "Ao ser alvo de um ataque, você pode gastar 2 PE como reação para o inimigo receber uma penalidade de -2d20 no teste de acerto.",
      status: "",
    },
    {
      name: "Ocultista de Combate",
      description:
        "Você recebe vantagem de +1d20 ao atacar com armas utilizando ocultismo ao invés de luta, além disso armas corpo a corpo e de disparo ganham +1 dado de dano, enquanto armas de fogo ignoram penalidades por alvos estarem corpo a corpo com aliados. Pré-requisitos: Trilha de Lâmina paranormal, NEX 45%.",
      status: "",
    },
    {
      name: "Afinidade com o Outro Lado",
      description:
        "Se usar uma ação de interlúdio para dormir, você ganha seu valor PE por rodada como PE temporário adicional. Pré-requisitos: PRE 2.",
      status: "",
    },
    {
      name: "Concentração Infalível",
      description:
        "Você consegue se manter focado não importa o motivo, tendo uma mente inabalável, por isto recebe +5 em testes para manter a concentração ao conjurar rituais e para conjurar rituais em condições ruins ou terríveis.",
      status: "",
    },
    {
      name: "Fortalecimento Metafísico",
      description:
        "Você se torna imune a condição ruim para conjurar rituais e se torna capaz de conjura rituais em qualquer tipo de situação. Requer Concentração Infalível.",
      status: "",
    },
    {
      name: "Fio Elemental",
      description:
        "Caso você tenha utilizado amaldiçoar arma (ou semelhante), toda vez que for atacar com tal arma, você pode gastar 2 PE para afiar ela com o elemento que você possui, afiando a mesma e transformando o dado dela todo em dano do seu elemento até o final da cena. Requer Lâmina maldita.",
      status: "",
    },
    {
      name: "Cubo Mágico",
      description:
        "Ao conjurar 1 Ritual sustentado, você pode criar um pequeno cubo onde sua estamina ficará presa. Enquanto o cubo ainda tiver pontos de esforço, o cubo se manterá sustentando o ritual por conta própria. Você pode armazenar uma quantidade de pontos de esforço no cubo equivalente aos PE por rodada que puder usar. Um personagem só pode possuir um destes cubos por vez, o ritual sustentado pelo cubo não conta no seu limite de rituais sendo sustentados. Qualquer personagem pode gastar uma ação de movimento para reabastecer o cubo com PE próprios, o limite para o quanto se pode recarregar em PE o cubo indefere dos PE por rodada de quem está carregando, só dependendo do de quem conjurou tal ritual. Requer NEX 30%.",
      status: "",
    },
    {
      name: "Letrado no Oculto",
      description:
        "Quando faz um teste de Ocultismo ou Vontade, pode pagar 1 PE para rolar +1d (menos testes de ataque). Este poder pode ser usado após ver os valores dos dados, mas não antes de saber se passou ou não. Além disso recebe +2 na CD de rituais que tenham Vontade para resistir.",
      status: "",
    },
    {
      name: "Paródia",
      description:
        "Ao ver outro personagem conjurar um ritual, você consegue ver a conexão do alvo com o outro lado, podendo replicá-la. Uma vez por rodada, você pode copiar um ritual que viu ser lançado por alguém em alcance médio. Para copiar, você gasta 1 PE e uma Reação e deve fazer um teste de ocultismo (DT 20 + PE gastos no ritual).",
      status: "",
    },
    {
      name: "Partilhar Sofrimento",
      description:
        "Quando você sofrer um ataque e utilizar a habilidade Abraçar a dor, você pode gastar +2 PE para refletir o dano bloqueado de volta ao alvo. Requer Abraçar a dor.",
      status: "",
    },
    {
      name: "Professor Ritualístico",
      description:
        "Você e um aliado podem gastar 1 ação de interlúdio e 2 PE por círculo cada, para que você ensine para ele um dos rituais presentes em seu grimório. O personagem lembra do ritual até a próxima cena de interlúdio e pode utilizá-lo normalmente caso tenha os componentes necessários. O Ritual deve ser de 1° círculo, quando atinge 60% o ritual passa a poder ser de até 2° círculo e quando atinge 80% ele pode ser de até 3° círculo. Requer Grimório Ritualístico.",
      status: "",
    },
    {
      name: "Proteção do Insano",
      description:
        "Você recebe +1 de defesa para cada Poderes Paranormais que tiver. Requer NEX 50%.",
      status: "",
    },
    {
      name: "Presente do Outro Lado",
      description:
        "Sua existência garbosa e exuberante agrada o outro lado. Você soma seu valor de Presença aos seus total de PV por NEX ao invés do Vigor. Requer Trilha Flagelador.",
      status: "",
    },
    {
      name: "Ritual Poderoso",
      description:
        "Ao lançar um ritual que cause dano, você pode gastar + 2 PE para aumentar o dano dos dados deste ritual em um passo, caso cause 6d6, causará 6d8, caso cause 4d12, causará 12d6. Requer NEX 60% e Trilha Conduíte.",
      status: "",
    },
    {
      name: "Compreensão Aprimorada",
      description:
        "Você não perde mais sanidade ao transcender, só ao aprender rituais e poderes paranormais. Além disso você recupera a sanidade perdida por esse processo. Pré- requisitos: PRE 3.",
      status: "",
    },
    {
      name: "Ingredientes acessíveis",
      description:
        "Pegar ingredientes ritualísticos se torna ação livre. Além disso você escolhe um dos seus ingredientes para sempre ter seu peso reduzido em 1.",
      status: "",
    },
    {
      name: "Analisar membrana",
      description:
        "Ao gastar 2 PE, você pode ficar alguns minutos analisando o estado da membrana no local onde está, ao fim de fazer isso, você sabe com exatidão o estado atual da membrana.",
      status: "",
    },
    {
      name: "Resistir a maldição",
      description:
        "Sua mente já criou um escudo mental para maldições de tanto que você já usou. Você diminui o dano de sanidade de objetos amaldiçoados para -1. Pré-requisitos: PRE 3.",
      status: "",
    },
    {
      name: "Escudo paranormal",
      description:
        "Você cria uma película paranormal a sua volta, que absorve golpes. Você ganha +5 RD a danos mundanos. Requer: Trilha Lâmina paranormal.",
      status: "",
    },
    {
      name: "Interpretar Oculto",
      description:
        "Você pode levar 1d6 de dano de sanidade e uma ação completa para tentar absorver os sigilos do outro lado, interpretando parcialmente o que eles transmitem. Você não recebe um texto completo, apenas uma forma interpretativa dele. Requer: NEX 60%.",
      status: "",
    },
    {
      name: "Afinidade com armamento",
      description:
        "Conjurar arma amaldiçoada nessa arma custa -1 PE e pode ser realizado como ação de movimento porém apenas na arma com que você escolheu ter afinidade. Pré- requisito: Trilha Lâmina paranormal, NEX%45.",
      status: "",
    },
    {
      name: "Sexto Sentido",
      description: "Você pode somar sua Presença na Defesa. Pré-requisito: PRE 3.",
      status: "",
    },
    {
      name: "Preparar Flagelo",
      description:
        "Uma vez por cena, você pode gastar 2 PE e 1d6 de SAN para ganhar 2d8 pontos de Vida Temporários. Pré-requisito: VIG 2 e Trilha Flagelador.",
      status: "",
    },
    {
      name: "Meditação",
      description:
        "Você pode gastar uma ação em um interlúdio para aumentar em um nível sua recuperação de PE se dormir nesse mesmo interlúdio (de normal para duplicada, de duplicada para triplicada e em diante). Pré-requisito: PRE 3, Veterano em Vontade.",
      status: "",
    },
    {
      name: "Deixe os Sussurros Guiarem",
      description:
        "Você sabe abrir sua mente para os sussurros do Paranormal, vozes que lhe guiam às custas de sua Sanidade. Uma vez por cena, você pode gastar 2 PE e uma rodada para receber +2 em testes de perícia para cenas de investigação até o fim da cena. Entretanto, enquanto este poder estiver ativo, sempre que falha em um teste de perícia, você perde 1 ponto de Sanidade.",
      status: "",
    },
    {
      name: "Domínio Esotérico",
      description:
        "Você estudou a fundo a complexidade de catalisadores esotéricos e aprendeu a combinar suas propriedades paranormais. Ao lançar um ritual, você pode combinar os efeitos de até dois catalisadores ritualísticos diferentes ao mesmo tempo. Pré-requisito: PRE 3.",
      status: "",
    },
    {
      name: "Estalos Macabros",
      description:
        "Você sabe colidir pequenos objetos amaldiçoados ou energias paranormais ao seu redor para gerar distrações fortuitas em momentos de necessidade. Quando faz uma ação para atrapalhar a atenção de outro ser (como distrair em um teste de Furtividade, fintar em combate ou chamar a atenção para algo), você pode gastar 1 PE para usar Ocultismo em vez da perícia original. Se o alvo da sua distração for uma pessoa ou animal, você recebe +5 no teste.",
      status: "",
    },
    {
      name: "Minha Dor me Impulsiona",
      description:
        "Você está acostumado com sacrifícios dolorosos e aprendeu a transformar sua dor em impulso físico. Quando faz um teste de Acrobacia, Atletismo, Reflexo ou Furtividade, você pode gastar 1 PE e 2 PV para receber +1d6 no teste. Você só pode usar este poder se estiver com pelo menos 5 pontos de dano em seus PV. Pré-requisito: VIG 2 e Requer Trilha Flagelador.",
      status: "",
    },
    {
      name: "Nos Olhos do Monstro",
      description:
        "Por mais assustador que seja encarar o paranormal, fazer isso pode fornecer a chave para escapar dele com vida. Se estiver em uma cena envolvendo uma criatura paranormal, você pode gastar uma rodada e 3 PE para encarar essa criatura (você precisa ser capaz de ver os olhos ou o mais próximo de um “rosto” da criatura, definido pelo mestre). Se fizer isso, você recebe +5 em testes contra a criatura (exceto testes de ataque) até o fim da cena.",
      status: "",
    },
    {
      name: "Olhar Sinistro",
      description:
        "Aquilo que para outros é quase uma ciência, para você é a imposição da própria vontade. Você pode usar Ocultismo no lugar de Intimidação e pode usar esta perícia para coagir (veja Intimidação). Pré-requisito: PRE 1.",
      status: "",
    },
    {
      name: "Sentido Premonitório",
      description:
        "Sua exposição paranormal dá outros significados para arrepios e calafrios. Você pode gastar 3 PE para ativar um sentido premonitório. Enquanto seu sentido estiver ativo, você tem um déjà vu do futuro próximo (equivalente a uma rodada). Entre outras coisas, você sabe com uma rodada de antecedência quando a urgência de uma investigação vai acabar, se irá ocorrer um evento na investigação e qual será ele (o mestre rola antecipadamente o evento) e sabe quais ações seus inimigos irão tomar em cenas de furtividade e perseguição (essencialmente, você pode decidir suas próprias ações após ver o resultado das rolagens dos demais envolvidos na cena). O mestre pode aprovar outros usos criativos deste poder. Devido à natureza acelerada e caótica de um combate, este poder não tem efeito nestas cenas. Para manter seu sentido ativado, você deve gastar 1 PE no início de cada rodada.",
      status: "",
    },
    {
      name: "Sincronia Paranormal",
      description:
        "A exposição Paranormal de momentos terríveis que você compartilhou com seus aliados criou uma conexão invisível de Medo entre vocês, como uma linha entrelaçada dos seus destinos. Você pode gastar uma ação padrão e 2 PE para estabelecer uma sincronia mental com qualquer número de personagens, em alcance médio, com os quais você já tenha sobrevivido a pelo menos um encontro com o Paranormal. Essa sincronia é uma conexão inconsciente, e não permite uma troca clara de informações; em termos de regras, no início de cada rodada em que a sincronia estiver em efeito você pode distribuir uma quantidade de O de bônus igual à sua Presença entre os demais participantes. Estes dados podem ser usados em testes de perícias baseadas em Intelecto ou Presença e desaparecem no final de cada rodada. Manter a sincronia custa 1 PE no início de cada rodada. Pré-requisito: PRE 2.",
      status: "",
    },
    {
      name: "Traçado Conjuratório",
      description:
        "Você conhece versões de proteção e fortalecimento de vários símbolos paranormais, e pode usá-los para reforçar seus rituais. Você pode gastar 1 PE e uma ação completa traçando um símbolo paranormal no chão que ocupa um quadrado de 1,5m. Enquanto estiver dentro desse símbolo, você recebe +2 em testes de Ocultismo e de resistência, a DT para resistir aos seus rituais aumenta em +2 e seus rituais custam -1 PE. O símbolo dura até o fim da cena.",
      status: "",
    },
  ],
  tracks: [
    {
      name: "Conduíte",
      summary:
        "Você domina os aspectos fundamentais da conjuração de rituais e é capaz de aumentar o alcance e velocidade de suas conjurações. Conforme sua conexão com as entidades paranormais aumenta você se torna capaz de interferir com os rituais de outros ocultistas.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Ampliar Ritual",
          description:
            "Quando lança um ritual, você pode gastar +2 PE para aumentar seu alcance em um passo (de curto para médio, de médio para longo ou de longo para extremo) ou dobrar sua área de efeito.",
        },
        {
          nex: 40,
          name: "Acelerar Ritual",
          description:
            "Uma vez por rodada, você pode aumentar o custo de um ritual em 3 PE para conjurá-lo como uma ação livre.",
        },
        {
          nex: 65,
          name: "Anular Ritual",
          description:
            "Quando for alvo de um ritual, você pode gastar uma quantidade de PE igual ao custo pago por esse ritual e fazer um teste oposto de Ocultismo contra o conjurador. Se vencer, você anula o ritual, cancelando todos os seus efeitos.",
        },
        {
          nex: 99,
          name: "Canalizar o Medo",
          description: "Você aprende o ritual Canalizar o Medo.",
        },
      ],
    },
    {
      name: "Flagelador",
      summary:
        "Dor é um poderoso catalisador Paranormal e você aprendeu a transformá-la em poder para seus rituais. Quando se torna especialmente poderoso, consegue usar a dor e o sofrimento de seus inimigos como instrumento de seus rituais ocultistas.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Poder do Flagelo",
          description:
            "Ao conjurar um ritual, você pode gastar seus próprios pontos de vida para pagar o custo em pontos de esforço, à taxa de 2 PV por PE pago.",
        },
        {
          nex: 40,
          name: "Abraçar a Dor",
          description:
            "Sempre que sofrer dano não paranormal, você pode gastar uma reação e PE para não perder vida e absorver o dano, ao custo de 2PE a cada 5 de dano. Em NEX 55 você se torna capaz de usar este poder contra dano paranormal.",
        },
        {
          nex: 65,
          name: "Absorver Agonia",
          description:
            "Sempre que reduz um ou mais inimigos a 0 PV com um ritual, você recebe uma quantidade de PE igual ao círculo do ritual utilizado. Por exemplo, se ativar esse poder com um ritual de 2º círculo, receberá 2 PE.",
        },
        { nex: 99, name: "Medo Tangível", description: "Você aprende o ritual Medo Tangível." },
      ],
    },
    {
      name: "Graduado",
      summary:
        "Você foca seus estudos em se tornar um conjurador versátil e poderoso, conhecendo mais rituais que os outros ocultistas e sendo capaz de torná-los mais difíceis de serem resistidos. Seu objetivo é desvendar e dominar os segredos do Outro Lado a fundo, custe o que custar.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Saber Ampliado",
          description:
            "Você aprende um ritual de 1º círculo. Toda vez que ganha acesso a um novo círculo, aprende um ritual adicional daquele círculo. Esses rituais não contam no seu limite de rituais.",
        },
        {
          nex: 40,
          name: "Grimório Ritualístico",
          description:
            "Você cria um grimório especial, que armazena rituais que sua mente não seria capaz de guardar. Você aprende uma quantidade de rituais de 1º ou 2º círculos igual ao seu Intelecto. Quando ganha acesso a um novo círculo, pode incluir um novo ritual desse círculo em seu grimório. Esses rituais não contam em seu limite de rituais conhecidos. Para conjurar um ritual armazenado em seu grimório, você precisa antes gastar uma ação completa folheando o grimório e relembrando o ritual. O grimório ocupa 1 espaço em seu inventário. Se perdê-lo, você pode replicá-lo com uma semana de trabalho.",
        },
        {
          nex: 65,
          name: "Rituais Eficientes",
          description: "A DT para resistir a todos os seus rituais aumenta em +5.",
        },
        {
          nex: 99,
          name: "Conhecendo o Medo",
          description: "Você aprende o ritual Conhecendo o Medo.",
        },
      ],
    },
    {
      name: "Intuitivo",
      summary:
        "Assim como combatentes treinam seus corpos para resistir a traumas físicos, você preparou sua mente para resistir aos efeitos do Outro Lado. Seu foco e força de vontade fazem com que você expanda os limites de suas capacidades paranormais.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Mente Sã",
          description:
            "Você compreende melhor as entidades do Outro Lado, e passa a ser menos abalado por seus efeitos. Você recebe resistência paranormal +5 e +5 em testes de resistência contra efeitos paranormais.",
        },
        {
          nex: 40,
          name: "Presença Poderosa",
          description:
            "Sua resiliência mental faz com que você possa extrair mais do Outro Lado. Você adiciona sua Presença ao seu limite de PE por turno, mas apenas para conjurar rituais. Além disso, quando resistir a um efeito paranormal de qualquer tipo você recupera 2 PE.",
        },
        {
          nex: 65,
          name: "Inabalável",
          description:
            "Você recebe resistência a dano mental 10 e paranormal 5. Além disso, quando é alvo de um efeito paranormal que permite um teste de Vontade para reduzir o dano à metade, você não sofre dano algum se passar.",
        },
        {
          nex: 99,
          name: "Presença do Medo",
          description: "Você aprende o ritual Presença do Medo.",
        },
      ],
    },
    {
      name: "Lâmina Paranormal",
      summary:
        "Alguns ocultistas preferem ficar fechados em suas bibliotecas estudando livros e rituais. Outros preferem investigar fenômenos paranormais em sua fonte. Já você, prefere usar o paranormal como uma arma. Você aprendeu e dominou técnicas de luta mesclando suas habilidades de conjuração com suas capacidades de combate. Apesar do nome, membros dessa trilha podem utilizar tanto armas corpo a corpo quanto de ataque à distância.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Lâmina Maldita",
          description:
            "Você aprende o ritual Amaldiçoar Arma e seu custo é reduzido em –1 PE. Além disso, você pode usar Ocultismo, em vez de Luta ou Pontaria, para testes de ataque com a armas amaldiçoadas.",
        },
        {
          nex: 40,
          name: "Gladiador Paranormal",
          description:
            "Sempre que acerta um ataque em um inimigo, você recebe 2 PE temporários. Você pode ganhar um máximo de PE temporários por cena igual ao dobro do seu limite de PE. PE temporários desaparecem no final da cena, em caso de crítico você recene 4 PE ao invés de 2. Além disso você soma sua presença no dano de ataques feitos com armas amaldiçoadas.",
        },
        {
          nex: 65,
          name: "Conjuração Marcial",
          description:
            "Uma vez por rodada, quando você lança um ritual com execução de uma ação padrão, pode gastar 2 PE para fazer um ataque como uma ação livre.",
        },
        { nex: 99, name: "Lâmina do Medo", description: "Você aprende o ritual Lâmina do Medo." },
      ],
    },
    {
      name: "Exorcista",
      summary:
        "Da escuridão da noite, quando as sombras se tornam mais densas, emerge um chamado desesperado. Um grito sufocado pela presença maligna que assola uma alma atormentada. É então que o exorcista se ergue para enfrentar o paranormal. Com sua fé como escudo e suas palavras como espada, independente de sua religião ou crença, você mergulha na escuridão, onde a Realidade e o Outro Lado travam uma batalha pelo medo humano.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Revelação do Mal",
          description:
            "Qualquer que seja sua fé, seus estudos teológicos o prepararam para perceber os sinais do paranormal. Você recebe treinamento em Religião ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, pode usar essa perícia no lugar de Investigação e Percepção para notar e encontrar seres, rastros ou pistas que tenham traços paranormais no lugar de Ocultismo.",
        },
        {
          nex: 40,
          name: "Poder da Fé",
          description:
            "Sua fé e o estudo de suas doutrinas religiosas alimentam suas defesas mentais e espirituais. Você se torna veterano em Religião ou, se já for veterano, recebe +1d20 nessa perícia. Quando falha em um teste de resistência, você pode gastar 2 PE para repetir o teste usando Religião, mas deve aceitar o resultado da segunda rolagem, mesmo que seja menor que a primeira.",
        },
        {
          nex: 65,
          name: "Parareligiosidade",
          description:
            "Você conjura rituais com uma intensidade tão fervorosa que potencializa seus efeitos. Quando conjura um ritual, você pode gastar +2 PE para adicionar a ele um efeito equivalente ao de um catalisador ritualístico a sua escolha.",
        },
        {
          nex: 99,
          name: "Chagas da Resistência",
          description:
            "Por meio de sua fé, sua mente consegue extrair forças de seu corpo para suportar qualquer agressão. Quando sua Sanidade é reduzida a 0, você pode gastar 6 PE para, em vez disso, ficar com SAN 1. Além disso você aumenta em +1 a quantidade de rodadas até enlouquecer.",
        },
      ],
    },
    {
      name: "Possuído",
      summary:
        "Você nunca quis contato com o Outro Lado, mas ele parece ter especialmente escolhido você para perseguir. Desde que consegue lembrar, você estava predestinado a essa maldição, como se o paranormal estivesse crescendo em seu interior antes mesmo de seu nascimento… E assim, você foi empurrado para uma batalha sem fim… Sem opção, só lhe resta lutar, enquanto o paranormal dentro de você aflora cada vez mais.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Poder Não Desejado",
          description:
            "Você sente o paranormal tomando forma em seu interior. Ele oferece um poder assustador, mas ao mesmo tempo exige que você siga o caminho que ele escolheu. Sempre que receber um novo poder de ocultista, em vez disso você pode receber o poder Transcender. Entretanto, você possui uma reserva paranormal alimentada pela presença em seu interior. Essa reserva é representada por pontos de possessão (PP); seu total de PP é igual a 3, mais 2 pontos para cada poder Transcender que possui. O limite de PP que você pode gastar por turno é igual à sua Presença; para cada PP gasto, você recupera 10 PV ou 3 PE ou 5 SAN. Você recupera 1 PP a cada ação de interlúdio dormir.",
        },
        {
          nex: 40,
          name: "As Sombras Dentro de Mim",
          description:
            "Cada vez mais a Entidade cresce dentro de você, tomando seus músculos e guiando seus movimentos. Sua recuperação de PP aumenta para 2 por ação dormir. Além disso, você pode gastar 2 PE para permitir que sua Entidade controle temporariamente seu corpo. Você assume uma postura desnatural que permite movimentos bizarros e silenciosos; você recebe +5 em Acrobacia, Atletismo, Furtividade e Reflexos por uma rodada e, se estiver em uma cena de furtividade (veja p. 92), nesta rodada o aumento em sua visibilidade por qualquer ação é reduzido em –1.",
        },
        {
          nex: 65,
          name: "Ele Me Ensina",
          description:
            "Mais do que apenas uma força, o paranormal lentamente se torna uma voz, sussurrando segredos em sua mente. Escolha entre receber a afinidade de um poder que não seja do seu elemento ou receber o primeiro poder de uma trilha de ocultista que não a sua. Você precisa atender os pré-requisitos do poder. NEX 99% - Tornamo-nos Um; Desabrochando em seu interior, o paranormal se manifesta como uma dádiva poderosa. Baseado no elemento com que tem afinidade, você recebe um dos poderes a seguir: Presente da Obsessão (Sangue). Uma vez por cena, você pode gastar 6 PE para recuperar 50 PV. Quando faz isso, até o início do seu próximo turno, os bônus por treinamento em suas perícias baseadas em Força e Vigor, e em Intimidação, mudam para +35. As demais perícias baseadas em Presença mudam para –10. Você pode ativar esse poder mesmo inconsciente. A cada vez que usa este poder, você deve fazer um teste de Vontade (DT 15 + 5 para cada vez que usou este poder na mesma Cena). Se falhar, você fica com -10 em perícias interpessoais pelo resto da missão. - Presente do Tempo (Morte): Uma vez por rodada, você pode gastar 8 PE para receber um turno adicional na última contagem de iniciativa da rodada. Você pode ativar essa habilidade mesmo inconsciente. A cada vez que usa este poder, você deve fazer um teste de Fortitude (DT 15 + 5 para cada vez que usou este poder na mesma Cena). Se falhar, perde 1d6 pontos de PE para cada vez que usou esse poder nesta Cena pelo resto da missão. Presente do Saber (Conhecimento): Uma vez por cena, você pode gastar 6 PE para reescrever uma fração de seu próprio ser. Você recebe um poder qualquer até o fim da cena. Você deve cumprir os pré- requisitos do poder escolhido, e não pode escolher poderes de trilha de NEX 99%. A cada vez que usa este poder, você deve fazer um teste de Vontade (DT 15 + 5 para cada vez que usou este poder na mesma missão). Se falhar, perde 1d6 pontos de Sanidade para cada vez que usou esse poder nesta missão pelo resto da missão. Presente do Caos (Energia): Uma vez por rodada, você pode gastar 6 PE para mudar as regras e passar em um teste automaticamente. A cada vez que usa este poder, você deve fazer um teste de vontade (DT 15 + 5 para cada vez que usou este poder na mesma missão). Se falhar, seu próximo teste é uma falha crítica.",
        },
      ],
    },
    {
      name: "Parapsicólogo",
      summary:
        "Você esteve em um meio de pessoas dedicadas a cuidar da mente humana… Mas, quando descobriu a maior ameaça para a nossa psique, descobriu também que seus colegas não passavam de tolos céticos. Quando você falou sobre o paranormal, eles apenas riram. Desprezado pela academia, você decidiu perseguir a verdade sozinho. Afinal, a diferença entre o remédio e o veneno é a dosagem. Se o paranormal pode ser usado para perturbar, também pode ser usado para sanar. Ele só precisa ser estudado, analisado e aplicado por alguém competente como você, mesmo que isso custe sua vida. Especial: para escolher esta trilha, você precisa ser treinado em Profissão (psicólogo).",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Terapia",
          description:
            "Por meio de seus estudos parapsicológicos, você começa a compreender os efeitos do paranormal sobre a mente humana. Você pode usar Profissão (psicólogo) como Diplomacia. Além disso, uma vez por rodada, quando você ou um aliado em alcance curto falha em um teste de resistência contra um efeito que causa dano mental, você pode gastar 2 PE para fazer um teste de Profissão (psicólogo) e usar o resultado desse teste no lugar do teste de resistência falho. Além disso você pode usar sua ação de interlúdio para aumentar a recuperação de sanidade em dobro de uma quantidade de jogadores igual a sua presença.",
        },
        {
          nex: 40,
          name: "Palavras-chave",
          description:
            "Combinando psicologia e estudos do Outro Lado, você desenvolveu técnicas e sabe o que dizer para restaurar a sanidade de seus pacientes. Quando passa em um teste de perícia para acalmar (veja OPRPG, p. 44), você pode gastar uma quantidade de pontos de esforço até seu limite de PE. Para cada 1 PE gasto desta forma, a pessoa que está sendo tratada recupera 1 ponto de Sanidade.",
        },
        {
          nex: 65,
          name: "Reprogramação Mental",
          description:
            "Ignorando os avisos de cautela de seus pares, você descobriu como hipnotizar e manipular a mente humana para reprogramar suas capacidades. Você pode gastar 5 PE e uma ação de interlúdio para manipular o cérebro de outra pessoa voluntária em alcance curto (essa pessoa também gasta sua ação de interlúdio). Até o próximo interlúdio, a pessoa recebe, à escolha dela, um poder geral, um poder da própria classe ou o primeiro poder de uma trilha que não a dela, acreditando que isso sempre fez parte de sua vida. A pessoa precisa cumprir os pré-requisitos do poder escolhido.",
        },
        {
          nex: 99,
          name: "A Sanidade Está Lá Fora",
          description:
            "Graças aos seus estudos, a capacidade de curar a mente humana de (quase) todas as mazelas está ao seu alcance. Você pode gastar uma ação de movimento e 3 PE para remover todas as condições de medo ou mentais de uma pessoa adjacente (incluindo você mesmo).Além disso você pode gastar 5 PE para deixar a si mesmo ou outra pessoa completamente imune a dano mental pelo resto da cena.",
        },
      ],
    },
    {
      name: "Invocador",
      summary:
        "Você adora o Outro Lado, e sabe que nada é mais forte que ele. Sabendo disso, você percebeu que a única coisa que pode matar as criaturas do Outro Lado, é o próprio Outro Lado. Porém você sabe que o Paranormal não é amigável e talvez, se o usar, pode acabar levando sua vida.",
      status: "rework",
      abilities: [
        {
          nex: 10,
          name: "Bestiário Paranormal",
          description:
            "O ocultista ganha o ritual Invocação, o paranormal está colaborando com sua vitória, uma vez por combate você pode gastar 3 PE e fazer um teste de ocultismo (DT 25) para forçar uma criatura invocada a fazer qualquer coisa que desejar (menos suicídio), vontade anula, deve realizar esse teste a cada rodada para manter a criatura sob controle.",
        },
        {
          nex: 40,
          name: "Conexão Paranormal",
          description:
            "Você aprende o ritual Invadir Mentes, ele custa -1 PE para você. Você agora pode utilizar o ritual de Invadir Mente para enxergar e ouvir pelos sentidos da criatura. Além disso, você passar a poder realizar a ação de comandar a criatura como ação livre.",
        },
        {
          nex: 65,
          name: "Familiar Paranormal",
          description:
            "Ganha uma criatura paranormal com sua afinidade para te seguir (O dobro do seu VD como máximo). A criatura pode seguir suas ordens ou não, dependendo do elemento base (mediante ao elemento, existe um teste para controlar a criatura). A invocação desta criatura pode ser feita em combate por 1 PE, e logo antes de morrer ela se esconde do Outro Lado (A criatura pode fazer algumas tarefas simples, como ações de movimento e/ou padrão, ou outras a critério do mestre). Criaturas de Sangue: Teste de Vontade na Criatura. Se o Invocador passar, ela segue as suas ordens. Criaturas de Morte: Teste de Vontade da Criatura. Se a criatura passar, ela não segue as ordens de ninguém. Criaturas de Conhecimento: Teste de Ocultismo contra a criatura. Se passar, a criatura segue as ordens do invocador. Criaturas de Energia: O mestre rola 1d4 e caso o valor seja par, a criatura segue as ordens do invocador.",
        },
        {
          nex: 99,
          name: "Medo (In)controlável",
          description:
            "O ocultista aprende um dos rituais: Medo Controlador ou Medo Incontrolável. Sua mente, seu corpo e sua alma foram meticulosamente moldados pelo Outro Lado e sua determinação sempre guiou seus passos. Antes, o sobrenatural era uma guerra invisível além de sua compreensão e alcance, mas agora essa guerra veio parar diretamente em suas mãos. Mesmo que o mundo caia a sua volta, você não fraquejará. O Paranormal te revelou verdades que você não pode negar. Seu mundo virou completamente de ponta cabeça ao ver que entidades muito mais fortes que você eram reais. Entretanto, como suas convicções sempre se mantiveram sólidas, você irá lutar nesse caos, seja para mostrar a verdadeira luz para esse mundo de trevas, seja para buscar a verdade que foi forçada em você. Além de sua notável vontade, devotos são conhecidos por ajudarem muito no campo de batalha, com uma vasta gama de possibilidades, seja na parte investigativa, de combate ou até mesmo paranormal das missões.",
        },
      ],
    },
  ],
};
const devoto: ClassCatalog = {
  name: "Devoto",
  abilities: progression("Devoto", "(conforme a tabela da classe)", [
    ...[
      {
        nex: 5,
        name: "Benção Maldita",
        description:
          "Quando um aliado fizer um teste de uma perícia (exceto Luta e Pontaria. ), você pode gastar 2 PE para somar +1d6 no resultado do teste dele. Conforme avança de NEX, você pode gastar +1 PE para aumentar o dado de bônus (+1d8 em NEX 40%, +1d10 em NEX 75%).",
        status: "",
      },
      {
        nex: 5,
        name: "Disruptura",
        description:
          "Seu relacionamento com o Paranormal é o que te diferencia dos outros. Seu encontro foi caótico e cruel, mas tudo que o Outro Lado te oferece garante a sua devoção. Você pode conjurar rituais de 1º círculo. Conforme você aumenta seu NEX, pode lançar rituais de círculos maiores (2º círculo com NEX 25%, 3º círculo com NEX 55% e 4º círculo com NEX 85%). Você começa com dois rituais de 1º círculo. Sempre que desbloqueia um novo círculo, aprende dois rituais desse mesmo círculo ou de anteriores. Esses rituais não contam no seu limite de rituais conhecidos. Durante cenas de interlúdio é possível realizar uma ação especial chamada “Comungar com o outro lado” que permite que você troque os seus rituais conhecidos por outros rituais em uma quantidade igual a sua PRE.",
        status: "",
      },
    ],
  ]),
  powers: [
    {
      name: "Imbuir Maldições",
      description:
        "Uma vez por missão, você pode amaldiçoar um acessório ou arma sacrificando 3 PE, 1 componente ritualístico e gastando uma cena de interlúdio inteira. A maldição deve ser do mesmo elemento que o componente utilizado. Todos os efeitos se aplicam a ela, e você pode usá-la mesmo que não tenha patente suficiente, porém quando a missão terminar esta maldição se dissipa. Pré-requisito: NEX 30 %.",
      status: "",
    },
    {
      name: "Criar Selo",
      description:
        "Você sabe fabricar selos amaldiçoados e consumíveis paranormais. Escolha um ritual que você conheça para gravar no selo. O processo de fabricação gasta uma hora e um número de PE iguais ao custo de conjurar o ritual. No final do processo, faça um teste de Ocultismo (DT 15 + PE gastos). Se passar, você cria o selo. Você pode ter um número máximo de selos criados a qualquer momento igual à sua Presença. O resultado do teste de ocultismo influência na qualidade do item ou selo criado.",
      status: "",
    },
    {
      name: "Envolto em Mistério",
      description:
        "Sua aparência e postura assombrosas o permitem manipular e assustar pessoas ignorantes ou supersticiosas. O mestre define o que exatamente você pode fazer e quem se encaixa nessa descrição. Como regra geral, você recebe +10 em Enganação e Intimidação contra pessoas não treinadas em Ocultismo.",
      status: "",
    },
    {
      name: "Guarda Maldita",
      description:
        "Você recebe o dobro da sua Presença em resistência a dano paranormal. Pré-requisito: PRE 3 e NEX 45 %.",
      status: "",
    },
    {
      name: "Percepção Individual",
      description:
        "Você pode gastar 3 PE durante uma cena de interlúdio para ganhar 1 ação de interlúdio adicional. Você não pode recuperar esses PE gastos nesse mesmo interlúdio.",
      status: "",
    },
    {
      name: "Mau Olhado",
      description:
        "Uma vez por rodada, você pode gastar 2 PE e uma reação para fazer um alvo receber - 2D20 em seu próximo teste.",
      status: "",
    },
    {
      name: "Barganha com a Entidade",
      description:
        "Você uma vez por cena, pode gastar 2 PE e 1 ponto de Sanidade para ganhar +5 e + 1D20 em um teste de procurar pistas. Pré-requisito: Treinado em Investigação.",
      status: "",
    },
    {
      name: "Baseado na Fé",
      description:
        "Uma vez por rodada, você pode gastar 2 PE para trocar qualquer teste (exceto Luta, Pontaria e Ocultismo) para um teste de Religião com Int. Pré-requisito: PRE 2.",
      status: "",
    },
    {
      name: "Relíquia Especial",
      description: "Você pode escolher ter uma vestimenta ou utensílio com uma categoria a menos.",
      status: "",
    },
    {
      name: "Cópia Perfeita",
      description:
        "Você uma vez por cena, pode replicar perfeitamente uma habilidade ou poder de classe que algum aliado tenha utilizado nessa mesma cena. Os efeitos, duração e custos são os mesmos da habilidade replicada. Você não pode replicar a habilidade de alguém que tenha usado essa habilidade nessa cena. Você ainda deve cumprir os requisitos. Pré- requisito: NEX 60%.",
      status: "",
    },
    {
      name: "Identificação Profana",
      description:
        "Você pode gastar 2 PE para ganhar +10 nos testes de identificar objetos e rituais.",
      status: "",
    },
    {
      name: "Concentração Forçada",
      description:
        "Sua concentração para conjurar rituais é superior. Suas penalidades de concentração são sempre um nível abaixo, de Terrível para Ruim ou de Ruim para nenhuma. Pré- requisito: INT 2 ou PRE 2.",
      status: "",
    },
    {
      name: "Blasfêmia",
      description: "Você recebe +5 em testes de Intuição, Enganação ou Diplomacia.",
      status: "",
    },
    {
      name: "Livramento",
      description:
        "Uma vez por cena , você pode sacrificar 2 PE e 2 de SAN para se livrar imediatamente dos efeitos de um item amaldiçoado, ignorando tal efeito apenas nesse momento.",
      status: "",
    },
    {
      name: "Livro do Paraíso",
      description:
        "Você cria um grimório, que armazena textos da realidade. Uma vez por cena, você pode gastar uma ação completa para folhear e ler os textos, ao fazer isso você recupera seu limite de PE em PE temporários.",
      status: "",
    },
    {
      name: "Postura Defensiva",
      description: "Você soma seu Intelecto na Defesa e recebe +1D20 em testes de resistência.",
      status: "",
    },
    {
      name: "Projétil do Submundo",
      description:
        "Você aprende a criar Projéteis amaldiçoados de um elemento que você escolher, porém ele só pode ser aplicado em armas de longa distância. Pré-requisito: PRE 2, treinado em Ocultismo.",
      status: "",
    },
    {
      name: "Recuperação Rápida",
      description:
        "Uma vez por cena, você pode gastar 2 PE e uma reação para tirar uma condição mental ou de sentidos sua ou de um aliado adjacente.",
      status: "",
    },
    {
      name: "Relíquia Ungida",
      description:
        "Escolha uma arma corpo a corpo, ao amaldiçoar essa arma pela primeira vez, sua categoria é aumentada em I, ao invés do comum. Pré-requisito: FOR 3 ou AGI 3.",
      status: "",
    },
    {
      name: "Remanejar Espaço",
      description:
        "Você recebe +2 espaços de inventário, além disso componentes e catalizadores ritualísticos tenham seu espaço reduzido em 0,5.",
      status: "",
    },
    {
      name: "Proteção Superior",
      description:
        "As proteções lhe cedem resistência a dano físico 3 e +2 na Defesa. Pré- requisito: AGI 2.",
      status: "",
    },
    {
      name: "Até o Último Homem",
      description:
        "Mesmo quando não existem mais opções, mesmo quando não há luz no fim do túnel, o outro lado lhe faz levantar. Você recebe uma quantia de Pontos de Manifestação (PM) igual ao seu limite de PE + sua Presença. Cada PM pode ser trocado por PE, PV ou Sanidade temporários. A taxa de conversão é de 2 PO por 1d3 PE, 1d6 de Sanidade ou 1d12 PV. Também é possível gastar 3 PM para rolar novamente um teste recém realizado. Pré-requisito: Treinado em Vontade.",
      status: "",
    },
    {
      name: "Defensor Eloquente",
      description:
        "Ao salvar um aliado do estado Enlouquecendo, você consegue estabilizá-lo temporariamente. Ele recupera 1d6 de SAN e recebe RD 5+PRE Mental durante 1d4 rodadas. Pré- requisitos: Veterano em Diplomacia ou Religião.",
      status: "",
    },
    {
      name: "Presença Apaixonante",
      description:
        "O seu contato com outro lado lhe moldou de forma inimagináveis, lhe dando uma presença que atrai a atenção dos outros, você sabe disso e não pensa duas vezes antes de usá-lo ao seu favor. Ao aproveitar a sensação que ele causa, você expressa uma confiança que acelera os batimentos cardíacos das outras pessoas e faz com que elas acreditem que, estando ao seu lado, tudo vai ficar bem — mesmo que você saiba que esse não é o caso. Você recebe +5 em testes para mudar atitude de um NPC e, ao falhar em testes envolvendo persuadir ou mentir, pode gastar 3 PE para tentar mais uma vez. Além disso, gastando uma ação completa, você pode usar esse poder com uma plateia inteira ou multidão como se fossem apenas uma pessoa a ser convencida.",
      status: "",
    },
    {
      name: "Imbuir Envoltório",
      description:
        "Seu corpo usa o Paranormal para se revestir em uma película protetora que se alimenta da realidade. No início de cada cena rituais pessoais podem ser usados como ação de movimento, você deve obrigatoriamente usar um ritual em si mesmo ou perder 1d4 de Sanidade. Se não o fizer, a película não terá efeito nesta cena. Enquanto ela estiver ativa, você recebe RD a dano físico igual ao seu Intelecto ou Presença. Com 55% de NEX ou mais, esta RD serve para todos os tipos de dano, exceto mental. Pré-requisito: NEX 30%.",
      status: "",
    },
    {
      name: "Imbuir Arma",
      description:
        "Ao utilizar uma arma, pode “imbuir” ela com uma aura paranormal, servindo como uma ponte para o Outro Lado. Desta forma, some seu Intelecto ou Presença nas rolagens de dano com essa arma (o bônus é multiplicado em ataques críticos). Pré-requisitos: INT 3 ou PRE 3.",
      status: "",
    },
    {
      name: "Manto das Sombras",
      description:
        "Você utiliza as distorções ritualísticas para ludibriar a percepção de seus oponentes. Gastando uma ação de movimento e 2 PE, para momentaneamente aplicar a maldição Sombria a suas roupas momentaneamente, para manter tal efeito é necessário mantê-lo sustentado.",
      status: "",
    },
    {
      name: "Memória Simbólica",
      description:
        "Seu olhar tem facilidade em memorizar símbolos como se fossem a letra de uma música. Ao ver o símbolo de um ritual que ainda não conhece, você é bem-sucedido no teste de Identificar Ritual . Além disso, após identificá-lo, como reação, você pode fazer um teste de Ocultismo (DT 20 + 5 para cada círculo do ritual acima do 1º Círculo). Se tiver um sucesso, você é capaz de conjurar o ritual até o fim da próxima cena. Depois desse período, os detalhes se esvaem da sua mente, fazendo com que você seja incapaz de reproduzir o símbolo novamente. Você só consegue memorizar um ritual por vez e todas as demais regras de conjuração seguem iguais. Por exemplo, você não conseguirá conjurar um ritual que memorizou caso ele seja de um Círculo acima do que você conhece.",
      status: "",
    },
    {
      name: "Veneração Macabra",
      description:
        "O Outro Lado não só te escolheu como te adora. Seus rituais e habilidades de classe e trilha custam -1 PE. Pré-requisito: NEX 30%.",
      status: "",
    },
    {
      name: "Fundir Maldições",
      description:
        "Você pode manipular as maldições em alguns itens. Se você adquiriu este poder através do elemento Sangue, por exemplo, pode mover os efeitos causados por um item amaldiçoado de Sangue para outro objeto. O segundo item pode conter maldições (os efeitos acumulam) desde que sejam de Sangue. Usar esse poder gasta 5 PE e uma ação de interlúdio. A fusão dos 2 dura pelo resto da cena, após isso eles se separam e voltam ao normal.",
      status: "",
    },
    {
      name: "Anticorpos",
      description:
        "Seu corpo foi fortalecido pelo outro lado, por isso possui mais anticorpos que o normal e consegue reagir de forma mais eficiente e rápida. Ao usar a ação de interlúdio Dormir, você soma seu Vigor ao Limite de PE para contabilizar os PV e PE recuperados. Além disso, ao sofrer uma Doença ou Veneno, pode gastar 1 PE para receber +1d20 no teste de resistência.",
      status: "",
    },
    {
      name: "Presente Macabro",
      description:
        "Você pode escolher receber o poder de classe de outra classe contanto que cumpra os requisitos da mesma.",
      status: "",
    },
  ],
  tracks: [
    {
      name: "Corrompido",
      summary:
        "Tudo era uma mentira. A sua vida inteira você acreditou em algo que em face ao Paranormal era a mais pura e completa mentira. Em meio ao seu choro, sua dor, seu desespero, você percebe que não existe nada que irá te salvar. Você está sozinho. O mundo virou de cabeça para baixo e nada mais importa. Então, qual o problema em queimar tudo?",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Descrente",
          description:
            "Você ganha resistência à dano mental igual ao valor da sua Presença somado com o valor de Intelecto. Além disso, você recebe +1D20 em testes relacionados ao paranormal.",
        },
        {
          nex: 40,
          name: "Amaldiçoado",
          description:
            'Uma vez por cena, você pode gastar 4 PE e 1 ponto de SAN para amaldiçoar algum acessório ou arma com qualquer Maldição, até o final da cena. O objeto não tem sua categoria aumentada. Como opção, você pode "amaldiçoar" algum de seus inimigos, que deve fazer um teste de Vontade contra a sua DT PRE. Caso falhe, todas as suas habilidades e rituais tem +2 PE de custo de lançamento e ele tem -1D20 em testes de resistência contra efeitos paranormais, até o final da cena.',
        },
        {
          nex: 65,
          name: "Transferir Mentiras",
          description:
            'Você sacrifica 5 pontos de Sanidade permanentes para aprender a como "projetar" a sua agonia. Uma vez por rodada, gastando 2 PE, você pode transferir metade de um dano balístico ou paranormal (que não seja de Medo) que você levou para um ser em curto alcance.',
        },
        {
          nex: 99,
          name: "Arauto do Caos",
          description:
            'Todas as suas ações de saque se tornam ações livres. Toda ação em combate sua deve ser decidida através do "Roleta Maluca" que é explicada a seguir.',
        },
      ],
    },
    {
      name: "Tenébrico",
      summary:
        "Seu objetivo é espalhar a maior quantidade de pânico e medo possível, você deve ser a causa da ruína da Membrana. Desde o seu encontro com o Paranormal, algo te clama no Outro Lado. Você sente isso correndo pelas suas veias, dançando na sua mente, se alojando em sua alma. Algo abismal, primitivo, insuportável. Medo. Ele te clama, te escolhe, te possui.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Olhar Apavorante",
          description:
            "Você ganha + 1D20 e +5 nos testes de Intimidação. Uma vez por cena você pode usar sua ação padrão para encarar um alvo, o alvo tem direito a um teste de Vontade. Porém, caso falhe no teste de Vontade, fica Apavorado.",
        },
        {
          nex: 40,
          name: "Desespero Eterno",
          description:
            "Uma vez por rodada você pode entrar na mente de um alvo sacrificando 2 PE. Fazendo isso, você faz o alvo reviver ou presenciar seu medo mais profundo de frente. O alvo tem direito a um teste de Vontade contra a sua DT PRE + Enganação. Caso falhe, o alvo fica Pasmo e recebe a mesma quantidade de sua Presença em D8 de dano mental, ou seja, se você tiver 3 de PRE, seu alvo receberá 3D8 pontos de dano Mental. Se passar, reduz o dano à metade e evita condição.",
        },
        {
          nex: 65,
          name: "Presença Sufocante",
          description:
            "Você recebe +1d10 nos resultados de seus testes contra a Presença Perturbadora de criaturas. Além disso, você pode gastar 4 PE e uma ação livre no seu primeiro turno contra todos os seres escolhidos que estejam no mesmo local que você. Todos devem fazer um teste de Vontade contra a sua DT PRE. Falhando no teste, recebem 3D6 pontos de dano Mental e ficam Indefesos pelo resto da rodada. Caso passem, reduzem o dano à metade e ficam Alquebrados até o final da cena.",
        },
        {
          nex: 99,
          name: "Invocar o Abismo",
          description:
            "Após o primeiro uso desse poder, suas sanidade é reduzida pela metade permanentemente. Você pode uma vez por cena realizar uma das seguintes ações: -Ecoar Sussurros Impossíveis: Uma verdade impossível é mantida dentro da mente de um alvo. Ele é reduzido à 1 ponto de SAN e não pode ser curado por meios mundanos, apenas melhorando sob influência do paranormal. -Estilhaçar Barreira Mental: Aquilo que impedia o alvo ser completamente consumido pelo paranormal já não existe mais. Utilizar esse poder aumenta o NEX do alvo em um nível. Caso, ele chegue em 100% se transforma em uma criatura do mesmo elemento que tem afinidade de VD 180 ou 200, o que for maior. -Consumir Energia Potencial: Todas as forças de vontade e esforço são retiradas a força do alvo. Ele tem seus PE reduzidos à 0 até o final da cena. O alvo pode recuperar esses pontos caso tenha alguma habilidade ou item.",
        },
      ],
    },
    {
      name: "Insaciável",
      summary:
        "Você precisa do Outro Lado para sobreviver, literalmente. No seu encontro com o Paranormal, algo deu errado e alguma coisa se emaranhou na sua força vital. Isso despertou em você uma fome, uma necessidade de consumir, de devorar.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Vampirismo",
          description:
            "O sangue é a sua principal forma de alimento. Uma vez por cena, ao consumir sangue que não seja o seu você recupera 2d6 pontos de vida. Além disso, caso utilize a ação alimentar-se numa cena de interlúdio, com sangue que não seja seu, e dormir nesse mesmo interlúdio, a recuperação de PV se torna quadruplicada. Você deve consumir sangue 1 vez por dia se não recebe a condição Fraco e começa a perder 1D4 SAN por hora, ficar 2 dias sem beber sangue fica debilitado e a perda de SAN aumentar para 1d6, após 3 dias entra em estado morrendo se sangue não for consumido.",
        },
        {
          nex: 40,
          name: "Sede de Sangue",
          description:
            "Ao beber o sangue de uma criatura ou pessoa que tenha contato com o paranormal, você pode utilizar uma habilidade ou poder da mesma até a próxima rodada ou até o fim da cena de investigação gastando os mesmos PE ou recursos que ela gastaria, porém se for uma criatura você também toma 2d6 de sanidade que não pode ser mitigado. Além disso o poder Vampirismo ao invés de uma vez por cena, se torna uma vez por rodada.",
        },
        {
          nex: 65,
          name: "Hora do Banquete",
          description:
            "Você pode gastar 2 PE e uma ação de movimento pra absorver o paranormal a sua volta, todas as criaturas em alcance médio recebem - 2D20 em testes de resistência até sua próxima rodada. Criaturas do mesmo elemento do qual você tem afinidade recebem + 2D20 e criaturas do elemento oprimido ao da sua afinidade recebem - 2D20 em todos os testes que fizerem.",
        },
        {
          nex: 99,
          name: "Besta Paranormal",
          description:
            "Seu corpo foi transformado em algo inumano, seu corpo e consciência não trazem mais resquícios humanos, não só a sua mente mas tudo aquilo que te compõe tem mais conexão com o Outro Lado do que com a realidade. Você pode sacrificar 2 pontos de Sanidade permanentemente para recuperar todos seus pontos de vida ao consumir uma criatura, pessoa ou animal. Além disso você se torna capaz de gastar 2 PE para desfazer seu corpo em gotículas de sangue e reaparecer em até alcance médio.",
        },
      ],
    },
    {
      name: "Obcecado",
      summary:
        "Desde o seu encontro com o Paranormal, você sente um chamado intenso e primordial do Outro Lado. Você precisa dele do mesmo jeito que ele precisa de você. O Paranormal te invade, te deseja, te obriga a segui-lo.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "O Chamado",
          description:
            "Um sussurro insistente se instala no fundo de sua mente, ainda indistinguível mas você sabe que aquele é o seu caminho. Um Elemento te atrai, como uma abelha atrás de pólen, com se fosse destino. Escolha um Elemento para trilhar o caminho. Você recebe +5 em DT de rituais e poderes deste elemento e +5 RD deste elemento.",
        },
        {
          nex: 40,
          name: "Vortéx",
          description:
            "Seu corpo passa a se tornar uma ponte de conexão entre sua Entidade e a realidade, fazendo com que a sua presença comece a ser nociva e interferir na Membrana. O custo para lançar rituais ou ativar habilidades do elemento escolhido na habilidade anterior é reduzido em -1 PE . Além disso, você recebe + 1D20 em testes para resistir a rituais desse mesmo elemento.",
        },
        {
          nex: 65,
          name: "Discípulo Fiel",
          description:
            "Seus esforços não são ignorados. Suas batalhas chamam atenção do seu Elemento e você será recompensado. Escolha mais dois rituais de círculos que possa lançar do Elemento escolhido, esses rituais não contam no seu limite de rituais conhecidos. Além disso rituais desse elemento ganham + 1 dado seja de dano ou de cura de acordo com o tipo de ritual.",
        },
        {
          nex: 99,
          name: "Um com o Elemento",
          description:
            "Você conseguiu, depois de tanta dedicação, suor e dor, você conseguiu. Você se tornou um com o Elemento. Todos os seus rituais do elemento escolhido causam dano e efeitos máximos. Essa habilidade se estende à formas superiores desses mesmos rituais.",
        },
      ],
    },
    {
      name: "Receptáculo",
      summary:
        "O Outro Lado sussurra verdades em sua mente. Você é o receptáculo perfeito, melhor do que qualquer ocultistinha por aí. O Outro Lado te mostra que essa Realidade precisa de um novo líder, alguém para espalhar a verdade e manter a ordem e por que não você?",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Primeiros Passos",
          description:
            "Você pode, uma vez por cena gastar 2 PE e uma ação padrão para se concentrar e buscar respostas do Outro Lado. Ao fazer isso, você tem que lançar 1d6, sempre que cair um valor entre 1 e 5, o valor será a quantidade de palavras que o Outro Lado pode usar pra te responder, o mestre deve responder da melhor forma possível dentro desse limite de palavras. Se na rolagem cair o valor 6, o Outro Lado inunda sua mente com suas regras incompreensíveis, assim fazendo você perder 1 ponto de sanidade.",
        },
        {
          nex: 40,
          name: "Influência Paranormal",
          description:
            "Escolha um atributo que não poderá ser trocado posteriormente. Você pode gastar 2 PE para conseguir + 2D20 em testes baseados no atributo escolhido. Além disso, você pode gastar +1 PE para conseguir +5 nesse mesmo teste.",
        },
        {
          nex: 65,
          name: "Filho do Elemento",
          description:
            "Você ganha +1 no atributo condizente com o elemento em que tem afinidade (Sangue: FOR ou VIG, Morte: PRE, Energia: AGI e Conhecimento: INT), podendo ultrapassar o limite de 5. Além disso, você pode escolher outro atributo para ser influenciado por Influência Paranormal.",
        },
        {
          nex: 99,
          name: "Divindade",
          description:
            "Você dobra todos os seus PVs e PEs, pode pegar mais um poder paranormal do elemento ao qual tem afinidade, ganha +3 Espaços no inventário e +3 na Defesa, além de poder colocar uma quantidade de perícias que seja Expert igual ao seu INT, no nível Mestre, tendo +20 nas rolagens. Porém, sua sanidade é reduzida permanentemente ao valor inicial da classe e os danos mentais que recebe, não podem mais ser reduzidos à metade, tendo que sofrê-los por completo.",
        },
      ],
    },
    {
      name: "Templário",
      summary:
        "Você sempre sentiu certa santidade na violência. Pelas suas mãos, pela sua força , pelo seu poder, é possível manter a ordem natural das coisas. Você é o carrasco daqueles que ficarem em seu caminho. Você dizimaria qualquer um que contrarie sua missão, e o paranormal lhe auxiliará nessa tarefa.",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Fúria Maldita",
          description:
            "Você recebe + 2 na margem de ameaça de todos os ataques corpo a corpo. Além disso , sempre que acertar um ataque crítico em um inimigo você recebe + 1 PE Temporário . Os pontos adicionais recebidos aparecem ao final da cena.",
        },
        {
          nex: 40,
          name: "Destruição Sobrenatural",
          description:
            "Uma vez por rodada, quando faz um ataque corpo a corpo, você pode gastar 2 PE para desferir um golpe destruidor que utilizar a própria energia paranormal para amplificá-lo. Você soma +1d8 na rolagem de dano de acordo com tipo de dano da arma. A cada 10% de NEX o dano aumenta em +1d8.",
        },
        {
          nex: 65,
          name: "Assassino Frenético",
          description:
            "Quando algum ser for finalizado pelas suas mãos , todos os outros seres em alcance longo ou menor , que tenham linha de visão com a cena , precisam fazer teste de Vontade contra sua DT PRE, para não ficarem pasmos. Caso passem , ficam apavorados. Além disso, o dano da Destruição Sobrenatural passa a ser do mesmo tipo da sua Afinidade.",
        },
        {
          nex: 99,
          name: "Executor",
          description:
            "Você pode gastar 3 PE para adicionar + 1 no multiplicador de crítico de seus golpes , depois disso , pode gastar mais 3 PE adicionais para receber + 1 no multiplicador adicionalmente. Tendo limite de + 3 no multiplicador. Como opção a isso , você pode gastar 4 PE para causar o dano máximo em um golpe que tenha sido crítico.",
        },
      ],
    },
    {
      name: "Renegado",
      summary:
        "O Outro Lado sujou e contaminou o seu sangue e sua alma, ele faz parte de quem você é e não importa o que aconteça para sempre será assim. Porém você renega completamente esse seu lado obscuro e pior, bate ativamente contra ele e contra tudo que é proveniente do",
      status: "",
      abilities: [
        {
          nex: 10,
          name: "Maldição Inerte",
          description:
            "Você pode escolher um poder paranormal, você aumenta seus pontos de sanidade como o padrão ao escolher ele, porém ele funciona de forma diferente, ele tem de ser ativado toda cena que quiser usá-lo, gastando 2 PE e 1 ponto de Sanidade. Você ainda deve cumprir os requisitos para poder pegar o poder.",
        },
        {
          nex: 40,
          name: "Sangue Contaminado",
          description:
            "Você pode escolher 3 rituais de um mesmo elemento que possa lançar. Ao realizar estes rituais você deve realizar um teste de ocultismo ( DT 15 + 5 por círculo do ritual) se falhar você sacrifica 2 pontos de sanidade por círculo e se passar você não gasta os PE necessários para o ritual.",
        },
        {
          nex: 65,
          name: "Evocar Pragas",
          description:
            "Você pode gastar 3 PE e 1 de Sanidade para escolher um dos efeitos abaixo para usar em um alvo em alcance curto, por uma rodada: -Atonia: O alvo desfere menos um dado de dano. -Azaração: O alvo recebe - 2D20 em testes. -Catatonia: O alvo recebe -5 na Defesa. -Epifania: O alvo tem -5 em suas resistências. -Necrose: O alvo não pode se curar ou ser curado.",
        },
        {
          nex: 99,
          name: "Despertado",
          description:
            "Você recebe resistência mental 15, inclusive para realização de rituais. Além disso, você pode escolher mais dois rituais para aprender a conjurá-los.",
        },
      ],
    },
  ],
};
export const classCatalogs: ClassCatalog[] = [combatente, especialista, ocultista, devoto];
export function classCatalog(name: string) {
  return classCatalogs.find((entry) => entry.name === name) ?? null;
}
