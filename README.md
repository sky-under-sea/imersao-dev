🎮 Portal One - Hub de Jogos & Notícias

📋 Sobre o Projeto

O Portal One é uma aplicação web moderna e responsiva focada em agrupar notícias do universo gamer, uma biblioteca de informações sobre jogos e uma área de entretenimento interativo.

A interface é inspirada na estética futurista e limpa do jogo Overwatch, utilizando formas geométricas, cores vibrantes sobre fundos escuros e uma navegação fluida.

🛠 Tech Stack

HTML5: Estrutura semântica.

CSS3: Estilização avançada (Flexbox/Grid), variáveis CSS, responsividade.

JavaScript (ES6+): Lógica de renderização, fetch de dados e interatividade.

JSON: Base de dados local para a lista de jogos.

API Externa: Integração via rss2json para notícias em tempo real.

🎨 Identidade Visual (Estilo Overwatch)

O design deve evocar tecnologia e dinamismo.

Fontes: Quicksand (Corpo) e uma fonte Sans-Serif Bold ou Italic para títulos (ex: Big Noodle Titling se possível, ou Impact/Oswald como fallback).

Paleta de Cores Sugerida:

Fundo Principal: #282c34 (Cinza Gunmetal Escuro)

Painéis/Cards: #3a3f4b com opacidade ou blur.

Acento Primário (Ação): #f99e1a (Laranja Overwatch)

Acento Secundário (Info): #40c4ff (Azul Neon)

Texto: #ffffff (Branco) e #dcdcdc (Cinza claro).

Formas: Uso de skew (inclinação) leve em botões e cabeçalhos para dar sensação de movimento.

🏗 Arquitetura do Layout

O site deve abandonar a coluna única e adotar um Grid Layout:

Header (Topo): Logo "Portal One", Barra de Busca estilizada.

Sidebar (Esquerda): Menu de navegação estilo painel de controle.

Botões: Notícias, Lista de Jogos, Jogo do Portal, Configurações.

Main Content (Centro/Direita): Área dinâmica que muda conforme a seleção na Sidebar.

Painel 1: Feed de Notícias: Cards gerados via API com manchetes reais (Fonte: IGN Brasil ou Voxel).

Painel 2: Biblioteca: O Grid de cards atual (vindo do data.json).

Painel 3: Arena: Área reservada (<canvas> ou div) para o mini-game.

🚀 Guia de Desenvolvimento (Passo a Passo para o VS Code)

Siga esta ordem ao pedir alterações para o Gemini Code Assist:

Fase 1: Estruturação (HTML)

[ ] Alterar o index.html para criar um container principal que englobe a sidebar e o content-area.

[ ] Criar as seções ocultas (display: none) para "Notícias" e "Mini-game", deixando a "Lista de Jogos" visível por padrão ou sob demanda.

Fase 2: Estilização (CSS)

[ ] Implementar a paleta de cores "Overwatch".

[ ] Criar o layout responsivo: Sidebar fixa na esquerda em Desktop, Menu "Hambúrguer" ou abas inferiores no Mobile.

[ ] Estilizar os cards de jogos para parecerem "fichas de heróis" (bordas levemente inclinadas, hover effects com brilho).

Fase 3: Lógica e Integração (JS)

[ ] Criar função de navegação: Ao clicar no botão da sidebar, esconde as outras seções e mostra a ativa.

[ ] Integração RSS: Implementar fetch para a API https://api.rss2json.com consumindo o feed do IGN Brasil (https://br.ign.com/feed.xml).

[ ] Tratar os dados recebidos (Título, Link, Imagem) para criar os cards de notícias dinamicamente.

[ ] Integrar o sistema de busca existente para funcionar apenas na aba "Lista de Jogos".

Fase 4: O Jogo (Extra)

[ ] Criar um script separado ou função para um jogo simples (ex: "Clicker de Loot" ou "Desvie dos Tiros") dentro da div do Jogo do Portal.

📂 Estrutura de Arquivos

/
├── index.html
├── style.css
├── script.js
├── data.json
├── README.md
└── assets/ (imagens, ícones)
