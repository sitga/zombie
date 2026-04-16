class StartScene extends Phaser.Scene {
    constructor() {
        super({ key: 'StartScene' });
    }
    
    create() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        this.createBackground();
        this.createDecorations();
        this.createTitle();
        this.createInstructions();
        this.createStartButton();
        this.createFooter();
    }
    
    createBackground() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x0a0a1e, 0x0a0a1e, 0x1a1a3e, 0x1a1a3e, 1);
        bg.fillRect(0, 0, width, height);
        
        for (let i = 0; i < 100; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const size = Phaser.Math.Between(1, 3);
            const alpha = Phaser.Math.FloatBetween(0.1, 0.5);
            this.add.circle(x, y, size, 0xffffff, alpha);
        }
        
        for (let i = 0; i < 15; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const w = Phaser.Math.Between(30, 80);
            const h = Phaser.Math.Between(30, 80);
            this.add.rectangle(x, y, w, h, 0x2a2a4e, 0.2);
        }
    }
    
    createTitle() {
        const width = GameConfig.GAME_WIDTH;
        
        const glowBg = this.add.graphics();
        glowBg.fillStyle(0xff0000, 0.1);
        glowBg.fillEllipse(width / 2, 70, 450, 100);
        
        const titleShadow = this.add.text(width / 2 + 4, 64, '僵尸生存', {
            fontSize: '68px',
            fontFamily: 'Arial Black, Arial',
            color: '#220000'
        }).setOrigin(0.5);
        
        const title = this.add.text(width / 2, 60, '僵尸生存', {
            fontSize: '68px',
            fontFamily: 'Arial Black, Arial',
            color: '#ff0000',
            stroke: '#000000',
            strokeThickness: 8
        }).setOrigin(0.5);
        
        this.tweens.add({
            targets: title,
            scaleX: 1.03,
            scaleY: 1.03,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        const subtitle = this.add.text(width / 2, 130, '射 击 游 戏', {
            fontSize: '32px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);
        
        const line = this.add.graphics();
        line.lineStyle(2, 0x666666);
        line.lineBetween(width / 2 - 200, 165, width / 2 + 200, 165);
        
        const glowLine = this.add.graphics();
        glowLine.lineStyle(4, 0xff0000, 0.3);
        glowLine.lineBetween(width / 2 - 200, 165, width / 2 + 200, 165);
    }
    
    createInstructions() {
        const width = GameConfig.GAME_WIDTH;
        const startY = 185;
        
        const panelBg = this.add.graphics();
        panelBg.fillStyle(0x000000, 0.6);
        panelBg.fillRoundedRect(width / 2 - 290, startY - 5, 580, 340, 20);
        panelBg.lineStyle(3, 0x4444aa);
        panelBg.strokeRoundedRect(width / 2 - 290, startY - 5, 580, 340, 20);
        
        const innerGlow = this.add.graphics();
        innerGlow.fillStyle(0x4444aa, 0.05);
        innerGlow.fillRoundedRect(width / 2 - 285, startY, 570, 330, 18);
        
        const controlHeader = this.add.text(width / 2, startY + 20, '【 操作说明 】', {
            fontSize: '24px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        const controls = [
            { key: 'WASD / 方向键', desc: '移动角色', icon: '🎮' },
            { key: '鼠标移动', desc: '瞄准方向', icon: '🎯' },
            { key: '鼠标左键', desc: '射击', icon: '🔫' },
            { key: 'R 键', desc: '装弹', icon: '🔄' }
        ];
        
        controls.forEach((item, index) => {
            const y = startY + 60 + index * 32;
            
            const rowBg = this.add.graphics();
            rowBg.fillStyle(0x1a1a3e, 0.5);
            rowBg.fillRoundedRect(width / 2 - 270, y - 10, 540, 28, 5);
            
            this.add.text(width / 2 - 250, y, item.icon, {
                fontSize: '18px'
            });
            
            this.add.text(width / 2 - 220, y, item.key, {
                fontSize: '16px',
                fontFamily: 'Arial Black, Arial',
                color: '#88ccff',
                stroke: '#000000',
                strokeThickness: 1
            });
            
            this.add.text(width / 2 + 30, y, item.desc, {
                fontSize: '16px',
                fontFamily: 'Arial',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 1
            });
        });
        
        const divider = this.add.graphics();
        divider.lineStyle(1, 0x4444aa);
        divider.lineBetween(width / 2 - 270, startY + 195, width / 2 + 270, startY + 195);
        
        const zombieHeader = this.add.text(width / 2, startY + 210, '【 僵尸类型 】', {
            fontSize: '24px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        const zombies = [
            { name: '普通僵尸', desc: '标准速度和血量', color: 0x88aa44, y: startY + 250, speed: '中', health: '中' },
            { name: '快速僵尸', desc: '速度快但血量低', color: 0xcc4444, y: startY + 290, speed: '快', health: '低' },
            { name: '巨型僵尸', desc: '血量高、会冲锋', color: 0x8844cc, y: startY + 330, speed: '慢', health: '高' }
        ];
        
        zombies.forEach((z, index) => {
            const rowBg = this.add.graphics();
            rowBg.fillStyle(0x1a1a3e, 0.5);
            rowBg.fillRoundedRect(width / 2 - 270, z.y - 12, 540, 32, 5);
            
            const zombieIcon = this.add.graphics();
            zombieIcon.fillStyle(z.color, 1);
            zombieIcon.fillCircle(width / 2 - 240, z.y + 4, 12);
            zombieIcon.fillStyle(this.darkenColor(z.color), 1);
            zombieIcon.fillCircle(width / 2 - 240, z.y + 4, 7);
            zombieIcon.lineStyle(2, 0x000000);
            zombieIcon.strokeCircle(width / 2 - 240, z.y + 4, 12);
            
            zombieIcon.fillStyle(0xff0000, 1);
            zombieIcon.fillCircle(width / 2 - 244, z.y + 1, 2);
            zombieIcon.fillCircle(width / 2 - 236, z.y + 1, 2);
            
            this.add.text(width / 2 - 210, z.y, z.name, {
                fontSize: '18px',
                fontFamily: 'Arial Black, Arial',
                color: '#' + z.color.toString(16).padStart(6, '0'),
                stroke: '#000000',
                strokeThickness: 1
            });
            
            this.add.text(width / 2 - 60, z.y, `速度: ${z.speed}`, {
                fontSize: '14px',
                fontFamily: 'Arial',
                color: '#aaaaaa'
            });
            
            this.add.text(width / 2 + 40, z.y, `血量: ${z.health}`, {
                fontSize: '14px',
                fontFamily: 'Arial',
                color: '#aaaaaa'
            });
            
            this.add.text(width / 2 + 140, z.y, z.desc, {
                fontSize: '14px',
                fontFamily: 'Arial',
                color: '#888888'
            });
        });
    }
    
    darkenColor(color) {
        const r = ((color >> 16) & 0xff) * 0.6;
        const g = ((color >> 8) & 0xff) * 0.6;
        const b = (color & 0xff) * 0.6;
        return (Math.floor(r) << 16) | (Math.floor(g) << 8) | Math.floor(b);
    }
    
    createStartButton() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        const buttonY = height - 70;
        
        const buttonGlow = this.add.graphics();
        buttonGlow.fillStyle(0x00ff00, 0.2);
        buttonGlow.fillRoundedRect(width / 2 - 150, buttonY - 45, 300, 80, 15);
        
        const buttonBg = this.add.graphics();
        buttonBg.fillStyle(0x00aa00, 1);
        buttonBg.fillRoundedRect(width / 2 - 140, buttonY - 35, 280, 60, 12);
        buttonBg.lineStyle(3, 0x00ff00);
        buttonBg.strokeRoundedRect(width / 2 - 140, buttonY - 35, 280, 60, 12);
        
        const innerHighlight = this.add.graphics();
        innerHighlight.lineStyle(1, 0x44ff44, 0.5);
        innerHighlight.strokeRoundedRect(width / 2 - 135, buttonY - 30, 270, 50, 10);
        
        const hitArea = this.add.rectangle(width / 2, buttonY, 280, 60, 0x000000, 0)
            .setInteractive({ useHandCursor: true });
        
        const buttonText = this.add.text(width / 2, buttonY, '开 始 游 戏', {
            fontSize: '32px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffffff',
            stroke: '#004400',
            strokeThickness: 3
        }).setOrigin(0.5);
        
        hitArea.on('pointerover', () => {
            buttonBg.clear();
            buttonBg.fillStyle(0x00cc00, 1);
            buttonBg.fillRoundedRect(width / 2 - 145, buttonY - 40, 290, 70, 12);
            buttonBg.lineStyle(3, 0x00ff00);
            buttonBg.strokeRoundedRect(width / 2 - 145, buttonY - 40, 290, 70, 12);
            buttonText.setScale(1.08);
            
            buttonGlow.clear();
            buttonGlow.fillStyle(0x00ff00, 0.3);
            buttonGlow.fillRoundedRect(width / 2 - 155, buttonY - 50, 310, 90, 15);
        });
        
        hitArea.on('pointerout', () => {
            buttonBg.clear();
            buttonBg.fillStyle(0x00aa00, 1);
            buttonBg.fillRoundedRect(width / 2 - 140, buttonY - 35, 280, 60, 12);
            buttonBg.lineStyle(3, 0x00ff00);
            buttonBg.strokeRoundedRect(width / 2 - 140, buttonY - 35, 280, 60, 12);
            buttonText.setScale(1);
            
            buttonGlow.clear();
            buttonGlow.fillStyle(0x00ff00, 0.2);
            buttonGlow.fillRoundedRect(width / 2 - 150, buttonY - 45, 300, 80, 15);
        });
        
        hitArea.on('pointerdown', () => {
            this.cameras.main.fade(500, 0, 0, 0);
            this.time.delayedCall(500, () => {
                this.scene.start('GameScene');
            });
        });
        
        this.tweens.add({
            targets: buttonGlow,
            alpha: 0.3,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
    
    createFooter() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        this.add.text(width / 2, height - 20, '坚持5波僵尸即可获胜！', {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#666666'
        }).setOrigin(0.5);
    }
    
    createDecorations() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        const corners = [
            { x: 60, y: 60 },
            { x: width - 60, y: 60 },
            { x: 60, y: height - 60 },
            { x: width - 60, y: height - 60 }
        ];
        
        corners.forEach((pos, i) => {
            const zombie = this.add.graphics();
            zombie.fillStyle(0x556b2f, 0.3);
            zombie.fillCircle(pos.x, pos.y, 20);
            zombie.fillStyle(0x3a4a1f, 0.3);
            zombie.fillCircle(pos.x, pos.y, 12);
            zombie.lineStyle(2, 0x2a3a0f, 0.5);
            zombie.strokeCircle(pos.x, pos.y, 20);
            
            zombie.fillStyle(0xff0000, 0.5);
            zombie.fillCircle(pos.x - 5, pos.y - 3, 3);
            zombie.fillCircle(pos.x + 5, pos.y - 3, 3);
            
            this.tweens.add({
                targets: zombie,
                alpha: 0.15,
                scaleX: 1.1,
                scaleY: 1.1,
                duration: Phaser.Math.Between(2000, 4000),
                yoyo: true,
                repeat: -1
            });
        });
        
        for (let i = 0; i < 8; i++) {
            const x = Phaser.Math.Between(100, width - 100);
            const y = Phaser.Math.Between(100, height - 100);
            
            const particle = this.add.circle(x, y, 2, 0xff0000, 0.3);
            
            this.tweens.add({
                targets: particle,
                alpha: 0,
                scale: 2,
                duration: Phaser.Math.Between(2000, 4000),
                delay: Phaser.Math.Between(0, 2000),
                repeat: -1,
                onRepeat: () => {
                    particle.x = Phaser.Math.Between(100, width - 100);
                    particle.y = Phaser.Math.Between(100, height - 100);
                    particle.alpha = 0.3;
                    particle.scale = 1;
                }
            });
        }
    }
}
