/**
 * Origens do homebrew "Ordem Símia v0.6" (inclui as do livro, algumas modificadas).
 * skills: perícias que a ficha marca como treinadas; skillsText: como está no suplemento.
 */
export type Origin = {
  name: string;
  skills: string[];
  skillsText: string;
  power: string;
  description: string;
};
export const origins: Origin[] = [
  {
    name: "Acadêmico",
    skills: ["Ciências", "Investigação"],
    skillsText: "Ciências e Investigação",
    power: "Saber é Poder",
    description:
      "Quando faz um teste usando Intelecto, você pode gastar 2 PE para receber +5 nesse teste.",
  },
  {
    name: "Agente de Saúde",
    skills: ["Intuição", "Medicina"],
    skillsText: "Intuição e Medicina",
    power: "Técnica Medicinal",
    description:
      "Sempre que cura um personagem, você adiciona seu Intelecto no total de PV curados.",
  },
  {
    name: "Amnésico",
    skills: [],
    skillsText: "Duas à escolha do mestre",
    power: "Vislumbres do Passado",
    description:
      "Uma vez por missão, você pode fazer um teste de Intelecto (DT 10) para reconhecer pessoas ou lugares familiares, que tenha encontrado antes de perder a memória. Se passar, recebe 1d4 PE temporários e, a critério do mestre, uma informação útil.",
  },
  {
    name: "Artista",
    skills: ["Artes", "Enganação"],
    skillsText: "Artes e Enganação",
    power: "Magnum Opus",
    description:
      "Você é famoso por uma de suas obras. Uma vez por missão, pode determinar que um personagem envolvido em uma cena de interação o reconheça. Você recebe +5 em testes de Presença e de perícias baseadas em Presença contra aquele personagem. A critério do mestre, pode receber esses bônus em outras situações nas quais seria reconhecido.",
  },
  {
    name: "Atleta",
    skills: ["Acrobacia", "Atletismo"],
    skillsText: "Acrobacia e Atletismo",
    power: "110%",
    description:
      "Quando faz um teste de perícia usando Força ou Agilidade (exceto Luta e Pontaria) você pode gastar 2 PE para receber +5 nesse teste.",
  },
  {
    name: "Amigo dos Animais",
    skills: ["Adestramento", "Percepção"],
    skillsText: "Adestramento e Percepção",
    power: "Companheiro Animal",
    description:
      "Você consegue entender as intenções e sentimentos de animais, e pode usar Adestramento para mudar a atitude deles. Além disso, você possui um melhor amigo, um animal que cresceu com você e pelo qual tem profundo apego. Ele conta como um aliado que fornece +2 em uma perícia a sua escolha (aprovada pelo mestre). Quando você alcança NEX 35%, ele também passa a fornecer o bônus de um aliado de um tipo a sua escolha (aprovado pelo mestre). Por fim, quando você alcança NEX 70%, ele fornece a habilidade do tipo de aliado escolhido. Perder seu parceiro é muito doloroso. Se ele morrer, você perde 10 pontos de Sanidade permanentemente, além de ficar perturbado até o fim da cena. Como encontrar um novo companheiro fica a critério do mestre, mas geralmente será uma ação entre missões.",
  },
  {
    name: "Astronauta",
    skills: ["Ciências", "Fortitude"],
    skillsText: "Ciências e Fortitude",
    power: "Acostumado ao Extremo",
    description:
      "Quando sofre dano de fogo, de frio ou mental, você pode gastar 1 PE para reduzir esse dano em 5. A cada vez que usa esta u habilidade novamente na mesma cena, seu custo 2 aumenta em +1 PE.",
  },
  {
    name: "Apostador",
    skills: ["Intuição", "Enganação"],
    skillsText: "Intuição e Enganação",
    power: "Tiro de sorte",
    description:
      "Com o gasto de 2 PE você pode obter r +5 em uma rolagem a sua escolha, exceto rolagens m com base de Força ou Vigor, porém, essa rolagem e tem 50% de chance de falhar (Role 1d20, se tirar 10 e para baixo é uma falha automática). a ê o Seus dias de ouro já passaram, mas o Paranormal não a desiste de você. Apesar de querer descansar, você a ainda sente um chamado. Seja para cuidar desse o mundo, seja para queimá-lo. Suas férias vão ter que e ser adiadas. e Perícias Treinadas: Vontade e Fortitude. m Dias de Glória: Você começa o jogo com 1 patente a a mais. Porém, também inicia o jogo com 1 trauma o permanente. s l é m",
  },
  {
    name: "Aposentado",
    skills: ["Fortitude", "Vontade"],
    skillsText: "Fortitude e Vontade",
    power: "Dias de Glória",
    description:
      "Você começa o jogo com 1 patente a mais. Porém, também inicia o jogo com 1 trauma permanente.",
  },
  {
    name: "Bombeiro",
    skills: ["Atletismo", "Tática"],
    skillsText: "Atletismo e Tática",
    power: "Herói do Fogo",
    description:
      "Uma vez por cena, você pode gastar 2 PE para tirar você ou um aliado adjacente a você da condição Em Chamas com uma ação livre. Além disso, diminui a categoria de um Item Operacional em I para você.",
  },
  {
    name: "Chef",
    skills: ["Fortitude", "Profissão"],
    skillsText: "Fortitude e Profissão (cozinheiro)",
    power: "Ingrediente Secreto",
    description:
      "Em cenas de interlúdio, você pode gastar uma ação para cozinhar um prato gostoso. Cada membro do grupo (incluindo você) que gastar uma ação para se alimentar recebe o benefício de dois pratos (caso o mesmo benefício seja escolhido duas vezes, seus efeitos se acumulam).",
  },
  {
    name: "Chef do Outro Lado",
    skills: ["Ocultismo", "Profissão"],
    skillsText: "Ocultismo e Profissão (cozinheiro)",
    power: "Fome do Outro Lado",
    description:
      "Você pode usar partes de criaturas do Outro Lado como ingredientes culinários. No início de cada missão você pode solicitar essas partes como itens de Categoria I que ocupam 0,5 espaço, e pode obtê-las de criaturas derrotadas (cada criatura Pequena ou maior fornece 1 ingrediente paranormal). Você pode gastar uma ação de interlúdio e 1 ingrediente para preparar um prato especial; faça um teste de Profissão (cozinheiro) com DT 15 + 1d20 (o mestre oculta o resultado do teste até alguém comer o prato). Se você passar no teste, o prato fornece RD 10 contra o tipo de dano do elemento da criatura cujo ingrediente foi usado. Caso contrário, o prato causa vulnerabilidade a esse tipo de dano. Os efeitos duram até o fim da próxima cena. Independentemente do resultado, se alimentar do paranormal, por menor que seja a porção, gera consequências brutais e permanentes em seu organismo, sendo uma das formas mais rápidas de destruir sua mente. A cada refeição consumida, você perde 1 ponto permanente de Sanidade. Além disso, se estiver usando a regra opcional Nível de Experiência e Nível de Exposição (p. 98), o NEX do personagem aumenta em 3% para cada parte de criatura diferente que ingerir (mesmo que não esteja usando essa regra, use as alterações descritas na regra para personagens que ingerem partes de criaturas dessa forma). A coragem para se beneficiar desses pratos é algo muito mais presente em grupos de cultistas e, por todas essas razões, não é uma ação apoiada pela Ordo Realitas.",
  },
  {
    name: "Criminoso",
    skills: ["Crime", "Furtividade"],
    skillsText: "Crime e Furtividade",
    power: "O Crime Compensa",
    description:
      "No final de uma missão, escolha um item encontrado na missão. Em sua próxima missão, você pode incluir esse item em seu inventário sem que ele conte em seu limite de itens por patente.",
  },
  {
    name: "Cultista Arrependido",
    skills: ["Ocultismo", "Religião"],
    skillsText: "Ocultismo e Religião",
    power: "Traços do Outro Lado",
    description:
      "Você possui um poder paranormal à sua escolha. Porém, começa o jogo com 2/3 da Sanidade normal para sua classe.",
  },
  {
    name: "Colegial",
    skills: ["Atualidades", "Tecnologia"],
    skillsText: "Atualidades e Tecnologia",
    power: "Poder da Amizade",
    description:
      "Escolha um personagem para ser seu melhor amigo. Se estiver em alcance médio dele e vocês puderem, pelo menos, trocar olhares, você recebe +2 em todos os testes de perícia. Entretanto, se ele morrer, seu total de PE é reduzido em –1 para cada 5% de NEX até o fim da missão. Se perder seu melhor amigo, você pode escolher outro entre os demais personagens no início da próxima missão.",
  },
  {
    name: "Cosplayer",
    skills: ["Artes", "Vontade"],
    skillsText: "Artes e Vontade",
    power: "Não É Fantasia, É Cosplay!",
    description:
      "Você pode fazer testes e de disfarce usando Artes em vez de Enganação. a Além disso, ao fazer um teste de perícia, se estiver ê usando um cosplay que tem relação com ele, você a recebe +2.",
  },
  {
    name: "Circense",
    skills: ["Reflexos", "Percepção"],
    skillsText: "Reflexos e Percepção",
    power: "Mestre do Picadeiro",
    description:
      "Você pode gastar 2 PE para à dobrar o valor de sua Agi em sua Defesa ao sofrer a um ataque. Além disso, pode usar Acrobacia no a lugar de Reflexos para Esquivar.",
  },
  {
    name: "Cientista Forense",
    skills: ["Investigação", "Ciências"],
    skillsText: "Investigação e Ciências",
    power: "Investigação Cientifica",
    description:
      "Uma vez por cena de investigação, você pode gastar uma ação livre para procurar pistas, usando Ciências no lugar da perícia que seria usada para tentar encontrar a pista em questão.",
  },
  {
    name: "Criador de Conteúdo",
    skills: ["Atualidades", "Tecnologia"],
    skillsText: "Atualidades e Tecnologia",
    power: "Enquadramento Perfeito",
    description:
      "Você pode gravar, uma vez por missão, uma cena e utilizá-la como pista adicional ao final da mesma missão para aumentar em +5 (ao invés de +2) o ganho de Pontos de Prestígio. O mestre pode pedir um teste para a realização desse vídeo, você tem +5 nesse teste.",
  },
  {
    name: "Desgarrado",
    skills: ["Fortitude", "Sobrevivência"],
    skillsText: "Fortitude e Sobrevivência",
    power: "Calejado",
    description: "Você recebe +1 PV para cada 5% de NEX.",
  },
  {
    name: "Diplomata",
    skills: ["Atualidades", "Diplomacia"],
    skillsText: "Atualidades e Diplomacia",
    power: "Conexões",
    description:
      "Você recebe +2 em Diplomacia. Além disso, se puder contatar um NPC capaz de lhe auxiliar, você pode gastar 10 minutos e 2 PE para substituir um teste de uma perícia relacionada ao conhecimento desse NPC, feito até o fim da cena, por um teste de Diplomacia.",
  },
  {
    name: "Dublê",
    skills: ["Pilotagem", "Reflexos"],
    skillsText: "Pilotagem e Reflexos",
    power: "Destemido",
    description:
      "Quando faz um teste de perícia para o qual uma falha terá como consequência direta dano ou uma condição negativa, você recebe +5 nesse teste.",
  },
  {
    name: "Engenheiro",
    skills: ["Profissão", "Tecnologia"],
    skillsText: "Profissão e Tecnologia",
    power: "Ferramentas Favoritas",
    description:
      "Um item a sua escolha (exceto armas) conta como uma categoria abaixo (por exemplo, um item de categoria II conta como s categoria I para você).",
  },
  {
    name: "Executivo",
    skills: ["Diplomacia", "Profissão"],
    skillsText: "Diplomacia e Profissão",
    power: "Processo Otimizado",
    description:
      "Sempre que faz um teste de perícia durante um teste estendido, pode pagar 2 PE para receber +5 nesse teste.",
  },
  {
    name: "Explorador",
    skills: ["Fortitude", "Sobrevivência"],
    skillsText: "Fortitude e Sobrevivência",
    power: "Manual do Sobrevivente",
    description:
      "Ao fazer um teste para resistir a armadilhas, clima, doenças, fome, sede, fumaça, sono, sufocamento ou veneno, incluindo de fontes paranormais, você pode gastar 2 PE para receber +5 nesse teste. Além disso, em cenas de interlúdio, você considera condições de sono precárias como normais.",
  },
  {
    name: "Experimento",
    skills: ["Atletismo", "Fortitude"],
    skillsText: "Atletismo e Fortitude",
    power: "Mutação",
    description:
      "Você recebe resistência a dano 2 e +2 em uma perícia à sua escolha que seja originalmenteV baseada em Força, Agilidade ou Vigor. Entretanto,c i sofre −1d20 em Diplomacia. p â Você ganhava a vida inventando mundos, pessoas e d histórias - em outra palavras, escrevendo ficção. Em d certo momento, seu trabalho tocou ou foi tocado pelo s",
  },
  {
    name: "Escritor",
    skills: ["Artes", "Atualidades"],
    skillsText: "Artes e Atualidades",
    power: "Bagagem de Leitura",
    description:
      "Por seu trabalho, você já leu - e aprendeu - de tudo um pouco. Uma vez por cena, pode gastar 2 PE para se tornar treinado em uma perícia qualquer até o fim da cena.",
  },
  {
    name: "Fanático por Criaturas",
    skills: ["Investigação", "Ocultismo"],
    skillsText: "Investigação e Ocultismo",
    power: "Conhecimento Oculto",
    description:
      "Você pode fazer testes de Ocultismo para identificar criatura a partir de informações como uma imagem, rastros, indícios de sua presença ou outras pistas que o mestre considere suficientes. Se passar, você descobre as características da criatura (conforme descrito na perícia), mas não sua identidade ou tipo específico. Além disso, quando passa em um teste de Ocultismo para identificar criatura, você recebe também +2 em todos os testes contra a criatura até o fim da missão.",
  },
  {
    name: "Fotógrafo",
    skills: ["Artes", "Percepção"],
    skillsText: "Artes e Percepção",
    power: "Através da Lente",
    description:
      "Quando faz um teste de Investigação ou de Percepção ou para adquirir pistas olhando através de uma câmera ou analisando fotos, você pode gastar 2 PE para receber +5 nesse teste (um personagem que se move olhando através de uma lente anda à metade de seu deslocamento).",
  },
  {
    name: "Fanático",
    skills: ["Religião", "Ocultismo"],
    skillsText: "Religião e Ocultismo",
    power: "Fora da Realidade",
    description:
      "Você recebe resistência a dano mental igual a sua Presença. Além disso, quando utiliza a ação acalmar você adiciona o valor de sua Presença na cura.",
  },
  {
    name: "Ferreiro",
    skills: ["Profissão", "Atletismo"],
    skillsText: "Profissão( Ferraria) e Atletismo",
    power: "Afiar Lâminas",
    description:
      "Você pode gastar uma ação em um interlúdio para consertar uma arma que foi quebrada ou melhorar o funcionamento de uma que esteja intacta, recebendo mais um dado de dano do mesmo tipo da arma na próxima cena de combate.",
  },
  {
    name: "Gaudério Abutre",
    skills: ["Pilotagem", "Luta"],
    skillsText: "Pilotagem e Luta",
    power: "Fraternidade Gaudéria",
    description:
      "Uma vez por rodada, quando um aliado adjacente é alvo de um ataque ou efeito, você pode gastar 1 PE para trocar de lugar com este aliado e se tornar o alvo deste ataque ou efeito. Se fizer isso, em seu próximo turno você recebe +2 em testes de ataque contra o agressor.",
  },
  {
    name: "Ginasta",
    skills: ["Acrobacia", "Reflexos"],
    skillsText: "Acrobacia e Reflexos",
    power: "Mobilidade Acrobática",
    description: "Você recebe +2 na Defesa e seu deslocamento aumenta em +3m.",
  },
  {
    name: "Hacker",
    skills: ["Crime", "Tecnologia"],
    skillsText: "Crime e Tecnologia",
    power: "Quebrar Sistema",
    description:
      "Você recebe +5 em testes de , Tecnologia enquanto estiver hackeando. Além disso, sempre que invadir um novo sistema, fica a critério do mestre, você receber + 1d20 em seu próximo teste m baseado em Int ou receber uma pista extra sobre o a caso. a o Você faz parte de uma linhagem de nobres,",
  },
  {
    name: "Herdeiro",
    skills: ["Diplomacia", "Vontade"],
    skillsText: "Diplomacia e Vontade",
    power: "Herança",
    description:
      "Você ganha um benefício de aposentadoria o a sua escolha, da lista de benefícios. , e Você era um investigador do governo, como um e perito forense ou policial federal, ou privado, como m um detetive particular.",
  },
  {
    name: "Investigador",
    skills: ["Investigação", "Percepção"],
    skillsText: "Investigação e Percepção",
    power: "Faro para Pistas",
    description:
      "Uma vez por cena, quando fizer um teste para procurar pistas, você pode gastar 1 PE para receber +5 nesse teste.",
  },
  {
    name: "Inventor Paranormal",
    skills: ["Profissão", "Vontade"],
    skillsText: "Profissão (engenheiro) e Vontade",
    power: "Invenção Paranormal",
    description:
      "Escolha um ritual de 1º círculo. Você possui um invento paranormal, um item de categoria 0 que ocupa 1 espaço e que permite que você execute o efeito do ritual escolhido. Para ativar o invento, você gasta uma ação padrão (ou a ação necessária para lançar o ritual, o que for maior) e faz um teste de Profissão (engenheiro) com DT 15 +5 para cada ativação na mesma missão. Se passar, o item faz o equivalente a conjurar o ritual em sua forma básica sem pagar seu custo em PE. Se falhar, ele enguiça. Você pode gastar uma ação de interlúdio para fazer a manutenção do seu invento; fazer isso o conserta e redefine sua DT de ativação para 15. Você pode trocar o ritual contido em seu invento no início de cada missão.",
  },
  {
    name: "Jornalista",
    skills: ["Atualidades", "Investigação"],
    skillsText: "Atualidades e Investigação",
    power: "Fontes Confiáveis",
    description:
      "Uma vez por sessão de jogo, você pode gastar 1 PE para contatar suas fontes - pessoas com acesso a informações nas quais você confia. Isso permite que você role novamente um teste já realizado para encontrar uma pista, com +5 de bônus, ou receba outra informação relevante (a critério do mestre).",
  },
  {
    name: "Jovem Místico",
    skills: ["Ocultismo", "Religião"],
    skillsText: "Ocultismo e Religião",
    power: "A Culpa é das Estrelas",
    description:
      "Escolha um número da sorte entre 1 e 6. No início de cada cena, você pode gastar 1 . PE e rolar 1d6. Se o resultado for seu número da e sorte, você recebe +2 em testes de perícia até o fim e da cena. Caso contrário, na próxima vez que usar o esta habilidade, escolha mais um número como o número da sorte. Quando rolar um de seus números z da sorte, a quantidade de números volta a 1.",
  },
  {
    name: "Lutador",
    skills: ["Luta", "Reflexos"],
    skillsText: "Luta e Reflexos",
    power: "Mão Pesada",
    description:
      "Você recebe +2 em rolagens de dano a com ataques corpo a corpo. e à Em um trabalho como o seu, é de se esperar que você o já tenha visto muita coisa. No entanto, quando o sol o se põe, seus colegas vão embora e a luz artificial a deixa cantos sombrios do necrotério, talvez você m veja mais do que gostaria.",
  },
  {
    name: "Legista do Turno da Noite",
    skills: ["Ciências", "Medicina"],
    skillsText: "Ciências e Medicina",
    power: "Luto Habitual",
    description:
      "Você sofre apenas a metade do dano mental por presenciar uma cena que, a critério do mestre, esteja relacionada à rotina de um legista (como presenciar uma morte, ver um cadáver ou encontrar órgãos humanos). Além disso, quando faz um teste de Medicina para primeiros socorros ou necropsia, você pode gastar 2 PE para receber +5 nesse teste.",
  },
  {
    name: "Magnata",
    skills: ["Diplomacia", "Pilotagem"],
    skillsText: "Diplomacia e Pilotagem",
    power: "Patrocinador da Ordem",
    description: "Seu limite de crédito é sempre considerado um acima do atual.",
  },
  {
    name: "Mercenário",
    skills: ["Iniciativa", "Intimidação"],
    skillsText: "Iniciativa e Intimidação",
    power: "Posição de Combate",
    description:
      "No primeiro turno de cada cena de ação, você pode gastar 2 PE para receber uma ação padrão adicional.",
  },
  {
    name: "Militar",
    skills: ["Pontaria", "Tática"],
    skillsText: "Pontaria e Tática",
    power: "Para Bellum",
    description: "Você recebe +2 em rolagens de dano com armas de fogo.",
  },
  {
    name: "Mateiro",
    skills: ["Percepção", "Sobrevivência"],
    skillsText: "Percepção e Sobrevivência",
    power: "Mapa Celeste",
    description:
      "Desde que possa ver o céu, você sempre sabe as direções dos pontos cardeais e consegue chegar sem se perder em qualquer lugar que já tenha visitado ao menos uma vez. Quando faz um teste de Sobrevivência, você pode gastar 2 PE para rolar o teste novamente e escolher o melhor entre os dois resultados. Além disso, em cenas de interlúdio, você considera condições de sono precárias como normais.",
  },
  {
    name: "Mergulhador",
    skills: ["Atletismo", "Fortitude"],
    skillsText: "Atletismo e Fortitude",
    power: "Fôlego de Nadador",
    description:
      "Você recebe +5 PV e pode prender a respiração por um número de rodadas igual ao dobro do seu Vigor. Além disso, quando passa em um teste de Atletismo para natação, você avança seu deslocamento normal (em vez da metade).",
  },
  {
    name: "Motorista",
    skills: ["Pilotagem", "Reflexos"],
    skillsText: "Pilotagem e Reflexos",
    power: "Mãos no Volante",
    description:
      "Você não sofre penalidades em testes de ataque por estar em um veículo em movimento e, sempre que estiver pilotando e tiver que fazer um teste de Pilotagem ou resistência, pode gastar 2 PE para receber +5 nesse teste.",
  },
  {
    name: "Maestro Sobrenatural",
    skills: ["Artes", "Ocultismo"],
    skillsText: "Arte e Ocultismo",
    power: "Melodia Paranormal",
    description:
      "Você soma o valor de sua Presença ao limite de rituais conhecidos. E começa o jogo com um ritual extra de algum círculo que possa conjurar.",
  },
  {
    name: "Mágico",
    skills: ["Crime", "Enganação"],
    skillsText: "Crime e Enganação",
    power: "Coelho da Cartola",
    description:
      "Sua experiência prévia lhe cedeu uma maior eficiência ao lidar com o Outro Lado. Você pode ativar um Item Paranormal ou Item Amaldiçoado gastando 1 ponto a menos de PE.",
  },
  {
    name: "Médium",
    skills: ["Diplomacia", "Ocultismo"],
    skillsText: "Diplomacia e Ocultismo",
    power: "Conexões do Além",
    description:
      "Uma vez por cena, você pode gastar 2 PE para receber ajuda de +1d20 em um teste de perícia, exceto Luta, Pontaria e Ocultismo. Além disso, todas as ajudas extras que receber nesse teste aumentam em +1.",
  },
  {
    name: "Nerd Entusiasta",
    skills: ["Ciências", "Tecnologia"],
    skillsText: "Ciências e Tecnologia",
    power: "O Inteligentão",
    description:
      "O bônus que você recebe ao utilizar a ação de interlúdio ler aumenta em +1 dado (de +1d6 para +2d6).",
  },
  {
    name: "Operário",
    skills: ["Fortitude", "Profissão"],
    skillsText: "Fortitude e Profissão",
    power: "Ferramenta de Trabalho",
    description:
      "Escolha uma arma simples ou tática que, a critério do mestre, poderia ser usada como ferramenta em sua profissão (como uma marreta para um pedreiro). Você sabe usar a arma escolhida e recebe +1 em testes de ataque, rolagens de dano e margem de ameaça com ela.",
  },
  {
    name: "Policial",
    skills: ["Percepção", "Pontaria"],
    skillsText: "Percepção e Pontaria",
    power: "Patrulha",
    description: "Você recebe +2 em Defesa.",
  },
  {
    name: "Professor",
    skills: ["Ciências", "Intuição"],
    skillsText: "Ciências e Intuição",
    power: "Aula de Campo",
    description:
      "Você sabe extrair o melhor das pessoas. Uma vez por cena, pode gastar uma ação padrão e 2 PE para fornecer +1 em um atributo de outro personagem em alcance curto até o fim da cena.",
  },
  {
    name: "Psicólogo",
    skills: ["Intuição", "Profissão"],
    skillsText: "Intuição e Profissão (psicólogo)",
    power: "Terapia",
    description:
      "Você pode usar Profissão (psicólogo) como Diplomacia. Além disso, uma vez por rodada, quando você ou um aliado em alcance curto falha em um teste de resistência contra um efeito que causa dano mental, você pode gastar 2 PE para fazer um teste de Profissão (psicólogo) e usar o resultado desse teste no lugar do teste de resistência falho.",
  },
  {
    name: "Profetizado",
    skills: ["Vontade"],
    skillsText: "Vontade e mais uma",
    power: "Luta ou Fuga",
    description:
      "Conhecer os sinais de sua morte o deixa mais confiante, principalmente quando eles não estão presentes. Você recebe +2 em Vontade. Quando surge uma referência a sua premonição, uma onda de adrenalina toma seu corpo e seus instintos de luta ou fuga se intensificam. Além do bônus em Vontade, você recebe +2 PE temporários que duram até o fim da cena.",
  },
  {
    name: "Pesquisador Paranormal",
    skills: ["Ocultismo", "Ciências"],
    skillsText: "Ocultismo e Ciências",
    power: "Já vi pior",
    description:
      "Você recebe +5 em testes de Presença Perturbadora, caso posteriormente você consiga afinidade com um elemento, esse bônus aumenta para +10 com criaturas desse elemento.",
  },
  {
    name: "Químico",
    skills: ["Ciências", "Tecnologia"],
    skillsText: "Ciência e Tecnologia",
    power: "Você sabe demais",
    description:
      "Você pode gastar uma ação em um Interlúdio para fazer um veneno que tenha sua DT de resistência de até 15. em 30% você pode fazer até dois venenos que tenham sua DT de resistência até 20 e em 50% você pode fazer até três venenos que tenham sua DT de resistência até 25.",
  },
  {
    name: "Religioso",
    skills: ["Religião", "Vontade"],
    skillsText: "Religião e Vontade",
    power: "Acalentar",
    description:
      "Você recebe +5 em testes de Religião para acalmar. Além disso, quando acalma uma pessoa, ela recebe um número de pontos de Sanidade igual a 1d6 + a sua Presença.",
  },
  {
    name: "Revoltado",
    skills: ["Furtividade", "Vontade"],
    skillsText: "Furtividade e Vontade",
    power: "Antes Só",
    description:
      "Você recebe +1 na Defesa, em testes de perícias e em seu limite de PE por turno se estiver sem nenhum aliado em alcance curto.",
  },
  {
    name: "Repórter Investigativo",
    skills: ["Atualidades", "Investigação"],
    skillsText: "Atualidades e Investigação",
    power: "Encontrar a Verdade",
    description:
      "Você pode usar Investigação no lugar de Diplomacia ao fazer testes para persuadir e mudar atitude e, quando faz um teste de Investigação, pode gastar 2 PE para receber +5 nesse teste.",
  },
  {
    name: "Servidor Público",
    skills: ["Intuição", "Vontade"],
    skillsText: "Intuição e Vontade",
    power: "Espírito Cívico",
    description:
      "Sempre que faz um teste para ajudar, você pode gastar 1 PE para aumentar o bônus concedido em +2.",
  },
  {
    name: "Selvagem",
    skills: ["Iniciativa", "Sobrevivência"],
    skillsText: "Iniciativa e Sobrevivência",
    power: "Instinto Aguçado",
    description:
      "Você recebe +1 em Agilidade, Força ou Vigor, podendo passar do limite inicial (mas nunca do máximo) e recebendo todos os benefícios por subir esse atributo. Porém, você tem o valor máximo igual à 1 em Intelecto no início do jogo. Você pode aprimorar seu Int ao decorrer do jogo, caso assim queira.",
  },
  {
    name: "Teórico da Conspiração",
    skills: ["Investigação", "Ocultismo"],
    skillsText: "Investigação e Ocultismo",
    power: "Eu Já Sabia",
    description:
      "Você não se abala com entidades ou anomalias. Afinal, sempre soube que isso tudo existia. Você recebe resistência a dano mental igual ao seu Intelecto. T.I. Programador, engenheiro de software ou simplesmente “o cara da T.I.”, você tem treinamento e experiência para lidar com sistemas informatizados. Seu talento (ou curiosidade exagerada) chamou a atenção da Ordem. Perícias treinadas: Investigação e Tecnologia. Motor de Busca: A critério do Mestre, sempre que tiver acesso a internet, você pode gastar 2 PE para substituir um teste de perícia qualquer por um teste de Tecnologia.",
  },
  {
    name: "T.I.",
    skills: ["Investigação", "Tecnologia"],
    skillsText: "Investigação e Tecnologia",
    power: "Motor de Busca",
    description:
      "A critério do Mestre, sempre que tiver acesso a internet, você pode gastar 2 PE para substituir um teste de perícia qualquer por um teste de Tecnologia.",
  },
  {
    name: "Trabalhador Rural",
    skills: ["Adestramento", "Sobrevivência"],
    skillsText: "Adestramento e Sobrevivência",
    power: "Desbravador",
    description:
      "Quando faz um teste de Adestramento ou Sobrevivência, você pode gastar 2 PE para receber +5 nesse teste. Além disso, você não sofre penalidade em deslocamento por terreno difícil.",
  },
  {
    name: "Trambiqueiro",
    skills: ["Crime", "Enganação"],
    skillsText: "Crime e Enganação",
    power: "Impostor",
    description:
      "Uma vez por cena, você pode gastar 2 PE para substituir um teste de perícia qualquer por um teste de Enganação.",
  },
  {
    name: "Universitário",
    skills: ["Atualidades", "Investigação"],
    skillsText: "Atualidades e Investigação",
    power: "Dedicação",
    description:
      "Você recebe +1 PE, e mais 1 PE adicional a cada NEX ímpar (15%, 25%...). Além disso, seu limite de PE por turno aumenta em 1 (em NEX 5% seu limite é 2, em NEX 10% é 3 e assim por diante; isso não afeta a DT de seus efeitos).",
  },
  {
    name: "Vítima",
    skills: ["Reflexos", "Vontade"],
    skillsText: "Reflexos e Vontade",
    power: "Cicatrizes Psicológicas",
    description: "Você recebe +1 de Sanidade para cada 5% de NEX.",
  },
];
export function originByName(name: string) {
  return origins.find((origin) => origin.name === name) ?? null;
}
