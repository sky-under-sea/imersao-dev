document.addEventListener('DOMContentLoaded', () => {
    // --- CONFIGURAÇÃO ---
    const ITEMS_PER_PAGE = 24; 

    // --- DOM Elements ---
    const navLinks = document.querySelectorAll('.nav-link');
    const contentSections = document.querySelectorAll('.content-section');
    const gameLibraryContainer = document.querySelector('.game-library-container');
    const newsContainer = document.querySelector('.news-container');
    const searchInput = document.querySelector('#search-input');
    const searchButton = document.querySelector('#search-button');
    const mobileMenuButton = document.querySelector('.mobile-menu-button');
    const sidebar = document.querySelector('.sidebar');
    const logoLink = document.querySelector('#logo-link');
    const detailPanel = document.getElementById('detail-panel');
    const body = document.body;

    // --- State ---
    let allGames = [];
    let filteredGames = [];
    let displayedCount = 0;
    let scrollObserver; 

    // --- CORE FUNCTIONS ---

    /**
     * Gera uma cor hexadecimal única baseada no nome do jogo.
     * Usado apenas se a imagem falhar ou não existir.
     */
    function generateColorFromName(name) {
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
        return '#' + "00000".substring(0, 6 - c.length) + c;
    }

    /**
     * Cria um card HTML para um jogo.
     * Agora usa diretamente o campo 'imagem' do JSON.
     */
    function createGameCard(game) {
        const card = document.createElement('article');
        card.className = 'card';
        card.dataset.id = game.id;

        // Container da imagem
        const imgContainer = document.createElement('div');
        imgContainer.className = 'card-image';

        // Lógica de Imagem vs Fallback
        if (game.imagem && game.imagem.trim() !== "") {
            const img = document.createElement('img');
            img.src = game.imagem;
            img.alt = game.nome;
            img.loading = "lazy";
            
            // Se a imagem der erro ao carregar, substitui pelo gradiente
            img.onerror = () => {
                img.style.display = 'none';
                imgContainer.classList.add('generated-cover');
                imgContainer.style.background = `linear-gradient(135deg, ${generateColorFromName(game.nome)}88 0%, var(--bg-dark-secondary) 100%)`;
                imgContainer.innerHTML = `
                    <span class="game-initials">${game.nome.substring(0, 2).toUpperCase()}</span>
                    <span class="game-name-overlay">${game.nome}</span>
                `;
            };
            
            imgContainer.appendChild(img);
        } else {
            // Se não tiver link no JSON, cria o gradiente direto
            imgContainer.classList.add('generated-cover');
            imgContainer.style.background = `linear-gradient(135deg, ${generateColorFromName(game.nome)}88 0%, var(--bg-dark-secondary) 100%)`;
            imgContainer.innerHTML = `
                <span class="game-initials">${game.nome.substring(0, 2).toUpperCase()}</span>
                <span class="game-name-overlay">${game.nome}</span>
            `;
        }

        card.appendChild(imgContainer);

        // Conteúdo do Card
        const content = document.createElement('div');
        content.className = 'card-content';
        content.innerHTML = `
            <h3>${game.nome}</h3>
            <p><strong>Ano:</strong> ${game.data_criacao}</p>
        `;
        card.appendChild(content);
        
        card.addEventListener('click', () => showDetails(game));
        return card;
    }

    /**
     * Carrega os dados do arquivo JSON
     */
    async function loadGameData() {
        try {
            const response = await fetch('data.json');
            if (!response.ok) throw new Error("Erro ao carregar data.json");
            
            allGames = await response.json();
            // Adiciona ID único se não existir
            allGames.forEach((game, index) => game.id = index);
            
            filteredGames = [...allGames];
            
            gameLibraryContainer.innerHTML = '';
            displayedCount = 0;
            
            // Setup Infinite Scroll
            const sentinel = document.createElement('div');
            sentinel.id = 'scroll-sentinel';
            gameLibraryContainer.after(sentinel);
            
            if (scrollObserver) scrollObserver.disconnect();
            
            scrollObserver = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting) {
                    renderNextBatch();
                }
            }, { rootMargin: "400px" });
            
            scrollObserver.observe(sentinel);
            
            renderNextBatch();

        } catch (error) {
            console.error(error);
            gameLibraryContainer.innerHTML = `<p class="error">Erro ao carregar biblioteca. Verifique o console.</p>`;
        }
    }

    /**
     * Renderiza o próximo lote de jogos (Paginação infinita)
     */
    function renderNextBatch() {
        if (displayedCount >= filteredGames.length) return;

        const nextBatch = filteredGames.slice(displayedCount, displayedCount + ITEMS_PER_PAGE);
        const fragment = document.createDocumentFragment();

        nextBatch.forEach(game => {
            const card = createGameCard(game);
            fragment.appendChild(card);
        });

        gameLibraryContainer.appendChild(fragment);
        displayedCount += nextBatch.length;
    }

    /**
     * Exibe o Painel de Detalhes Lateral
     */
    function showDetails(game) {
        let heroImageContent = '';

        // Verifica imagem para o painel de detalhes
        if (game.imagem && game.imagem.trim() !== "") {
            // Adicionamos um handler de erro inline para a imagem do painel também
            heroImageContent = `<img src="${game.imagem}" alt="${game.nome}" class="detail-image" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'">
            <div class="detail-image generated-cover-large" style="display:none; background: linear-gradient(135deg, ${generateColorFromName(game.nome)}AA 0%, var(--bg-dark-secondary) 100%);">
                <h1>${game.nome}</h1>
            </div>`;
        } else {
            heroImageContent = `
            <div class="detail-image generated-cover-large" style="background: linear-gradient(135deg, ${generateColorFromName(game.nome)}AA 0%, var(--bg-dark-secondary) 100%);">
                <h1>${game.nome}</h1>
            </div>`;
        }
        
        // Gera as tags (chips)
        const tagsHtml = game.tags ? game.tags.map(tag => `<span class="tag-chip">${tag}</span>`).join('') : '';

        detailPanel.innerHTML = `
            <button class="close-panel-btn">&times;</button>
            ${heroImageContent}
            <div class="detail-content">
                <h3>${game.nome}</h3>
                <div class="meta-info">
                    <p class="year">${game.data_criacao}</p>
                    ${tagsHtml ? `<div class="detail-tags">${tagsHtml}</div>` : ''}
                </div>
                <p class="description">${game.descricao}</p>
                <a href="${game.link}" target="_blank" class="detail-action-btn">
                    <span>Visitar Página Oficial</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                </a>
            </div>
        `;

        body.classList.add('body-details-visible');
        
        // Re-adiciona o listener de fechar porque o HTML foi substituído
        const closeBtn = detailPanel.querySelector('.close-panel-btn');
        if(closeBtn) closeBtn.addEventListener('click', hideDetails);
    }

    function hideDetails() {
        body.classList.remove('body-details-visible');
        // Limpa o HTML após a animação para economizar memória
        setTimeout(() => {
            if (!body.classList.contains('body-details-visible')) {
                detailPanel.innerHTML = '';
            }
        }, 400); 
    }

    // --- SEARCH ---
    function searchGames() {
        hideDetails();
        const term = searchInput.value.toLowerCase();
        
        filteredGames = allGames.filter(game => 
            game.nome.toLowerCase().includes(term) ||
            (game.tags && game.tags.some(t => t.toLowerCase().includes(term)))
        );
        
        gameLibraryContainer.innerHTML = '';
        displayedCount = 0;
        renderNextBatch();
        switchTab('library');
    }

    function switchTab(targetId) {
        hideDetails();
        contentSections.forEach(section => section.classList.toggle('active', section.id === targetId));
        navLinks.forEach(link => link.classList.toggle('active', link.dataset.target === targetId));
    }

    // --- INIT ---
    logoLink.addEventListener('click', (e) => { e.preventDefault(); switchTab('news'); });
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            switchTab(e.currentTarget.dataset.target);
            sidebar.classList.remove('open');
        });
    });
    
    searchButton.addEventListener('click', searchGames);
    
    searchInput.addEventListener('keyup', (e) => { 
        if(e.key === 'Enter') searchGames(); 
    });
    
    mobileMenuButton.addEventListener('click', () => sidebar.classList.toggle('open'));

    /**
     * Carrega notícias reais de um feed RSS via API.
     */
    async function carregarNoticias() {
        const RSS_URL = `https://api.rss2json.com/v1/api.json?rss_url=https://br.ign.com/feed.xml`;
        newsContainer.innerHTML = '<p>Carregando notícias...</p>';

        try {
            const response = await fetch(RSS_URL);
            if (!response.ok) throw new Error(`Erro na rede: ${response.statusText}`);
            
            const data = await response.json();
            if (data.status !== 'ok') throw new Error('Falha ao carregar o feed RSS.');

            newsContainer.innerHTML = ''; // Limpa a mensagem de "Carregando"

            data.items.forEach(item => {
                const imageUrl = item.thumbnail || item.enclosure?.link || 'https://placehold.co/400x400/282c34/f99e1a?text=Game+News';

                const cardLink = document.createElement('a');
                cardLink.href = item.link;
                cardLink.target = '_blank';
                cardLink.rel = 'noopener noreferrer';
                cardLink.className = 'news-card-link';

                cardLink.innerHTML = `
                    <article class="card">
                        <div class="card-image">
                            <img src="${imageUrl}" alt="${item.title}" loading="lazy">
                        </div>
                        <div class="card-content">
                            <h3>${item.title}</h3>
                        </div>
                    </article>
                `;
                newsContainer.appendChild(cardLink);
            });
        } catch (error) {
            console.error("Erro ao carregar notícias:", error);
            newsContainer.innerHTML = `<p class="error">Não foi possível carregar as notícias. Tente novamente mais tarde.</p>`;
        }
    }

    // Inicialização
    carregarNoticias();
    loadGameData();
    switchTab('news');
});