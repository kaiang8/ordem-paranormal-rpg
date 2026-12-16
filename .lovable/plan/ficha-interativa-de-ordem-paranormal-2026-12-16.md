# Ficha interativa de Ordem Paranormal

## Objetivo
Criar um site em português para você e seus amigos manterem personagens e jogarem, inspirado na organização da imagem do C.R.I.S., mas com identidade própria. Cada pessoa cria e edita suas fichas, podendo usá-las sozinha ou vinculá-las a uma campanha.

O projeto está no ponto de partida: a página inicial ainda é a tela provisória do modelo. A implementação será feita após a aprovação deste plano.

## 1. Ficha como experiência principal
- Abrir o site na lista de personagens, sem página de divulgação; permitir criar, abrir e editar fichas.
- Identificação com nome, retrato opcional, jogador, origem, classe, trilha e NEX.
- Atributos de Agilidade, Força, Intelecto, Presença e Vigor, com valores editáveis.
- Vida, sanidade e pontos de esforço: valores atuais e máximos, ajuste rápido e edição direta. Defesa, deslocamento e demais valores ficam editáveis.
- Perícias com atributo associado, treinamento, bônus e comando de rolagem.
- Abas de combate, poderes/habilidades, rituais, inventário e descrição/anotações.
- Salvar alterações automaticamente, mostrando quando foram salvas e avisando caso uma alteração falhe.

## 2. Conteúdo próprio sem travas
Vocês usam elementos do livro básico e acrescentam ou modificam rituais, poderes e equipamentos. A primeira versão dará liberdade de edição, sem exigir um catálogo completo nem impor cálculos não confirmados.

- Criar, editar e remover ataques, equipamentos, poderes e rituais de cada personagem.
- Ataques com nome, teste, dano, crítico e informações adicionais editáveis.
- Rituais com informações, custo e expressões de dados editáveis; poderes com descrição e efeitos.
- Inventário com quantidade, peso/espaços e observações editáveis.
- Validar expressões de dados e explicar entradas inválidas sem perder o conteúdo digitado.
- Não copiar integralmente textos, imagens, marcas ou catálogos do C.R.I.S. ou dos livros. O conteúdo personalizado será inserido pelos próprios jogadores.

## 3. Rolagens individuais e em campanha
- Rolar testes de atributos, perícias, ataques e danos, além de expressões livres de dados.
- Mostrar dados individuais, bônus, total, personagem, origem da rolagem e horário.
- Validar a regra básica dos testes de Ordem Paranormal antes de automatizá-la, incluindo atributo zero e modificadores; manter ajustes manuais explícitos.
- Ao rolar em uma campanha, escolher entre **Todos da campanha** e **Só eu e o mestre**. Usar a opção privada como padrão inicial e mostrar a audiência antes de rolar.
- O mestre da campanha sempre vê suas rolagens, independentemente da escolha. Outros jogadores só veem rolagens compartilhadas com todos.
- Fora de campanha, as rolagens ficam apenas com o dono da ficha; não existe mestre associado.
- Registrar o resultado no servidor, impedir alteração pelo jogador e guardar a audiência de cada rolagem.

## 4. Contas e campanhas opcionais
- Conta individual com entrada por e-mail e senha e recuperação de acesso.
- Apenas o dono pode editar ou excluir sua ficha. Vincular a uma campanha permite ao mestre consultar a ficha, mas não editá-la.
- Criar campanha, convidar amigos e vincular personagens próprios; não exigir campanha para usar uma ficha.
- Quem cria a campanha é seu mestre; a mesma pessoa pode ser jogador em outra campanha.
- Painel do mestre com personagens vinculados, recursos atuais e histórico de todas as rolagens da campanha.
- Atualização do histórico e dos recursos compartilhados sem precisar recarregar a página.
- Não tornar fichas ou rolagens públicas na internet; jogadores não recebem acesso automático às fichas uns dos outros.

## 5. Preservar os personagens atuais
- Antes de prometer importação, conferir um arquivo de exportação real do C.R.I.S. fornecido por você e mapear os campos disponíveis.
- Se houver formato compatível, oferecer importação com prévia, indicação de campos não reconhecidos e confirmação antes de criar a ficha, sem sobrescrever personagens existentes.
- Se não houver exportação acessível, oferecer criação e edição manual organizadas para copiar os dados. A captura enviada serve como referência visual, não como fonte suficiente para recuperar a ficha inteira.
- Não acessar contas do C.R.I.S. nem coletar dados automaticamente sem autorização.
- Incluir exportação e reimportação das próprias fichas em um formato documentado, para vocês manterem uma cópia independente do site.

## Direção visual
- Interface escura de alto contraste, com superfícies grafite, texto claro e acentos distintos nos recursos e ações.
- Referência da imagem: identificação no topo, atributos e recursos à esquerda, perícias e conteúdo por abas nas áreas seguintes. Não reproduzir a página como uma imagem.
- Visual paranormal sóbrio, com símbolos originais discretos, retrato do personagem em destaque e tipografia legível.
- No computador, ficha densa e organizada; no celular, conteúdo em sequência, abas acessíveis e controles fáceis de tocar, sem cortes ou sobreposições.

## Ordem de implementação
1. **Ficha utilizável:** contas, lista de personagens, edição completa, conteúdo personalizado e salvamento.
2. **Jogo em grupo:** campanhas opcionais, convites, painel do mestre, dados e visibilidade protegida.
3. **Preservação:** exportação própria e importação própria; importação do C.R.I.S. condicionada à análise do arquivo disponível.
4. **Verificação:** testes das regras, permissões e fluxos reais no computador e celular.

A primeira entrega completa deve permitir criar um personagem, inserir um ritual ou ataque próprio, ajustar recursos, entrar em uma campanha e fazer uma rolagem privada que o mestre consegue ver.

## Detalhes técnicos
- Manter TanStack Start e criar páginas próprias para personagens, ficha, campanhas, campanha e acesso, com títulos e descrições específicos.
- Ativar Lovable Cloud durante a implementação para contas, dados persistentes, retratos privados e atualização em tempo real. Nenhuma ativação será feita nesta etapa de planejamento.
- Separar dados de personagens, itens personalizados, campanhas, participantes/funcões, convites e rolagens. Funções de mestre/jogador ficam associadas à campanha, não ao perfil.
- Aplicar permissões no servidor e nas políticas de acesso aos dados; ocultar elementos da tela não basta. Dados em tempo real devem respeitar as mesmas permissões.
- Calcular dados no servidor com um mecanismo de expressões validado, sem executar código escrito pelo usuário.
- Usar os componentes e tokens visuais do projeto; separar ficha, editor de itens e rolagens em partes pequenas.
- Testar valores de recursos, expressões, resultados e permissões. Em uma campanha com mestre e dois jogadores, confirmar que uma rolagem privada é visível ao autor e ao mestre, mas não ao outro jogador; uma compartilhada é visível aos três. Confirmar que ninguém edita a ficha alheia.
- Verificar criação, edição, salvamento após reabrir a ficha, convite, rolagem e exportação/reimportação com dados reais de teste.

## Fora da primeira versão
Mapa virtual, tokens de batalha, áudio/vídeo, bestiário completo, catálogo integral dos livros e automações complexas de combate. O nome definitivo do site pode ser escolhido depois, sem bloquear a ficha.

## Dependência para importação do C.R.I.S.
Será necessário um exemplo real do arquivo exportado. Sem ele, a preservação será atendida pela cópia manual e pela exportação do novo site, sem promessa de importação automática.
