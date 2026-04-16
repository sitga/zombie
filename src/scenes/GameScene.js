class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }
    
    init() {
        this.player = null;
        this.zombies = [];
        this.bullets = [];
        this.waveManager = null;
        this.ammoSystem = null;
        this.score = 0;
        this.gameOver = false;
        this.victory = false;
        this.mouseX = 0;
        this.mouseY = 0;
    }
    
    create() {
        this.createBackground();
        this.createPlayer();
        this.setupInput();
        this.setupSystems();
        this.createUI();
        
        this.time.delayedCall(1000, () => {
            this.waveManager.startNextWave();
        });
    }
    
    createBackground() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x0a0a1e, 0x0a0a1e, 0x151530, 0x151530, 1);
        bg.fillRect(0, 0, width, height);
        
        for (let i = 0; i < 100; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const size = Phaser.Math.Between(1, 4);
            const alpha = Phaser.Math.FloatBetween(0.1, 0.4);
            this.add.circle(x, y, size, 0x3a3a5e, alpha);
        }
        
        for (let i = 0; i < 25; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const w = Phaser.Math.Between(20, 60);
            const h = Phaser.Math.Between(20, 60);
            this.add.rectangle(x, y, w, h, 0x2a2a4e, 0.25);
        }
        
        for (let i = 0; i < 10; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const size = Phaser.Math.Between(15, 30);
            this.add.circle(x, y, size, 0x1a1a3e, 0.3);
        }
    }
    
    createPlayer() {
        this.player = new Player(
            this,
            GameConfig.GAME_WIDTH / 2,
            GameConfig.GAME_HEIGHT / 2
        );
    }
    
    setupInput() {
        this.cursors = this.input.keyboard.createCursorKeys();
        
        this.wasd = {
            W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
            A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
            S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
            D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
            R: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R)
        };
        
        this.input.on('pointermove', (pointer) => {
            this.mouseX = pointer.x;
            this.mouseY = pointer.y;
        });
        
        this.input.on('pointerdown', (pointer) => {
            if (pointer.leftButtonDown()) {
                this.shoot();
            }
        });
        
        this.input.keyboard.on('keydown-R', () => {
            this.reload();
        });
    }
    
    setupSystems() {
        this.waveManager = new WaveManager(this);
        this.ammoSystem = new AmmoSystem(this);
        
        this.waveManager.onWaveStart((wave) => {
            this.updateWaveUI();
            this.showWaveMessage(`第 ${wave} 波开始！`);
        });
        
        this.waveManager.onWaveComplete((wave) => {
            this.showWaveMessage(`第 ${wave} 波完成！准备下一波...`);
        });
        
        this.waveManager.onVictory(() => {
            this.triggerVictory();
        });
    }
    
    createUI() {
        this.uiContainer = this.add.container(0, 0);
        this.uiContainer.setDepth(100);
        
        this.createTopBar();
        this.createHealthUI();
        this.createAmmoUI();
        this.createWaveUI();
        this.createScoreUI();
    }
    
    createTopBar() {
        const topBar = this.add.graphics();
        topBar.fillStyle(0x000000, 0.7);
        topBar.fillRect(0, 0, GameConfig.GAME_WIDTH, 75);
        topBar.lineStyle(2, 0x4444aa);
        topBar.lineBetween(0, 75, GameConfig.GAME_WIDTH, 75);
        
        const topGlow = this.add.graphics();
        topGlow.fillStyle(0x4444aa, 0.1);
        topGlow.fillRect(0, 0, GameConfig.GAME_WIDTH, 75);
        
        this.uiContainer.add([topBar, topGlow]);
    }
    
    createHealthUI() {
        const startX = 20;
        const startY = 15;
        
        const healthIcon = this.add.graphics();
        healthIcon.fillStyle(0xff0000, 1);
        healthIcon.fillCircle(startX + 10, startY + 25, 8);
        healthIcon.fillStyle(0xff6666, 1);
        healthIcon.fillCircle(startX + 10, startY + 25, 5);
        
        const healthLabel = this.add.text(startX + 25, startY, '生命值', {
            fontSize: '14px',
            fontFamily: 'Arial Black, Arial',
            color: '#ff6666',
            stroke: '#000000',
            strokeThickness: 1
        });
        
        const barWidth = 180;
        const barHeight = 22;
        
        this.healthBarBg = this.add.graphics();
        this.healthBarBg.fillStyle(0x222222, 1);
        this.healthBarBg.fillRoundedRect(startX + 25, startY + 20, barWidth, barHeight, 6);
        this.healthBarBg.lineStyle(2, 0x444444);
        this.healthBarBg.strokeRoundedRect(startX + 25, startY + 20, barWidth, barHeight, 6);
        
        this.healthBarGlow = this.add.graphics();
        this.healthBar = this.add.graphics();
        
        this.healthText = this.add.text(startX + 25 + barWidth / 2, startY + 31, '100/100', {
            fontSize: '13px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        this.uiContainer.add([healthIcon, healthLabel, this.healthBarBg, this.healthBarGlow, this.healthBar, this.healthText]);
    }
    
    createAmmoUI() {
        const endX = GameConfig.GAME_WIDTH - 20;
        const startY = 15;
        
        const ammoIcon = this.add.graphics();
        ammoIcon.fillStyle(0xffaa00, 1);
        ammoIcon.fillCircle(endX - 10, startY + 25, 8);
        ammoIcon.fillStyle(0xffdd00, 1);
        ammoIcon.fillCircle(endX - 10, startY + 25, 5);
        
        const ammoLabel = this.add.text(endX - 25, startY, '弹药', {
            fontSize: '14px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffaa00',
            stroke: '#000000',
            strokeThickness: 1
        }).setOrigin(1, 0);
        
        this.ammoText = this.add.text(endX - 25, startY + 22, '10 / 10', {
            fontSize: '26px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(1, 0);
        
        this.reloadBarBg = this.add.graphics();
        this.reloadBarBg.fillStyle(0x222222, 1);
        this.reloadBarBg.fillRoundedRect(endX - 145, startY + 52, 120, 8, 3);
        
        this.reloadBar = this.add.graphics();
        
        this.reloadText = this.add.text(endX - 25, startY + 50, '', {
            fontSize: '12px',
            fontFamily: 'Arial',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 1
        }).setOrigin(1, 0);
        
        this.uiContainer.add([ammoIcon, ammoLabel, this.ammoText, this.reloadBarBg, this.reloadBar, this.reloadText]);
    }
    
    createWaveUI() {
        const centerX = GameConfig.GAME_WIDTH / 2;
        const startY = 8;
        
        const waveBg = this.add.graphics();
        waveBg.fillStyle(0x1a1a3e, 0.9);
        waveBg.fillRoundedRect(centerX - 110, startY, 220, 58, 10);
        waveBg.lineStyle(2, 0x4444aa);
        waveBg.strokeRoundedRect(centerX - 110, startY, 220, 58, 10);
        
        const waveGlow = this.add.graphics();
        waveGlow.fillStyle(0x4444aa, 0.1);
        waveGlow.fillRoundedRect(centerX - 108, startY + 2, 216, 54, 9);
        
        const waveIcon = this.add.graphics();
        waveIcon.fillStyle(0xff4444, 1);
        waveIcon.fillCircle(centerX - 85, startY + 29, 10);
        waveIcon.fillStyle(0xff6666, 1);
        waveIcon.fillCircle(centerX - 85, startY + 29, 6);
        
        this.waveText = this.add.text(centerX + 5, startY + 18, '波次 0 / 5', {
            fontSize: '22px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        this.zombieCountText = this.add.text(centerX + 5, startY + 42, '僵尸: 0', {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#ff6666',
            stroke: '#000000',
            strokeThickness: 1
        }).setOrigin(0.5);
        
        this.uiContainer.add([waveBg, waveGlow, waveIcon, this.waveText, this.zombieCountText]);
    }
    
    createScoreUI() {
        const scoreBg = this.add.graphics();
        scoreBg.fillStyle(0x000000, 0.7);
        scoreBg.fillRoundedRect(10, GameConfig.GAME_HEIGHT - 55, 160, 45, 10);
        scoreBg.lineStyle(2, 0xffaa00);
        scoreBg.strokeRoundedRect(10, GameConfig.GAME_HEIGHT - 55, 160, 45, 10);
        
        const scoreGlow = this.add.graphics();
        scoreGlow.fillStyle(0xffaa00, 0.1);
        scoreGlow.fillRoundedRect(12, GameConfig.GAME_HEIGHT - 53, 156, 41, 9);
        
        const starIcon = this.add.graphics();
        starIcon.fillStyle(0xffff00, 1);
        this.drawStar(starIcon, 35, GameConfig.GAME_HEIGHT - 32, 5, 12, 6);
        
        this.scoreText = this.add.text(100, GameConfig.GAME_HEIGHT - 32, '0', {
            fontSize: '24px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        this.uiContainer.add([scoreBg, scoreGlow, starIcon, this.scoreText]);
    }
    
    drawStar(graphics, x, y, points, outerRadius, innerRadius) {
        const path = [];
        const step = Math.PI / points;
        
        for (let i = 0; i < points * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = i * step - Math.PI / 2;
            path.push({
                x: x + Math.cos(angle) * radius,
                y: y + Math.sin(angle) * radius
            });
        }
        
        graphics.beginPath();
        graphics.moveTo(path[0].x, path[0].y);
        
        for (let i = 1; i < path.length; i++) {
            graphics.lineTo(path[i].x, path[i].y);
        }
        
        graphics.closePath();
        graphics.fillPath();
    }
    
    updateUI() {
        const healthPercent = this.player.health / this.player.maxHealth;
        
        this.healthBar.clear();
        this.healthBarGlow.clear();
        
        const barWidth = 176 * healthPercent;
        const healthColor = healthPercent > 0.5 ? 0x00ff00 : 
                           healthPercent > 0.25 ? 0xffff00 : 0xff0000;
        
        if (barWidth > 0) {
            this.healthBarGlow.fillStyle(healthColor, 0.3);
            this.healthBarGlow.fillRoundedRect(47, 42, barWidth, 18, 5);
            
            this.healthBar.fillStyle(healthColor, 1);
            this.healthBar.fillRoundedRect(47, 42, barWidth, 18, 5);
        }
        
        this.healthText.setText(`${Math.ceil(this.player.health)}/${this.player.maxHealth}`);
        
        const ammoInfo = this.ammoSystem.getAmmoInfo();
        this.ammoText.setText(`${ammoInfo.current} / ${ammoInfo.magazineSize}`);
        
        this.reloadBar.clear();
        
        if (ammoInfo.isReloading) {
            const progress = this.ammoSystem.getReloadProgress();
            this.reloadBar.fillStyle(0xffff00, 1);
            this.reloadBar.fillRoundedRect(GameConfig.GAME_WIDTH - 143, 67, 116 * progress, 6, 2);
            
            this.reloadText.setText(`装弹中 ${Math.floor(progress * 100)}%`);
            this.ammoText.setColor('#ffaa00');
        } else if (ammoInfo.current <= 3) {
            this.reloadText.setText('按 R 装弹');
            this.ammoText.setColor('#ff6666');
        } else {
            this.reloadText.setText('');
            this.ammoText.setColor('#ffffff');
        }
        
        this.scoreText.setText(`${this.score}`);
    }
    
    updateWaveUI() {
        const waveInfo = this.waveManager.getWaveInfo();
        this.waveText.setText(`波次 ${waveInfo.current} / ${waveInfo.total}`);
        this.zombieCountText.setText(`僵尸: ${waveInfo.remaining}`);
    }
    
    showWaveMessage(message) {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        const msgBg = this.add.graphics();
        msgBg.fillStyle(0x000000, 0.8);
        msgBg.fillRoundedRect(width / 2 - 220, height / 2 - 50, 440, 100, 20);
        msgBg.lineStyle(3, 0xffff00);
        msgBg.strokeRoundedRect(width / 2 - 220, height / 2 - 50, 440, 100, 20);
        
        const msgGlow = this.add.graphics();
        msgGlow.fillStyle(0xffff00, 0.1);
        msgGlow.fillRoundedRect(width / 2 - 218, height / 2 - 48, 436, 96, 19);
        
        const text = this.add.text(
            width / 2,
            height / 2,
            message,
            {
                fontSize: '36px',
                fontFamily: 'Arial Black, Arial',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 4
            }
        ).setOrigin(0.5).setDepth(200);
        
        this.tweens.add({
            targets: [text, msgBg, msgGlow],
            alpha: 0,
            y: height / 2 - 40,
            duration: 2500,
            delay: 500,
            onComplete: () => {
                text.destroy();
                msgBg.destroy();
                msgGlow.destroy();
            }
        });
    }
    
    shoot() {
        if (this.gameOver || !this.player.isAlive) return;
        
        if (!this.ammoSystem.canShoot()) {
            if (!this.ammoSystem.isReloading) {
                this.ammoSystem.reload();
            }
            return;
        }
        
        this.ammoSystem.shoot();
        
        const angle = Phaser.Math.Angle.Between(
            this.player.x, this.player.y,
            this.mouseX, this.mouseY
        );
        
        const bullet = new Bullet(
            this,
            this.player.x + Math.cos(angle) * 25,
            this.player.y + Math.sin(angle) * 25,
            angle
        );
        
        this.bullets.push(bullet);
    }
    
    reload() {
        if (this.gameOver) return;
        this.ammoSystem.reload();
    }
    
    spawnZombie(x, y, type) {
        let zombie;
        
        switch (type) {
            case 'fast':
                zombie = new FastZombie(this, x, y);
                break;
            case 'giant':
                zombie = new GiantZombie(this, x, y);
                break;
            default:
                zombie = new NormalZombie(this, x, y);
        }
        
        zombie.setTarget(this.player);
        this.zombies.push(zombie);
    }
    
    onZombieKilled(zombie) {
        this.score += zombie.score;
        this.waveManager.onZombieKilled();
        this.updateWaveUI();
    }
    
    update(time, delta) {
        if (this.gameOver || this.victory) return;
        
        this.player.update(this.cursors, this.mouseX, this.mouseY);
        
        this.updateZombies();
        this.updateBullets();
        this.checkCollisions();
        this.updateUI();
        
        if (!this.player.isAlive && !this.gameOver) {
            this.triggerGameOver();
        }
    }
    
    updateZombies() {
        this.zombies.forEach(zombie => {
            zombie.update();
        });
    }
    
    updateBullets() {
        this.bullets = this.bullets.filter(bullet => {
            return bullet.update();
        });
    }
    
    checkCollisions() {
        this.bullets.forEach((bullet, bulletIndex) => {
            if (!bullet.isActive) return;
            
            this.zombies.forEach((zombie) => {
                if (!zombie.isAlive) return;
                
                const distance = Phaser.Math.Distance.Between(
                    bullet.x, bullet.y,
                    zombie.x, zombie.y
                );
                
                if (distance < zombie.size / 2 + GameConfig.BULLET.SIZE) {
                    zombie.takeDamage(bullet.damage);
                    bullet.deactivate();
                    
                    if (!zombie.isAlive) {
                        this.onZombieKilled(zombie);
                    }
                }
            });
        });
    }
    
    triggerGameOver() {
        this.gameOver = true;
        
        this.time.delayedCall(1000, () => {
            this.scene.start('GameOverScene', {
                score: this.score,
                wave: this.waveManager.currentWave
            });
        });
    }
    
    triggerVictory() {
        this.victory = true;
        
        this.time.delayedCall(1000, () => {
            this.scene.start('VictoryScene', {
                score: this.score
            });
        });
    }
}
