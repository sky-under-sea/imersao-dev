# Arena - Guia de Funcionamento e Implementação

Este é um guia para o projeto do jogo "Arena", um jogo de sobrevivência de arena com elementos de RPG, inspirado em "Vampire Survivors".

## Estrutura do Projeto

O projeto está organizado da seguinte forma para garantir que seja expansivo e fácil de manter:

```
Arena/
├── assets/         # Pasta para todos os recursos visuais e de áudio (sprites, sons, etc.)
├── js/             # Contém todo o código JavaScript do jogo
│   ├── components/ # Componentes específicos do jogo (ex: player.js, enemy.js, weapons.js)
│   └── game.js     # O arquivo principal que controla o loop do jogo e o estado geral
├── index.html      # A página da web que executa o jogo
├── Readme-Arena.md # Este guia
└── style.css       # Folha de estilos para a página
```

## Como Funciona

1.  **`index.html`**: É o ponto de entrada. Ele cria o elemento `<canvas>` onde o jogo é desenhado e carrega o `game.js`.
2.  **`style.css`**: Centraliza o canvas e define estilos básicos da página.
3.  **`game.js`**:
    *   **Inicialização**: Configura o canvas e o contexto de renderização 2D.
    *   **`gameState`**: Um objeto JavaScript que armazena todas as informações importantes do estado atual do jogo (posição do jogador, inimigos na tela, pontuação, etc.).
    *   **`update()`**: Esta função é chamada a cada frame e é responsável por toda a lógica do jogo:
        *   Movimento do jogador e dos inimigos.
        *   Detecção de colisão.
        *   Cálculo de dano.
        *   Geração de novos inimigos.
    *   **`draw()`**: Esta função também é chamada a cada frame, logo após `update()`, e é responsável por desenhar tudo na tela com base no `gameState`.
    *   **`gameLoop()`**: Uma função que chama `update()` e `draw()` repetidamente usando `requestAnimationFrame`, criando a animação e a interatividade do jogo.
    *   **Salvamento e Carregamento**: As funções `saveGame()` e `loadGame()` usam o `localStorage` do navegador para persistir o `gameState`, permitindo que o progresso do jogador seja mantido entre as sessões.

## Como Adicionar Sprites (Imagens)

Para substituir os quadrados por imagens:

1.  **Adicione a Imagem**: Coloque seu arquivo de imagem (por exemplo, `player.png`) na pasta `assets`.
2.  **Carregue a Imagem no Código**: Em `game.js`, você precisará carregar a imagem antes de poder usá-la.

    ```javascript
    // No início do seu game.js
    const playerSprite = new Image();
    playerSprite.src = 'assets/player.png';

    // Espere a imagem carregar antes de iniciar o jogo, se necessário
    playerSprite.onload = () => {
        // O código para iniciar o jogo pode vir aqui
        gameLoop();
    };
    ```

3.  **Desenhe a Imagem**: Na função `draw()`, substitua a chamada `ctx.fillRect()` por `ctx.drawImage()`.

    ```javascript
    // Dentro da função draw()
    const player = gameState.player;
    // Em vez de: ctx.fillRect(player.x, player.y, player.size, player.size);
    // Use:
    ctx.drawImage(playerSprite, player.x - player.size / 2, player.y - player.size / 2, player.size, player.size);
    ```

## Próximos Passos Sugeridos

*   **Movimento do Jogador**: Implementar a lógica para mover o jogador com o teclado (teclas WASD ou setas).
*   **Criação de Classes**: Definir as diferentes classes de personagens (Guerreiro, Mago, Arqueiro) com atributos distintos (vida, dano, velocidade).
*   **Sistema de Inimigos**: Criar um sistema para gerar inimigos que se movem em direção ao jogador.
*   **Sistema de Armas e Ataques**: Implementar os ataques automáticos característicos do gênero.

Este projeto está pronto para ser expandido. Sinta-se à vontade para criar novos arquivos `.js` na pasta `components` para organizar melhor seu código à medida que ele cresce (por exemplo, `player.js`, `enemies.js`).


# Reconstrução Técnica de Mecânicas de Sobrevivência "Arena": Arquitetura, Algoritmos e Implementação em HTML5


1. Sumário Executivo e Enquadramento Teórico

O gênero popularmente conhecido como "Bullet Heaven", "Reverse Bullet Hell" ou "Horde Survivor" representa uma inversão distinta e fascinante das mecânicas tradicionais de jogos de arcade. Diferentemente dos tradicionais shmups (shoot 'em ups), onde o jogador deve navegar por um campo denso de projéteis inimigos disparando com precisão cirúrgica, este subgênero posiciona o jogador como a fonte primária do "inferno de balas", projetando um poder de fogo esmagador para fora contra uma horda matematicamente densa e invasora de inimigos.1
Do ponto de vista da engenharia de software e design de jogos, estes títulos não são apenas jogos de ação, mas sim simulações complexas de gestão de entidades, particionamento espacial e curvas de progressão exponencial. A característica definidora do gênero é o "ciclo de dopamina" gerado pela destruição simultânea de centenas ou milhares de entidades, acoplado a um sistema de progressão de poder rápido e composto.1
Este relatório técnico fornece uma reconstrução exaustiva das mecânicas do gênero, adaptada para uma implementação de alto desempenho utilizando HTML5 Canvas e JavaScript puro ou com frameworks leves. O documento aproveita fluxos de trabalho de desenvolvimento modernos envolvendo Visual Studio Code (VSCode) e assistência de codificação por IA (Gemini Code Assist) para acelerar a estruturação de padrões arquiteturais complexos, como Sistemas de Entidade-Componente (ECS) e algoritmos de spatial hashing. O objetivo é oferecer um guia definitivo para a criação de uma experiência fluida, capaz de renderizar milhares de sprites no navegador sem degradação de performance.

1.1 A Dinâmica "Reversa" e a Carga Cognitiva

A filosofia central de design baseia-se na mudança fundamental da carga cognitiva do jogador. Em shooters tradicionais, a carga é dividida quase igualmente entre mira (destreza motora fina) e posicionamento (consciência espacial macro). Nos Bullet Heavens, a mira é amplamente automatizada (auto-fire). A carga cognitiva é, portanto, transferida quase inteiramente para o posicionamento (movimentação macro para evitar colisão e recolher recursos) e otimização de build (gestão de recursos e seleção de atualizações).4
Esta mudança permite uma densidade muito maior de informações visuais (inimigos) sem sobrecarregar as habilidades motoras do jogador, induzindo um "estado de fluxo" específico onde o jogador atua como um agente de caos controlado, "limpando" um campo de elementos hostis. A ausência de complexidade na entrada (input) permite um aumento na complexidade da saída (output) visual e sistêmica. O jogador deixa de ser um atirador de elite para se tornar um gestor de desastres ambulante.

1.2 Pilares Técnicos da Implementação Web

Para atingir a densidade de entidades necessária (frequentemente superando 1.000 sprites ativos simultaneamente) dentro de um ambiente de navegador — que historicamente possui limitações de acesso direto à memória e processamento single-threaded — a arquitetura deve priorizar a gestão de memória e a eficiência de renderização sobre a conveniência da Orientação a Objetos tradicional. Identificam-se quatro pilares técnicos essenciais para o sucesso deste projeto:
Design Orientado a Dados (DOD): Utilização de ECS para desacoplar a lógica dos dados, melhorando a localidade de cache e facilitando a composição de comportamentos complexos sem herança.
Particionamento Espacial: Redução da complexidade de detecção de colisão de $O(N^2)$ para próximo de $O(N)$ através de Spatial Hashing.
Object Pooling (Reciclagem de Objetos): Eliminação de picos de Garbage Collection (GC) através da reutilização agressiva de memória para entidades de vida curta (projéteis, texto de dano, partículas).
Otimização do Canvas API: Minimização de mudanças de estado de renderização e chamadas de desenho (draw calls) através de batching e atlasing.

2. Arquitetura Central: O Loop de Jogo e ECS

A fundação de um jogo de sobrevivência de alto desempenho em JavaScript reside em um game loop robusto e deterministicamente estável, juntamente com um sistema de gestão de entidades escalável que evite as armadilhas de performance comuns em linguagens de alto nível.

2.1 O Loop de Jogo Determinístico

O driver padrão para animações no navegador é o requestAnimationFrame, que sincroniza a execução com a taxa de atualização do monitor (geralmente 60Hz, mas crescentemente 120Hz ou 144Hz). No entanto, para uma simulação densa com milhares de verificações de colisão, uma abordagem ingênua baseada apenas no tempo delta variável (dt) é perigosa. Se a taxa de quadros cair, o dt aumenta, o que pode causar "tunelamento" físico (objetos rápidos atravessando paredes ou inimigos sem colidir) e instabilidade na simulação numérica.6
Por outro lado, um fixed timestep estrito pode levar a "espirais da morte", onde o tempo necessário para processar um quadro excede o tempo alocado, fazendo com que o jogo tente processar cada vez mais quadros para "alcançar" o tempo real, travando o navegador.7
A abordagem recomendada é um híbrido que separa a Etapa de Simulação da Etapa de Renderização, utilizando um padrão de acumulador de tempo:
Componente
Função
Comportamento
Acumulador
Armazena o tempo decorrido real.
Soma o dt do requestAnimationFrame a cada ciclo.
Update (Fixo)
Simulação lógica (física, IA).
Consome o acumulador em fatias fixas (ex: 16.67ms). Executa loops while se necessário.
Render (Variável)
Desenho no Canvas.
Executa uma vez por frame visual, usando o tempo restante no acumulador para interpolação.
Interpolação
Suavização visual.
Calcula um fator alpha (0.0 a 1.0) representando o progresso entre o estado anterior e o atual para desenho suave.

Ao implementar isso no VSCode com Gemini Code Assist, o foco deve ser solicitar a geração de um esqueleto que suporte "fixed timestep update with interpolation". Isso garante que a lógica do jogo (movimento dos inimigos, recarga de armas) ocorra em uma velocidade constante, independentemente se o jogador está em um monitor de 60Hz ou 240Hz, enquanto a renderização aproveita a fluidez disponível.8

2.2 Sistema de Entidade-Componente (ECS) em JavaScript

A Programação Orientada a Objetos (POO) tradicional falha neste gênero devido ao "problema do diamante" na herança múltipla e, mais crucialmente, devido ao custo de performance das cadeias de protótipos profundas em JavaScript quando se gerencia 5.000 inimigos. O ECS oferece uma alternativa baseada em composição e dados, alinhada com as otimizações modernas de Just-In-Time (JIT) compilers como o V8.10

2.2.1 Definições Estruturais

Entidade: Não é um objeto, mas um ID único (inteiro). Em implementações JS de alta performance, é frequentemente apenas um índice em um array.
Implementação: const entityId = 1045;
Componente: Contêineres de dados puros sem métodos. Devem ser estruturas simples ou Typed Arrays.
Implementação: class Position { constructor() { this.x = 0; this.y = 0; } } ou, para ultra-performance, Float32Array mapeados por ID.
Sistema: A lógica real. Funções que iteram sobre entidades que possuem um conjunto específico de componentes (a Assinatura).
Implementação: function MovementSystem(entities, dt) {... }

2.2.2 Estrutura de Arrays (SoA) vs. Array de Estruturas (AoS)

Embora objetos JS padrão sejam Array of Structures (AoS) por natureza (cada objeto tem seus dados juntos), implementações de ECS de altíssima performance (como aquelas necessárias para WebAssembly ou simulações massivas) utilizam Structure of Arrays (SoA). Isso significa ter um grande Float32Array para todas as posições X de todas as entidades, e outro para todas as posições Y.12
Isso melhora a localidade de cache da CPU, pois o processador pode pré-carregar blocos contíguos de dados de posição ao iterar sobre o movimento. No entanto, para um jogo "Bullet Heaven" rodando puramente em JS (onde o engine V8 já faz otimizações complexas de "Hidden Classes"), um ECS Híbrido usando Object Pools monomórficos é frequentemente o ponto ideal entre performance e manutenibilidade/depuração.14 O custo de desempacotar dados de Typed Arrays em JS pode às vezes negar os ganhos de cache se não for feito com cuidado extremo.

2.2.3 Bitmasking para Consultas Rápidas

Para consultar rapidamente quais entidades possuem quais componentes (ex: "Obter todas as entidades com Position e Renderable"), um sistema de bitmask é essencial. Cada tipo de componente recebe um bit único (1, 2, 4, 8...). A assinatura de uma entidade é o bitwise OR dos seus componentes. Os Sistemas verificam a validade via bitwise AND.16
Exemplo de Lógica de Bitmask:

JavaScript


const COMPONENT_POSITION = 1 << 0; // 1
const COMPONENT_RENDER   = 1 << 1; // 2
const COMPONENT_ENEMY    = 1 << 2; // 4

// Entidade tem Posição e Render? (1 | 2 = 3)
if ((entitySignature & SYSTEM_MASK) === SYSTEM_MASK) {
    // Processar entidade
}


Esta verificação é extremamente rápida (uma operação de CPU de baixo nível) e permite filtrar milhares de entidades por quadro sem impacto perceptível.
Insight: Em um "Reverse Bullet Hell", a distinção entre Jogador e Inimigo no nível da arquitetura é mínima. O Jogador é simplesmente uma Entidade com um componente InputReceiver, enquanto inimigos têm componentes AIBehavior. Essa uniformidade permite que armas (como um bumerangue) possam teoricamente atingir qualquer entidade que tenha um componente Health, facilitando a implementação de mecânicas de "fogo amigo", modos PVP ou inimigos que curam outros inimigos, sem reescrever a lógica de colisão.18

3. Otimização de Renderização: A Estratégia do Canvas

Renderizar milhares de sprites é o principal gargalo em jogos HTML5. A API do Canvas 2D (CanvasRenderingContext2D) é surpreendentemente rápida, mas o custo não está no desenho dos pixels, e sim na comunicação entre a CPU (JavaScript) e a GPU (Comandos de desenho). Mudanças de estado são caras.

3.1 Batching e Gestão de Estado

O comando ctx.drawImage() é a instrução básica. No entanto, alterar o "estado" do contexto — mudar ctx.fillStyle, ctx.globalAlpha, ctx.font ou ctx.transform — força o navegador a "quebrar o lote" de comandos enviados à GPU.19
Hierarquia de Otimização:
Sprite Atlases (Texture Atlas): Carregar todos os gráficos de inimigos, projéteis, itens e terreno em uma única imagem grande (Image element). Isso permite que o motor desenhe entidades completamente diferentes sem trocar a textura de origem (ctx.drawImage(atlas, srcX, srcY,...)). Trocar a textura de origem é uma das operações mais custosas.20
Draw Call Batching: Agrupar entidades por camada e textura no loop de renderização. Em vez de iterar entidade por entidade e desenhar o que ela precisa, o RenderSystem deve iterar por "Camadas". Primeiro desenha todo o "Chão", depois todas as "Sombras", depois todos os "Inimigos", depois todos os "Projéteis". Isso minimiza as trocas de estado de transparência e mistura (blending).21
Coordenadas Inteiras: Forçar coordenadas para números inteiros (Math.floor(x) ou bitwise x | 0) antes de renderizar. A renderização de sub-pixels (ex: desenhar na posição 10.5) força o navegador a realizar cálculos de anti-aliasing para misturar os pixels do sprite com o fundo, o que consome ciclos de CPU/GPU e resulta em uma imagem borrada. Em pixel art, isso é duplamente indesejável.20

3.2 Offscreen Canvas e Prerenderização

Para objetos compostos complexos (por exemplo, um inimigo "Boss" composto por múltiplos sprites articulados, uma barra de vida e um efeito de brilho) que não mudam sua estrutura interna a cada quadro, a Prerenderização é vital.
A técnica envolve criar um elemento <canvas> em memória (não anexado ao DOM). O objeto composto é desenhado uma única vez neste canvas. Durante o loop principal de renderização, esse canvas offscreen é desenhado como uma única imagem. Isso reduz $N$ chamadas de desenho por entidade para apenas 1. Isso é crucial para elementos de UI estáticos ou fundos de cenário repetitivos.20

3.3 Culling Espacial (Frustum Culling)

Jogos "Bullet Heaven" frequentemente apresentam mapas infinitos ou muito grandes. É computacionalmente dispendioso pedir ao Canvas para desenhar algo que não está na tela. Embora o Canvas tenha algum culling interno, a sobrecarga da chamada de função JS ainda existe. Uma verificação simples de retângulo deve ocorrer antes de qualquer comando de desenho:
$$ \text{Draw} \iff (x + w > \text{Camera}_x) \land (x < \text{Camera}_x + \text{View}_w) \land (y + h > \text{Camera}_y) \land (y < \text{Camera}_y + \text{View}_h) $$
Entidades fora destes limites são ignoradas completamente pelo RenderSystem, economizando ciclos preciosos.23

4. Detecção de Colisão e Particionamento Espacial

Em um cenário típico de meio de jogo, com 500 inimigos e 100 projéteis ativos, uma verificação ingênua de colisão ("todos contra todos") resulta em $500 \times 100 = 50.000$ verificações por quadro. A 60 FPS, isso é 3 milhões de verificações por segundo. Esse algoritmo de complexidade $O(N^2)$ é a causa mais comum de queda de quadros em projetos amadores.

4.1 Spatial Hashing vs. Quadtrees

Existem duas estruturas de dados principais para resolver isso: Quadtrees e Spatial Hashing.
Quadtrees: Estruturas de árvore recursivas que subdividem o espaço em quatro quadrantes conforme a densidade aumenta. São excelentes para dados esparsos ou estáticos. No entanto, em um jogo onde tudo se move a cada quadro, o custo de reconstruir ou reequilibrar a árvore é proibitivo.24
Spatial Hashing: Uma abordagem baseada em grade onde o mundo é dividido em células (baldes). Entidades são mapeadas para células com base em sua posição. A colisão só é verificada entre entidades na mesma célula ou células adjacentes.26
Recomendação para o Gênero: Spatial Hashing é superior para jogos de sobrevivência de horda. A alta densidade e uniformidade de distribuição dos inimigos tornam o overhead da Quadtree desnecessário. Um Spatial Hash com tamanho de célula igual ou ligeiramente maior que o diâmetro da maior entidade permite inserção e consulta em tempo quase constante $O(1)$.27
Lógica de Implementação no JavaScript:
Grid Setup: Ao invés de um Array 2D (que pode ser esparso e desperdiçar memória), use um Map onde a chave é um hash da coordenada da célula (ex: key = cellX + cellY * width). Ou, para mapas infinitos, uma string `${cellX},${cellY}`.
Inserção (Todo Quadro): Limpe o grid. Itere todas as entidades colidíveis. Calcule cellX = floor(x / cellSize). Adicione o ID da entidade ao array correspondente no Map: grid.get(key).push(id).
Consulta: Para um projétil em (x, y), identifique seu cellX, cellY. Consulte essa célula e as 8 células vizinhas. Realize verificações precisas apenas contra as entidades retornadas nessas listas.29

4.2 Otimização Círculo-Círculo

Dado que a maioria das entidades neste gênero são aproximadamente circulares (morcegos, caveiras, orbes mágicos), a colisão de Círculo é computacionalmente mais barata e mais justa visualmente do que Axis-Aligned Bounding Boxes (AABB).
A otimização crítica aqui é evitar a raiz quadrada (Math.sqrt), que é uma operação lenta. Comparando-se a distância ao quadrado com a soma dos raios ao quadrado:

$$\text{Colisão} \iff (x_2 - x_1)^2 + (y_2 - y_1)^2 < (r_1 + r_2)^2$$
Isso mantém a precisão matemática perfeita enquanto elimina a operação custosa.29

5. Algoritmos de Armas e Lógica de Mira

A satisfação visceral no gênero advém da diversidade e automação do arsenal. Cada arquétipo de arma depende de padrões algorítmicos específicos que devem ser implementados de forma eficiente.

5.1 Nearest Neighbor (O Arquétipo "Varinha Mágica")

A arma inicial padrão geralmente dispara no inimigo mais próximo. O algoritmo ingênuo varre toda a lista de entidades para encontrar a distância mínima ($O(N)$).
Otimização: Não usar Math.sqrt durante a varredura. Comparar distâncias quadradas. Combinar isso com o Spatial Hash: primeiro, varrer apenas as células adjacentes ao jogador. Se nenhum inimigo for encontrado, expandir o raio de busca (anéis de células). Isso frequentemente reduz a busca de 500 entidades para apenas 10 ou 20.30

5.2 Projéteis Orbitais (O Arquétipo "Alho/Livro")

Estas armas criam uma zona defensiva ("Kill Zone"). A lógica utiliza coordenadas polares convertidas para cartesianas a cada quadro.

$$x = \text{Player}_x + \cos(\theta + t \cdot \text{speed}) \cdot \text{radius}$$

$$y = \text{Player}_y + \sin(\theta + t \cdot \text{speed}) \cdot \text{radius}$$
O ângulo $\theta$ é incrementado baseada no tempo delta. Para otimização extrema (embora FPU modernas lidem bem com trigonometria), tabelas de busca pré-calculadas (LUTs) para Seno e Cosseno podem ser usadas, mas geralmente a sobrecarga de memória não compensa em JS moderno. O desafio aqui é garantir que a posição do projétil seja atualizada após o movimento do jogador no mesmo quadro, para evitar que os orbitais "arrastem" visualmente.32

5.3 Chain Lightning (Busca Recursiva)

Armas que atingem um alvo e "saltam" para outro requerem um algoritmo de busca recursiva ou iterativa com memória.
Algoritmo:
Identificar alvo inicial $T_1$ (ex: o mais próximo). Aplicar dano.
Criar uma lista/Set de "Entidades Atingidas" para evitar ricochetear para o mesmo alvo ou voltar para o anterior. Adicionar $T_1$.
Buscar o vizinho mais próximo de $T_1$ que não esteja no Set "Entidades Atingidas".
Se encontrado ($T_2$), criar segmento visual $T_1 \to T_2$.
Recurso ou iteração com $T_2$ como nova origem.
Terminar quando MaxBounces for atingido ou nenhum alvo válido estiver no alcance de salto.34

5.4 Perfuração e Colisão de Lista (Hit Lists)

Armas que atravessam inimigos (Piercing) introduzem um problema lógico: um projétil que atravessa um inimigo permanece em colisão com ele por vários quadros consecutivos. Sem tratamento, o projétil aplicaria dano a cada quadro (60 vezes por segundo), obliterando qualquer inimigo instantaneamente.
Mecânica de "Hit List" (Conjunto de Atingidos):
Cada instância de projétil deve manter um Set de IDs de inimigos que já atingiu.
Ao detectar colisão com Inimigo $E$, verificar if (projectile.hitList.has(E.id)) return;.
Se não, aplicar dano, adicionar $E.id$ ao Set e decrementar pierceCount.
Se pierceCount <= 0, destruir o projétil.
Opcional: Para armas que podem atingir o mesmo inimigo novamente após um tempo (como um bumerangue), o hitList pode armazenar um timestamp ao invés de apenas um booleano, permitindo limpar a entrada após X segundos.36

6. Lógica de Horda e Algoritmos de Spawning

A "pressão" definidora do jogo vem de como, onde e quando os inimigos entram na arena.

6.1 O Padrão "Encircling" (Cerco)

Diferente de jogos de plataforma onde inimigos pré-existem no nível, Bullet Heavens geram inimigos dinamicamente relativos ao jogador. Se o jogador se move infinitamente para a direita, o jogo deve gerar terreno e inimigos infinitamente.
Algoritmo de Spawn:
Determinar o retângulo da viewport da câmera.
Definir uma "Margem de Spawn" (ex: 100 pixels) fora da viewport.
Selecionar aleatoriamente um ponto ao longo deste perímetro estendido.
Insight de Design: Para evitar kiting trivial (o jogador fugindo indefinidamente em linha reta), o jogo deve analisar o vetor de velocidade do jogador. O algoritmo deve polarizar os spawns para ocorrerem à frente da direção de movimento do jogador. Se o jogador move-se para a Direita, 70% dos spawns devem ocorrer na borda Direita da tela, forçando o confronto.38

6.2 Inteligência de Enxame (Boids Simplificados)

Para evitar que 50 inimigos ocupem o mesmo pixel (o que parece um erro visual e faz ataques de área parecerem fracos), aplica-se uma força de separação simplificada.
Lógica de Separação (Soft Collision):
Se um inimigo está muito próximo de outro, adiciona-se um pequeno vetor apontando para longe desse vizinho à sua velocidade.


$$\vec{v}_{sep} = \text{normalize}(\vec{pos}_{self} - \vec{pos}_{neighbor}) \times \text{Force}$$

Diferente da colisão física rígida (que para o movimento), a "colisão suave" apenas empurra. Isso cria um movimento fluido, quase líquido, onde a horda flui ao redor de obstáculos e do jogador, aumentando a sensação orgânica da ameaça.39

6.3 Gestão de Ondas (Data-Driven)

O ritmo do jogo é ditado por um Gerenciador de Ondas. Ondas não devem ser hard-coded no script, mas sim definidas em estruturas de dados (JSON) carregadas em tempo de execução. Isso permite ajuste fino de balanceamento sem recompilação ou reinicialização complexa.
Exemplo de Estrutura de Dados:

JSON


{
  "wave_id": 5,
  "start_time": 300,
  "duration": 60,
  "spawns": [
    { "enemy_id": "skeleton_warrior", "interval": 0.5, "pattern": "edge_random" },
    { "enemy_id": "bat_swarm", "interval": 15.0, "pattern": "circle_burst", "count": 20 }
  ]
}


O sistema WaveManager monitora o elapsedTime. Quando o tempo cruza um limiar, ele transita para o próximo índice de onda, alterando as taxas de spawn ou introduzindo novos arquétipos.38

7. Sistemas de Progressão: O Gancho Matemático

A retenção do jogador é garantida pela interseção de duas curvas de progressão: a "In-Run" (Sessão) e a "Meta" (Permanente).

7.1 Curvas de Experiência (XP)

A quantidade de XP necessária para subir de nível segue tipicamente uma curva polinomial ou exponencial. O objetivo é garantir níveis rápidos nos primeiros 5 minutos (gratificação instantânea) e um espaçamento maior no final do jogo (aumento de tensão).
Fórmulas Comuns:
Exponencial: $\text{XP}_{\text{next}} = \text{Base} \times (\text{Fator})^{\text{Nível}}$ (ex: Fator 1.15). Tende a escalar rápido demais.
Polinomial (Recomendada):
$$ \text{XP}_{\text{next}} = \text{Base} + (\text{Nível} \times \text{Constante}_A) + (\text{Nível}^2 \times \text{Constante}_B) $$
Esta curva é mais controlável e menos punitiva em níveis altos, permitindo que o jogador complete sua "build".41

7.2 RNG e Tabelas de Loot Ponderadas

Quando o jogador sobe de nível, são apresentadas 3 ou 4 escolhas. Estas não são puramente aleatórias; utilizam Seleção Aleatória Ponderada.
Comum: Peso 100
Raro: Peso 20
Lendário: Peso 1
Algoritmo: Somar todos os pesos ($W_{\text{total}}$). Escolher um número aleatório $R$ entre $0$ e $W_{\text{total}}$. Iterar pelos itens, subtraindo seu peso de $R$. Quando $R \le 0$, aquele item é selecionado.
Insight de Sinergia: Sistemas de loot inteligentes empregam "Tagging". Se um jogador seleciona uma arma de "Fogo", os pesos para atualizações passivas de "Dano de Fogo" ou "Área de Efeito" devem ser dinamicamente aumentados. Isso ajuda o jogador a completar sinergias intencionais, evitando a frustração de uma build quebrada por má sorte (RNG screw).43

7.3 Meta-Progressão (Persistência)

Dados de meta-progressão (ouro acumulado, desbloqueios de personagens) são melhor armazenados como um objeto JSON serializado no localStorage do navegador.
Estrutura Típica:

JSON


{
  "currency": 5000,
  "upgrades": {
    "might": 5, // Aumenta dano base em 50%
    "armor": 2, // Reduz dano recebido em 2
    "greed": 0
  },
  "unlocks": ["char_mage", "weapon_axe"]
}


O loop de jogo aplica estes modificadores na inicialização da partida (fase de bootstrap). Ex: Player.damage = BaseDamage * (1 + Meta.upgrades.might * 0.1).44

8. Feedback Visual e "Juice" (Game Feel)

Competência técnica sem feedback visual resulta em uma experiência "plana". Em "Bullet Heavens", o feedback deve ser exuberante, mas extremamente performático para não comprometer a taxa de quadros.

8.1 Texto de Dano Flutuante (A Necessidade do Pooling)

Exibir um número de dano para cada acerto pode resultar em centenas de elementos de texto gerados por segundo. Criar um novo elemento DOM ou Objeto Canvas para cada um é desastroso para a memória.
Implementação com Object Pooling:
Inicializar um pool de 200 objetos DamageText (ocultos) no carregamento.
Ao ocorrer dano, "alugar" um objeto do pool (pool.get()).
Configurar x, y, value, alpha = 1, scale = 1.
No Update: y -= speed, alpha -= decay, scale pulsa com curva de seno.
Se alpha <= 0, devolver o objeto ao pool (pool.release(obj)).
Isso garante alocação zero de memória durante o calor do combate, eliminando pausas de GC.46

8.2 Algoritmos de "Screen Shake" (Tremor de Tela)

O tremor de tela adiciona peso aos impactos. Não deve ser aleatório puro, pois isso causa fadiga visual e desconexão.
Shake Baseado em Trauma:
Em vez de definir o "Shake" diretamente, define-se o "Trauma" (0 a 1). O Trauma decai linearmente ao longo do tempo (ex: -0.5 por segundo). O Shake real aplicado à câmera é o quadrado do trauma.


$$\text{ShakeOffset} = \text{Trauma}^2 \times \text{MaxOffset} \times \text{RandomDirection}()$$

Isso cria uma resposta não-linear: grandes impactos geram tremores violentos, mas pequenos toques geram apenas vibrações sutis. A decadência quadrática garante que o tremor pareça "assentar" naturalmente.48

9. Estratégia de Implementação: VSCode e Gemini Code Assist

O desenvolvimento moderno em JS se beneficia enormemente de ferramentas assistidas por IA. Para aproveitar o Gemini Code Assist no VSCode, é necessário entender a estrutura do código para criar prompts eficazes.

9.1 Geração de Boilerplate (Esqueletos)

Comece solicitando ao Gemini a geração do esqueleto ECS. A IA entende padrões de design melhor do que lógica de jogo específica.
Prompt Sugerido: "Create a JavaScript class structure for a Data-Oriented Entity Component System. Include a ComponentManager using Maps for storage, a SystemManager, and an EntityManager that handles ID recycling and bitmask signatures. Use JSDoc for typing."

9.2 Implementação de Algoritmos Específicos

Ao implementar comportamentos, forneça o contexto matemático.
Prompt Sugerido: "Write a function for a 2D spatial hash grid optimization. It should include methods for 'insert(entity)' and 'query(rect)'. Optimize for a grid cell size of 100 pixels. The query method should check the 8 surrounding neighbors. Avoid garbage collection by reusing return arrays where possible."

9.3 Refatoração para Performance

Use as ferramentas de perfil (profiler) do Chrome/VSCode para identificar gargalos (geralmente renderização ou GC), e então use o Gemini para refatorar funções específicas.
Prompt Sugerido: "Refactor this projectile update loop to use object pooling instead of 'new Projectile()'. Create a 'ProjectilePool' class with 'get()' and 'release()' methods that resets the object state."

10. Conclusão

A reconstrução técnica de um jogo estilo "Bullet Heaven" revela um paradoxo interessante: a aparente simplicidade da jogabilidade esconde uma complexidade significativa de engenharia. O gênero atua como um teste de estresse para os subsistemas de renderização e memória do navegador. O sucesso não depende de gráficos avançados, mas de uma adesão disciplinada ao Design Orientado a Dados (ECS), gestão rigorosa de memória (Object Pooling) e eficiência algorítmica ($O(N)$ Spatial Partitioning).
Ao tratar o jogo não como uma coleção de objetos interativos, mas como fluxos de dados massivos — posições, velocidades e estados de colisão — os desenvolvedores podem alcançar a estética de "enxame" que define o gênero. O código resultante é altamente modular, permitindo a iteração rápida de armas e tipos de inimigos que mantém o metajogo fresco. A utilização de ferramentas como VSCode e Gemini Code Assist acelera este processo, permitindo que o desenvolvedor foque na arquitetura e no "game feel" enquanto a IA lida com o boilerplate da infraestrutura.

11. Checklist do Roadmap de Desenvolvimento

A tabela a seguir apresenta um plano sequencial para implementação, focado em resolver os riscos técnicos mais altos primeiro.

Fase
Tarefa Principal
Foco Técnico
Ref. Fonte
1
Núcleo do Motor
Configurar Game Loop (Separação Update/Draw), Tratamento de Input.
6
2
Renderizador
Setup do Canvas, carregamento de Atlas de Sprites, batching básico.
20
3
Esqueleto ECS
Sistema de IDs de Entidade, Arrays de Componentes, Loop de Sistemas.
11
4
Movimento e Física
Implementação de Spatial Hash, movimento básico Inimigo/Jogador.
26
5
Combate I
Mira (Nearest Neighbor), Pooling de Projéteis, Colisão Círculo-Círculo.
30
6
Lógica da Horda
Gerenciador de Ondas (JSON), Algoritmos de Spawn em Borda.
38
7
Progressão
Coleta de Gemas XP (lógica de ímã), UI de Level Up, pesos RNG.
41
8
Polimento ("Juice")
Screen Shake, Números de Dano (Pool), efeitos de Flash/Partículas.
48


Análise Profunda: Mecânicas Avançadas, Progresso e Teoria

As seções a seguir detalham a implementação granular de mecânicas específicas mencionadas no resumo, focando na lógica de segunda e terceira ordem.

12. Mecânica Detalhada: A Lógica do "Ímã" e Coleta (Pickups)

Uma mecânica sutil, mas crucial para o ritmo, é a coleta de Gemas de Experiência (XP). No início do jogo, o jogador deve andar sobre elas. No final do jogo, com a tela cheia de perigos, isso se torna impossível. A solução é o atributo "Magnetismo".

12.1 O Atributo de Ímã

O "Magnet" é, tecnicamente, um colisor circular (sensor) centrado no jogador, muito maior que o colisor de dano.
Coleta Passiva: A cada quadro, o PickupSystem consulta o Spatial Hash para encontrar entidades do tipo "Gema" dentro do raio Player.magnetRadius.
Mudança de Estado: Se uma Gema está no raio, seu estado muda de IDLE para MAGNETIZED.
Lógica de Movimento: Gemas MAGNETIZED ignoram a física de colisão normal e movem-se diretamente em direção ao vetor do jogador.
Insight de Implementação: Use uma interpolação de aceleração, não velocidade constante. Gemas devem acelerar com o tempo ($t^2$) para que inevitavelmente alcancem o jogador, mesmo que ele esteja fugindo em alta velocidade ("dash").
$$ \vec{V}{gem} = \text{Normalize}(\vec{P}{player} - \vec{P}{gem}) \times (\text{BaseSpeed} + \text{Time}{\text{magnetized}} \times \text{Accel}) $$

12.2 O Evento "Vacuum"

Um pico de dopamina comum é o power-up "Vacuum" que coleta todas as gemas pendentes no mapa.
Implementação: Isso não requer verificação de física. O sistema simplesmente itera sobre o GemPool (lista de todas as gemas ativas) e define o estado de todas para MAGNETIZED instantaneamente. Isso cria uma convergência visual massiva de sprites em direção ao jogador, fornecendo um feedback visual intenso de recompensa.1

13. Mecânica Detalhada: IA Inimiga e "Colisão Suave"

Inimigos neste gênero raramente usam pathfinding complexo como A* (A-Star), pois o mapa é geralmente um plano aberto e o custo de CPU seria proibitivo para 1000 unidades.

13.1 A Perseguição Simples

O comportamento básico é vetorial:
$$ \text{Velocity} = \text{Normalize}(\text{Player}{\text{pos}} - \text{Enemy}{\text{pos}}) \times \text{MoveSpeed} $$
Isso causa um problema visual: inimigos se empilham perfeitamente uns sobre os outros, criando um único sprite denso que esconde o número real de ameaças e faz ataques de área parecerem ineficazes.

13.2 Colisão Suave (Separação)

Para resolver o empilhamento sem o custo de física de corpo rígido completa, aplicamos um vetor de "repulsão".
Verificar inimigos próximos (usando Spatial Hash).
Se Distância < (Raio_A + Raio_B), calcular vetor de empurrão:

$$\text{Push} = \text{Normalize}(\text{Enemy}_{\text{pos}} - \text{Neighbor}_{\text{pos}})$$
Adicionar este empurrão à velocidade atual. Crucialmente, não parar o inimigo. Apenas desviá-lo. O resultado é que o inimigo ainda se move em direção ao jogador, mas desliza ao redor de seus companheiros, criando um efeito de "fluido viscoso".39

14. Teoria: A "Build" e Sinergia

A longevidade do jogo depende da "Teoria da Build". O jogador deve sentir-se inteligente por "quebrar" a matemática do jogo através de combinações de itens.

14.1 Categorização de Atualizações

As atualizações devem ser categorizadas (tags) na estrutura JSON:
Arma: Adiciona uma nova fonte de dano (ex: "Varinha").
Passiva: Aumento estatístico (ex: "Redução de Cooldown", "Área", "Velocidade").
Evolução: Uma combinação específica de Arma Nível Máximo + Passiva Específica = Super Arma.

14.2 O Algoritmo de Evolução

O UpgradeSystem verifica condições específicas ao abrir um baú de tesouro (que geralmente contém evoluções, diferentemente do level up normal):
A Arma A está no Nível 8? (Sim)
O Jogador possui a Passiva B? (Sim)
A evolução está disponível no pool? (Sim)
Forçar a Evolução a aparecer na seleção.
Este mecanismo de descoberta impulsiona a cultura de "Wiki" e comunidade do jogo, onde jogadores compartilham "receitas", estendendo o engajamento social muito além do tempo de jogo.1

15. Mergulho Profundo em Otimização: Garbage Collection (GC)

Em JavaScript, criar objetos ({}) ou vetores (new Vector2()) dentro do loop Update é o inimigo número um da performance estável.

15.1 A Pausa do GC

Quando a memória heap se enche com objetos temporários descartados, o navegador pausa a execução do script para limpá-los (Garbage Collection). Em um jogo de ação frenética, isso se manifesta como um "engasgo" ou congelamento de 100-200ms a cada poucos segundos, o que é fatal para a experiência do jogador ("game feel").

15.2 Padrões de Alocação Zero

Para evitar isso, adote padrões estritos:
Variáveis Reutilizáveis: Defina vetores temporários fora do loop ou como membros estáticos da classe.
JavaScript
// RUIM (Gera lixo a cada frame)
function update() {
   let dist = new Vector(x, y);
   //...
}

// BOM (Reutiliza memória)
const tempVec = new Vector(0, 0); // Alocado uma vez
function update() {
   tempVec.set(x, y); // Apenas altera valores primitivos
   //...
}


Limpeza de Arrays: Em vez de array = (que descarta o array antigo e aloca um novo), use array.length = 0. Isso mantém o bloco de memória alocado disponível para ser preenchido novamente no próximo quadro.15
Ao aderir a esses detalhes de implementação rigorosos, o jogo HTML5 resultante pode mimetizar a "caos suave" de aplicações nativas de primeira linha, proporcionando uma experiência indistinguível de jogos desenvolvidos em engines compiladas.
