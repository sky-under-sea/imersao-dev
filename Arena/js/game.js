document.addEventListener('DOMContentLoaded', async () => {
    // --- Elementos da UI ---
    const mainMenu = document.getElementById('main-menu');
    const startGameBtn = document.getElementById('start-game-btn');
    const classBtns = document.querySelectorAll('.class-btn');
    const gameOverMenu = document.getElementById('game-over-menu');
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    // --- Carregamento de Dados ---
    let gameData = {};
    try {
        const response = await fetch('data.json');
        gameData = await response.json();
    } catch (error) {
        console.error('Falha ao carregar os dados do jogo:', error);
        alert('Não foi possível carregar os dados do jogo. Verifique o console para mais detalhes.');
        return;
    }

    // --- Estado do Jogo ---
    let selectedClass = null;
    const game = {
        player: {},
        enemies: [],
        projectiles: [],
        effects: [], // Para efeitos visuais como o ataque do Guerreiro
        camera: { x: 0, y: 0 },
        isRunning: false,
        lastTime: 0,
        maxEnemies: 15,
        attackCooldown: 0,
        cameraZoom: 0.7, // Fator de zoom da câmera (menor = mais afastado)
        worldBounds: { width: 3200, height: 1800 }
    };

    const input = {
        keys: new Set(),
    };

    // --- Lógica do Menu ---
    classBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            classBtns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedClass = btn.dataset.class;
        });
    });

    startGameBtn.addEventListener('click', () => {
        if (!selectedClass) {
            alert('Por favor, escolha uma classe para iniciar!');
            return;
        }
        mainMenu.style.display = 'none';
        document.getElementById('game-container').style.display = 'flex'; // Usamos 'flex' para manter a centralização do CSS
        startGame(selectedClass);
    });
    
    document.getElementById('restart-btn').addEventListener('click', () => {
        window.location.reload();
    });

    // --- Lógica do Jogo ---
    function startGame(className) {
        resizeCanvas();

        const classData = gameData.classes[className];
        game.player = {
            ...classData,
            className: className, // Adiciona a classe para referência futura
            x: game.worldBounds.width / 2,
            y: game.worldBounds.height / 2,
            size: 32,
            maxHp: classData.hp,
            color: className === 'Guerreiro' ? '#c94a4a' : className === 'Mago' ? '#4a8dc9' : '#5ac94a',
            hpOnKill: 2 // Vida recuperada ao matar um inimigo
        };
        
        // Modificador específico para o Arqueiro
        if (className === 'Arqueiro') {
            game.player.attackSpeed *= 2; // Dobra a velocidade de ataque do Arqueiro
        }


        game.isRunning = true;
        game.lastTime = performance.now();
        requestAnimationFrame(gameLoop);
    }

    function spawnEnemies() {
        while (game.enemies.length < game.maxEnemies) {
            const monsterType = Math.random() < 0.7 ? 'Goblin' : 'Orc';
            const monsterData = gameData.monsters[monsterType];
            
            const side = Math.floor(Math.random() * 4);
            const spawnPos = { x: 0, y: 0 };
            const playerPos = game.player;
            const spawnMargin = 50;

            switch(side) {
                case 0: // Topo
                    spawnPos.x = playerPos.x + (Math.random() * canvas.width) - (canvas.width / 2);
                    spawnPos.y = playerPos.y - (canvas.height / 2) - spawnMargin;
                    break;
                case 1: // Direita
                    spawnPos.x = playerPos.x + (canvas.width / 2) + spawnMargin;
                    spawnPos.y = playerPos.y + (Math.random() * canvas.height) - (canvas.height / 2);
                    break;
                case 2: // Baixo
                    spawnPos.x = playerPos.x + (Math.random() * canvas.width) - (canvas.width / 2);
                    spawnPos.y = playerPos.y + (canvas.height / 2) + spawnMargin;
                    break;
                case 3: // Esquerda
                    spawnPos.x = playerPos.x - (canvas.width / 2) - spawnMargin;
                    spawnPos.y = playerPos.y + (Math.random() * canvas.height) - (canvas.height / 2);
                    break;
            }

            game.enemies.push({
                ...monsterData,
                x: Math.max(0, Math.min(spawnPos.x, game.worldBounds.width)),
                y: Math.max(0, Math.min(spawnPos.y, game.worldBounds.height)),
                size: monsterType === 'Goblin' ? 24 : 36,
                maxHp: monsterData.hp,
                color: monsterType === 'Goblin' ? '#9a4ac9' : '#c97b4a'
            });
        }
    }

    function update(dt) {
        if (!game.isRunning) return;

        const p = game.player;
        const speed = p.speed * dt;
        if (input.keys.has('w') || input.keys.has('arrowup')) p.y = Math.max(p.size / 2, p.y - speed);
        if (input.keys.has('s') || input.keys.has('arrowdown')) p.y = Math.min(game.worldBounds.height - p.size / 2, p.y + speed);
        if (input.keys.has('a') || input.keys.has('arrowleft')) p.x = Math.max(p.size / 2, p.x - speed);
        if (input.keys.has('d') || input.keys.has('arrowright')) p.x = Math.min(game.worldBounds.width - p.size / 2, p.x + speed);

        // --- Ataque do Jogador (Lógica por Classe) ---
        game.attackCooldown -= dt;
        if (game.attackCooldown <= 0) {
            game.attackCooldown = 1 / p.attackSpeed;

            if (p.className === 'Guerreiro') {
                // Ataque em área (AOE)
                let closestEnemy = null;
                let minDst = Infinity;
                game.enemies.forEach(e => {
                    const dst = Math.hypot(p.x - e.x, p.y - e.y);
                    if (dst < minDst) {
                        minDst = dst;
                        closestEnemy = e;
                    }
                });

                let targetAngle = 0; // Ângulo padrão (para a direita) se não houver inimigos
                if (closestEnemy) {
                    targetAngle = Math.atan2(closestEnemy.y - p.y, closestEnemy.x - p.x);
                }

                const attackRange = p.attackRange * 1.5; // Aumenta o alcance para compensar a área menor do cone
                const coneAngle = Math.PI / 4; // 45 graus de abertura

                game.effects.push({ type: 'cone', x: p.x, y: p.y, radius: attackRange, angle: targetAngle, coneWidth: coneAngle, maxLife: 0.2, life: 0.2 });

                game.enemies.forEach(enemy => {
                    const dx = enemy.x - p.x;
                    const dy = enemy.y - p.y;
                    const dist = Math.hypot(dx, dy);
                    const angleToEnemy = Math.atan2(dy, dx);
                    const angleDiff = Math.abs(targetAngle - angleToEnemy);

                    if (dist <= attackRange && (angleDiff <= coneAngle / 2 || angleDiff >= Math.PI * 2 - coneAngle / 2)) {
                        enemy.hp -= p.damage;
                    }
                });
            } else {
                // Ataque com projétil (Mago e Arqueiro)
                let closestEnemy = null;
                let minDst = Infinity;
                game.enemies.forEach(e => {
                    const dst = Math.hypot(p.x - e.x, p.y - e.y);
                    if (dst < minDst) {
                        minDst = dst;
                        closestEnemy = e;
                    }
                });

                if (closestEnemy && minDst < p.attackRange) {
                    const angle = Math.atan2(closestEnemy.y - p.y, closestEnemy.x - p.x);
                    game.projectiles.push({
                        x: p.x, y: p.y, size: 10, speed: 400,
                        dx: Math.cos(angle), dy: Math.sin(angle),
                        lifespan: p.attackRange / 400, // Vida útil baseada no alcance
                        damage: p.damage, color: '#ffeb3b'
                    });
                }
            }
        }

        // --- Atualiza Efeitos Visuais ---
        game.effects = game.effects.filter(effect => {
            effect.life -= dt;
            return effect.life > 0;
        });

        // --- Atualiza Projéteis ---
        game.projectiles.forEach(proj => {
            proj.x += proj.dx * proj.speed * dt;
            proj.y += proj.dy * proj.speed * dt;
            proj.lifespan -= dt;
        });
        game.projectiles = game.projectiles.filter(proj => proj.lifespan > 0);

        // --- Atualiza Inimigos ---
        game.enemies.forEach((enemy, enemyIndex) => {
            // Movimento do inimigo
            const dx = p.x - enemy.x;
            const dy = p.y - enemy.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0) {
                enemy.x += (dx / dist) * enemy.speed * dt;
                enemy.y += (dy / dist) * enemy.speed * dt;
            }

            // Colisão: Jogador toma dano
            if (dist < p.size / 2 + enemy.size / 2) {
                p.hp -= enemy.damage;
                if (p.hp <= 0) gameOver();
                enemy.x -= (dx / dist) * 10; // Empurrão
                enemy.y -= (dy / dist) * 10;
            }

            // Colisão: Inimigo toma dano de projéteis
            game.projectiles.forEach((proj, projIndex) => {
                if (Math.hypot(proj.x - enemy.x, proj.y - enemy.y) < enemy.size / 2 + proj.size / 2) { // Se o projétil atingiu o inimigo
                    enemy.hp -= proj.damage;
                    game.projectiles.splice(projIndex, 1); // Remove projétil

                    // Se for Mago, causa dano em área
                    if (p.className === 'Mago') {
                        const explosionRadius = 50; // Raio da explosão
                        game.effects.push({ type: 'explosion', x: enemy.x, y: enemy.y, radius: explosionRadius, maxLife: 0.3, life: 0.3 });
                        game.enemies.forEach(otherEnemy => {
                            if (otherEnemy !== enemy && Math.hypot(enemy.x - otherEnemy.x, enemy.y - otherEnemy.y) <= explosionRadius) {
                                otherEnemy.hp -= p.damage * 0.5; // Dano em área é 50% do dano principal
                            }
                        });
                    }
                }
            });
        });
        
        // Remove inimigos mortos
        const deadEnemiesCount = game.enemies.length;
        game.enemies = game.enemies.filter(enemy => enemy.hp > 0);
        const killedCount = deadEnemiesCount - game.enemies.length;

        p.hp = Math.min(p.maxHp, p.hp + (killedCount * p.hpOnKill)); // Recupera HP ao matar inimigos

        game.camera.x = p.x;
        game.camera.y = p.y;

        spawnEnemies();
    }

    function drawHealthBar(x, y, size, hp, maxHp, color = 'green') {
        const barWidth = size;
        const barHeight = 5;
        const hpPercent = Math.max(0, hp / maxHp);
        
        ctx.fillStyle = '#333';
        ctx.fillRect(x - barWidth / 2, y - size / 2 - barHeight * 2, barWidth, barHeight);
        ctx.fillStyle = color;
        ctx.fillRect(x - barWidth / 2, y - size / 2 - barHeight * 2, barWidth * hpPercent, barHeight);
    }

    function draw() {
        ctx.save();
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Centraliza a câmera no jogador e aplica o zoom
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.scale(game.cameraZoom, game.cameraZoom);
        const camX = -game.camera.x;
        const camY = -game.camera.y;
        ctx.translate(camX, camY);

        // Desenha a grade do mundo (opcional, mas ajuda na percepção de movimento)
        drawWorldGrid();
        ctx.strokeStyle = '#ffa500';
        ctx.strokeRect(0, 0, game.worldBounds.width, game.worldBounds.height);

        // Desenha Efeitos
        game.effects.forEach(effect => {
            const lifeRatio = effect.life / effect.maxLife;
            if (effect.type === 'sweep' || effect.type === 'cone') {
                ctx.strokeStyle = `rgba(255, 255, 255, ${lifeRatio})`;
                ctx.fillStyle = `rgba(255, 255, 255, ${lifeRatio * 0.2})`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(effect.x, effect.y);
                ctx.arc(effect.x, effect.y, effect.radius, effect.angle - effect.coneWidth / 2, effect.angle + effect.coneWidth / 2);
                ctx.closePath();
                ctx.stroke();
                ctx.fill();
            } else if (effect.type === 'explosion') {
                ctx.fillStyle = `rgba(255, 235, 59, ${lifeRatio * 0.7})`;
                ctx.beginPath();
                ctx.arc(effect.x, effect.y, effect.radius * (1 - lifeRatio), 0, Math.PI * 2);
                ctx.fill();
            } else if (effect.type === 'sweep') { // Mantido para o caso de querer usar de novo
                ctx.strokeStyle = `rgba(255, 255, 255, ${effect.life / effect.maxLife})`;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
                ctx.stroke();
            }
        });

        // Desenha Projéteis
        game.projectiles.forEach(proj => {
            ctx.fillStyle = proj.color;
            ctx.beginPath();
            ctx.arc(proj.x, proj.y, proj.size / 2, 0, Math.PI * 2);
            ctx.fill();
        });

        // Desenha Inimigos
        game.enemies.forEach(enemy => {
            ctx.fillStyle = enemy.color;
            ctx.fillRect(enemy.x - enemy.size / 2, enemy.y - enemy.size / 2, enemy.size, enemy.size);
            drawHealthBar(enemy.x, enemy.y, enemy.size, enemy.hp, enemy.maxHp, 'red');
        });

        // Desenha Jogador
        const p = game.player;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        drawHealthBar(p.x, p.y, p.size, p.hp, p.maxHp, 'lime');

        ctx.restore();
    }

    function drawWorldGrid() {
        const gridSize = 100;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;

        for (let x = 0; x <= game.worldBounds.width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, game.worldBounds.height);
            ctx.stroke();
        }
        // Linhas horizontais podem ser adicionadas da mesma forma se desejado
    }


    function gameLoop(timestamp) {
        if (!game.isRunning) return;
        const dt = (timestamp - game.lastTime) / 1000;
        game.lastTime = timestamp;
        update(dt);
        draw();
        requestAnimationFrame(gameLoop);
    }

    function gameOver() {
        game.isRunning = false;
        gameOverMenu.style.display = 'flex';
    }

    function resizeCanvas() {
        const aspectRatio = 16 / 9;
        let newWidth = window.innerWidth;
        let newHeight = window.innerHeight;
        const windowRatio = newWidth / newHeight;
        if (windowRatio > aspectRatio) {
            newWidth = newHeight * aspectRatio;
        } else {
            newHeight = newWidth / aspectRatio;
        }
        // Mantém a resolução interna, mas ajusta o tamanho de exibição
        // canvas.width = 1920; // Resolução interna alta
        // canvas.height = 1080;
        canvas.style.width = `${newWidth}px`;
        canvas.style.height = `${newHeight}px`;
        canvas.style.display = 'block'; // Garante que o canvas seja visível
    }

    window.addEventListener('keydown', (e) => input.keys.add(e.key));
    window.addEventListener('keyup', (e) => input.keys.delete(e.key.toLowerCase()));
    window.addEventListener('resize', resizeCanvas);
});
