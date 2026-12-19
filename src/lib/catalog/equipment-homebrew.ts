import type { CatalogItem } from "./equipment";
/** Armas, munições, proteções, explosivos e equipamentos novos ou alterados do homebrew "Ordem Símia v0.6" (Capítulo 2). */
export const homebrewEquipment: CatalogItem[] = [
  {
    name: "Foice",
    group: "Homebrew · armas simples corpo a corpo",
    description:
      "Naturalmente usadas para colheita agrícola, esses pequenos utensílios primitivos feitos com lâminas curvadas que podem ou não ser serrilhadas podem causar bastante estrago se usadas como armas contra humanos ou criaturas. É uma arma ágil e pode ser arremessada.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Foice",
      category: 0,
      expression: "1d6",
      threat: 19,
      multiplier: 2,
      range: "Curto",
      damageType: "Corte",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Naturalmente usadas para colheita agrícola, esses pequenos utensílios primitivos feitos com lâminas curvadas que podem ou não ser serrilhadas podem causar bastante estrago se usadas como armas contra humanos ou criaturas. É uma arma ágil e pode ser arremessada.",
    },
  },
  {
    name: "Macuahuitl",
    group: "Homebrew · armas simples corpo a corpo",
    description:
      "Está é uma antiga arma asteca que possuí diversas lâminas de obsidiana ao redor de sua haste. Por ser extremamente brutal, ela é uma ótima escolha para agentes que pretendem bater sem pensar muito. Está arma causa 1d4 de cada um de seus tipos de dano, já que ao mesmo tempo que machuca com seu impacto, semelhante a um bastão, ela corta com as pequenas partes de obsidiana. É possível ter uma versão maior desta arma, que é usada para 2 mãos, em vez do normal ela causa 1d6 de cada tipo e tem peso 2.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Macuahuitl",
      category: 1,
      expression: "1d4+1d4",
      threat: 20,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Impacto/Corte",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Está é uma antiga arma asteca que possuí diversas lâminas de obsidiana ao redor de sua haste. Por ser extremamente brutal, ela é uma ótima escolha para agentes que pretendem bater sem pensar muito. Está arma causa 1d4 de cada um de seus tipos de dano, já que ao mesmo tempo que machuca com seu impacto, semelhante a um bastão, ela corta com as pequenas partes de obsidiana. É possível ter uma versão maior desta arma, que é usada para 2 mãos, em vez do normal ela causa 1d6 de cada tipo e tem peso 2.",
    },
  },
  {
    name: "Marreta",
    group: "Homebrew · armas simples corpo a corpo",
    description:
      "Normalmente usados para demolir paredes, esta ferramenta também pode ser usada para demolir pessoas. Ao utilizar uma marreta e causar crítico, você fratura uma parte do corpo de seu inimigo, deixando ele lento ou fraco por 1d4 rodadas.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Marreta",
      category: 0,
      expression: "1d8",
      threat: 20,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Impacto",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Normalmente usados para demolir paredes, esta ferramenta também pode ser usada para demolir pessoas. Ao utilizar uma marreta e causar crítico, você fratura uma parte do corpo de seu inimigo, deixando ele lento ou fraco por 1d4 rodadas.",
    },
  },
  {
    name: "Wakizashi",
    group: "Homebrew · armas simples corpo a corpo",
    description:
      "Originária do Japão, esta espada curta é uma versão um pouco menor de uma Katana. Quando ataca com ela, você pode usar sua Agilidade em vez de Força no teste de ataque. Se você for veterano em Luta pode usá-la como uma arma leve. Caso utilize uma wakizashi junto de uma Katana, as duas armas recebem +1 dado de dano.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Wakizashi",
      category: 1,
      expression: "1d6",
      threat: 19,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Corte",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Originária do Japão, esta espada curta é uma versão um pouco menor de uma Katana. Quando ataca com ela, você pode usar sua Agilidade em vez de Força no teste de ataque. Se você for veterano em Luta pode usá-la como uma arma leve. Caso utilize uma wakizashi junto de uma Katana, as duas armas recebem +1 dado de dano.",
    },
  },
  {
    name: "Manopla",
    group: "Homebrew · armas simples corpo a corpo",
    description:
      "Essas peças de armadura, feita para aparar golpes com as mãos geralmente feitas de ferro, também são bastante eficazes em machucar alvos. Para fins de habilidades e poderes esse item é considerado uma soqueira. Você recebe +2 na Defesa e RD 2 ao bloquear ataques com ela.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Manopla",
      category: 0,
      expression: "1d6",
      threat: 20,
      multiplier: 3,
      range: "Corpo a corpo",
      damageType: "Impacto",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Essas peças de armadura, feita para aparar golpes com as mãos geralmente feitas de ferro, também são bastante eficazes em machucar alvos. Para fins de habilidades e poderes esse item é considerado uma soqueira. Você recebe +2 na Defesa e RD 2 ao bloquear ataques com ela.",
    },
  },
  {
    name: "Mangual",
    group: "Homebrew · armas simples corpo a corpo",
    description:
      "Uma haste metálica ligada a uma corrente com uma esfera de aço na ponta. Um personagem que utilize um mangual pode gastar uma ação de movimento para girar o mangual antes de atacar, o próximo ataque feito com o mesmo, tem seu dano aumentado em 1 passos.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Mangual",
      category: 1,
      expression: "1d8",
      threat: 20,
      multiplier: 3,
      range: "Corpo a corpo",
      damageType: "Impacto",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Uma haste metálica ligada a uma corrente com uma esfera de aço na ponta. Um personagem que utilize um mangual pode gastar uma ação de movimento para girar o mangual antes de atacar, o próximo ataque feito com o mesmo, tem seu dano aumentado em 1 passos.",
    },
  },
  {
    name: "Espada Curta",
    group: "Homebrew · armas simples corpo a corpo",
    description:
      "Dano 1d6/1d8. Essa versão dessas letais armas tem lâminas menores e são mais leves que as versões mais conhecidas, suas lâminas tem no máximo 60 cms de comprimento. Você soma o valor da sua Agilidade no teste de dano com essa arma. Você pode empunhar uma Espada Curta com uma mão (dano 1d6) ou com duas (dano 1d8).",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Espada Curta",
      category: 0,
      expression: "1d6",
      threat: 19,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Corte",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Dano 1d6/1d8. Essa versão dessas letais armas tem lâminas menores e são mais leves que as versões mais conhecidas, suas lâminas tem no máximo 60 cms de comprimento. Você soma o valor da sua Agilidade no teste de dano com essa arma. Você pode empunhar uma Espada Curta com uma mão (dano 1d6) ou com duas (dano 1d8).",
    },
  },
  {
    name: "Martelo Pesado",
    group: "Homebrew · armas simples corpo a corpo",
    description:
      "Está é uma versão maior de um martelo comum, feito especificamente para combates. Ao utilizar um martelo pesado e causar crítico, você quebra uma parte do corpo de seu inimigo, deixando ele lento ou fraco por 1d6 rodadas.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Martelo Pesado",
      category: 1,
      expression: "1d10",
      threat: 20,
      multiplier: 3,
      range: "Corpo a corpo",
      damageType: "Impacto",
      weight: 2.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Está é uma versão maior de um martelo comum, feito especificamente para combates. Ao utilizar um martelo pesado e causar crítico, você quebra uma parte do corpo de seu inimigo, deixando ele lento ou fraco por 1d6 rodadas.",
    },
  },
  {
    name: "Pá",
    group: "Homebrew · armas simples corpo a corpo",
    description: "Arma do homebrew.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Pá",
      category: 0,
      expression: "1d8",
      threat: 19,
      multiplier: 3,
      range: "Corpo a corpo",
      damageType: "Impacto/Corte",
      weight: 2.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description: "",
    },
  },
  {
    name: "Garrote",
    group: "Homebrew · armas simples corpo a corpo",
    description:
      "Uma arma feita de um fio ou corda amarrado a dois suportes, usada para estrangular e sufocar vítimas em cenários de combate corpo a corpo. Para ser usado, o personagem deve vencer um teste de manobra e permanecer Agarrado ao alvo, que sofre o dano no turno do ataque e no início de cada rodada seguinte enquanto preso. Além disso, ao receber dano do Garrote, a vítima deve fazer um teste de Fortitude (DT Luta + FOR). Se falhar duas vezes seguidas, ela cai Inconsciente e perde 1d6 pontos de vida por rodada até respirar novamente ou morrer.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Garrote",
      category: 0,
      expression: "1d4",
      threat: 18,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Corte",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Uma arma feita de um fio ou corda amarrado a dois suportes, usada para estrangular e sufocar vítimas em cenários de combate corpo a corpo. Para ser usado, o personagem deve vencer um teste de manobra e permanecer Agarrado ao alvo, que sofre o dano no turno do ataque e no início de cada rodada seguinte enquanto preso. Além disso, ao receber dano do Garrote, a vítima deve fazer um teste de Fortitude (DT Luta + FOR). Se falhar duas vezes seguidas, ela cai Inconsciente e perde 1d6 pontos de vida por rodada até respirar novamente ou morrer.",
    },
  },
  {
    name: "Pregador Pneumático",
    group: "Homebrew · armas simples à distância",
    description:
      "Outra ferramenta que pode ser empregada como arma em uma situação extrema, um pregador pneumático é um aparelho semelhante a uma pistola que dispara pregos sob pressão. Embora seja um dispositivo mecânico, ele conta como uma arma de fogo para seus poderes que afetam armas deste tipo. Um pregador armazena 300 pregos em rolo, o suficiente para durar uma missão inteira.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Pregador Pneumático",
      category: 0,
      expression: "1d4",
      threat: 20,
      multiplier: 4,
      range: "Curto",
      damageType: "Perfuração",
      weight: 1.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Outra ferramenta que pode ser empregada como arma em uma situação extrema, um pregador pneumático é um aparelho semelhante a uma pistola que dispara pregos sob pressão. Embora seja um dispositivo mecânico, ele conta como uma arma de fogo para seus poderes que afetam armas deste tipo. Um pregador armazena 300 pregos em rolo, o suficiente para durar uma missão inteira.",
    },
  },
  {
    name: "Estilingue",
    group: "Homebrew · armas simples à distância",
    description:
      "Objeto para o disparo de projéteis, através de elásticos e uma estrutura de madeira ou metal em formato de Y. Essa versão em específico desse brinquedo é muito mais letal e perigosa. Você pode atirar projéteis irregulares ou improvisados nessa arma, recebendo -1d20 no teste.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Estilingue",
      category: 0,
      expression: "1d4",
      threat: 20,
      multiplier: 2,
      range: "Curto",
      damageType: "Impacto",
      weight: 1.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Objeto para o disparo de projéteis, através de elásticos e uma estrutura de madeira ou metal em formato de Y. Essa versão em específico desse brinquedo é muito mais letal e perigosa. Você pode atirar projéteis irregulares ou improvisados nessa arma, recebendo -1d20 no teste.",
    },
  },
  {
    name: "Revólver Compacto",
    group: "Homebrew · armas simples à distância",
    description:
      "Uma arma de baixo calibre, projetada para ser facilmente escondida no corpo. Se for treinado em Crime, você consegue carregar uma dessas armas sem que ela ocupe um espaço.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Revólver Compacto",
      category: 1,
      expression: "2d4",
      threat: 19,
      multiplier: 3,
      range: "Curto",
      damageType: "Perfuração",
      weight: 1.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Uma arma de baixo calibre, projetada para ser facilmente escondida no corpo. Se for treinado em Crime, você consegue carregar uma dessas armas sem que ela ocupe um espaço.",
    },
  },
  {
    name: "Arma de Choque",
    group: "Homebrew · armas simples à distância",
    description:
      "Uma pequena pistola elétrica de proteção pessoal. Ao acertar um alvo, o personagem deve permanecer em até alcance curto do ser, fazendo com que o dano de Eletricidade seja aplicado no seu turno e no início de cada rodada. A cada dano que sofrer da arma, o alvo fica Lento e deve fazer um teste de Fortitude (DT 20+2 por teste anterior). Se falhar, fica Atordoado por 1 rodada. Criaturas de Energia são imunes a esta arma.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Arma de Choque",
      category: 1,
      expression: "1d6",
      threat: 18,
      multiplier: 2,
      range: "Curto",
      damageType: "Eletricidade",
      weight: 1.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Uma pequena pistola elétrica de proteção pessoal. Ao acertar um alvo, o personagem deve permanecer em até alcance curto do ser, fazendo com que o dano de Eletricidade seja aplicado no seu turno e no início de cada rodada. A cada dano que sofrer da arma, o alvo fica Lento e deve fazer um teste de Fortitude (DT 20+2 por teste anterior). Se falhar, fica Atordoado por 1 rodada. Criaturas de Energia são imunes a esta arma.",
    },
  },
  {
    name: "Chakram",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Este aro rodeado de lâminas, é uma antiga arma do oriente média desenvolvida para ser arremessada e para cortar as armas de seus inimigos. Está arma pode ser utilizada para fazer a manobra quebrar em objetos a distância, por ter sido desenvolvida para isto, ela recebe +1d20 para fazer está manobra e atravessa 5 de RD de armas.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Chakram",
      category: 1,
      expression: "1d6",
      threat: 19,
      multiplier: 2,
      range: "Curto",
      damageType: "Corte",
      weight: 2.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Este aro rodeado de lâminas, é uma antiga arma do oriente média desenvolvida para ser arremessada e para cortar as armas de seus inimigos. Está arma pode ser utilizada para fazer a manobra quebrar em objetos a distância, por ter sido desenvolvida para isto, ela recebe +1d20 para fazer está manobra e atravessa 5 de RD de armas.",
    },
  },
  {
    name: "Chicote",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Geralmente é constituído a partir de uma corda entrelaçada ou por uma tira de couro presa em um cabo para manuseio, esta arma pode ser usada para atacar inimigos a até 4,5m e pode se enroscar nas mãos, pernas ou armas de seus adversários. O chicote fornece +2 em testes para derrubar ou desarmar.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Chicote",
      category: 1,
      expression: "1d6",
      threat: 19,
      multiplier: 2,
      range: "4,5m",
      damageType: "Corte",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Geralmente é constituído a partir de uma corda entrelaçada ou por uma tira de couro presa em um cabo para manuseio, esta arma pode ser usada para atacar inimigos a até 4,5m e pode se enroscar nas mãos, pernas ou armas de seus adversários. O chicote fornece +2 em testes para derrubar ou desarmar.",
    },
  },
  {
    name: "Leque",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Este grande leque existe em duas versões: cortante (com lâminas na borda) e perfurante (com espinhos na borda). Todos podem ser fechados/abertos como uma ação livre e transformados em um pequeno bastão (1d4 esmagamento). Se você abrir o leque e, na mesma rodada, usá-lo para atacar, o oponente fica desprevenido contra esse ataque (mas este truque só funciona uma vez por combate). Por ser pequeno e discreto, fornece +5 em testes de Crime para escondê-lo. Esta arma pode utilizar agilidade para testes de ataque corpo-a-corpo.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Leque",
      category: 1,
      expression: "1d6",
      threat: 19,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Perfuração/Corte",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Este grande leque existe em duas versões: cortante (com lâminas na borda) e perfurante (com espinhos na borda). Todos podem ser fechados/abertos como uma ação livre e transformados em um pequeno bastão (1d4 esmagamento). Se você abrir o leque e, na mesma rodada, usá-lo para atacar, o oponente fica desprevenido contra esse ataque (mas este truque só funciona uma vez por combate). Por ser pequeno e discreto, fornece +5 em testes de Crime para escondê-lo. Esta arma pode utilizar agilidade para testes de ataque corpo-a-corpo.",
    },
  },
  {
    name: "Neko-te",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Esta arma é um tipo de luva com garras metálicas na palma e dorso, seu nome significa “mão de gato”. Oferece +5 em testes de acrobacia para escalar.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Neko-te",
      category: 0,
      expression: "1d6",
      threat: 20,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Corte",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Esta arma é um tipo de luva com garras metálicas na palma e dorso, seu nome significa “mão de gato”. Oferece +5 em testes de acrobacia para escalar.",
    },
  },
  {
    name: "Tonfa",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Um bastão de madeira com uma guarda lateral, que serve para segurar e executar manobras variadas, incluindo bloquear ataques. Ao utilizar uma Tonfa o personagem recebe +1 em Defesa cumulativo com outros itens, caso utilize duas Tonfas com o poder Combater com duas Armas, recebe um total de +2 em Defesa. Este bônus também entra na RD do bloqueio.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Tonfa",
      category: 0,
      expression: "1d4",
      threat: 20,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Impacto",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Um bastão de madeira com uma guarda lateral, que serve para segurar e executar manobras variadas, incluindo bloquear ataques. Ao utilizar uma Tonfa o personagem recebe +1 em Defesa cumulativo com outros itens, caso utilize duas Tonfas com o poder Combater com duas Armas, recebe um total de +2 em Defesa. Este bônus também entra na RD do bloqueio.",
    },
  },
  {
    name: "Baioneta",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Uma lâmina projetada para ser fixada em um fuzil ou arma similar. Você pode gastar uma ação de movimento para fixar a baioneta em uma arma de fogo de duas mãos. Se fizer isso, a baioneta se torna uma arma de duas mãos ágil e seu dano aumenta para 1d6. Você ainda pode atacar com a arma de fogo.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Baioneta",
      category: 0,
      expression: "1d4",
      threat: 19,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Perfuração",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Uma lâmina projetada para ser fixada em um fuzil ou arma similar. Você pode gastar uma ação de movimento para fixar a baioneta em uma arma de fogo de duas mãos. Se fizer isso, a baioneta se torna uma arma de duas mãos ágil e seu dano aumenta para 1d6. Você ainda pode atacar com a arma de fogo.",
    },
  },
  {
    name: "Faca Tática",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Uma faca balanceada para contra-ataques rápidos e bloqueios. Se usada na ação especial contra-ataque, fornece +2 no teste de ataque para contraatacar. Se usada na ação especial bloqueio, você pode gastar 2 PE e sacrificar a faca tática para aumentar a RD do bloqueio em +20. A faca tática é uma arma ágil e pode ser arremessada.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Faca Tática",
      category: 1,
      expression: "1d6",
      threat: 19,
      multiplier: 2,
      range: "Curto",
      damageType: "Corte",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Uma faca balanceada para contra-ataques rápidos e bloqueios. Se usada na ação especial contra-ataque, fornece +2 no teste de ataque para contraatacar. Se usada na ação especial bloqueio, você pode gastar 2 PE e sacrificar a faca tática para aumentar a RD do bloqueio em +20. A faca tática é uma arma ágil e pode ser arremessada.",
    },
  },
  {
    name: "Gancho de Carne",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Usado para pendurar carne em frigoríficos, este gancho metálico pode servir como arma. Também pode ser amarrado a um pedaço de corda ou corrente; isso aumenta seu alcance para 4,5m e o transforma em um item de espaço 2.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Gancho de Carne",
      category: 0,
      expression: "1d4",
      threat: 20,
      multiplier: 4,
      range: "Corpo a corpo",
      damageType: "Perfuração",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Usado para pendurar carne em frigoríficos, este gancho metálico pode servir como arma. Também pode ser amarrado a um pedaço de corda ou corrente; isso aumenta seu alcance para 4,5m e o transforma em um item de espaço 2.",
    },
  },
  {
    name: "Bastão de Choque",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "É um longo bastão com 2 pequenas hastes em sua ponta por onde passam milhares de volts. Ao fazer um ataque em um inimigo, você afeta o sistema nervoso dele. Caso acerta um crítico no teste de ataque, você não só causa o dano extra natural de um crítico, você também paralisa o inimigo por 1 rodada. DAS ARMAS",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Bastão de Choque",
      category: 1,
      expression: "1d8",
      threat: 20,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Eletricidade",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "É um longo bastão com 2 pequenas hastes em sua ponta por onde passam milhares de volts. Ao fazer um ataque em um inimigo, você afeta o sistema nervoso dele. Caso acerta um crítico no teste de ataque, você não só causa o dano extra natural de um crítico, você também paralisa o inimigo por 1 rodada. DAS ARMAS",
    },
  },
  {
    name: "Shikomizue",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Está espada japonesa é feita para ser idêntica a uma simples bengala, graças a isto é impossível saber se um usuário está a carregando ou não até que seja sacada. Esta arma sempre passa automaticamente em todos os testes para ser ocultada.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Shikomizue",
      category: 1,
      expression: "1d8",
      threat: 19,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Corte",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Está espada japonesa é feita para ser idêntica a uma simples bengala, graças a isto é impossível saber se um usuário está a carregando ou não até que seja sacada. Esta arma sempre passa automaticamente em todos os testes para ser ocultada.",
    },
  },
  {
    name: "Bastão Policial",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Essencialmente um bastão com uma guarda lateral, esta é a arma branca de uso padrão da maioria das forças policiais. Além de desferir golpes contundentes, pode ser usada para aparar ataques; quando usa a ação especial esquiva com um bastão policial, o bônus que você recebe na Defesa aumenta em +1. Um bastão policial é uma arma ágil.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Bastão Policial",
      category: 1,
      expression: "1d6",
      threat: 20,
      multiplier: 2,
      range: "Curto",
      damageType: "Impacto",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Essencialmente um bastão com uma guarda lateral, esta é a arma branca de uso padrão da maioria das forças policiais. Além de desferir golpes contundentes, pode ser usada para aparar ataques; quando usa a ação especial esquiva com um bastão policial, o bônus que você recebe na Defesa aumenta em +1. Um bastão policial é uma arma ágil.",
    },
  },
  {
    name: "Picareta",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Usada por mineradores, esta ferramenta quebra pedras com facilidade. Imagine o que pode fazer com carne e osso! Caso já tenha feito um Crítico em um alvo com está arma, nesta rodada ou na anterior, você pode tentar atingir mais fundo aquele mesmo lugar, ao fazer isto você sofre -5 em seu teste de ataque, mas sua margem de ameaça aumenta em 2.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Picareta",
      category: 0,
      expression: "1d8",
      threat: 20,
      multiplier: 4,
      range: "Corpo a corpo",
      damageType: "Perfuração",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Usada por mineradores, esta ferramenta quebra pedras com facilidade. Imagine o que pode fazer com carne e osso! Caso já tenha feito um Crítico em um alvo com está arma, nesta rodada ou na anterior, você pode tentar atingir mais fundo aquele mesmo lugar, ao fazer isto você sofre -5 em seu teste de ataque, mas sua margem de ameaça aumenta em 2.",
    },
  },
  {
    name: "Rapieira",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "É um tipo diferenciado de espada com gume fino mas podendo chegar a 1,5m de comprimento, esse tipo de arma era muito usado em tempos medievais para perfurar seus inimigos. Capaz de penetrar em armaduras rígidas, ataques com esta arma são capazes de ignorar até 5 de RD. Essa é uma arma ágil.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Rapieira",
      category: 1,
      expression: "1d8",
      threat: 18,
      multiplier: 3,
      range: "Corpo a corpo",
      damageType: "Perfuração",
      weight: 2.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "É um tipo diferenciado de espada com gume fino mas podendo chegar a 1,5m de comprimento, esse tipo de arma era muito usado em tempos medievais para perfurar seus inimigos. Capaz de penetrar em armaduras rígidas, ataques com esta arma são capazes de ignorar até 5 de RD. Essa é uma arma ágil.",
    },
  },
  {
    name: "Sabre Serrilhado",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Este tipo de sabre além de cortar, destroça a carne do alvo, modificado das famosas armas usadas pelos antigos piratas tornam os combates muito mais perigosos e letais. Quando faz um acerto crítico com este sabre, o alvo fica sangrando. Este sabre pode ser utilizado com agilidade caso o alvo tenha acuidade com arma.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Sabre Serrilhado",
      category: 1,
      expression: "2d4",
      threat: 20,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Corte",
      weight: 1.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Este tipo de sabre além de cortar, destroça a carne do alvo, modificado das famosas armas usadas pelos antigos piratas tornam os combates muito mais perigosos e letais. Quando faz um acerto crítico com este sabre, o alvo fica sangrando. Este sabre pode ser utilizado com agilidade caso o alvo tenha acuidade com arma.",
    },
  },
  {
    name: "Tridente",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Dano 1d8/2d4. Uma grande lança com três pontas, perfeita para prender pernas, braços e armas. Por ser uma arma com um ótimo equilíbrio e capacidade de aparar golpes, o tridente fornece +2 em defesa e em testes para derrubar e desarmar.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Tridente",
      category: 1,
      expression: "1d8",
      threat: 20,
      multiplier: 2,
      range: "Curto",
      damageType: "Perfuração",
      weight: 2.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Dano 1d8/2d4. Uma grande lança com três pontas, perfeita para prender pernas, braços e armas. Por ser uma arma com um ótimo equilíbrio e capacidade de aparar golpes, o tridente fornece +2 em defesa e em testes para derrubar e desarmar.",
    },
  },
  {
    name: "Nodachi",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Uma longa espada japonesa, semelhante a uma katana. Ela é uma arma alongada, dobrando o alcance natural do atacante, mas causando a penalidade de -1d20 ao atacar um adversário adjacente.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Nodachi",
      category: 1,
      expression: "2d8",
      threat: 20,
      multiplier: 3,
      range: "3m",
      damageType: "Corte",
      weight: 2.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Uma longa espada japonesa, semelhante a uma katana. Ela é uma arma alongada, dobrando o alcance natural do atacante, mas causando a penalidade de -1d20 ao atacar um adversário adjacente.",
    },
  },
  {
    name: "Sansetsukon",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Um bastão dividido em três partes. Complexa de se manusear, esta arma só pode ser usada corretamente pelos melhores. Caso seja Iniciante em Luta, você sofre -2d20 com essa arma, para cada grau de treinamento acima deste, a penalidade diminui em 1d20. Diferente de armas comuns, o dano dela é 1d6 +1d6 para cada 2 pontos de Força que possuir. Caso tenha 5 de Força, por exemplo, o dano será 3d6. Para poderes como Combater com Duas Armas, ela se comporta da mesma maneira que um Cajado.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Sansetsukon",
      category: 1,
      expression: "",
      threat: 20,
      multiplier: 2,
      range: "3m",
      damageType: "Impacto",
      weight: 2.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Um bastão dividido em três partes. Complexa de se manusear, esta arma só pode ser usada corretamente pelos melhores. Caso seja Iniciante em Luta, você sofre -2d20 com essa arma, para cada grau de treinamento acima deste, a penalidade diminui em 1d20. Diferente de armas comuns, o dano dela é 1d6 +1d6 para cada 2 pontos de Força que possuir. Caso tenha 5 de Força, por exemplo, o dano será 3d6. Para poderes como Combater com Duas Armas, ela se comporta da mesma maneira que um Cajado.",
    },
  },
  {
    name: "Lâmina Dupla",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Dano 1d8/1d8. Esta é uma arma com uma lâmina extra acoplada ao outro lado de seu punhal ou haste, possuindo diversas versões, podendo ser feita com espadas, lanças e foices. Pode ser usada com Combater com Duas Armas para fazer ataques adicionais, como se fosse uma arma de uma mão e uma arma leve. Além disso, caso seja expert em luta, uma vez por rodada pode ao usar a ação agredir para fazer 2 ataques com sua arma, pode gastar 1 PE e fazer um terceiro.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Lâmina Dupla",
      category: 1,
      expression: "1d8",
      threat: 19,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Corte",
      weight: 2.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Dano 1d8/1d8. Esta é uma arma com uma lâmina extra acoplada ao outro lado de seu punhal ou haste, possuindo diversas versões, podendo ser feita com espadas, lanças e foices. Pode ser usada com Combater com Duas Armas para fazer ataques adicionais, como se fosse uma arma de uma mão e uma arma leve. Além disso, caso seja expert em luta, uma vez por rodada pode ao usar a ação agredir para fazer 2 ataques com sua arma, pode gastar 1 PE e fazer um terceiro.",
    },
  },
  {
    name: "Kusari-Gama",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Dano 1d6/1d8. Uma pequena foice (1d6 corte) ligada a um grande peso de metal (1d8 de impacto), esta arma pode ser usada com Combater com Duas Armas para fazer ataques adicionais, como se fosse uma arma de uma mão e uma arma leve. Além disto, ela aumenta seu alcance em +3m quando a utilizar e fornece +2 em testes dedesarmar.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Kusari-Gama",
      category: 1,
      expression: "1d6",
      threat: 19,
      multiplier: 2,
      range: "3m",
      damageType: "Corte/Impacto",
      weight: 2.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Dano 1d6/1d8. Uma pequena foice (1d6 corte) ligada a um grande peso de metal (1d8 de impacto), esta arma pode ser usada com Combater com Duas Armas para fazer ataques adicionais, como se fosse uma arma de uma mão e uma arma leve. Além disto, ela aumenta seu alcance em +3m quando a utilizar e fornece +2 em testes dedesarmar.",
    },
  },
  {
    name: "Alabarda",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Arma medieval de haste longa com uma ponta pontiaguda e afiada transpassada por outra lâmina em formato de meia-lua e um gancho ou esporão no outro lado. Ao acertar um crítico com essa arma você pode mover o alvo em 4,5m.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Alabarda",
      category: 1,
      expression: "1d12",
      threat: 20,
      multiplier: 3,
      range: "Corpo a corpo",
      damageType: "Corte",
      weight: 2.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Arma medieval de haste longa com uma ponta pontiaguda e afiada transpassada por outra lâmina em formato de meia-lua e um gancho ou esporão no outro lado. Ao acertar um crítico com essa arma você pode mover o alvo em 4,5m.",
    },
  },
  {
    name: "Lança Montada",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Esse é um tipo de lança alongada e com alto poder de perfuração, usualmente usada em confrontos diretos de cavaleiros medievais para entretenimento do povo e dos soberanos. Se você utilizar essa arma e realizar a ação Investida, ao acertar o alvo (independente do dano) você o deixa com a condição Sangrando. Além disso, quando usada contra um ser que esteja Machucado, causa +1d6 pontos de dano.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Lança Montada",
      category: 1,
      expression: "1d12",
      threat: 18,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Perfuração",
      weight: 2.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Esse é um tipo de lança alongada e com alto poder de perfuração, usualmente usada em confrontos diretos de cavaleiros medievais para entretenimento do povo e dos soberanos. Se você utilizar essa arma e realizar a ação Investida, ao acertar o alvo (independente do dano) você o deixa com a condição Sangrando. Além disso, quando usada contra um ser que esteja Machucado, causa +1d6 pontos de dano.",
    },
  },
  {
    name: "Maça Pesada",
    group: "Homebrew · armas táticas corpo a corpo",
    description:
      "Também denominada como Estrela da manhã essa versão é muito maior e mais pesada do que a padrão, também aumentando potencialmente seu poder de letalidade. Ao realizar um ataque crítico com essa arma, você pode arremessar o alvo até 6m. Se esse ser for arremessado contra uma superfície sólida, sofre 1d6 pontos de dano de impacto.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Maça Pesada",
      category: 1,
      expression: "3d4",
      threat: 20,
      multiplier: 2,
      range: "Corpo a corpo",
      damageType: "Impacto",
      weight: 2.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Também denominada como Estrela da manhã essa versão é muito maior e mais pesada do que a padrão, também aumentando potencialmente seu poder de letalidade. Ao realizar um ataque crítico com essa arma, você pode arremessar o alvo até 6m. Se esse ser for arremessado contra uma superfície sólida, sofre 1d6 pontos de dano de impacto.",
    },
  },
  {
    name: "Bumerangue",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      "Um objeto de arremesso com propriedades aerodinâmicas que o faz voltar ao seu ponto de origem após ser lançado. Pode ser feito de madeira, ossos ou metal, obtendo a possibilidade de ser utilizado como arma. Se o Bumerangue errar o alvo seu lançador pode pegá-lo de volta com uma ação livre.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Bumerangue",
      category: 1,
      expression: "1d6",
      threat: 19,
      multiplier: 3,
      range: "Curto",
      damageType: "Corte",
      weight: 1.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Um objeto de arremesso com propriedades aerodinâmicas que o faz voltar ao seu ponto de origem após ser lançado. Pode ser feito de madeira, ossos ou metal, obtendo a possibilidade de ser utilizado como arma. Se o Bumerangue errar o alvo seu lançador pode pegá-lo de volta com uma ação livre.",
    },
  },
  {
    name: "Rede",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      "Uma rede de pesca que pode ser feita de corda ou correntes, que tem inúmeras pequenas lâminas em sua parte interna. Uma criatura Grande ou menor atingida por uma rede fica “agarrada” até ser libertada. Uma rede não tem efeito em criaturas sem forma ou em criaturas Enormes ou maiores. Uma criatura pode usar sua ação para fazer um teste de Força com Atletismo, libertando a si mesma ou a outra criatura ao seu alcance em caso de sucesso. Causar 10 de danos cortantes à rede também liberta a criatura sem ferila, destruindo a rede.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Rede",
      category: 1,
      expression: "1d4",
      threat: 20,
      multiplier: 2,
      range: "Curto",
      damageType: "Perfuração",
      weight: 1.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Uma rede de pesca que pode ser feita de corda ou correntes, que tem inúmeras pequenas lâminas em sua parte interna. Uma criatura Grande ou menor atingida por uma rede fica “agarrada” até ser libertada. Uma rede não tem efeito em criaturas sem forma ou em criaturas Enormes ou maiores. Uma criatura pode usar sua ação para fazer um teste de Força com Atletismo, libertando a si mesma ou a outra criatura ao seu alcance em caso de sucesso. Causar 10 de danos cortantes à rede também liberta a criatura sem ferila, destruindo a rede.",
    },
  },
  {
    name: "Shuriken",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      'Pequenos projéteis metálicos em forma de estrelas ou dardos, usados por artistas marciais (e fãs de ninjas). Se for veterano em Pontaria, uma vez por rodada, quando ataca com uma shuriken, você poderá gastar 1 PE para fazer um ataque adicional de shuriken contra o mesmo alvo. Uma única shuriken representa um "pacote" suficiente para duas cenas (ou 10 shurikens, se estiver usando a regra opcional de contagem de munição).',
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Shuriken",
      category: 0,
      expression: "1d4",
      threat: 20,
      multiplier: 2,
      range: "Curto",
      damageType: "Perfuração",
      weight: 0.5,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        'Pequenos projéteis metálicos em forma de estrelas ou dardos, usados por artistas marciais (e fãs de ninjas). Se for veterano em Pontaria, uma vez por rodada, quando ataca com uma shuriken, você poderá gastar 1 PE para fazer um ataque adicional de shuriken contra o mesmo alvo. Uma única shuriken representa um "pacote" suficiente para duas cenas (ou 10 shurikens, se estiver usando a regra opcional de contagem de munição).',
    },
  },
  {
    name: "Pistola de Cutelo",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      "Dano 2d6/1d6. Está pistola com uma faca tática forjada junto ao cano, pode ser usada tanto para combate corpo a corpo, quanto para a distância. Ao ser utilizada para atirar, está pistola ignora penalidades por ser utilizada em alcance Corpo-aCorpo, além disso pode ser usada como uma faca caso esteja sem munição, dando 1d6 de dano Cortante.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Pistola de Cutelo",
      category: 1,
      expression: "2d6",
      threat: 18,
      multiplier: 2,
      range: "Curto",
      damageType: "Balístico/Corte",
      weight: 1.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Dano 2d6/1d6. Está pistola com uma faca tática forjada junto ao cano, pode ser usada tanto para combate corpo a corpo, quanto para a distância. Ao ser utilizada para atirar, está pistola ignora penalidades por ser utilizada em alcance Corpo-aCorpo, além disso pode ser usada como uma faca caso esteja sem munição, dando 1d6 de dano Cortante.",
    },
  },
  {
    name: "Pistola de Dardos",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      "Esta arma dispara dardos com um poderoso sonífero. Para atirar em uma criatura, faça um ataque à distância contra ela. Se acertá-la, ela fica inconsciente até o fim da cena (Fortitude DT Pontaria AGI reduz para desprevenida e lenta por uma rodada). A pistola vem com dois dardos. Uma caixa adicional com dois dardos é um item de categoria 0 que ocupa 1 espaço. Caso crite, a DT para resistir, aumenta em +2.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Pistola de Dardos",
      category: 1,
      expression: "1d3",
      threat: 20,
      multiplier: 2,
      range: "Curto",
      damageType: "Perfuração",
      weight: 1.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Esta arma dispara dardos com um poderoso sonífero. Para atirar em uma criatura, faça um ataque à distância contra ela. Se acertá-la, ela fica inconsciente até o fim da cena (Fortitude DT Pontaria AGI reduz para desprevenida e lenta por uma rodada). A pistola vem com dois dardos. Uma caixa adicional com dois dardos é um item de categoria 0 que ocupa 1 espaço. Caso crite, a DT para resistir, aumenta em +2.",
    },
  },
  {
    name: "Pistola Pesada",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      "Uma versão de calibre superior da tradicional pistola. Sua potência e recuo impõem uma penalidade de –1d20 em testes de ataque; empunhála com as duas mãos anula essa penalidade.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Pistola Pesada",
      category: 1,
      expression: "2d8",
      threat: 18,
      multiplier: 2,
      range: "Curto",
      damageType: "Balístico",
      weight: 1.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Uma versão de calibre superior da tradicional pistola. Sua potência e recuo impõem uma penalidade de –1d20 em testes de ataque; empunhála com as duas mãos anula essa penalidade.",
    },
  },
  {
    name: "Canhão de Mão",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      "Semelhante ao revólver, causando danos ainda mais letais. Seus projéteis também atravessam o primeiro alvo, a menos que ele possua pelo menos resistência 15 a dano Balístico. Além disso, ela usa munição de bala longa.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Canhão de Mão",
      category: 1,
      expression: "3d8",
      threat: 19,
      multiplier: 3,
      range: "Curto",
      damageType: "Balístico",
      weight: 1.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Semelhante ao revólver, causando danos ainda mais letais. Seus projéteis também atravessam o primeiro alvo, a menos que ele possua pelo menos resistência 15 a dano Balístico. Além disso, ela usa munição de bala longa.",
    },
  },
  {
    name: "Bacamarte",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      "Esta arma de fogo foi criada para não depender de precisão. O disparo causa 2d6 pontos de dano balístico em um cone de 6m (Reflexos DT = Pontaria + AGI reduz à metade; se você não for proficiente com esta arma, a DT é reduzida em –5). Após efetuar um disparo, é necessário recarregar o bacamarte, o que exige uma ação padrão.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Bacamarte",
      category: 1,
      expression: "2d6",
      threat: 20,
      multiplier: 2,
      range: "6m",
      damageType: "Balístico",
      weight: 2.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Esta arma de fogo foi criada para não depender de precisão. O disparo causa 2d6 pontos de dano balístico em um cone de 6m (Reflexos DT = Pontaria + AGI reduz à metade; se você não for proficiente com esta arma, a DT é reduzida em –5). Após efetuar um disparo, é necessário recarregar o bacamarte, o que exige uma ação padrão.",
    },
  },
  {
    name: "Fuzil de Precisão",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      "Esta arma de fogo de uso militar é projetada para disparos longos e precisos. Se for veterano em Pontaria e mirar com um fuzil de precisão, você recebe +5 na margem de ameaça de seu ataque.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Fuzil de Precisão",
      category: 2,
      expression: "2d10",
      threat: 19,
      multiplier: 3,
      range: "Longo",
      damageType: "Balístico",
      weight: 2.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Esta arma de fogo de uso militar é projetada para disparos longos e precisos. Se for veterano em Pontaria e mirar com um fuzil de precisão, você recebe +5 na margem de ameaça de seu ataque.",
    },
  },
  {
    name: "Espingarda",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      "Dano 2d6/3d6/4d6. Arma de fogo longa e com cano liso. A espingarda causa 4d6 de dano se estiver em até 3m do alvo, 3d6 em alcance curto e 2d6 em alcance médio, caso seja disparada a queima roupa, ela causa dano máximo automaticamente. Esta arma precisa ser recarregada a cada 2 tiros, recarregar ela é uma ação de movimento.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Espingarda",
      category: 1,
      expression: "2d6",
      threat: 20,
      multiplier: 3,
      range: "Médio",
      damageType: "Balístico",
      weight: 2.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Dano 2d6/3d6/4d6. Arma de fogo longa e com cano liso. A espingarda causa 4d6 de dano se estiver em até 3m do alvo, 3d6 em alcance curto e 2d6 em alcance médio, caso seja disparada a queima roupa, ela causa dano máximo automaticamente. Esta arma precisa ser recarregada a cada 2 tiros, recarregar ela é uma ação de movimento.",
    },
  },
  {
    name: "Espingarda de Cano Duplo",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      "Dano 2d6/3d6/4d6. Geralmente usada para caça, essa versão da espingarda conta com dois canos paralelos, cada um com um gatilho e capacidade para um cartucho. Ao contrário de outras armas de fogo, você precisa gastar uma ação de movimento para recarregar a espingarda de cano duplo após disparar seus dois cartuchos. Quando ataca com essa arma, você pode disparar os dois canos no mesmo alvo; se fizer isso, sofre –1d20 no teste de ataque, mas o dano da arma aumenta para 6d6, 5d6 e 4d6.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Espingarda de Cano Duplo",
      category: 2,
      expression: "2d6",
      threat: 20,
      multiplier: 3,
      range: "Médio",
      damageType: "Balístico",
      weight: 2.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Dano 2d6/3d6/4d6. Geralmente usada para caça, essa versão da espingarda conta com dois canos paralelos, cada um com um gatilho e capacidade para um cartucho. Ao contrário de outras armas de fogo, você precisa gastar uma ação de movimento para recarregar a espingarda de cano duplo após disparar seus dois cartuchos. Quando ataca com essa arma, você pode disparar os dois canos no mesmo alvo; se fizer isso, sofre –1d20 no teste de ataque, mas o dano da arma aumenta para 6d6, 5d6 e 4d6.",
    },
  },
  {
    name: "Lança-granadas de Tiro Único",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      "Um lançador leve de explosivos, ideal para ataques rápidos e destrutivos. Este LançaGranadas foi concebido como uma arma para agilizar e melhorar o lançamento de granadas mas se mostrou bastante potente contra criaturas. O lança-granadas causa seu dano no alvo atingido e em todos os seres num raio de 6m; esses seres (mas não o alvo atingido diretamente) têm direito a um teste de Reflexos (DT AGI + Pontaria) para reduzir o dano à metade. Você pode colocar qualquer tipo de granada nessa arma, desde que já as tenha; nesse caso, granadas de fumaça e de atordoamento não causam dano. O lançagranadas exige uma ação de movimento para ser recarregada a cada disparo.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Lança-granadas de Tiro Único",
      category: 2,
      expression: "",
      threat: 18,
      multiplier: 2,
      range: "Médio",
      damageType: "",
      weight: 2.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Um lançador leve de explosivos, ideal para ataques rápidos e destrutivos. Este LançaGranadas foi concebido como uma arma para agilizar e melhorar o lançamento de granadas mas se mostrou bastante potente contra criaturas. O lança-granadas causa seu dano no alvo atingido e em todos os seres num raio de 6m; esses seres (mas não o alvo atingido diretamente) têm direito a um teste de Reflexos (DT AGI + Pontaria) para reduzir o dano à metade. Você pode colocar qualquer tipo de granada nessa arma, desde que já as tenha; nesse caso, granadas de fumaça e de atordoamento não causam dano. O lançagranadas exige uma ação de movimento para ser recarregada a cada disparo.",
    },
  },
  {
    name: "Machadoze",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      "Dano 2d8/3d8/4d8. Uma arma composta por uma grande lâmina e um mecanismo similar à uma espingarda. O Machadoze é uma arma de fogo que também pode ser utilizada como machado. Por seu peso e complexidade, é necessário ter FOR 2 para utilizá-lo, caso contrário, você sofre -1d20 em seus ataques. Se o usar como uma arma corpo a corpo, o dano muda para 1d10 de Corte. Se acertar um ataque dessa forma, você pode gastar para disparar com a arma de fogo em um alvo que esteja atrás do alvo que acertou com o machado desde que ele esteja dentro do alcance do ataque à distância. O alvo estará Desprevenido contra este ataque.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Machadoze",
      category: 2,
      expression: "2d8",
      threat: 19,
      multiplier: 3,
      range: "Médio",
      damageType: "Balístico",
      weight: 3.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Dano 2d8/3d8/4d8. Uma arma composta por uma grande lâmina e um mecanismo similar à uma espingarda. O Machadoze é uma arma de fogo que também pode ser utilizada como machado. Por seu peso e complexidade, é necessário ter FOR 2 para utilizá-lo, caso contrário, você sofre -1d20 em seus ataques. Se o usar como uma arma corpo a corpo, o dano muda para 1d10 de Corte. Se acertar um ataque dessa forma, você pode gastar para disparar com a arma de fogo em um alvo que esteja atrás do alvo que acertou com o machado desde que ele esteja dentro do alcance do ataque à distância. O alvo estará Desprevenido contra este ataque.",
    },
  },
  {
    name: "Fuzil Serra",
    group: "Homebrew · arremesso e armas de fogo",
    description:
      "Dano 2d10/2d6. Uma aberração da tecnologia bélica. O Fuzil-Serra é uma arma grotesca em todos os aspectos, unindo uma Motosserra reduzida com um Fuzil de Assalto. Ao realizar uma ação agredir com essa arma, você pode usá-la para atacar à distância ou corpo a corpo. Caso escolha realizar um ataque à distância, a arma funcionará como Fuzil de Assalto. Se escolher um ataque corpo a corpo, deverá usar as mesmas estatísticas de uma Motosserra, mas com o dano reduzido para 2d6. Em ambos os casos, o Fuzil Serra terá seu crítico mudado para x3 em vez do padrão para as armas. Antes de utilizá-lo em seu modo de Motosserra, é necessário gastar uma ação de movimento para ligar seu mecanismo. É possível utilizar ambos os modos da arma com uma ação completa.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Fuzil Serra",
      category: 3,
      expression: "2d10",
      threat: 20,
      multiplier: 3,
      range: "Médio",
      damageType: "Balístico/Corte",
      weight: 3.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Dano 2d10/2d6. Uma aberração da tecnologia bélica. O Fuzil-Serra é uma arma grotesca em todos os aspectos, unindo uma Motosserra reduzida com um Fuzil de Assalto. Ao realizar uma ação agredir com essa arma, você pode usá-la para atacar à distância ou corpo a corpo. Caso escolha realizar um ataque à distância, a arma funcionará como Fuzil de Assalto. Se escolher um ataque corpo a corpo, deverá usar as mesmas estatísticas de uma Motosserra, mas com o dano reduzido para 2d6. Em ambos os casos, o Fuzil Serra terá seu crítico mudado para x3 em vez do padrão para as armas. Antes de utilizá-lo em seu modo de Motosserra, é necessário gastar uma ação de movimento para ligar seu mecanismo. É possível utilizar ambos os modos da arma com uma ação completa.",
    },
  },
  {
    name: "Machado de Batalha",
    group: "Homebrew · armas pesadas",
    description:
      "Construído para ser utilizado por agentes mais experientes em combate, o machado de batalha é uma arma imperdoável. Seu comprimento pode chegar a 2m e sua lâmina é feita com uma maestria que poucos ferreiros conseguem alcançar. Ela foi pensada para lidar com hordas de criaturas, utilizando-se do momento do objeto para desferir ataques devastadores em sequência. No entanto, manejar um objeto desse porte pode se provar uma tarefa árdua. Sempre que rolar um crítico em um ataque, você pode continuá-lo, para atingir um ser adjacente que ainda não tenha sido acertado nesta sequência, você deve rolar um novo ataque com resultado 19 ou 20 natural.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Machado de Batalha",
      category: 2,
      expression: "2d12",
      threat: 20,
      multiplier: 3,
      range: "Corpo a corpo",
      damageType: "Corte",
      weight: 3.0,
      testAttribute: "FOR",
      attackSkill: "Luta",
      strengthDamage: "auto",
      description:
        "Construído para ser utilizado por agentes mais experientes em combate, o machado de batalha é uma arma imperdoável. Seu comprimento pode chegar a 2m e sua lâmina é feita com uma maestria que poucos ferreiros conseguem alcançar. Ela foi pensada para lidar com hordas de criaturas, utilizando-se do momento do objeto para desferir ataques devastadores em sequência. No entanto, manejar um objeto desse porte pode se provar uma tarefa árdua. Sempre que rolar um crítico em um ataque, você pode continuá-lo, para atingir um ser adjacente que ainda não tenha sido acertado nesta sequência, você deve rolar um novo ataque com resultado 19 ou 20 natural.",
    },
  },
  {
    name: "Ninho de Abelhas",
    group: "Homebrew · armas pesadas",
    description:
      "Este tubo hexagonal é uma antiga arma chinesa, conhecida por ser aparentemente inofensiva e por lançar dezenas de flechas em chamas, como se estivessem pegando fogo. Para recarregar está arma, é necessária uma ação completa. Metade do seu dano é de perfuração e metade é de fogo, ao utilizar está arma é possível atingir até 4 alvos de uma vez, com está arma, para isto, você deve fazer um único teste de ataque e compará-lo com a defesa de cada alvo. Ao atirar em múltiplos alvos, o dano é dividido entre eles, igualmente, para isto, role todos os dados e dívida pelo número de inimigos que se tentou atingir.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Ninho de Abelhas",
      category: 3,
      expression: "16d6",
      threat: 20,
      multiplier: 2,
      range: "Médio",
      damageType: "Perfuração/Fogo",
      weight: 3.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Este tubo hexagonal é uma antiga arma chinesa, conhecida por ser aparentemente inofensiva e por lançar dezenas de flechas em chamas, como se estivessem pegando fogo. Para recarregar está arma, é necessária uma ação completa. Metade do seu dano é de perfuração e metade é de fogo, ao utilizar está arma é possível atingir até 4 alvos de uma vez, com está arma, para isto, você deve fazer um único teste de ataque e compará-lo com a defesa de cada alvo. Ao atirar em múltiplos alvos, o dano é dividido entre eles, igualmente, para isto, role todos os dados e dívida pelo número de inimigos que se tentou atingir.",
    },
  },
  {
    name: "Fuzil Antimaterial",
    group: "Homebrew · armas pesadas",
    description:
      "Um fuzil antimaterial é um tipo de fuzil projetado para uso contra equipamentos militares, estruturas e outros equipamentos. Rifles antimateriais são compartimentados em calibres significativamente maiores do que os fuzis convencionais e são empregados para eliminar equipamentos como motores e alvos não blindados ou levemente blindados. Ao mirar com esta arma, você irá ignorar 15 pontos de RD do alvo. Além disso, caso seja Expert em Pontaria, seu Multiplicador de Crítico aumentará em +1x.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Fuzil Antimaterial",
      category: 3,
      expression: "4d12",
      threat: 19,
      multiplier: 3,
      range: "Longo",
      damageType: "Balístico",
      weight: 3.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Um fuzil antimaterial é um tipo de fuzil projetado para uso contra equipamentos militares, estruturas e outros equipamentos. Rifles antimateriais são compartimentados em calibres significativamente maiores do que os fuzis convencionais e são empregados para eliminar equipamentos como motores e alvos não blindados ou levemente blindados. Ao mirar com esta arma, você irá ignorar 15 pontos de RD do alvo. Além disso, caso seja Expert em Pontaria, seu Multiplicador de Crítico aumentará em +1x.",
    },
  },
  {
    name: "Metralhadora",
    group: "Homebrew · armas pesadas",
    description:
      "Uma arma de fogo pesada, de uso militar. Para atacar com uma metralhadora, você precisa ter Força 3 ou maior ou gastar uma ação de movimento para apoiá-la em seu tripé ou suporte apropriado; caso contrário, sofre –5 em seus ataques. Uma metralhadora é uma arma automática.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Metralhadora",
      category: 3,
      expression: "3d12",
      threat: 20,
      multiplier: 3,
      range: "Médio",
      damageType: "Balístico",
      weight: 3.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Uma arma de fogo pesada, de uso militar. Para atacar com uma metralhadora, você precisa ter Força 3 ou maior ou gastar uma ação de movimento para apoiá-la em seu tripé ou suporte apropriado; caso contrário, sofre –5 em seus ataques. Uma metralhadora é uma arma automática.",
    },
  },
  {
    name: "Minigun",
    group: "Homebrew · armas pesadas",
    description:
      "Uma metralhadora de cano giratório, capaz de disparar dezenas de projéteis por segundo. Você precisa ter pelo menos Força 4 para empunhá-la sem penalidades, ou gastar uma ação completa para montá-la em um tripé adequado. Caso contrário, você fica Lento e sofre -5 em testes de ataque enquanto atira com ela. A minigun, mesmo se o alvo evitar o ataque, ainda causa metade do dano. Você gasta uma ação de movimento para ativar ou desativá-la e, caso a use por 4 rodadas seguidas ou mais, a arma superaquece e é necessário gastar uma ação padrão para resfriá-la. Ela é uma arma automática e, ao realizar uma rajada, seu ataque é feito em um cone de alcance médio.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Minigun",
      category: 4,
      expression: "4d12",
      threat: 20,
      multiplier: 3,
      range: "Médio",
      damageType: "Balístico",
      weight: 4.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Uma metralhadora de cano giratório, capaz de disparar dezenas de projéteis por segundo. Você precisa ter pelo menos Força 4 para empunhá-la sem penalidades, ou gastar uma ação completa para montá-la em um tripé adequado. Caso contrário, você fica Lento e sofre -5 em testes de ataque enquanto atira com ela. A minigun, mesmo se o alvo evitar o ataque, ainda causa metade do dano. Você gasta uma ação de movimento para ativar ou desativá-la e, caso a use por 4 rodadas seguidas ou mais, a arma superaquece e é necessário gastar uma ação padrão para resfriá-la. Ela é uma arma automática e, ao realizar uma rajada, seu ataque é feito em um cone de alcance médio.",
    },
  },
  {
    name: "Lança-mísseis Teleguiado",
    group: "Homebrew · armas pesadas",
    description:
      "Um armamento portátil de lançamento de mísseis controlados remotamente, que costuma ser usado em defesas antiaéreas. Para dispará-lo, o personagem gasta uma ação completa para controlar o explosivo, que se desloca 30m (20 quadrados) por rodada. Dependendo da complexidade da manobra a ser feita (como uma curva em um local estreito), o mestre pode exigir na rodada um teste de Tecnologia (DT 20+5 para cada rodada controlando o míssil). Se falhar, ele atinge o local errado durante seu percurso. Por ser projetada para acertar inimigos no ar, você recebe +1d20 em testes para atacar e guiar o projétil caso seu alvo seja uma aeronave. Ao atingir o seu ponto de impacto, ele explode, causando dano em um raio de 4,5m. Seres que não estejam no centro da explosão (raio de 1,5m) podem fazer um teste de Reflexos (DT Agi) para reduzir o dano à metade. Enquanto estiver guiando o projétil, o personagem fica Vulnerável. É preciso gastar uma ação completa para recarregar a arma a cada míssil lançado. Por fim, esta arma causa um dado de dano adicional contra alvos grandes.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Lança-mísseis Teleguiado",
      category: 4,
      expression: "10d8",
      threat: 18,
      multiplier: 3,
      range: "Extremo",
      damageType: "Impacto",
      weight: 4.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Um armamento portátil de lançamento de mísseis controlados remotamente, que costuma ser usado em defesas antiaéreas. Para dispará-lo, o personagem gasta uma ação completa para controlar o explosivo, que se desloca 30m (20 quadrados) por rodada. Dependendo da complexidade da manobra a ser feita (como uma curva em um local estreito), o mestre pode exigir na rodada um teste de Tecnologia (DT 20+5 para cada rodada controlando o míssil). Se falhar, ele atinge o local errado durante seu percurso. Por ser projetada para acertar inimigos no ar, você recebe +1d20 em testes para atacar e guiar o projétil caso seu alvo seja uma aeronave. Ao atingir o seu ponto de impacto, ele explode, causando dano em um raio de 4,5m. Seres que não estejam no centro da explosão (raio de 1,5m) podem fazer um teste de Reflexos (DT Agi) para reduzir o dano à metade. Enquanto estiver guiando o projétil, o personagem fica Vulnerável. É preciso gastar uma ação completa para recarregar a arma a cada míssil lançado. Por fim, esta arma causa um dado de dano adicional contra alvos grandes.",
    },
  },
  {
    name: "Lançador Múltiplo de Granadas",
    group: "Homebrew · armas pesadas",
    description:
      "É um lançador de granadas leve de 40 mm do tipo revólver de seis tiros, ele utiliza um tambor de granadas podendo ter até 6 granadas carregadas ao mesmo tempo e levando uma ação padrão para recarregalas. Ao atacar, o explosivo acerta o alvo e todos os seres em um raio de 3m (seres no raio da explosão, com exceção do alvo diretamente atingido, têm direito a um teste de Reflexos (DT AGI + Pontaria para reduzir o dano à metade). Caso atire em um ponto sem um alvo definido, não precisa rolar um teste de ataque e não possui chance de errar (mas também não atinge nada diretamente). A LMG é uma arma automática que dispara dois tiros por rodada, ao realizar uma rajada, ela dispara 2 projéteis, mas sofre -2d20 em cada ataque.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Lançador Múltiplo de Granadas",
      category: 3,
      expression: "",
      threat: 19,
      multiplier: 2,
      range: "Médio",
      damageType: "",
      weight: 3.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "É um lançador de granadas leve de 40 mm do tipo revólver de seis tiros, ele utiliza um tambor de granadas podendo ter até 6 granadas carregadas ao mesmo tempo e levando uma ação padrão para recarregalas. Ao atacar, o explosivo acerta o alvo e todos os seres em um raio de 3m (seres no raio da explosão, com exceção do alvo diretamente atingido, têm direito a um teste de Reflexos (DT AGI + Pontaria para reduzir o dano à metade). Caso atire em um ponto sem um alvo definido, não precisa rolar um teste de ataque e não possui chance de errar (mas também não atinge nada diretamente). A LMG é uma arma automática que dispara dois tiros por rodada, ao realizar uma rajada, ela dispara 2 projéteis, mas sofre -2d20 em cada ataque.",
    },
  },
  {
    name: "Rifle Eletromagnético",
    group: "Homebrew · armas pesadas",
    description:
      "Um Rifle Eletromagnético possui tecnologia para impulsionar um projétil de aço usando bobinas eletromagnéticas. É uma arma tecnológica capaz de atirar projéteis em uma velocidade inigualável, por isso projéteis atirados por essa arma não podem ser esquivados e ignoram até 15 RD. No entanto o peso e coice da arma é bem grande fazendo com que qualquer pessoa que não realize a ação mirar antes de atirar sofra -2d20 em seu teste de ataque. Ao pressionar o gatilho da arma é necessário certo tempo para as bobinas carregarem, assim o desempenho da arma depende deste tempo, sendo necessário 1 ação completa para disparar essa arma com o impacto inteiro. Além disso esta arma por utilizar de propriedas elétricas para funcionar é necessário carregar suas bobinas e baterias 1 vez por cena.",
    item: {
      kind: "combate",
      itemType: "equipment",
      name: "Rifle Eletromagnético",
      category: 3,
      expression: "6d10",
      threat: 20,
      multiplier: 2,
      range: "Longo",
      damageType: "Perfuração/Eletricidade",
      weight: 3.0,
      testAttribute: "AGI",
      attackSkill: "Pontaria",
      strengthDamage: "nao",
      description:
        "Um Rifle Eletromagnético possui tecnologia para impulsionar um projétil de aço usando bobinas eletromagnéticas. É uma arma tecnológica capaz de atirar projéteis em uma velocidade inigualável, por isso projéteis atirados por essa arma não podem ser esquivados e ignoram até 15 RD. No entanto o peso e coice da arma é bem grande fazendo com que qualquer pessoa que não realize a ação mirar antes de atirar sofra -2d20 em seu teste de ataque. Ao pressionar o gatilho da arma é necessário certo tempo para as bobinas carregarem, assim o desempenho da arma depende deste tempo, sendo necessário 1 ação completa para disparar essa arma com o impacto inteiro. Além disso esta arma por utilizar de propriedas elétricas para funcionar é necessário carregar suas bobinas e baterias 1 vez por cena.",
    },
  },
  {
    name: "Pregos",
    group: "Homebrew · munições",
    description:
      "São usados em pregadores pneumáticos, rolo, o suficiente para durar uma missão inteira.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Pregos",
      category: 0,
      weight: 1,
      description:
        "São usados em pregadores pneumáticos, rolo, o suficiente para durar uma missão inteira.",
      quantity: 1,
    },
  },
  {
    name: "Bolinhas metálicas",
    group: "Homebrew · munições",
    description: "Bolinhas feitas para serem bolinhas dura uma missão inteira, tem categoria",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Bolinhas metálicas",
      category: 0,
      weight: 1,
      description: "Bolinhas feitas para serem bolinhas dura uma missão inteira, tem categoria",
      quantity: 1,
    },
  },
  {
    name: "Dardos soníferos",
    group: "Homebrew · munições",
    description: "Dardos carregados com caixas com 2 dardos cada.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Dardos soníferos",
      category: 0,
      weight: 1,
      description: "Dardos carregados com caixas com 2 dardos cada.",
      quantity: 1,
    },
  },
  {
    name: "Calibre .50",
    group: "Homebrew · munições",
    description:
      "A munição é, praticamente, uma dimensões e maior quantidade de pólvora. fuzil antimaterial responsáveis por penetrar metralhadores um pacote de munição Calibre.50 ele dura 20 disparos.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Calibre .50",
      category: 1,
      weight: 1,
      description:
        "A munição é, praticamente, uma dimensões e maior quantidade de pólvora. fuzil antimaterial responsáveis por penetrar metralhadores um pacote de munição Calibre.50 ele dura 20 disparos.",
      quantity: 1,
    },
  },
  {
    name: "Cartucho eletromagnético",
    group: "Homebrew · munições",
    description:
      "Projetados Gauss, os cartuchos eletromagnéticos de 2 ferromagnéticos, 1 pacote desta munição dura um pregador armazena 300 pregos em usadas em um estilingue, um pacote de 0 e ocupa o mesmo espaço do estilingue. um poderoso sonífero químico, eles vem em munição normal de fuzil só que com maiores É utilizada por metralhadoras pesadas e pelo até o mais duro dos materiais. Em dura 1 Cena, já em um Fuzil antimaterial especificamente para uso em armamento mm vêm pré-embalados com projéteis 10 disparos. MODIFICAÇÕES",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Cartucho eletromagnético",
      category: 1,
      weight: 1,
      description:
        "Projetados Gauss, os cartuchos eletromagnéticos de 2 ferromagnéticos, 1 pacote desta munição dura um pregador armazena 300 pregos em usadas em um estilingue, um pacote de 0 e ocupa o mesmo espaço do estilingue. um poderoso sonífero químico, eles vem em munição normal de fuzil só que com maiores É utilizada por metralhadoras pesadas e pelo até o mais duro dos materiais. Em dura 1 Cena, já em um Fuzil antimaterial especificamente para uso em armamento mm vêm pré-embalados com projéteis 10 disparos. MODIFICAÇÕES",
      quantity: 1,
    },
  },
  {
    name: "Armadura Juggernaut",
    group: "Homebrew · proteções",
    description:
      "Uma robusta armadura aguentar desde tiros de calibres pesados esquadrões antibombas. É uma proteção que Impacto e Perfuração 10 e +5 para resistir seu peso, ela te deixa Lento enquanto vestida, tenham penalidade de carga. Em relação a sua",
    item: {
      kind: "inventario",
      itemType: "equipment",
      name: "Armadura Juggernaut",
      category: 3,
      weight: 5,
      description:
        "Uma robusta armadura aguentar desde tiros de calibres pesados esquadrões antibombas. É uma proteção que Impacto e Perfuração 10 e +5 para resistir seu peso, ela te deixa Lento enquanto vestida, tenham penalidade de carga. Em relação a sua",
      defenseBonus: 10,
    },
  },
  {
    name: "Capacete",
    group: "Homebrew · proteções",
    description: "É considerado uma proteção leve defesa e + 5 de RD Balístico.",
    item: {
      kind: "inventario",
      itemType: "equipment",
      name: "Capacete",
      category: 1,
      weight: 1,
      description: "É considerado uma proteção leve defesa e + 5 de RD Balístico.",
      defenseBonus: 2,
    },
  },
  {
    name: "Escudo Pesado",
    group: "Homebrew · proteções",
    description:
      "Esta é uma versão maior e normal, ele é para todos os efeitos uma proteção você recebe +5 de defesa, +2 de RD, porém livre. Além disto também impõe as mesmas seu deslocamento em 3m. Este item ocupa 3 Espaços de proteção pessoal conhecida por até explosões letais, bastante utilizada em fornece resistência a dano Balístico, Corte, a manobras de combate. Contudo, por conta de além de aplicar -5 em testes de perícias que defesa ela é igual a proteção pesada. de categoria e espaço 1, que fornece +2 de mais pesada de um escudo comum, diferente do Pesada. Ao utilizar um escudo pesado, só pode empunhar armas leves em sua mão penalidades de uma proteção pesada e reduz e é Categoria 1. MODIFICAÇÕES",
    item: {
      kind: "inventario",
      itemType: "equipment",
      name: "Escudo Pesado",
      category: 1,
      weight: 3,
      description:
        "Esta é uma versão maior e normal, ele é para todos os efeitos uma proteção você recebe +5 de defesa, +2 de RD, porém livre. Além disto também impõe as mesmas seu deslocamento em 3m. Este item ocupa 3 Espaços de proteção pessoal conhecida por até explosões letais, bastante utilizada em fornece resistência a dano Balístico, Corte, a manobras de combate. Contudo, por conta de além de aplicar -5 em testes de perícias que defesa ela é igual a proteção pesada. de categoria e espaço 1, que fornece +2 de mais pesada de um escudo comum, diferente do Pesada. Ao utilizar um escudo pesado, só pode empunhar armas leves em sua mão penalidades de uma proteção pesada e reduz e é Categoria 1. MODIFICAÇÕES",
      defenseBonus: 5,
    },
  },
  {
    name: "Anfo",
    group: "Homebrew · explosivos",
    description:
      "Um pacote contendo nitrato de Amônio, magnitude. Ele causa 8d6 pontos de dano de além de empurrar alvos atingidos em 9m para empurrão pela metade). Caso mais de um Anfo um aumenta em dois dados e a DT para resistir",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Anfo",
      category: 1,
      weight: 1,
      description:
        "Um pacote contendo nitrato de Amônio, magnitude. Ele causa 8d6 pontos de dano de além de empurrar alvos atingidos em 9m para empurrão pela metade). Caso mais de um Anfo um aumenta em dois dados e a DT para resistir",
      quantity: 1,
    },
  },
  {
    name: "C4",
    group: "Homebrew · explosivos",
    description:
      "Um pacote de uso militar um temporizador de até 1 dia (quando o tempo 12d6 pontos de dano de Impacto em uma área dano à metade). Seres atingidos que não possuam sofrem dois dados de dano adicional.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "C4",
      category: 2,
      weight: 1,
      description:
        "Um pacote de uso militar um temporizador de até 1 dia (quando o tempo 12d6 pontos de dano de Impacto em uma área dano à metade). Seres atingidos que não possuam sofrem dois dados de dano adicional.",
      quantity: 1,
    },
  },
  {
    name: "IED",
    group: "Homebrew · explosivos",
    description:
      "Conhecido com equipamentos caseiros, de capacidade de interlúdio e algum item que possa ser usado dispositivo ou arma quebrada), sujeito a aprovação fazer um teste de Tecnologia (DT 20). Se passar, chance (resultado 1 a 5 em um d10) de falhar possui 100% de chance de falhar. Para cada chance de falha diminui em 10% (por exemplo, de falha é mediante um resultado 1 a 4 em um treinado em Tecnologia e Tática. Um IED causa área de 3m ao seu redor (Reflexos DT Int reduz tamanho reduzido e baixa complexidade, você explosivo.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "IED",
      category: 0,
      weight: 1,
      description:
        "Conhecido com equipamentos caseiros, de capacidade de interlúdio e algum item que possa ser usado dispositivo ou arma quebrada), sujeito a aprovação fazer um teste de Tecnologia (DT 20). Se passar, chance (resultado 1 a 5 em um d10) de falhar possui 100% de chance de falhar. Para cada chance de falha diminui em 10% (por exemplo, de falha é mediante um resultado 1 a 4 em um treinado em Tecnologia e Tática. Um IED causa área de 3m ao seu redor (Reflexos DT Int reduz tamanho reduzido e baixa complexidade, você explosivo.",
      quantity: 1,
    },
  },
  {
    name: "Termite",
    group: "Homebrew · explosivos",
    description:
      "Um pacote com um pó escuro, bastante explosão característica, liberando diversas 10d6 pontos de dano de Fogo em uma área Chamas por 1d6+4 rodadas, causando 1d8 pontos Int reduz dano e duração das chamas pela metade). objetos e estruturas. local por meio de uma ação completa e um um controle remoto. Se falhar, o dispositivo capaz de causar explosões de alta Impacto em uma área de 6m ao seu redor, trás (Reflexos DT Int reduz dano e diminui seja colocado em conjunto, o dano de cada a explosão aumenta em +5. com uma espécie de massa branca. Ele pode ter acabar, o explosivo é detonado). O C4 causa de 3m ao seu redor (Reflexos DT Int reduz qualquer resistência a dano de Impacto como IED, é um pequeno explosivo feito incerta. Ele pode ser feito gastando uma ação para causar uma explosão (como um do Mestre. Ao produzi-lo, você deve a bomba é feita, mas possui 50% de ao ser detonada. Se falhar no teste, a bomba cinco pontos ultrapassados na DT do teste, a se conseguir 25 pontos no teste, a chance d10). Você só consegue produzir IEDs se for 4d6 pontos de dano de Impacto em uma dano pela metade). Por conta de seu possui +5 em testes para ocultar este tipo de usado em demolições e com uma faíscas de temperaturas elevadas. Ele causa de 3m ao seu redor, além de deixar seres Em de dano de fogo por rodada (Reflexos DT A termite causa o dobro de dano contra",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Termite",
      category: 0,
      weight: 1,
      description:
        "Um pacote com um pó escuro, bastante explosão característica, liberando diversas 10d6 pontos de dano de Fogo em uma área Chamas por 1d6+4 rodadas, causando 1d8 pontos Int reduz dano e duração das chamas pela metade). objetos e estruturas. local por meio de uma ação completa e um um controle remoto. Se falhar, o dispositivo capaz de causar explosões de alta Impacto em uma área de 6m ao seu redor, trás (Reflexos DT Int reduz dano e diminui seja colocado em conjunto, o dano de cada a explosão aumenta em +5. com uma espécie de massa branca. Ele pode ter acabar, o explosivo é detonado). O C4 causa de 3m ao seu redor (Reflexos DT Int reduz qualquer resistência a dano de Impacto como IED, é um pequeno explosivo feito incerta. Ele pode ser feito gastando uma ação para causar uma explosão (como um do Mestre. Ao produzi-lo, você deve a bomba é feita, mas possui 50% de ao ser detonada. Se falhar no teste, a bomba cinco pontos ultrapassados na DT do teste, a se conseguir 25 pontos no teste, a chance d10). Você só consegue produzir IEDs se for 4d6 pontos de dano de Impacto em uma dano pela metade). Por conta de seu possui +5 em testes para ocultar este tipo de usado em demolições e com uma faíscas de temperaturas elevadas. Ele causa de 3m ao seu redor, além de deixar seres Em de dano de fogo por rodada (Reflexos DT A termite causa o dobro de dano contra",
      quantity: 1,
    },
  },
  {
    name: "Dinamite",
    group: "Homebrew · explosivos",
    description:
      "Dinamite é um artefato explosivo bastão com 20 cm de comprimento. Com a pavio com uma das mãos e arremessá-la com alcance médio. A dinamite afeta um raio de objetos soltos na área sofrem 4d6 pontos de fogo e ficam em chamas (Reflexos DT Agi reduz",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Dinamite",
      category: 1,
      weight: 1,
      description:
        "Dinamite é um artefato explosivo bastão com 20 cm de comprimento. Com a pavio com uma das mãos e arremessá-la com alcance médio. A dinamite afeta um raio de objetos soltos na área sofrem 4d6 pontos de fogo e ficam em chamas (Reflexos DT Agi reduz",
      quantity: 1,
    },
  },
  {
    name: "Explosivo plástico",
    group: "Homebrew · explosivos",
    description:
      "Essa massa adesiva do tamanho pinos de ignição e um detonador remoto. Para para preparar os pinos e grudar o explosivo o explosivo acionando um detonador (uma ou causando pelo menos 1 ponto de dano de explosivo plástico causa 16d6 pontos de dano um raio de 3m (Reflexos DT Int reduz à metade). explosivos (alguém treinado em Crime ou uma causa o dobro de dano em objetos e estruturas",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Explosivo plástico",
      category: 1,
      weight: 1,
      description:
        "Essa massa adesiva do tamanho pinos de ignição e um detonador remoto. Para para preparar os pinos e grudar o explosivo o explosivo acionando um detonador (uma ou causando pelo menos 1 ponto de dano de explosivo plástico causa 16d6 pontos de dano um raio de 3m (Reflexos DT Int reduz à metade). explosivos (alguém treinado em Crime ou uma causa o dobro de dano em objetos e estruturas",
      quantity: 1,
    },
  },
  {
    name: "Galão vermelho",
    group: "Homebrew · explosivos",
    description:
      "Galões vermelhos, ou marcados substâncias inflamáveis. Apesar de serem mais também são encontrados em ambientes inusitados dano de fogo ou balístico, um galão vermelho Seres na área sofrem 12d6 pontos de dano reduz à metade e evita a condição). A área afetada (1d6 pontos de dano de fogo por rodada em acabar. Veja mais sobre as consequências de (OPRPG, p. 292).",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Galão vermelho",
      category: 0,
      weight: 2,
      description:
        "Galões vermelhos, ou marcados substâncias inflamáveis. Apesar de serem mais também são encontrados em ambientes inusitados dano de fogo ou balístico, um galão vermelho Seres na área sofrem 12d6 pontos de dano reduz à metade e evita a condição). A área afetada (1d6 pontos de dano de fogo por rodada em acabar. Veja mais sobre as consequências de (OPRPG, p. 292).",
      quantity: 1,
    },
  },
  {
    name: "Granada de gás sonífero",
    group: "Homebrew · explosivos",
    description:
      "Esta granada libera 6m a partir do ponto de impacto. Seres que inconscientes e caídos ou, se estiverem envolvidos combate), ficam exaustos por 1 rodada, depois Agi reduz para fatigado por 1d4 rodadas). O",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Granada de gás sonífero",
      category: 1,
      weight: 1,
      description:
        "Esta granada libera 6m a partir do ponto de impacto. Seres que inconscientes e caídos ou, se estiverem envolvidos combate), ficam exaustos por 1 rodada, depois Agi reduz para fatigado por 1d4 rodadas). O",
      quantity: 1,
    },
  },
  {
    name: "Granada de PEM",
    group: "Homebrew · explosivos",
    description:
      "Esta granada emite um poderoso todos os equipamentos elétricos em um raio Energia na área sofrem 6d6 pontos de dano (apenas uma vez por cena, Fortitude DT Agi empunhá-la e então gastar uma ação padrão alcance médio. A granada afeta um raio de causa varia conforme o tipo de granada: à base de nitroglicerina, ajeitado em um mesma ação padrão é possível acender seu a outra em um ponto à sua escolha em 6m a partir do ponto de impacto; seres e dano de impacto e 4d6 pontos de dano de à metade e evita condição em chamas). de uma esponja é acompanhada de utilizá-la, você precisa gastar duas rodadas em uma superfície. Por fim, você pode detonar ação livre que pode ser feita de alcance longo) fogo ou eletricidade nele. Quando detonado, o de impacto em todos os seres e objetos em Se usado por um especialista em Profissão adequada, a critério do mestre), e ignora sua RD. com um símbolo de chama, carregam frequentes em ambientes industriais, quando menos se espera. Ao sofrer explode, atingindo uma esfera de 6m de raio. de fogo e ficam em chamas (Reflexos DT 25 pelo raio da explosão fica em chamas seres e objetos) até ser apagada ou a cena um galão vermelho em Fogo e Fumaça uma fumaça branca que preenche um raio de comecem seus turnos na área ficam em atividade física intensa (como fatigados (em ambos os casos, Fortitude DT gás permanece na área por 2 rodadas. pulso eletromagnético que desativa de 18m até o fim da cena. Criaturas de de impacto e ficam atordoadas por 1 rodada reduz à metade e evita a condição).",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Granada de PEM",
      category: 1,
      weight: 1,
      description:
        "Esta granada emite um poderoso todos os equipamentos elétricos em um raio Energia na área sofrem 6d6 pontos de dano (apenas uma vez por cena, Fortitude DT Agi empunhá-la e então gastar uma ação padrão alcance médio. A granada afeta um raio de causa varia conforme o tipo de granada: à base de nitroglicerina, ajeitado em um mesma ação padrão é possível acender seu a outra em um ponto à sua escolha em 6m a partir do ponto de impacto; seres e dano de impacto e 4d6 pontos de dano de à metade e evita condição em chamas). de uma esponja é acompanhada de utilizá-la, você precisa gastar duas rodadas em uma superfície. Por fim, você pode detonar ação livre que pode ser feita de alcance longo) fogo ou eletricidade nele. Quando detonado, o de impacto em todos os seres e objetos em Se usado por um especialista em Profissão adequada, a critério do mestre), e ignora sua RD. com um símbolo de chama, carregam frequentes em ambientes industriais, quando menos se espera. Ao sofrer explode, atingindo uma esfera de 6m de raio. de fogo e ficam em chamas (Reflexos DT 25 pelo raio da explosão fica em chamas seres e objetos) até ser apagada ou a cena um galão vermelho em Fogo e Fumaça uma fumaça branca que preenche um raio de comecem seus turnos na área ficam em atividade física intensa (como fatigados (em ambos os casos, Fortitude DT gás permanece na área por 2 rodadas. pulso eletromagnético que desativa de 18m até o fim da cena. Criaturas de de impacto e ficam atordoadas por 1 rodada reduz à metade e evita a condição).",
      quantity: 1,
    },
  },
  {
    name: "Kit de perícia",
    group: "Homebrew · acessórios",
    description:
      "Um conjunto de ferramentas necessárias para auxiliar perícias ou usos de perícias. Com o kit, você ganha +5 no teste da perícia escolhiada. Existe um kit de perícia para cada perícia que não seja Luta ou Pontaria. Um kit completo tem 4 usos.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Kit de perícia",
      category: 0,
      weight: 1,
      description:
        "Um conjunto de ferramentas necessárias para auxiliar perícias ou usos de perícias. Com o kit, você ganha +5 no teste da perícia escolhiada. Existe um kit de perícia para cada perícia que não seja Luta ou Pontaria. Um kit completo tem 4 usos.",
    },
  },
  {
    name: "Vestimenta",
    group: "Homebrew · acessórios",
    description:
      "Uma peça de vestuário que fornece um bônus em uma perícia específica (exceto Luta ou Pontaria). Por exemplo, um par de botas militares pode fornecer +2 em Atletismo, enquanto um terno ou vestido elegante pode fornecer +2 em Diplomacia. Assim como utensílios, o benef ício de cada vestimenta deve ser aprovado pelo mestre. Você pode receber os bônus de no máximo duas vestimentas ao mesmo tempo. Vestir ou despir uma vestimenta é uma ação completa.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Vestimenta",
      category: 1,
      weight: 1,
      description:
        "Uma peça de vestuário que fornece um bônus em uma perícia específica (exceto Luta ou Pontaria). Por exemplo, um par de botas militares pode fornecer +2 em Atletismo, enquanto um terno ou vestido elegante pode fornecer +2 em Diplomacia. Assim como utensílios, o benef ício de cada vestimenta deve ser aprovado pelo mestre. Você pode receber os bônus de no máximo duas vestimentas ao mesmo tempo. Vestir ou despir uma vestimenta é uma ação completa.",
    },
  },
  {
    name: "Alarme de movimento",
    group: "Homebrew · acessórios",
    description:
      "Este pequeno objeto de fácil aquisição pode ser controlado por um dispositivo móvel específico ou um aplicativo de celular. Você pode gastar uma ação completa para posicionar e ativar o alarme; após isso, sempre que houver movimento significativo em um cone de 30m para onde ele foi apontado, ele irá sinalizar o dispositivo de controle. Ao acionar o alarme você pode regular sua sensibilidade ao movimento (como padrão, ele é acionado sempre que um ser Pequeno ou maior se move na área). A sinalização pode GERAL ser discreta, apenas no dispositivo, ou barulhenta, acionando um alarme sonoro alto e agudo.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Alarme de movimento",
      category: 0,
      weight: 1,
      description:
        "Este pequeno objeto de fácil aquisição pode ser controlado por um dispositivo móvel específico ou um aplicativo de celular. Você pode gastar uma ação completa para posicionar e ativar o alarme; após isso, sempre que houver movimento significativo em um cone de 30m para onde ele foi apontado, ele irá sinalizar o dispositivo de controle. Ao acionar o alarme você pode regular sua sensibilidade ao movimento (como padrão, ele é acionado sempre que um ser Pequeno ou maior se move na área). A sinalização pode GERAL ser discreta, apenas no dispositivo, ou barulhenta, acionando um alarme sonoro alto e agudo.",
    },
  },
  {
    name: "Alimento energético",
    group: "Homebrew · acessórios",
    description:
      "Existem diversos alimentos e suplementos de alta tecnologia capazes de recuperar as energias mentais de um agente. Você pode gastar uma ação padrão para consumir este item e recuperar 1d4 PE.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Alimento energético",
      category: 1,
      weight: 1,
      description:
        "Existem diversos alimentos e suplementos de alta tecnologia capazes de recuperar as energias mentais de um agente. Você pode gastar uma ação padrão para consumir este item e recuperar 1d4 PE.",
    },
  },
  {
    name: "Aplicador de medicamentos",
    group: "Homebrew · acessórios",
    description:
      "Essa adaptação portátil de bombas injetoras hospitalares pode ser presa ao redor do braço ou perna para aplicar uma substância, como um cicatrizante ou medicamento, com uma ação de movimento. O aplicador tem espaço para três doses de substâncias (já contabilizadas no espaço do item). Carregar uma dose de uma substância no aplicador é uma ação padrão.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Aplicador de medicamentos",
      category: 1,
      weight: 1,
      description:
        "Essa adaptação portátil de bombas injetoras hospitalares pode ser presa ao redor do braço ou perna para aplicar uma substância, como um cicatrizante ou medicamento, com uma ação de movimento. O aplicador tem espaço para três doses de substâncias (já contabilizadas no espaço do item). Carregar uma dose de uma substância no aplicador é uma ação padrão.",
    },
  },
  {
    name: "Celular",
    group: "Homebrew · acessórios",
    description:
      "Um utensílio especial (embora comum hoje em dia). Serve para tirar fotos, gravar áudios e vídeos, acessar a internet e até, veja só, ligar para outras pessoas. Se tiver acesso a internet, fornece +2 em testes de perícia que envolvam adquirir informações. Por fim, possui uma lanterna fraca, mas útil na falta de um equipamento melhor, que ilumina em um cone de 4,5m.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Celular",
      category: 0,
      weight: 0.5,
      description:
        "Um utensílio especial (embora comum hoje em dia). Serve para tirar fotos, gravar áudios e vídeos, acessar a internet e até, veja só, ligar para outras pessoas. Se tiver acesso a internet, fornece +2 em testes de perícia que envolvam adquirir informações. Por fim, possui uma lanterna fraca, mas útil na falta de um equipamento melhor, que ilumina em um cone de 4,5m.",
    },
  },
  {
    name: "Chave de fenda universal",
    group: "Homebrew · acessórios",
    description:
      "Esta ferramenta pode ser considerada um milagre da engenharia humana. Com ela em mãos, você é capaz de resolver quase qualquer problema. Fornece +2 em testes de perícia para criar ou reparar objetos, desde panelas de cozinha até motores de avião. Também fornece o bônus se usada como item de apoio em situações especiais, como lidar com cabos para hackear um servidor.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Chave de fenda universal",
      category: 0,
      weight: 1,
      description:
        "Esta ferramenta pode ser considerada um milagre da engenharia humana. Com ela em mãos, você é capaz de resolver quase qualquer problema. Fornece +2 em testes de perícia para criar ou reparar objetos, desde panelas de cozinha até motores de avião. Também fornece o bônus se usada como item de apoio em situações especiais, como lidar com cabos para hackear um servidor.",
    },
  },
  {
    name: "Documentos falsos",
    group: "Homebrew · acessórios",
    description:
      "Um conjunto de documentos (identidade funcional, carteira de habilitação, cartões de crédito etc.) em nome de uma identidade falsa. Você recebe +2 em testes de Diplomacia, Enganação e Intimidação para se passar pela pessoa representada pelos documentos.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Documentos falsos",
      category: 0,
      weight: 1,
      description:
        "Um conjunto de documentos (identidade funcional, carteira de habilitação, cartões de crédito etc.) em nome de uma identidade falsa. Você recebe +2 em testes de Diplomacia, Enganação e Intimidação para se passar pela pessoa representada pelos documentos.",
    },
  },
  {
    name: "Manual operacional",
    group: "Homebrew · acessórios",
    description:
      "Um livro com lições práticas sobre um assunto. Existe um manual operacional para cada perícia; gastar uma ação de interlúdio lendo um manual permite que você use essa perícia como se fosse treinado nela até o próximo interlúdio. Um manual operacional GERAL aprimorado (veja OPRPG, p. 64) também fornece +5 na perícia.Você só pode receber o benefício de um manual operacional por vez.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Manual operacional",
      category: 1,
      weight: 1,
      description:
        "Um livro com lições práticas sobre um assunto. Existe um manual operacional para cada perícia; gastar uma ação de interlúdio lendo um manual permite que você use essa perícia como se fosse treinado nela até o próximo interlúdio. Um manual operacional GERAL aprimorado (veja OPRPG, p. 64) também fornece +5 na perícia.Você só pode receber o benefício de um manual operacional por vez.",
    },
  },
  {
    name: "Notebook",
    group: "Homebrew · acessórios",
    description:
      "Um utensílio especial. Como um celular, se tiver acesso a internet fornece +2 em testes de perícia que envolvem adquirir informações. Além disso, por sua tela maior, pode ser usado para entretenimento de forma mais agradável; ao relaxar em cenas de interlúdio, você recupera 1 ponto adicional de Sanidade. A luz do monitor ilumina em um cone de 4,5m. Tablets estão inclusos como uma variação de notebook. MODIFICAÇÕES",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Notebook",
      category: 0,
      weight: 2,
      description:
        "Um utensílio especial. Como um celular, se tiver acesso a internet fornece +2 em testes de perícia que envolvem adquirir informações. Além disso, por sua tela maior, pode ser usado para entretenimento de forma mais agradável; ao relaxar em cenas de interlúdio, você recupera 1 ponto adicional de Sanidade. A luz do monitor ilumina em um cone de 4,5m. Tablets estão inclusos como uma variação de notebook. MODIFICAÇÕES",
    },
  },
  {
    name: "Bandoleira",
    group: "Homebrew · acessórios",
    description:
      "Um cinto com bolsos e alças. Uma vez por rodada, você pode sacar ou guardar um item escolhido previamente em seu inventário como uma ação livre.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Bandoleira",
      category: 1,
      weight: 1,
      description:
        "Um cinto com bolsos e alças. Uma vez por rodada, você pode sacar ou guardar um item escolhido previamente em seu inventário como uma ação livre.",
    },
  },
  {
    name: "Algemas",
    group: "Homebrew · itens operacionais",
    description:
      "Um par de algemas de aço. Para prender uma pessoa que não esteja indefesa você precisa empunhar a algema, agarrar a pessoa (veja “Manobras de Combate”, no Capítulo 4) e então vencer um novo teste de agarrar contra ela. Você pode prender os dois pulsos da pessoa (–5 em testes que exijam o uso das mãos, impede conjuração) ou um dos pulsos dela em um objeto imóvel adjacente, caso haja, para impedir que ela se mova. Escapar das algemas exige um teste de Acrobacia contra DT 30 (ou ter as chaves...).",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Algemas",
      category: 0,
      weight: 1,
      description:
        "Um par de algemas de aço. Para prender uma pessoa que não esteja indefesa você precisa empunhar a algema, agarrar a pessoa (veja “Manobras de Combate”, no Capítulo 4) e então vencer um novo teste de agarrar contra ela. Você pode prender os dois pulsos da pessoa (–5 em testes que exijam o uso das mãos, impede conjuração) ou um dos pulsos dela em um objeto imóvel adjacente, caso haja, para impedir que ela se mova. Escapar das algemas exige um teste de Acrobacia contra DT 30 (ou ter as chaves...).",
    },
  },
  {
    name: "Arpéu",
    group: "Homebrew · itens operacionais",
    description:
      "Um gancho de aço amarrado na ponta de uma corda para se fixar em muros, janelas, parapeitos de prédios... Prender um arpéu exige um teste de Pontaria (DT 15). Subir um muro com a ajuda de uma corda fornece +5 no teste de Atletismo.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Arpéu",
      category: 0,
      weight: 1,
      description:
        "Um gancho de aço amarrado na ponta de uma corda para se fixar em muros, janelas, parapeitos de prédios... Prender um arpéu exige um teste de Pontaria (DT 15). Subir um muro com a ajuda de uma corda fornece +5 no teste de Atletismo.",
    },
  },
  {
    name: "Binóculos",
    group: "Homebrew · itens operacionais",
    description:
      "Estes binóculos militares fornecem +5 em testes de Percepção para observar coisas distantes.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Binóculos",
      category: 0,
      weight: 1,
      description:
        "Estes binóculos militares fornecem +5 em testes de Percepção para observar coisas distantes.",
    },
  },
  {
    name: "Bloqueador de sinal",
    group: "Homebrew · itens operacionais",
    description:
      "Este dispositivo compacto emite ondas que “poluem” a frequência de rádio usada por celulares, impedindo que qualquer aparelho desse tipo em alcance médio se conecte.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Bloqueador de sinal",
      category: 1,
      weight: 1,
      description:
        "Este dispositivo compacto emite ondas que “poluem” a frequência de rádio usada por celulares, impedindo que qualquer aparelho desse tipo em alcance médio se conecte.",
    },
  },
  {
    name: "Braçadeira reforçada",
    group: "Homebrew · itens operacionais",
    description:
      "Semelhante às proteções usadas em artes marciais e outros esportes de contato, estas braçadeiras ajudam a absorver o impacto EQUIPAMENTO ao bloquear golpes com o braço. Elas aumentam em +2 a RD que você recebe por usar um bloqueio.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Braçadeira reforçada",
      category: 1,
      weight: 1,
      description:
        "Semelhante às proteções usadas em artes marciais e outros esportes de contato, estas braçadeiras ajudam a absorver o impacto EQUIPAMENTO ao bloquear golpes com o braço. Elas aumentam em +2 a RD que você recebe por usar um bloqueio.",
    },
  },
  {
    name: "Corda",
    group: "Homebrew · itens operacionais",
    description:
      "Um rolo com 10 metros de corda resistente. Possui diversas utilidades: pode ajudar a descer um buraco ou prédio (+5 em testes de Atletismo nessas situações), amarrar pessoas inconscientes etc.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Corda",
      category: 0,
      weight: 1,
      description:
        "Um rolo com 10 metros de corda resistente. Possui diversas utilidades: pode ajudar a descer um buraco ou prédio (+5 em testes de Atletismo nessas situações), amarrar pessoas inconscientes etc.",
    },
  },
  {
    name: "Coldre saque rápido",
    group: "Homebrew · itens operacionais",
    description:
      "Este coldre é projetado para que a arma possa ser sacada ou armazenada com um movimento mínimo. Uma vez por rodada, você pode sacar ou guardar uma arma de fogo leve como uma ação livre.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Coldre saque rápido",
      category: 1,
      weight: 1,
      description:
        "Este coldre é projetado para que a arma possa ser sacada ou armazenada com um movimento mínimo. Uma vez por rodada, você pode sacar ou guardar uma arma de fogo leve como uma ação livre.",
    },
  },
  {
    name: "Câmera de espionagem",
    group: "Homebrew · itens operacionais",
    description:
      "Esse é um pequeno dispositivo quase imperceptível que grava vídeo e áudio do local em que é posto. Às vezes pode receber formas diferentes para ser mais discreto como uma pelúcia, caneta e etc. Você pode alocar e ligar esse item com uma Ação de Movimento e deixá-lo gravando por até 12 horas. Assistir as gravações concede +10 em testes de Percepção e Tática, além de reduzir qualquer dano de Presença Perturbadora pela metade, caso alguma criatura apareça no local.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Câmera de espionagem",
      category: 1,
      weight: 1,
      description:
        "Esse é um pequeno dispositivo quase imperceptível que grava vídeo e áudio do local em que é posto. Às vezes pode receber formas diferentes para ser mais discreto como uma pelúcia, caneta e etc. Você pode alocar e ligar esse item com uma Ação de Movimento e deixá-lo gravando por até 12 horas. Assistir as gravações concede +10 em testes de Percepção e Tática, além de reduzir qualquer dano de Presença Perturbadora pela metade, caso alguma criatura apareça no local.",
    },
  },
  {
    name: "Cartucheira",
    group: "Homebrew · itens operacionais",
    description:
      "Um cinto com bolsos para carregar munições variadas. Ele não ocupa nenhum espaço e aumenta a sua capacidade de carga em 2 espaços, mas apenas para munições. Além disso, uma vez por rodada você pode recarregar uma arma como ação livre. GERAL",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Cartucheira",
      category: 1,
      weight: 0,
      description:
        "Um cinto com bolsos para carregar munições variadas. Ele não ocupa nenhum espaço e aumenta a sua capacidade de carga em 2 espaços, mas apenas para munições. Além disso, uma vez por rodada você pode recarregar uma arma como ação livre. GERAL",
    },
  },
  {
    name: "Drone",
    group: "Homebrew · itens operacionais",
    description:
      "Os drones são veículos aéreos não tripulados, essa versão específica, é menor e controlada por celular, geralmente utilizada para fins recreativos mas não menos efetivo para um agente. Um drone pode ser equipado com algum outro item qualquer de até 1 espaço para utilizá-lo à distância, como uma câmera ou até mesmo uma granada. O veículo tem alcance até longo e necessita de uma ação de movimento por turno para continuar sendo guiado. Para perceber a presença de um drone é necessário um teste de Percepção (DT 10 + 2 a cada 1,5 m de altura).",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Drone",
      category: 2,
      weight: 2,
      description:
        "Os drones são veículos aéreos não tripulados, essa versão específica, é menor e controlada por celular, geralmente utilizada para fins recreativos mas não menos efetivo para um agente. Um drone pode ser equipado com algum outro item qualquer de até 1 espaço para utilizá-lo à distância, como uma câmera ou até mesmo uma granada. O veículo tem alcance até longo e necessita de uma ação de movimento por turno para continuar sendo guiado. Para perceber a presença de um drone é necessário um teste de Percepção (DT 10 + 2 a cada 1,5 m de altura).",
    },
  },
  {
    name: "Equipamento de sobrevivência",
    group: "Homebrew · itens operacionais",
    description:
      "Uma mochila com saco de dormir, panelas, GPS e outros itens úteis para sobreviver no mato. Fornece +5 em testes de Sobrevivência para acampar e orientar-se e permite que você faça esses testes sem treinamento.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Equipamento de sobrevivência",
      category: 0,
      weight: 2,
      description:
        "Uma mochila com saco de dormir, panelas, GPS e outros itens úteis para sobreviver no mato. Fornece +5 em testes de Sobrevivência para acampar e orientar-se e permite que você faça esses testes sem treinamento.",
    },
  },
  {
    name: "Equipamento de escuta",
    group: "Homebrew · itens operacionais",
    description:
      "Este conjunto contém um receptor, com alcance de 90m, e três minúsculos transmissores capazes de captar conversas e outros sons em um raio de 9m. Instalar um transmissor demora alguns minutos e exige um teste de Crime contra DT 20 (uma falha indica que a escuta não irá transmitir). O resultado desse teste é também a DT para outras pessoas encontrarem o transmissor. É possível instalar um transmissor discretamente com outras pessoas presentes; fazer isso é uma ação completa, requer um teste de Furtividade EQUIPAMENTO oposto à Percepção dos presentes e aumenta a DT do teste de Crime em +5.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Equipamento de escuta",
      category: 1,
      weight: 1,
      description:
        "Este conjunto contém um receptor, com alcance de 90m, e três minúsculos transmissores capazes de captar conversas e outros sons em um raio de 9m. Instalar um transmissor demora alguns minutos e exige um teste de Crime contra DT 20 (uma falha indica que a escuta não irá transmitir). O resultado desse teste é também a DT para outras pessoas encontrarem o transmissor. É possível instalar um transmissor discretamente com outras pessoas presentes; fazer isso é uma ação completa, requer um teste de Furtividade EQUIPAMENTO oposto à Percepção dos presentes e aumenta a DT do teste de Crime em +5.",
    },
  },
  {
    name: "Estrepes",
    group: "Homebrew · itens operacionais",
    description:
      "Uma ferramenta medieval cuja utilidade a manteve ativa até os dias de hoje, um estrepe é uma peça de metal com quatro pontas afiadas, construída de modo que uma ponta sempre fique voltada para cima. Usar um saco de estrepes em combate exige uma ação padrão para cobrir um quadrado de 1,5m de lado. Um ser que pise numa área coberta de estrepes sofre 1d4 pontos de dano de perfuração e fica lento por um dia. Em uma cena de perseguição, você pode aplicar os estrepes como parte de sua ação, mas sofre –1D20 em seu teste nessa rodada. Um perseguidor que pise nos estrepes sofre – 1D20 em testes de perseguição até o fim da cena. Tanto em combate quanto em perseguição, passar em um teste de Reflexos (DT Agi) evita os estrepes. Os estrepes não afetam seres capazes de resistir a todo o seu dano.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Estrepes",
      category: 0,
      weight: 1,
      description:
        "Uma ferramenta medieval cuja utilidade a manteve ativa até os dias de hoje, um estrepe é uma peça de metal com quatro pontas afiadas, construída de modo que uma ponta sempre fique voltada para cima. Usar um saco de estrepes em combate exige uma ação padrão para cobrir um quadrado de 1,5m de lado. Um ser que pise numa área coberta de estrepes sofre 1d4 pontos de dano de perfuração e fica lento por um dia. Em uma cena de perseguição, você pode aplicar os estrepes como parte de sua ação, mas sofre –1D20 em seu teste nessa rodada. Um perseguidor que pise nos estrepes sofre – 1D20 em testes de perseguição até o fim da cena. Tanto em combate quanto em perseguição, passar em um teste de Reflexos (DT Agi) evita os estrepes. Os estrepes não afetam seres capazes de resistir a todo o seu dano.",
    },
  },
  {
    name: "Faixa de pregos",
    group: "Homebrew · itens operacionais",
    description:
      "Este aparato compacto é uma trilha de hastes metálicas sanfonadas com pregos em toda sua extensão. Utilizado primariamente para parar veículos, pode ser empregado contra outros oponentes. Uma faixa de pregos funciona como estrepes, exceto que ocupa uma linha de 9m. Além disso, veículos com pneus de borracha que passem pela faixa têm seus pneus automaticamente perfurados, o que reduz seu deslocamento pela metade.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Faixa de pregos",
      category: 1,
      weight: 2,
      description:
        "Este aparato compacto é uma trilha de hastes metálicas sanfonadas com pregos em toda sua extensão. Utilizado primariamente para parar veículos, pode ser empregado contra outros oponentes. Uma faixa de pregos funciona como estrepes, exceto que ocupa uma linha de 9m. Além disso, veículos com pneus de borracha que passem pela faixa têm seus pneus automaticamente perfurados, o que reduz seu deslocamento pela metade.",
    },
  },
  {
    name: "Isqueiro",
    group: "Homebrew · itens operacionais",
    description:
      "Existem isqueiros de vários GERAL tipos, desde os sofisticados de metal até os descartáveis de plástico. Todos seguem o mesmo princípio; você pode gastar uma ação de movimento para produzir uma pequena chama. Além de incendiar objetos inflamáveis, emite luz em um raio de 3m.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Isqueiro",
      category: 0,
      weight: 0.5,
      description:
        "Existem isqueiros de vários GERAL tipos, desde os sofisticados de metal até os descartáveis de plástico. Todos seguem o mesmo princípio; você pode gastar uma ação de movimento para produzir uma pequena chama. Além de incendiar objetos inflamáveis, emite luz em um raio de 3m.",
    },
  },
  {
    name: "Lanterna tática",
    group: "Homebrew · itens operacionais",
    description:
      "Ilumina lugares escuros. Além disso, você pode gastar uma ação de movimento para mirar a luz nos olhos de um ser em alcance curto. Ele fica ofuscado por 1 rodada, mas imune à lanterna pelo resto da cena.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Lanterna tática",
      category: 1,
      weight: 1,
      description:
        "Ilumina lugares escuros. Além disso, você pode gastar uma ação de movimento para mirar a luz nos olhos de um ser em alcance curto. Ele fica ofuscado por 1 rodada, mas imune à lanterna pelo resto da cena.",
    },
  },
  {
    name: "Máscara de gás",
    group: "Homebrew · itens operacionais",
    description:
      "Uma máscara com filtro que cobre o rosto inteiro. Fornece +10 em testes de Fortitude contra efeitos que dependam de respiração.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Máscara de gás",
      category: 0,
      weight: 1,
      description:
        "Uma máscara com filtro que cobre o rosto inteiro. Fornece +10 em testes de Fortitude contra efeitos que dependam de respiração.",
    },
  },
  {
    name: "Óculos de visão térmica",
    group: "Homebrew · itens operacionais",
    description: "Estes óculos eliminam a penalidade em testes por camuflagem.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Óculos de visão térmica",
      category: 1,
      weight: 1,
      description: "Estes óculos eliminam a penalidade em testes por camuflagem.",
    },
  },
  {
    name: "Óculos de visão noturna",
    group: "Homebrew · itens operacionais",
    description:
      "Alimentados por uma bateria, estes óculos permitem enxergar no escuro, como se o personagem tivesse visão no escuro. Entretanto, o usuário recebe –1D20 em testes de resistência contra a condição ofuscado e efeitos baseados em luz (como uma granada de atordoamento).",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Óculos de visão noturna",
      category: 1,
      weight: 1,
      description:
        "Alimentados por uma bateria, estes óculos permitem enxergar no escuro, como se o personagem tivesse visão no escuro. Entretanto, o usuário recebe –1D20 em testes de resistência contra a condição ofuscado e efeitos baseados em luz (como uma granada de atordoamento).",
    },
  },
  {
    name: "Óculos escuros",
    group: "Homebrew · itens operacionais",
    description: "Um personagem vestindo óculos escuros não pode ser ofuscado.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Óculos escuros",
      category: 0,
      weight: 1,
      description: "Um personagem vestindo óculos escuros não pode ser ofuscado.",
    },
  },
  {
    name: "Pé de cabra",
    group: "Homebrew · itens operacionais",
    description:
      "Esta barra de ferro fornece +5 em testes de Força para arrombar portas. Pode ser usada em combate como um bastão.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Pé de cabra",
      category: 0,
      weight: 1,
      description:
        "Esta barra de ferro fornece +5 em testes de Força para arrombar portas. Pode ser usada em combate como um bastão.",
    },
  },
  {
    name: "Pistola sinalizadora",
    group: "Homebrew · itens operacionais",
    description:
      "Esta pistola dispara um sinalizador luminoso, útil para chamar outras pessoas para sua localização. Pode EQUIPAMENTO ser usada uma vez como uma arma de disparo leve com alcance curto que causa 2d6 pontos de dano de fogo.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Pistola sinalizadora",
      category: 0,
      weight: 1,
      description:
        "Esta pistola dispara um sinalizador luminoso, útil para chamar outras pessoas para sua localização. Pode EQUIPAMENTO ser usada uma vez como uma arma de disparo leve com alcance curto que causa 2d6 pontos de dano de fogo.",
    },
  },
  {
    name: "Pá",
    group: "Homebrew · itens operacionais",
    description:
      "Esta pesada ferramenta fornece +5 em testes de Força para cavar buracos e mover detritos. Pode ser usada em combate como um bastão.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Pá",
      category: 0,
      weight: 2,
      description:
        "Esta pesada ferramenta fornece +5 em testes de Força para cavar buracos e mover detritos. Pode ser usada em combate como um bastão.",
    },
  },
  {
    name: "Paraquedas",
    group: "Homebrew · itens operacionais",
    description:
      "Anula o dano de queda. Personagens com grau de treinamento veterano em Acrobacia, Pilotagem, Reflexos, Tática ou uma Profissão específica sabem usar paraquedas. Caso contrário, ou em quedas muito curtas, usar o paraquedas requer um teste de Reflexos (DT 20). Se falhar, o paraquedas não funciona adequadamente, reduzindo o dano de queda apenas à metade.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Paraquedas",
      category: 1,
      weight: 2,
      description:
        "Anula o dano de queda. Personagens com grau de treinamento veterano em Acrobacia, Pilotagem, Reflexos, Tática ou uma Profissão específica sabem usar paraquedas. Caso contrário, ou em quedas muito curtas, usar o paraquedas requer um teste de Reflexos (DT 20). Se falhar, o paraquedas não funciona adequadamente, reduzindo o dano de queda apenas à metade.",
    },
  },
  {
    name: "Rastreador",
    group: "Homebrew · itens operacionais",
    description:
      "Pequeno dispositivo para auxílio em rastreamento em seres e/ou veículos que possam ser úteis para a investigação. Um rastreador tem alcance ilimitado enquanto estiver conectado à rede. Interferências diretas faz com que não seja possível localizar o alvo como o normal. Perceber a presença de um rastreador demanda um teste de Percepção (DT Int), já implantar um em um ser demanda teste de Crime contra a Percepção do alvo.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Rastreador",
      category: 1,
      weight: 0.5,
      description:
        "Pequeno dispositivo para auxílio em rastreamento em seres e/ou veículos que possam ser úteis para a investigação. Um rastreador tem alcance ilimitado enquanto estiver conectado à rede. Interferências diretas faz com que não seja possível localizar o alvo como o normal. Perceber a presença de um rastreador demanda um teste de Percepção (DT Int), já implantar um em um ser demanda teste de Crime contra a Percepção do alvo.",
    },
  },
  {
    name: "Soqueira",
    group: "Homebrew · itens operacionais",
    description:
      "Esta peça de metal e usada entre os dedos e permite socos mais perigosos — fornece +1 em rolagens de dano desarmado. Uma soqueira pode receber modificações de armas corpo a corpo e aplica os efeitos de suas modificações em seus ataques desarmados. GERAL",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Soqueira",
      category: 0,
      weight: 1,
      description:
        "Esta peça de metal e usada entre os dedos e permite socos mais perigosos — fornece +1 em rolagens de dano desarmado. Uma soqueira pode receber modificações de armas corpo a corpo e aplica os efeitos de suas modificações em seus ataques desarmados. GERAL",
    },
  },
  {
    name: "Spray de pimenta",
    group: "Homebrew · itens operacionais",
    description:
      "Este spray dispara um composto químico que causa dor e lacrimejo. Você pode gastar uma ação padrão para atingir um ser adjacente. O ser fica cego por 1d4 rodadas (Fortitude DT Agi evita). A carga do spray dura dois usos.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Spray de pimenta",
      category: 1,
      weight: 1,
      description:
        "Este spray dispara um composto químico que causa dor e lacrimejo. Você pode gastar uma ação padrão para atingir um ser adjacente. O ser fica cego por 1d4 rodadas (Fortitude DT Agi evita). A carga do spray dura dois usos.",
    },
  },
  {
    name: "Taser",
    group: "Homebrew · itens operacionais",
    description:
      "Um dispositivo de eletrochoque capaz de atordoar ou até incapacitar um alvo. Você pode gastar uma ação padrão para atingir um ser adjacente. O alvo sofre 1d6 pontos de dano de eletricidade e fica atordoado por uma rodada (Fortitude DT Agi evita). A bateria do taser dura dois usos.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Taser",
      category: 1,
      weight: 1,
      description:
        "Um dispositivo de eletrochoque capaz de atordoar ou até incapacitar um alvo. Você pode gastar uma ação padrão para atingir um ser adjacente. O alvo sofre 1d6 pontos de dano de eletricidade e fica atordoado por uma rodada (Fortitude DT Agi evita). A bateria do taser dura dois usos.",
    },
  },
  {
    name: "Traje hazmat",
    group: "Homebrew · itens operacionais",
    description:
      "Uma roupa impermeável e que cobre o corpo inteiro, usada para impedir o contato do usuário com materiais tóxicos. Fornece +5 em testes de resistência contra efeitos ambientais e resistência a químico 10.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Traje hazmat",
      category: 1,
      weight: 2,
      description:
        "Uma roupa impermeável e que cobre o corpo inteiro, usada para impedir o contato do usuário com materiais tóxicos. Fornece +5 em testes de resistência contra efeitos ambientais e resistência a químico 10.",
    },
  },
  {
    name: "Traje de mergulho",
    group: "Homebrew · itens operacionais",
    description:
      "Uma roupa impermeável e que cobre quase o corpo inteiro, usada para garantir a segurança do mergulhador debaixo d’água. Vem acompanhado de tanque e máscara que garantem 1 hora de oxigênio. Fornece +5 em testes de resistência contra efeitos ambientais e resistência a dano químico 5. Ocupa o espaço de uma vestimenta e vestilo ou despi-lo é uma ação completa.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Traje de mergulho",
      category: 1,
      weight: 2,
      description:
        "Uma roupa impermeável e que cobre quase o corpo inteiro, usada para garantir a segurança do mergulhador debaixo d’água. Vem acompanhado de tanque e máscara que garantem 1 hora de oxigênio. Fornece +5 em testes de resistência contra efeitos ambientais e resistência a dano químico 5. Ocupa o espaço de uma vestimenta e vestilo ou despi-lo é uma ação completa.",
    },
  },
  {
    name: "Traje espacial",
    group: "Homebrew · itens operacionais",
    description:
      "Uma roupa impermeável e que cobre o corpo inteiro, usada para garantir a segurança do astronauta no vácuo do espaço. Possui um suprimento de água e oxigênio de oito horas, e protege contra os raios cósmicos e de minúsculas EQUIPAMENTO rochas errantes no espaço. Fornece +10 em testes de resistência contra efeitos ambientais e resistência a dano químico 20. Ocupa o espaço de uma vestimenta e vesti-lo, ou despilo, demora duas rodadas.",
    item: {
      kind: "inventario",
      itemType: "common",
      name: "Traje espacial",
      category: 2,
      weight: 5,
      description:
        "Uma roupa impermeável e que cobre o corpo inteiro, usada para garantir a segurança do astronauta no vácuo do espaço. Possui um suprimento de água e oxigênio de oito horas, e protege contra os raios cósmicos e de minúsculas EQUIPAMENTO rochas errantes no espaço. Fornece +10 em testes de resistência contra efeitos ambientais e resistência a dano químico 20. Ocupa o espaço de uma vestimenta e vesti-lo, ou despilo, demora duas rodadas.",
    },
  },
  {
    name: "Antibiótico",
    group: "Homebrew · medicamentos",
    description:
      "Fortalece a imunidade contra vírus e bactérias. Fornece +5 no próximo teste de Fortitude contra efeitos de uma doença feito até o fim do dia.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Antibiótico",
      category: 1,
      weight: 0.5,
      description:
        "Fortalece a imunidade contra vírus e bactérias. Fornece +5 no próximo teste de Fortitude contra efeitos de uma doença feito até o fim do dia.",
      quantity: 1,
    },
  },
  {
    name: "Antídoto",
    group: "Homebrew · medicamentos",
    description:
      "Ajuda o corpo a lidar com venenos. Fornece +5 no próximo teste de Fortitude contra efeitos de um veneno até o fim do dia. Um antídoto feito para um veneno específico, em vez disso, remove completamente o veneno.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Antídoto",
      category: 1,
      weight: 0.5,
      description:
        "Ajuda o corpo a lidar com venenos. Fornece +5 no próximo teste de Fortitude contra efeitos de um veneno até o fim do dia. Um antídoto feito para um veneno específico, em vez disso, remove completamente o veneno.",
      quantity: 1,
    },
  },
  {
    name: "Antiemético",
    group: "Homebrew · medicamentos",
    description:
      "Remove a condição enjoado e fornece +5 em testes para evitar essa condição até o fim da cena. A critério do mestre, pode funcionar contra outras condições causadas por náuseas e vômitos.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Antiemético",
      category: 1,
      weight: 0.5,
      description:
        "Remove a condição enjoado e fornece +5 em testes para evitar essa condição até o fim da cena. A critério do mestre, pode funcionar contra outras condições causadas por náuseas e vômitos.",
      quantity: 1,
    },
  },
  {
    name: "Antihistamínico",
    group: "Homebrew · medicamentos",
    description:
      "Reduz reações alérgicas perigosas. Fornece +5 no próximo teste contra efeitos de uma alergia feito até o fim do dia.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Antihistamínico",
      category: 1,
      weight: 0.5,
      description:
        "Reduz reações alérgicas perigosas. Fornece +5 no próximo teste contra efeitos de uma alergia feito até o fim do dia.",
      quantity: 1,
    },
  },
  {
    name: "Anti-inflamatório",
    group: "Homebrew · medicamentos",
    description:
      "Reduz reações inflamatórias, diminuindo dor e inchaço. Fornece 1d8+2 PV temporários.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Anti-inflamatório",
      category: 1,
      weight: 0.5,
      description:
        "Reduz reações inflamatórias, diminuindo dor e inchaço. Fornece 1d8+2 PV temporários.",
      quantity: 1,
    },
  },
  {
    name: "Antitérmico",
    group: "Homebrew · medicamentos",
    description: "Reduz reações febris GERAL",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Antitérmico",
      category: 1,
      weight: 0.5,
      description: "Reduz reações febris GERAL",
      quantity: 1,
    },
  },
  {
    name: "Broncodilatador",
    group: "Homebrew · medicamentos",
    description:
      "Auxilia na respiração. Fornece +5 em testes para evitar as condições asfixiado ou fatigado feitos até o fim do dia.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Broncodilatador",
      category: 1,
      weight: 0.5,
      description:
        "Auxilia na respiração. Fornece +5 em testes para evitar as condições asfixiado ou fatigado feitos até o fim do dia.",
      quantity: 1,
    },
  },
  {
    name: "Coagulante",
    group: "Homebrew · medicamentos",
    description:
      "Aumenta a capacidade de coagulação, fornecendo +5 em testes para se estabilizar da condição sangrando feitos até o fim do dia. Se usado em conjunto com um teste de Medicina para remover a condição morrendo, também fornece +5 nesse teste.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Coagulante",
      category: 1,
      weight: 0.5,
      description:
        "Aumenta a capacidade de coagulação, fornecendo +5 em testes para se estabilizar da condição sangrando feitos até o fim do dia. Se usado em conjunto com um teste de Medicina para remover a condição morrendo, também fornece +5 nesse teste.",
      quantity: 1,
    },
  },
  {
    name: "Cicatrizante",
    group: "Homebrew · medicamentos",
    description:
      "Um spray contendo um remédio com potente efeito cicatrizante. Você pode gastar uma ação padrão e este item para curar 2d8+2 PV em você ou em um ser adjacente.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Cicatrizante",
      category: 1,
      weight: 1,
      description:
        "Um spray contendo um remédio com potente efeito cicatrizante. Você pode gastar uma ação padrão e este item para curar 2d8+2 PV em você ou em um ser adjacente.",
      quantity: 1,
    },
  },
  {
    name: "Calmante",
    group: "Homebrew · medicamentos",
    description:
      "Você pode como ação padrão para usá-lo após sofrer dano de sanidade para recuperar 1d8+2,se for usado em outra hora recupera apenas 1d4.Cada frasco contém 3 comprimidos. Se usa-los mais de uma vez na mesma cena, deve fazer um teste de fortitude (DT 20 +2 por cada uso). Se falhar, você perde 1d6 PV e fica enjoado pelo resto da cena.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Calmante",
      category: 1,
      weight: 1,
      description:
        "Você pode como ação padrão para usá-lo após sofrer dano de sanidade para recuperar 1d8+2,se for usado em outra hora recupera apenas 1d4.Cada frasco contém 3 comprimidos. Se usa-los mais de uma vez na mesma cena, deve fazer um teste de fortitude (DT 20 +2 por cada uso). Se falhar, você perde 1d6 PV e fica enjoado pelo resto da cena.",
      quantity: 1,
    },
  },
  {
    name: "Estimulante",
    group: "Homebrew · medicamentos",
    description:
      "Você pode como ação padrão para usá-lo em você ou em um alvo adjacente, que recebe +2d6+4 PE temporários e +2 em testes de reflexo por 1d4 rodadas.",
    item: {
      kind: "inventario",
      itemType: "consumable",
      name: "Estimulante",
      category: 1,
      weight: 1,
      description:
        "Você pode como ação padrão para usá-lo em você ou em um alvo adjacente, que recebe +2d6+4 PE temporários e +2 em testes de reflexo por 1d4 rodadas.",
      quantity: 1,
    },
  },
];
/** Modificações do homebrew (texto de referência; aplique editando o item). */
export const homebrewModifications: Record<string, string> = {
  "Arma · Alongada":
    "Com uma haste ou lâmina maior, a arma mantém a distância ao atacar. Ela tem o seu alcance natural dobrado, mas impões -1d20 em ataques contra alvos adjacentes.",
  "Arma · Adaptada":
    "A arma recebe alterações para facilitar a sua empunhadura. Diminui a empunhadura da arma em uma categoria (de Duas Mãos para Uma Mão, de Uma Mão para Leve).",
  "Arma · Ágil":
    "Reestruturada para ser composta apenas de materiais leves, a arma se torna Ágil. Não é possível aplicar esta modificação em armas que já sejam ágeis.",
  "Arma · Acorrentada":
    "O cabo da arma é modificado para poder ser presa a correntes e essas à você, assim podendo fazer ataques em alcance até 6m com uma arma corpo a corpo. Lançar uma arma faz com que você não some sua For ou Agi no dano. Puxar uma arma que tenha arremessado é uma ação livre.",
  "Arma · Calibre Grosso":
    "A arma é modificada para disparar munição de maior calibre, aumentando seu dano em mais um dado do mesmo tipo. Por exemplo, um revolver de calibre grosso causa 3d6 pontos de dano, enquanto um fuzil de precisão causa 3d10. Armas com esta modificação precisam usar munição específica de calibre grosso. Munição de calibre grosso possui o mesmo custo em categoria de DE ARMA munição normal, mas não pode ser usada em armas normais.",
  "Arma · Certeira":
    "Fabricada para ser mais precisa e balanceada, a arma fornece +5 nos testes de ataque.",
  "Arma · Cano alongado":
    "Com um cano mais longo, que aumenta a precisão dos disparos, a arma fornece +5 nos testes de ataque.",
  "Arma · Cano Serrado":
    "A arma tem um cano reduzido, aumentando a dispersão de projéteis. Ela passa a atirar em cone, usando um único teste de ataque para todos os alvos atingidos. Mas, o alcance diminui em uma categoria (mínimo Curto). Esta é uma modificação para Espingardas e Escopetas de Cano Duplo.",
  "Arma · Compensador":
    "Apenas para armas automáticas. Um sistema de amortecimento reduz o coice da arma, anulando a penalidade em testes de ataque por disparar rajadas.",
  "Arma · Cruel":
    "A arma possui lâmina especialmente afiada, foi fabricada com materiais mais densos ou tem seu mecanismo de disparo mais potente. Fornece um bônus de +1 passo nas rolagens de dano. Esta modificação pode ser colocada até 2 vezes na mesma arma.",
  "Arma · Carregador Rápido":
    "Modificação para armas de fogo, bestas e balestras. Em uma arma de fogo, permite recarregá-la como MODIFICAÇÕES uma ação livre uma vez por rodada. Para bestas ou balestras, permite até cinco recargas como ação livre exigindo apenas uma mão. Após isso, é necessário recarregar o carregador um virote de cada vez (uma ação de movimento por virote).",
  "Arma · Discreta":
    "A arma possui modificações para ocupar menos espaço e chamar menos atenção. Se for uma arma de fogo, pode ser desmontável, se for um bastão pode ser retrátil, se for uma espada, pode ter a lâmina dobrável e assim por diante. Reduz o número de espaços ocupados em 1, fornece +5 em testes de Crime para ser ocultada e permite que você faça esse teste mesmo que não seja treinado na perícia.",
  "Arma · Dizimadora":
    "Uma modificação da que a torna muito mais letal, podendo criar nela uma serra dentada, uma fenda, uma afiação especial ou um segundo gume. Esta modificação só pode ser colocada em armas corpo-a-corpo, armas arremessáveis ou Flechas. O multiplicador de crítico da arma aumenta em +1.",
  "Arma · Divergente":
    "Sua arma é modificada para fazer disparos duplos em arcos e bestas. Essa modificação adiciona um suporte na corda, onde é possível posicionar duas flechas simultaneamente, no entanto prejudicando levemente a precisão, DE ARMA fazendo com que disparos duplos tenham -1d20 no teste de ataque. Essa modificação não pode ser escolhida em armas de fogo.",
  "Arma · Empunhadura Especial":
    "Essa modificação muda o cabo ou empunhadura da sua arma tornando-a mais ergonômica e confortável para se manusear e atacar. Você ganha +1d20 nos seus testes de ataque com essa arma.",
  "Arma · Elétrica":
    "A arma recebe um dispositivo de energia estática que a mantém eletrificada. Ao atingir um alvo, ele sofre 1d4 de dano de Eletricidade e fica atordoado por uma rodada (Fortitude DT VIG evita). Após ser atordoado 1 vez o alvo recebe +5 no teste para resistir pelo resto da cena.",
  "Arma · Esmagadora":
    "A arma recebe modificações como pontas e bolas de metal, ficando mais letal. Ao realizar um acerto crítico, o alvo fica Lento por 1d4 rodadas (Fortitude DT VIG evita). Esta modificação só pode ser aplicada em armas corpo a corpo que causam dano de Impacto. Após ficar lento 1 vez o alvo recebe +5 no teste para resistir pelo resto da cena.",
  "Arma · Ferrolho Automático":
    "O mecanismo de ação da arma é modificado para disparar várias vezes em sequência. A arma se torna automática. MODIFICAÇÕES",
  "Arma · Lâmina Dentada":
    "A arma é modificada com pequenos dentes curvados. Ao acertar um ataque crítico o alvo fica Sangrando por 1d4 rodadas (Fortitude DT VIG evita). Esta modificação só pode ser aplicada em armas corpo a corpo de uma mão que causam dano de Corte. Após ficar sangrando 1 vez o alvo recebe +5 no teste para resistir pelo resto da cena.",
  "Arma · Lanterna Embutida":
    "Essa arma de fogo modificada ganha um espaço especial e exclusivo para acoplar uma lanterna. Ter essa modificação lhe concede os mesmos benefícios de uma lanterna tática.",
  "Arma · Mira Laser":
    "Um laser interno cria um reflexo vermelho num retículo luminoso, que é visto pelo atirador e ajuda-o a realizar disparos mais letais. Aumenta a margem de ameaça em +2.",
  "Arma · Mira Telescópica":
    "A arma possui uma luneta com marcações de medidas, ideal para disparos precisos de longa distância. Aumenta o alcance da arma em uma categoria (de curto para médio, de médio para longo, de longo para extremo) e permite que a habilidade Ataque Furtivo seja usada em qualquer alcance.",
  "Arma · Perigosa":
    "A arma possui lâmina afiada como uma navalha ou foi fabricada com materiais maciços. Seja como for, seus golpes possuem impacto terrível. Aumenta a margem de ameaça em +2. DE ARMA",
  "Arma · Pente Alongado":
    "Esse pente adaptado é colocado na arma de fogo para aumentar sua capacidade de armazenamento de balas. A arma ganha mais uma cena à capacidade por munição, ou seja, balas curtas duram 3 cenas e balas longas e cartuchos duram 2 cenas.",
  "Arma · Perfurante":
    "Seus ataques se tornam capazes de atravessar proteções, ignorando até 5 de RD. Você pode escolher essa modificação uma segunda vez na mesma arma, que passa a ignorar até 10 de RD.",
  "Arma · Pesada":
    "Pensada para aqueles que aguentam grandes pesos, essa arma deixa de lado a praticidade em prol de um estrago maior. Você passa a somar o dobro do seu valor de Força nas rolagens de dano, em caso de armas de duas mãos onde você já soma o dobro, essa modificação faz com que seja causado o dobro desse valor. Uma arma com essa modificação não pode ser Ágil.",
  "Arma · Reconfortante":
    "Está arma foi criada para um único propósito, encaixar perfeitamente em seu dono, gerando o mínimo esforço do mesmo para sua utilização. Ao adquirir está modificação, o personagem deve escolher uma de suas habilidades que possa ser feita ao realizar um ataque ou ao utilizar a ação agredir, como ataque especial e técnica secreta. O MODIFICAÇÕES custo de PE para utilizar está habilidade é diminuído em 1 (mínimo 1).",
  "Arma · Silenciador":
    "Um silenciador reduz em – 10 a penalidade em Furtividade para se esconder no mesmo turno em que atacou com a arma de fogo.",
  "Arma · Superior":
    "A arma foi feita ou reformada com materiais de qualidade, elevando sua letalidade. Ela tem +1 dado de dano base.",
  "Arma · Tática":
    "A arma possui cabo texturizado, bandoleira e outros acessórios que facilitam seu manuseio. Você pode sacar a arma como uma ação livre.",
  "Arma · Visão de Calor":
    "A mira tem um sistema eletrônico que sobrepõe imagens visíveis e imagens em infravermelho, criando um contraste entre zonas frias e quentes. Ao disparar com a arma, você ignora qualquer camuflagem do alvo. DE ARMA",
  "Munição · Boat Tail":
    "A munição possui um formato aerodinâmico melhorado, aumentando sua velocidade de impacto e sendo capaz de empurrar seres com sua onda de choque. Ao acertar um ataque, o alvo é empurrado 1,5m (1 quadrado) para trás. Em um acerto crítico, o empurrão aumenta para 4,5m (3 quadrados). Esta é uma modificação para Balas Curtas e Longas.",
  "Munição · Dum Dum":
    "Estas balas são feitas para se expandir durante o impacto, produzindo ferimentos terríveis. Esta modificação só pode ser aplicada em balas curtas e longas e aumenta o multiplicador de crítico em +2.",
  "Munição · Explosiva": "Causa +3d6 em uma àrea de 4,5m. DE MUNIÇÃO",
  "Munição · Eletrificada":
    "A munição é equipada com pequenas baterias de estática, que eletrocutam suas vítimas. Ao atingir um alvo, ele sofre 1d4 de dano de Eletricidade e fica atordoado por uma rodada (Fortitude DT VIG evita). Após ser atordoado 1 vez o alvo recebe +5 no teste para resistir pelo resto da cena. Esta é uma modificação para Balas Longas. DE MUNIÇÃO",
  "Munição · Expansiva":
    "Feitas com metais mais pesados, estas balas causam uma maior perfuração e debilitam gravemente seus alvos, causando lesões internas. Ao acertar um ataque e causar metade ou mais do dano máximo da arma, o alvo tem sua iniciativa diminuída em 15 pontos até o fim da cena, além de ficar Lento por 2 rodadas. Esta é uma modificação para Balas Longas e Curtas.",
  "Munição · Incendiária": "+2d6 de dano de fogo e ao realizar um crítico, o alvo fica em chamas.",
  "Munição · Prata":
    "Flechas ou munição com esta modificação causa +10 de dano em Monstruosos e Criaturas.",
  "Munição · Venenoso":
    "O projétil possui uma minúscula ponta com uma dose de veneno acoplada, capaz de ser letal caso atinja o alvo. Ao adicionar esta modificação em uma munição, escolha um Veneno de Ferimento (“Ordem Paranormal RPG”, página 293). Quando acertar um ataque, o alvo deve fazer um teste de Fortitude baseado no veneno escolhido, sofrendo seus efeitos. Um pacote dessa munição pode conter apenas um tipo de veneno, e MODIFICAÇÕES os efeitos não são cumulativos (exceto se houver venenos diferentes em ação). Esta é uma modificação para Balas Longas e Flechas.",
  "Munição · Munição Anti-tanque":
    "Um conjunto de Balas Longas que causam uma pequena explosão ao colidirem, destruindo blindagens endurecidas. Munições com essa modificação ignoram 10 RD.",
  "Munição · Flecha modificada":
    "Flechas modificadas com dispositivos capazes de conter e liberar químicos e explosivos mediante impacto. Existem vários tipos:",
  "Munição · Ácida": "+1d6 de dano Químico por rodada durante 1d4 rodadas.",
  "Munição · Elétrica":
    "Ao atingir um alvo, ele sofre 1d4 de dano de Eletricidade e fica atordoado por uma rodada (Fortitude DT VIG evita). Após ser atordoado 1 vez o alvo recebe +5 no teste para resistir pelo resto da cena.",
  "Proteção · Antibombas":
    "Quimicamente tratada para resistir ao calor e revestida de preenchimentos para amortecer estilhaços. Acompanha um capacete com viseira para proteger da luz e barulho de explosões. Fornece +5 em testes de resistência contra efeitos de área.",
  "Proteção · Alças Especiais":
    "Alças mais confortáveis e resistentes para se colocar em seus escudos. Você recebe Defesa +2 e RD 2 ao bloquear com um escudo com essa modificação. Só pode ser colocada em escudos.",
  "Proteção · Blindada":
    "Reforçada com placas de aço e cerâmica costuradas dentro das camadas de kevlar. Aumenta a resistência a dano para 5 e o espaço ocupado em +1. Só pode ser aplicada a Proteções leves ou Pesadas.",
  "Proteção · Chumbada":
    "Essa modificação trás uma camada grossa de chumbo à sua proteção, assim fazendo com que efeitos vindos de radioatividade, toxicidade e até mesmo de venenos sejam mais brandos para você. Recebe RD 10 à danos Químicos e +1d20 para testes de resistência contra efeitos químicos. Só pode ser aplicada a Proteções leves ou Pesadas.",
  "Proteção · Discreta":
    "Colete compacto feito com kevlar denso para reduzir o volume. Reduz o número de espaços ocupados em 1, fornece +5 em testes de Crime para ser ocultada e permite que você faça esse DE PROTEÇÕES teste mesmo que não seja treinado na perícia. Só pode ser apliucada em proteções leves.",
  "Proteção · Imponente":
    "Essa modificação adiciona alguns detalhes à sua proteção que conseguem trazer o sentimento primordial pra qualquer um, não existe uma pessoa que não sentirá medo ao olhar pra você. Você recebe +5 em testes de Intimidação para Assustar ou Coagir um alvo, porém tem -5 em testes de Diplomacia contra um alvo que não lhe conheça.",
  "Proteção · Ofensiva":
    "Customizada para caso for atacado, a sua proteção causará ferimentos no alvo por meio de espinhos e lâminas costuradas na proteção causando 5 de dano ao receber um golpe corpo a corpo.",
  "Proteção · Reforçada": "Aumenta a Defesa fornecida em +2 e o espaço ocupado em +1.",
  "Proteção · Utilitária":
    "Repleto de compartimentos adicionais, esse equipamento de proteção aumenta seus espaços em +2.",
  "Acessório · Aprimorado":
    "O bônus em perícia concedido item tiver função adicional, esta modificação para esta função.",
  "Acessório · Bateria Potente":
    "Essa modificação para duração. Se usada em lanternas, celulares alcance da luz projetada. Se usada em um taser, 1d8 e a DT para resistir a ele em +5. Pode afetar dos jogadores, a critério do mestre.",
  "Acessório · Discreto":
    "O item é miniaturizado ou disfarçado relógio). Reduz o número de espaços ocupados para ser ocultado e permite que você faça esse perícia.",
  "Acessório · Função Adicional": "O acessório fornece +2 sujeita à aprovação do mestre.",
  "Acessório · Instrumental":
    "O acessório pode ser usado (escolhido ao aplicar esta modificação) 1 vez DE ACESSÓRIOS Inserir um pouquinho de text pelo acessório aumenta para +5. Se o poderá ser escolhida uma segunda vez objetos elétricos aumenta sua eficiência e e notebooks, dobra a duração da bateria e o dobra seus usos, aumenta o dano para outros objetos, conforme proposta como outro item inócuo (como um em 1, fornece +5 em testes de Crime teste mesmo que não seja treinado na em uma perícia adicional à sua escolha, como um kit de perícia específico por cena. ACESSÓRIOS Aprimorado Aumenta um Bateria Potente Veja o Discreto +5 em testes de ocultar Função adicional Concede +2 Instrumental +5 em testes de ocultar dos bônus em perícia para +5. texto acima. e reduz o espaço em –1. a uma perícia adicional. e reduz o espaço em –1. EQUIPAMENTO",
};
