/** Poderes paranormais do homebrew "Ordem Símia v0.6" (Capítulo 3), mais Aprender Ritual e Resistir a Elemento do livro. */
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
      "Aprende um ritual de 1º círculo (de até 2º a partir de NEX 45%, de até 3º a partir de 75%) e pode trocar um ritual conhecido por outro. Pode ser escolhido várias vezes; conta como poder do elemento do ritual. (Livro básico.)",
    affinity: "",
  },
  {
    name: "Resistir a Elemento",
    element: "Variável",
    description:
      "Escolha Conhecimento, Energia, Morte ou Sangue: resistência 10 contra ele. Conta como poder desse elemento. (Livro básico.)",
    affinity: "Resistência passa a 20.",
  },
  {
    name: "Expansão de Conhecimento",
    element: "Conhecimento",
    description:
      "Você se conecta com o Conhecimento do Outro Lado, rompendo os limites de sua compreensão. Você aprende um poder de classe que não pertença à sua classe (caso o poder possua pré-requisitos, você precisa preenchê-los). Prérequisito: Conhecimento 1.",
    affinity: "Você aprende um segundo poder de classe que não pertença à sua classe.",
    prereq: "Conhecimento 1",
  },
  {
    name: "Percepção Paranormal",
    element: "Conhecimento",
    description:
      "O Conhecimento sussurra em sua mente. Em cenas de investigação, sempre que fizer um teste para procurar pistas, você pode rolar novamente um dado com resultado menor que 10. Você deve aceitar a segunda rolagem, mesmo que seja menor que a primeira.",
    affinity: "você pode rolar novamente até dois dados com resultado menor que 10.",
  },
  {
    name: "Precognição",
    element: "Conhecimento",
    description:
      "Você possui um “sexto sentido” que o avisa do perigo antes que ele aconteça. Você recebe +5 em Defesa e em testes de resistência. Prérequisito: Conhecimento 1.",
    affinity: "você fica imune à condição desprevenido.",
    prereq: "Conhecimento 1",
  },
  {
    name: "Sensitivo",
    element: "Conhecimento",
    description:
      "Você consegue sentir as emoções e intenções de outros personagens, como medo, raiva ou malícia, recebendo +5 em testes de Diplomacia, Intimidação, Intuição e Enganação.",
    affinity: "quando você faz um teste oposto usando uma dessas perícias, o oponente sofre –1d20.",
  },
  {
    name: "Visão do Oculto",
    element: "Conhecimento",
    description:
      "Você não enxerga mais pelos olhos, mas sim pela percepção do Conhecimento em sua mente. Você recebe +5 em testes de Percepção e enxerga no escuro.",
    affinity: "você ignora camuflagem.",
  },
  {
    name: "Absorver Conhecimento",
    element: "Conhecimento",
    description:
      "Você se conecta com o Conhecimento do Outro Lado para adquirir informação de forma paranormal, sem precisar gastar tempo de pesquisa. Se estiver empunhando uma fonte de conhecimento escrito (como um livro, um texto aberto em um celular ou uma pedra de runas), você pode gastar 1 PE e uma ação completa para fazer uma pergunta a esta fonte. Se a resposta estiver armazenada na fonte, você a obtém automaticamente. Se usar este poder em conjunto com a ação de interlúdio ler, você aumenta o dado de bônus recebido por esta ação em um passo (de d6 para 1d8, por exemplo).",
    affinity:
      "Quando usa um ritual de Conhecimento que tenha como alvo 1 pessoa (exceto você), se puder tocar o alvo o custo desse ritual é reduzido em –1 PE.",
  },
  {
    name: "Apatia Herege",
    element: "Conhecimento",
    description:
      "Saber tudo é perder tudo. Contudo, não se deve subestimar a capacidade de adaptação humana. Ao se conectar com o Conhecimento do Outro Lado, você usa as experiências grotescas que já viveu para desligar suas emoções e blindar sua mente. Quando faz um teste contra uma condição de medo, você pode gastar 2 PE para rolar o teste novamente. Você deve aceitar o resultado da segunda rolagem, mesmo que seja menor que a primeira. Prérequisito: Conhecimento 1.",
    affinity:
      "Você pode usar esse poder depois de saber se passou no teste, além de poder escolher a melhor rolagem entre as duas.",
    prereq: "Conhecimento 1",
  },
  {
    name: "Consciência Otimizada",
    element: "Conhecimento",
    description:
      "A proximidade da loucura faz você prestar mais atenção a tudo ao seu redor, aprimorando também seus sentidos. Enquanto estiver com menos da metade de sua sanidade, você recebe +1 em Intelecto ou Presença (não modifica DTs), à sua escolha (escolha sempre que esse efeito for ativado). Pré-requisito: Conhecimento 2",
    affinity: "O bônus que você recebe em Intelecto ou Presença aumenta para +2.",
    prereq: "Conhecimento 2",
  },
  {
    name: "Manter Equilíbrio",
    element: "Conhecimento",
    description:
      "O Conhecimento modifica sua sorte a fim de proteger o equilíbrio. Em cenas de combate, sempre que fizer um teste de resistência, você pode rolar novamente todos os dados com resultado menor que 5. Você deve aceitar os novos valores mesmo que sejam piores que os primeiros.",
    affinity: "Você pode rolar novamente todos os dados com resultado menor que 10.",
  },
  {
    name: "Mente Intacta",
    element: "Conhecimento",
    description:
      "O Conhecimento lhe cede resquícios de sanidade perdidos em momentos fora do descrito por aqueles acorrentados a realidade. Você recebe +2 pontos de sanidade por NEX. Quando sobe de NEX, a SAN que recebe por este poder aumentam de acordo. Por exemplo, se escolher este poder em NEX 40%, recebe 16 SAN. Quando subir para NEX . 45%, recebe +2 SAN, e assim por diante.",
    affinity: "Você recebe +5 em Vontade e se torna imune a condições mentais.",
  },
  {
    name: "Sigilos Sinápticos",
    element: "Conhecimento",
    description:
      "O Conhecimento sente necessidade de manter você são. Uma vez por cena, quando receber dano mental que o deixaria com 0 de SAN, você reduz esse dano à metade permanecendo com no mínimo 1 de SAN. Pré-requisito: Conhecimento 1.",
    affinity: "Em vez do normal, você anula completamente o dano.",
    prereq: "Conhecimento 1",
  },
  {
    name: "Técnica Perfeita",
    element: "Conhecimento",
    description:
      "As entidades te impedem de falhar completamente em coisas que você já é muito bem instruído. Sempre que fizer um teste de uma perícia que é veterano ou expert, qualquer rolagem de teste que você falhe por uma diferença de 2 ou menos é considerado um sucesso. Pré-requisitos: Conhecimento 1.",
    affinity: "Você recebe esse benefício para todas as perícias que é treinado.",
    prereq: "Conhecimento 1",
  },
  {
    name: "Pegar Emprestado",
    element: "Conhecimento",
    description:
      "A Entidade de Conhecimento oferece seu repertório ritualístico, traduzindo os símbolos do Outro Lado para você. Quando estiver sem PE, pode usar 2 de Sanidade invés de pontos de PE para conjurar rituais.",
    affinity: "Pode usar Sanidade a qualquer momento.",
  },
  {
    name: "Reescrever Sentido",
    element: "Conhecimento",
    description:
      "Você aproveita sua profunda conexão com a Entidade de Conhecimento para manipular as outras Entidades ao seu favor. Sempre que causar dano paranormal de qualquer tipo, pode converter metade do dano para dano de conhecimento.",
    affinity: "Pode converter metade de qualquer dano para dano de conhecimento.",
  },
  {
    name: "Notório",
    element: "Conhecimento",
    description:
      "Durante sua conexão com o Outro Lado você deixou uma fagulha de sua consciência dentro dele. Seu verdadeiro nome pode ser ouvido por outros ocultistas em sussurros da Entidade de Conhecimento. A atitude de todas as personagens sencientes com ligações paranormais é uma categoria melhor em relação a você.",
    affinity:
      "Uma vez por dia, pode ter sucesso automático num teste de Diplomacia contra uma dessas criaturas.",
  },
  {
    name: "Amigo Secreto",
    element: "Conhecimento",
    description:
      "Em algum momento durante suas experiências com o paranormal, algo surgiu dentro de sua cabeça. Como se sempre estivesse ali. Você tem um 89amigo99 imaginário, que não pode ser notado por outras criaturas e personagens. Esse 89amigo99 funciona como um dos tipos de aliado, mas os benefícios funcionam apenas para você. Pré-requisito: Conhecimento 1.",
    affinity: "Muda o tipo de aliado do amigo imaginário com uma ação padrão.",
    prereq: "Conhecimento 1",
  },
  {
    name: "Delicado",
    element: "Conhecimento",
    description:
      "Enquanto o Outro Lado é poderoso demais para mentes mundanas da Realidade, você aprendeu a controlar seus poderes, evitando danos colaterais e suavizando seu uso do paranormal. Seus rituais podem causar dano não-letal.",
    affinity:
      "Você usa também o paranormal para suavizar os efeitos no seu corpo, possuindo +10 em testes de resistência contra dano massivo paranormal.",
  },
  {
    name: "Ru'ya Alqamar(Luar Revelado)",
    element: "Conhecimento",
    description:
      "Aqueles que buscam a verdade contida no outro lado devem sacrificar algo em troca, você sacrificou a visão de um dos seus olhos para se tornar capaz de enxergar as verdades ocultas na realidade. Você ganha +5 em intuição,além de se tornar capaz de realizar um teste de intuição DT 20 para determinar se algo ou alguém está mentindo ou escondendo algo com absoluta certeza.",
    affinity:
      "Você se torna imune a ilusões de qualquer tipo, além disso consegue enxergar os segredos do outro lado também dessa forma, você se torna capaz de realizar a ação identificar criaturas e rituais com percepção ao invés de ocultismo usando sua ação de movimento, no entanto sofre dano mental equivalente aos PE gastos pelo ritual ou 2d6 por criatura.",
  },
  {
    name: "Afortunado",
    element: "Energia",
    description:
      "A Energia considera resultados medíocres entediantes. Uma vez por rolagem, você pode rolar novamente o resultado mais baixo em qualquer dado que não seja d20.",
    affinity:
      "Além disso, uma vez por teste, você pode rolar novamente o resultado mais baixo em 1 d20.",
  },
  {
    name: "Campo Protetor",
    element: "Energia",
    description:
      "Você consegue gerar um campo de Energia que o protege de perigos. Quando usar a reação esquiva, você recebe +5 em Defesa. Prérequisito: Energia 1.",
    affinity:
      "Você recebe +5 em Reflexo e, quando passa em um teste de Reflexo que reduziria o dano à metade, em vez disso não sofre nenhum dano.",
    prereq: "Energia 1",
  },
  {
    name: "Causalidade Fortuita",
    element: "Energia",
    description:
      "A Energia o conduz rumo à descobertas. Em cenas de investigação, a DT para procurar pistas diminui em –5 para você até você encontrar uma pista.",
    affinity: "A DT para procurar pistas sempre diminui em –5 para você.",
  },
  {
    name: "Golpe de Sorte",
    element: "Energia",
    description: "Seus ataques recebem +1 na margem de ameaça. Pré-requisito: Energia 1.",
    affinity: "Seus ataques recebem +1 no multiplicador de crítico.",
    prereq: "Energia 1",
  },
  {
    name: "Manipular Entropia",
    element: "Energia",
    description:
      "Nada diverte mais a Energia do que a possibilidade de um desastre ainda maior. Você pode gastar 2 PE para fazer um alvo em alcance curto (exceto você mesmo) rolar novamente um dos dados em um teste de perícia. Pré-requisito: Energia 1.",
    affinity: "O alvo rola novamente todos os dados que você escolher.",
    prereq: "Energia 1",
  },
  {
    name: "Conexão Empática",
    element: "Energia",
    description:
      "Você consegue usar a Energia do Outro Lado para se conectar com objetos tecnológicos energizados. Você pode gastar uma ação completa e 2 PE para tocar um objeto elétrico que esteja ligado, como um celular, uma batedeira ou uma máquina de lavar roupa. Até o fim da cena, ou até deixar de tocá-lo, você pode conversar com o objeto como se ele fosse um ser senciente, e de algum jeito consegue escutar respostas. Um objeto tem percepção limitada de seus arredores, e sua personalidade e memórias são definidas apenas pelos arquivos ou programas que contém registrado em si; um objeto não tem lembranças do que ocorreu em seus arredores a não ser que tenha uma câmera e arquivos de vídeo em seu sistema, por exemplo. O objeto possui uma atitude inicial indiferente, mas pode ser persuadido com testes de Diplomacia (objetos normalmente têm Vontade 1, mas objetos particularmente sofisticados ou protegidos podem ter Vontade 2 ou 3, a critério do mestre). Apenas você é capaz de “ouvir” o objeto e precisa falar em voz alta para que ele te “escute”. Quando o efeito termina, o item emite um lamento enquanto experimenta uma sensação traumática de morte; se você tentar falar novamente com ele, sua atitude será hostil devido ao sofrimento ao qual foi exposto. Pré-requisito: Energia 1.",
    affinity: "Você recebe +5 em testes de perícias baseadas em Intelecto ou Presença com o item.",
    prereq: "Energia 1",
  },
  {
    name: "Valer-se do Caos",
    element: "Energia",
    description:
      "Você pode tentar manipular o caos do mundo ao seu redor, um ato que fornece grande poder às custas da ordem de sua mente. Quando faz um teste, você pode escolher tentar controlar o caos. Se fizer isso, você recebe +1d20 nesse teste. Entretanto, se o teste for uma falha, ou se o resultado desse d20 adicional (use um dado de cor diferente para identificá-lo) for igual ou menor que 5, você perde 1d4 pontos de Sanidade.",
    affinity:
      "Você perde Sanidade se o teste for uma falha ou se o resultado do 1d20 extra for 1 ou 2.",
  },
  {
    name: "Manipular Tecnologia",
    element: "Energia",
    description:
      "Você consegue controlar objetos tecnológicos à distância. Você pode gastar 2 PE para fazer um objeto eletrônico em alcance curto funcionar a distância, você deve realizar um teste de Tecnologia (DT definida pelo mestre) para isso.",
    affinity: "Você ganha +5 quando realizar o teste para ativar o objeto eletrônico a distância.",
  },
  {
    name: "Membros Ágeis",
    element: "Energia",
    description:
      "A Energia eletrocuta seus membros constantemente para aprimorar seu funcionamento. Você recebe +3m de movimento e pode uma vez por rodada sacar itens de até 2 espaços com uma ação livre ao invés de uma ação de movimento. Pré-requisito: Energia 1",
    affinity:
      "Recebe +6m de movimento e pode sacar itens de até 2 espaços em uma ação livre livremente.",
    prereq: "Energia 1",
  },
  {
    name: "Revidar Automático",
    element: "Energia",
    description:
      "Energia se diverte com o caos de uma batalha mais desastrosa. Você recebe +5 de Defesa ao utilizar a reação contra-atacar contra um alvo que realize um ataque corpo a corpo contra você.",
    affinity: "Aumenta o dano causado em +1 dado de energia ao contra-atacar.",
  },
  {
    name: "Sabotar Regras",
    element: "Energia",
    description:
      "A Entidade de Energia te ajuda a quebrar as regras. Você, uma vez por rodada, pode gastar 2 PE pra fazer um alvo em alcance médio ou menor, trocar 2 dados de 20 lados de seu teste por 2 dados de 10 lados. Pré-requisito: Energia 2.",
    affinity: "Você troca todos os dados desse teste do alvo por dados de 10 lados.",
    prereq: "Energia 2",
  },
  {
    name: "Aposta Energética",
    element: "Energia",
    description:
      "Jogar com o caos agrada a entidade de Energia e você decidiu brincar com isso. Uma vez por cena, ao fazer um teste, em vez de seguir o procedimento padrão, gaste 2 PE, role 1d20 e sofra as consequências conforme a tabela abaixo. Pré-requisitos: Energia 1. 1-5: Acontece o pior resultado possível. 6-10: Acontece o oposto do que você queria, o que não necessariamente é ruim. 11-15: Nada acontece com você, mas algum tipo de evento aleatório afetou alguém em algum lugar. 16-19: Você é bem-sucedido. 20: Além de ser bem-sucedido, realiza coisas impossíveis como sair voando por uma rodada ou ligar um aparelho elétrico sem por na tomada.",
    affinity: "Se não gostar do resultado, pode gastar 4 PE para rolar uma segunda vez.",
    prereq: "Energia 1",
  },
  {
    name: "Loucura Forçada",
    element: "Energia",
    description:
      "Em um estado de fúria, você consegue reduzir suas capacidades intelectuais para se fortalecer. Até o final da cena, seu Intelecto é reduzido em 1 e sua Força ou Agilidade é elevada em 1.",
    affinity: "O valor da redução e do aumento pode ser 2.",
  },
  {
    name: "Sacaneador",
    element: "Energia",
    description:
      "A Energia é infantil, se deleitando exageradamente com a patifaria e a perversão. Essas ideias infestam sua mente, enxergando jeitos de manipular as circunstâncias ao seu favor de maneira suja e trapaceira. Você recebe +2 em testes de ataque e +1 dado de dano contra inimigos que já sofreram dano desde seu último turno.",
    affinity:
      "Os danos causados por você contra esses inimigos são amplificados em +1d do mesmo tipo.",
  },
  {
    name: "Mistureba",
    element: "Energia",
    description:
      "A desenvoltura desarranjada do Caos faz um pouco mais de sentido para você do que para os outros. Quando uma criatura ou personagem falha num teste de resistência de seus rituais, você pode gastar 2 PE para deixar ela “confusa” por 1 rodada. Pré-requisito: Energia 1.",
    affinity: "Ela fica CONFUSA até o fim da cena, ou até o efeito ser forçadamente terminado.",
    prereq: "Energia 1",
  },
  {
    name: "Tesserato",
    element: "Energia",
    description:
      "Dentro de sua cabeça, você sente o Caos emergindo, uma corrente paranormal potente e inofensiva atravessando os seus neurônios. Ela acelera a freneticidade da sua reação. Você pode realizar uma ação defensiva extra por rodada. Pré-requisito: Energia 2.",
    affinity: "Aumenta para duas ações defensivas extras.",
    prereq: "Energia 2",
  },
  {
    name: "Elitismo",
    element: "Energia",
    description:
      "Sua conexão com a Entidade de Energia lhe trouxe experiência sobre as ilusões do Outro Lado. Dessa forma, você é capaz de enxergar ilusões 89amadoras99 com facilidade. Você recebe +10 de bônus em testes para resistir ou detectar ilusões.",
    affinity:
      "Outros personagens e criaturas possuem -10 em testes para detectar ou resistir às suas ilusões.",
  },
  {
    name: "Alinhar Realidades",
    element: "Energia",
    description:
      "Você visualiza o Caos e magnitude das mais simples mudanças. Ao conjurar um ritual com um teste de resistência de Reflexos, você busca uma realidade em que o ritual é certeiro. O alvo sofre -1d no teste de resistência.",
    affinity:
      "Abrange quaisquer ações, não apenas rituais, que provocam testes hostis de resistência de Reflexos, e adiciona -5 para o valor do teste.",
  },
  {
    name: "Absorver Átomos",
    element: "Energia",
    description:
      "Sua conexão com a Energia se propaga para a Realidade, fazendo-o interagir com coisas mundanas de maneiras não antes pensadas. Você possui resistência a dano de fogo, de eletricidade e de frio 10.",
    affinity:
      "Ao resistir a dano de fogo, de eletricidade e de frio você pode escolher levar o dano para ganhar PE na mesma quantidade.",
  },
  {
    name: "Caótico",
    element: "Energia",
    description:
      "Sua obsessão com o Caos funde todas as suas possíveis versões através das infinitas realidades. Nada nunca mais vai ser o mesmo. Você pode usar 3 PE para possuir o descritor Incorpóreo por 1 rodada. Pré-requisitos: Energia 3.",
    affinity: "Você pode usar mais 3 PE para extender o efeito pela cena inteira.",
    prereq: "Energia 3",
  },
  {
    name: "Encarar a Morte",
    element: "Morte",
    description:
      "A sua conexão com a Morte o tornou apático diante da possibilidade do fim, fazendo com que você não hesite em situações de perigo. Seu limite de gasto de PE aumenta em +1.",
    affinity:
      "Durante cenas de ação, seu limite de gasto de PE aumenta em +2 (para um total de +3).",
  },
  {
    name: "Escapar da Morte",
    element: "Morte",
    description:
      "A Morte tem um interesse especial em sua caminhada. Uma vez por cena, quando receber dano que o deixaria com 0 PV, você fica com 1 PV. Não funciona em caso de dano massivo. Pré-requisito: Morte 1.",
    affinity:
      "Em vez do normal, você evita completamente o dano. Em caso de dano massivo, você fica com 1 PV.",
    prereq: "Morte 1",
  },
  {
    name: "Potencial Aprimorado",
    element: "Morte",
    description:
      "A Morte lhe concede potencial latente de momentos roubados de outro lugar. Você recebe +1 ponto de esforço por NEX. Quando sobe de NEX, os PE que recebe por este poder aumentam de acordo. Por exemplo, se escolher este poder em NEX 30%, recebe 6 PE. Quando subir para NEX 35%, recebe +1 PE adicional, e assim por diante.",
    affinity: "você recebe +1 PE adicional por NEX (para um total de +2 PE por NEX).",
  },
  {
    name: "Potencial Reaproveitado",
    element: "Morte",
    description:
      "Você absorve os momentos desperdiçados de outros seres. Uma vez por rodada, quando passa num teste de resistência, você ganha 1 ponto de esforço temporário. Os pontos desaparecem no final da cena.",
    affinity: "Você ganha 2 pontos de esforço temporários, em vez de 1.",
  },
  {
    name: "Surto Temporal",
    element: "Morte",
    description:
      "A sua percepção temporal se torna distorcida e espiralizada, fazendo com que a noção de passagem do tempo nunca mais seja a mesma para você. Uma vez por cena, durante seu turno, você pode gastar 3 PE para realizar uma ação padrão adicional. Pré -requisito: Morte 2.",
    affinity: "Em vez de uma vez por cena, você pode usar este poder uma vez por turno.",
  },
  {
    name: "Antecipar Vitalidade",
    element: "Morte",
    description:
      "Sua ligação com a Morte permite que você sacrifique sua vitalidade futura para auxiliar seu presente. Quando sua vida desce além da metade, você pode acumular uma carga de antecipação para recuperar uma quantia igual a sua recuperação ao descansar instantaneamente. Você pode acumular um máximo de cargas de antecipação igual ao seu Vigor. Enquanto tiver uma carga de antecipação, em sua próxima ação de interlúdio dormir em vez de recuperar pontos de vida você perde uma dessas cargas.",
    affinity:
      "Você amplia sua capacidade de sacrificar o presente pelo futuro. O limite de cargas de antecipação que você pode acumular aumenta em +2 e você passa a perder 2 cargas por ação dormir.",
  },
  {
    name: "Aura de Pavor",
    element: "Morte",
    description:
      "Ao receber esse poder, você é tomado por uma aura de Morte que nunca mais o abandona. Do ponto de vista dos outros, é como se o mundo ao seu redor perdesse as cores e se tornasse mais opressor. Você pode gastar 2 PE e uma ação de movimento para deixar uma pessoa ou animal em alcance médio apavorado (Vontade DT Pre reduz para abalado). O alvo não precisa ser capaz de ver você. Esta condição termina ao fim da cena, se o alvo se afastar de você além de alcance médio ou se você usar este efeito em outro alvo. Uma mesma pessoa ou animal só pode sofrer o efeito deste poder uma vez por dia.",
    affinity:
      "A DT para resistir ao poder aumenta em +5 e o número de alvos muda para quaisquer pessoas ou animais escolhidos no alcance.",
  },
  {
    name: "Aprendizado Rápido",
    element: "Morte",
    description:
      "Sua percepção temporal é diferente ao fazer que seu corpo aprenda novas funções. Você pode gastar 2 PE, em uma cena de investigação, para receber +1d20 em um teste de perícia com Atributo-Base Int, ao qual não seja treinado.",
    affinity:
      "Aumenta o bônus para + 2d20 em testes de perícias baseadas em Intelecto ou Presença.",
  },
  {
    name: "Cria das Trevas",
    element: "Morte",
    description:
      "A Morte cede potencial extra ao seu corpo enquanto estiver no escuro. Você ganha visão noturna e pode realizar rituais em sua forma básica no escuro sem penalidade de concentração. Além disso, você gasta -1 PE por ativar itens paranormais enquanto estiver no breu total.",
    affinity:
      "Você também gasta -1 PE para realizar rituais no escuro e também passa a poder realizar eles em formas avançadas sem penalidade.",
  },
  {
    name: "Futuro Vislumbrado",
    element: "Morte",
    description:
      "Você vê flashes de um futuro próximo o preparando para o que virá. Você recebe RD 10 contra o primeiro dano que sofrer em 1 cena.",
    affinity: "Aumenta a RD para +15 e adiciona +5 no primeiro teste de resistência de uma cena.",
  },
  {
    name: "Prolongar a Morte",
    element: "Morte",
    description:
      "A Morte concede momentos adicionais de agonia. Você receber uma rodada adicional em Morrendo. Pré-requisito: Morte 1.",
    affinity: "Além da rodada extra, testes feitos para te salvar de Morrendo recebem +1d20 .",
    prereq: "Morte 1",
  },
  {
    name: "Potencial Temporal",
    element: "Morte",
    description:
      "A Morte escorre pelo seu corpo, o tempo é relativo às suas decisões e gera esforço resultante de movimento. Se a sua primeira ação na rodada for um movimento que percorra, no mínimo, 3 metros, você recebe 1 PE temporário. Esse poder não se acumula consigo mesmo e não funciona se você estiver com 0 PE. Prérequisitos: Morte 1.",
    affinity: "Você pode usufruir desse poder mesmo estando com 0 PE.",
    prereq: "Morte 1",
  },
  {
    name: "Hiperfoco",
    element: "Morte",
    description:
      "Você recebe +5 em testes de perícia baseadas em INT ou PRE, porém gasta o dobro de tempo para usálas. Por exemplo, em investigações, gasta duas rodadas para encontrar uma pista.",
    affinity:
      "Você tem sucesso automático em testes de perícias baseadas em INT ou PRE porém gasta o triplo de tempo.",
  },
  {
    name: "Apatia Absoluta",
    element: "Morte",
    description:
      "A cada dia que passa você se afeta cada vez menos pelos horrores que presencia. Há algo de errado com você ou os outros são sentimentais demais? Você recebe 5 de RD mental e +5 em teste de vontade para resistir a efeitos de sanidade.",
    affinity:
      "A morte de aliados não lhe afeta, os horrores do Paranormal não passam de um susto, nada mais importa. Você se torna imune a efeitos de sanidade que não sejam de origem paranormal, mas você sofre -1d20 em testes interpessoais.",
  },
  {
    name: "Eco de Morte",
    element: "Morte",
    description:
      "Você se torna capaz manifestar uma forma espectral semelhante à sua silhueta, que vaga ao seu lado repetindo seus passos. Ao invés de realizar uma ação padrão, você pode gastar 3 PE e uma ação completa para que o eco repita o efeito de sua ação. Caso sua ação tenha algum gasto, você deverá realizá-lo duas vezes, porém ele não contará para seu limite de PE.",
    affinity:
      "Você pode gastar uma ação completa e 10 PE para convocar o eco até o fim da cena, e consegue fazer com que ele repita uma de suas ações em cada rodada, com um gasto adicional de 2 PE por ação.",
  },
  {
    name: "Inércia",
    element: "Morte",
    description:
      "Com sussurros espiralando aos ventos, você se sente instigado a continuar no seu ciclo de investigação, resistindo à mudança. Sempre que tiver sucesso em um teste para procurar pistas, ganha uma ação extra.",
    affinity:
      "Concede uma ação extra para personagens que tenham contribuído ao sucesso prestando ajuda.",
  },
  {
    name: "Vida Prolongada",
    element: "Morte",
    description:
      "Todas as histórias precisam de um fim. Entretanto, algumas demoram mais para terminar. Você é menos afetado pela passagem do tempo, envelhecendo mais lentamente. Em seu primor jovial, você descansa com facilidade, tendo uma ação extra durante o interlúdio.",
    affinity: "Você ganha +1 ação extra de interlúdio as ações de interlúdio.",
  },
  {
    name: "Vida Encurtada",
    element: "Morte",
    description:
      "Todas as histórias precisam de um fim. E ele está vindo, buscando por você. Você é mais afetado pela passagem do tempo, envelhecendo mais rapidamente. Você possui +1 INT, mas fica “fadigado” após cada cena de combate ou investigação.",
    affinity: "Possui também +1PRE.",
  },
  {
    name: "Errático",
    element: "Morte",
    description:
      "Você se move de maneira errática, constantemente entre movimentos quase instantâneos e movimentos em câmera lenta. Em média, entretanto, você está um passo à frente de todos na linha temporal. Você aumenta seu deslocamento base em +6m.",
    affinity:
      "O bônus aumenta para +9 em seu deslocamento base, e você se torna capaz de reagir a armas de fogo.",
  },
  {
    name: "Vislumbre",
    element: "Morte",
    description:
      "Os momentos futuros são incertos, e a imensidão da Morte absorve todos os potenciais. Sua conexão com essa entidade te prepara para a incertidão. Você pode somar seu bônus de Presença na Defesa. Prérequisito: Morte 2.",
    affinity: "Seu bônus de Presença passa a ser somado em testes de resistência e em seu RD.",
    prereq: "Morte 2",
  },
  {
    name: "Parasita",
    element: "Morte",
    description:
      "Todos os momentos tem algum tipo de potencial, principalmente aqueles de sucesso. Uma vez por cena, quando um inimigo passar num teste de resistência, pode copiar o valor do dado para usar em um teste de resistência qualquer na mesma cena.",
    affinity:
      "Se extende para quaisquer testes de perícia, e o dado copiado pode ser usado duas vezes por cena.",
  },
  {
    name: "Manancial",
    element: "Morte",
    description:
      "Voluntariamente ou não, contato com esse elemento faz com que parte da sua vitalidade seja drenada com frequência pela Entidade de Morte, que coloca sua energia potencial para 89bom uso99. Acostumado a ser maculado, todas as condições que reduzem valores em testes, agora diminuem esses valores por 5 a menos. Pré-requisito: Morte 1.",
    affinity: "Você é imune a diminuições de testes por condições.",
    prereq: "Morte 1",
  },
  {
    name: "Anatomia Insana",
    element: "Sangue",
    description:
      "O seu corpo é transfigurado e parece desenvolver um instinto próprio separado da sua consciência. Você tem 50% de chance (resultado par em 1d4) de ignorar o dano adicional de um acerto crítico ou ataque furtivo. Pré-requisito: Sangue 1.",
    affinity: "Você é imune aos efeitos de acertos críticos e ataques furtivos.",
    prereq: "Sangue 1",
  },
  {
    name: "Arma de Sangue",
    element: "Sangue",
    description:
      "O Sangue devora parte de seu corpo e se manifesta como parte de você. Você pode gastar uma ação de movimento e 2 PE para produzir garras, chifres ou uma lâmina de sangue cristalizado que brota de seu antebraço. Qualquer que seja sua escolha, é considerada uma arma simples leve que você não precisa empunhar e causa 1d6 pontos de dano de Sangue. Uma vez por turno, quando você usa a ação agredir, pode gastar 1 PE para fazer um ataque corpo a corpo adicional com essa arma. A arma dura até o final da cena, e então se desfaz numa poça de sangue coagulado.",
    affinity: "A arma se torna permanentemente parte de você e causa dano de Sangue.",
  },
  {
    name: "Sangue de Ferro",
    element: "Sangue",
    description:
      "O seu sangue flui de forma paranormal e agressiva, concedendo vigor não natural. Você recebe +2 pontos de vida por NEX. Quando sobe de NEX, os PV que recebe por este poder aumentam de acordo. Por exemplo, se escolher este poder em NEX 50%, recebe 20 PV. Quando subir para NEX 55%, recebe +2 PV, e assim por diante.",
    affinity: "Você recebe +5 em Fortitude e se torna imune a venenos e doenças.",
  },
  {
    name: "Sangue Fervente",
    element: "Sangue",
    description:
      "A intensidade da dor desperta em você sentimentos bestiais e prazerosos que você nem imaginava que existiam. Enquanto estiver machucado, você recebe +1 em Agilidade ou Força, à sua escolha (escolha sempre que este efeito for ativado). Pré-requisito: Sangue 2.",
    affinity: "O bônus que você recebe em Agilidade ou Força aumenta para +2.",
    prereq: "Sangue 2",
  },
  {
    name: "Sangue Vivo",
    element: "Sangue",
    description:
      "A carnificina não pode parar, o Sangue precisa continuar fluindo. Na primeira vez que ficar machucado durante uma cena, você recebe cura acelerada 5. Esse efeito nunca cura você acima da metade dos PV máximos (ou seja, você nunca deixa de estar machucado) e termina no fim da cena ou caso você perca a condição machucado. Pré-requisito: Sangue 1.",
    affinity: "A cura acelerada 5 está sempre ativa.",
    prereq: "Sangue 1",
  },
  {
    name: "Espreitar da Besta",
    element: "Sangue",
    description:
      "O Sangue do Outro Lado deu a você o poder de controlar seu corpo e se mover exatamente como as bestas predadoras fazem. Você recebe +5 em Furtividade. Em cenas de perseguição ou fuga pode usar Furtividade em vez de Atletismo. Em cenas de furtividade, seus movimentos são calculados pelos seus instintos, o que permite que faça ações discretas sem sofrer –1d20 de penalidade.",
    affinity: "O bônus em Furtividade aumenta para +10.",
  },
  {
    name: "Instintos Sanguinários",
    element: "Sangue",
    description:
      "Ao se conectar com o Sangue do Outro Lado, você desperta instintos animalescos paranormais. Você recebe visão no escuro e faro aprimorado.",
    affinity:
      "Seus instintos aguçados transformam o terror da perseguição em uma tempestade viciante de adrenalina. Você não pode mais ser flanqueado, não fica desprevenido e recebe +5 em testes de resistência contra armadilhas da realidade ou paranormais.",
  },
  {
    name: "Instinto de Batalha",
    element: "Sangue",
    description:
      "A entidade de Sangue controla sua corrente sanguínea o ajudando a realizar ações que não saberia. Você recebe +1 na margem de ameaça de seus ataques corpo a corpo.",
    affinity: "Você reduz a categoria de armas corpo a corpo em I.",
  },
  {
    name: "Parede Indestrutível",
    element: "Sangue",
    description:
      "A entidade de Sangue lhe fortifica, aumentando seu tamanho de forma anormal.Você recebe +5 em testes de manobra. Caso vença no teste, você pode gastar sua reação para fazer um teste de manobra extra ou de ataque desarmado contra esse mesmo alvo.",
    affinity:
      "aumenta o bônus para +10 nos testes. Caso vença, pode realizar a manobra ou ataque com uma ação livre ao invés de uma reação.",
  },
  {
    name: "Plasma Grosso",
    element: "Sangue",
    description:
      "Seu sangue se torna mais espeço, fortificando sua pele. Sempre ao receber um dano não paranormal, você pode reduzir esse dano em 1d10 pontos. Caso o valor obtido seja maior que o dano causado, seu corpo é regenerado igual a quantidade sobressalente em pontos de vida. Pré-requisito: Sangue 2.",
    affinity: "Passa a reduzir 2d10 pontos de dano, incluindo dano de Sangue.",
    prereq: "Sangue 2",
  },
  {
    name: "Reforço Muscular",
    element: "Sangue",
    description:
      "Seus tendões, músculos e articulações são reforçados pelo Paranormal, alterando seu funcionamento de forma sobrenatural. Seu deslocamento aumenta em 3m e você recebe +2 em Bloqueio e Esquiva caso não esteja utilizando uma Proteção Pesada.",
    affinity:
      "Os bônus em Bloqueio e Esquiva aumentam para +5 e você recebe este mesmo bônus em rolagens de dano ao realizar ataques corpo-a-corpo.",
  },
  {
    name: "Atração Afrodisíaca",
    element: "Sangue",
    description:
      "Com uma ação padrão e 2 PE, você hipnotiza outra pessoa em alcance curto (Vontade DT PRE evita) com o seu olhar. Quem falhar no teste fica Pasmo enquanto você gastar ações padrão para manter contato visual. O transe pode ser quebrado por outro ser com uma ação padrão.",
    affinity:
      "Desde que mantenha o contato visual, só precisa gastar uma ação padrão na primeira rodada para manter o efeito.",
  },
  {
    name: "Frenesi",
    element: "Sangue",
    description:
      "Você deixa o ódio das entidades tomar controle do seu corpo. Uma vez por rodada em um combate, pode gastar 1 ponto de SAN para ganhar uma ação padrão extra (até 3 vezes por cena). Se usar este poder três vezes na mesma cena, fica Alquebrado e Fatigado até o fim dela. Não é possível realizar ações que precisem de concentração durante as ações extras.",
    affinity:
      "O limite de pontos por cena aumenta para 5, e se gastar 2 pontos de uma única vez, recebe uma ação completa em vez de padrão. Qualquer teste que realizar nesta ação completa tem um bônus de +1d20 e qualquer dano que causar tem um dado adicional. Se usar este poder 5 vezes na mesma cena fica Exausto e Alquebrado.",
  },
  {
    name: "Imbuir Sistema",
    element: "Sangue",
    description:
      "Você é capaz de concentrar o seu sangue de forma anormal em uma única parte de seu corpo, potencializando suas capacidades. Uma vez por rodada você pode usar uma ação livre para mudar o local da concentração. De acordo com a parte escolhida, você recebe os benefícios abaixo: -Cabeça: Sua língua, nariz, olhos e ouvidos ficam mais sensíveis e aguçados. Você recebe Faro, Visão na Penumbra e +2 em testes para Observar e para Ouvir. -Articulações: Com as articulações fortalecidas, você potencializa sua capacidade atlética e recebe +2 em Atletismo, Acrobacia e Reflexos. -Pernas: Você fortalece suas pernas, tornando-se mais ágil e veloz. Seu deslocamento aumenta em 3m e você passa a ignorar terreno difícil. -Braços: Você aumenta sua força parcialmente. Por isso, recebe +2 em testes de ataque corpo a corpo e +2 espaços. -Coração: Você fortalece sua corrente sanguínea, fornecendo nutrientes de forma mais efetiva por seu corpo. Por isso, recebe +2 em Fortitude e RD 2 a dano físico. Prérequisitos: Sangue 2.",
    affinity: "Os bônus numéricos aumentam para +5.",
    prereq: "Sangue 2",
  },
  {
    name: "Punhos Ferozes",
    element: "Sangue",
    description:
      "O Sangue distorce e reforça os ossos de suas mãos, sobressaindo-se pela cartilagem e tomando uma forma grossa, visível através da pele. Aumenta em um passo o dano de golpes desarmados e concede-os a opção de causar dano letal.",
    affinity: "Aumenta a margem de ameaça para golpes desarmados em + 2.",
  },
  {
    name: "Proeza Muscular",
    element: "Sangue",
    description:
      "Através de um pacto com a Entidade de Sangue, você amplifica suas energias e diminui a pressão que coisas pesadas fazem sobre você. Aumenta a capacidade de carga em 5 e é capaz de carregar e empurrar coisas como se tivesse 2 de FOR a mais.",
    affinity: "Esse bônus aumenta para 10, e você não sofre mais penalidade de carga.",
  },
  {
    name: "Golpe Estridente",
    element: "Sangue",
    description:
      "Seus golpes sobrepujam os seus adversários, atravessando até os materiais mais firmes. Ao realizar um ataque corpo-acorpo, pode gastar 3PE para ignorar até 10 de RD fisíco. Pré-requisito: Sangue 1",
    affinity: "O custo é reduzido para 2PE e também ignora resistências paranormais.",
    prereq: "Sangue 1",
  },
  {
    name: "Nivelante",
    element: "Sangue",
    description:
      "Seu corpo se deleita de combates justos, adaptando sua força conforme você é ferido. Enquanto Machucado, quando faz um acerto crítico ou reduz um inimigo a 0 PV com golpes corpo-a-corpo, você recebe um bônus cumulativo de +1 em testes de ataque e rolagens de dano, até o fim da cena e até um máximo de +5.",
    affinity: "Não precisa estar Machucado para se beneficiar do efeito.",
  },
  {
    name: "Faminto",
    element: "Sangue",
    description:
      "Conectar-se a Entidade de Sangue cria um sentimento estranho que você nunca imaginou que seria capaz de sentir. Um apetite por carnificina, um vício escondido no fundo da sua nuca. Tudo exceto o Sangue já não faz mais sentido. Depois de cada cena de interlúdio, recebe +3PVs temporários por poder de sangue obtido, incluído este.",
    affinity: "Aumenta o bônus em 3PV ao alimentar-se na cena de interlúdio.",
  },
  {
    name: "Resoluto",
    element: "Sangue",
    description:
      "A sua conexão com o fluxo de Sangue do Outro Lado é intensa, beirando o sentimental. Manter uma conexão com ele permite ganhar forças nos momentos mais necessários. Enquanto sustenta um ritual, você não fica inconsciente por estar com 0 ou menos pontos de vida, mas sustentar rituais custa +3PE (e você morre se terminar mais de quatro invés de três rodadas sob esse estado). Pré-requisito: Sangue 1.",
    affinity: "Diminui o custo extra para +1 PE.",
    prereq: "Sangue 1",
  },
  {
    name: "Devorar",
    element: "Sangue",
    description:
      "O sangue é a sua principal forma de alimento. Permite ao finalizar uma vítima em estado morrendo e consumir sua carne e sangue, ganhando 2d8+2 pontos de vida temporários, até o próximo descanso do personagem gastando 2 PE. Essa habilidade não é acumulável.",
    affinity:
      "A vida temporária se torna vida máxima até o próximo descanso e aumenta de 2d8+2 para 3d8+3.",
  },
];
