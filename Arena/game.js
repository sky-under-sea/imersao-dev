document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const mainMenu = document.getElementById('main-menu');
    const gameContainer = document.getElementById('game-container');
    const classSelectionButtons = document.querySelectorAll('.class-btn');
    const startGameBtn = document.getElementById('start-game-btn');

    let selectedClass = null;

    // Configurações do Canvas
    canvas.width = 800;
    canvas.height = 600;

    // Estado do Jogo (gameState)
    let gameState = {
        player: {
            x: canvas.width / 2,
            y: canvas.height / 2,
            size: 30,
            speed: 4,
            color: '#00f',
            class: null,
            // Atributos base que podem ser modificados pela classe
            health: 100,
            damage: 10,
        },
        keys: {
            w: false,
            a: false,
            s: false,
            d: false,
            ArrowUp: false,
            ArrowLeft: false,
            ArrowDown: false,
            ArrowRight: false
        }
    };

    // --- Lógica do Menu ---
    classSelectionButtons.forEach(button => {
        button.addEventListener('click', () => {
            classSelectionButtons.forEach(btn => btn.classList.remove('selected'));
            button.classList.add('selected');
            selectedClass = button.getAttribute('data-class');
        });
    });

    startGameBtn.addEventListener('click', () => {
        if (selectedClass) {
            gameState.player.class = selectedClass;
            // Aqui você pode adicionar lógica para modificar os atributos do jogador com base na classe
            // Ex: if (selectedClass === 'Guerreiro') { gameState.player.health = 150; }
            mainMenu.style.display = 'none';
            gameContainer.style.display = 'block';
            gameLoop();
        } else {
            alert('Por favor, escolha uma classe para iniciar o jogo!');
        }
    });

    // --- Lógica do Jogo ---

    function handleInput() {
        const player = gameState.player;
        const keys = gameState.keys;

        // Movimento vertical
        if (keys.w || keys.ArrowUp) {
            player.y -= player.speed;
        }
        if (keys.s || keys.ArrowDown) {
            player.y += player.speed;
        }

        // Movimento horizontal
        if (keys.a || keys.ArrowLeft) {
            player.x -= player.speed;
        }
        if (keys.d || keys.ArrowRight) {
            player.x += player.speed;
        }

        // Manter o jogador dentro dos limites do canvas
        player.x = Math.max(player.size / 2, Math.min(canvas.width - player.size / 2, player.x));
        player.y = Math.max(player.size / 2, Math.min(canvas.height - player.size / 2, player.y));
    }

    function update() {
        handleInput();
        // Lógica de inimigos, colisões, etc., virá aqui.
    }

    function draw() {
        // Limpa o canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Desenha o fundo
        ctx.fillStyle = '#333';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Desenha o jogador
        const player = gameState.player;
        ctx.fillStyle = player.color;
        // Desenha o jogador centralizado em sua posição (x, y)
        ctx.fillRect(player.x - player.size / 2, player.y - player.size / 2, player.size, player.size);
    }

    function gameLoop() {
        update();
        draw();
        requestAnimationFrame(gameLoop);
    }

    // Listeners de Teclado
    window.addEventListener('keydown', (e) => {
        if (gameState.keys.hasOwnProperty(e.key)) {
            gameState.keys[e.key] = true;
        }
    });

    window.addEventListener('keyup', (e) => {
        if (gameState.keys.hasOwnProperty(e.key)) {
            gameState.keys[e.key] = false;
        }
    });
});