class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }
    
    init(data) {
        this.finalScore = data.score || 0;
        this.reachedWave = data.wave || 0;
    }
    
    create() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        this.createBackground();
        this.createContent();
        this.createButtons();
    }
    
    createBackground() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a0000, 0x1a0000, 0x0a0000, 0x0a0000, 1);
        bg.fillRect(0, 0, width, height);
        
        for (let i = 0; i < 30; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const size = Phaser.Math.Between(10, 30);
            this.add.circle(x, y, size, 0x330000, 0.3);
        }
        
        for (let i = 0; i < 15; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const size = Phaser.Math.Between(20, 50);
            const zombie = this.add.graphics();
            zombie.fillStyle(0x556b2f, 0.2);
            zombie.fillCircle(x, y, size);
            
            this.tweens.add({
                targets: zombie,
                alpha: 0.1,
                scale: 1.2,
                duration: Phaser.Math.Between(2000, 4000),
                yoyo: true,
                repeat: -1
            });
        }
    }
    
    createContent() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        const titleShadow = this.add.text(width / 2 + 4, 124, '游戏结束', {
            fontSize: '80px',
            fontFamily: 'Arial Black, Arial',
            color: '#330000'
        }).setOrigin(0.5);
        
        const title = this.add.text(width / 2, 120, '游戏结束', {
            fontSize: '80px',
            fontFamily: 'Arial Black, Arial',
            color: '#ff0000',
            stroke: '#000000',
            strokeThickness: 8
        }).setOrigin(0.5);
        
        this.tweens.add({
            targets: title,
            scaleX: 1.03,
            scaleY: 1.03,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        this.add.text(width / 2, 200, '💀 你被僵尸包围了...', {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#aaaaaa',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        const statsBg = this.add.graphics();
        statsBg.fillStyle(0x000000, 0.5);
        statsBg.fillRoundedRect(width / 2 - 180, 250, 360, 120, 15);
        statsBg.lineStyle(2, 0x666666);
        statsBg.strokeRoundedRect(width / 2 - 180, 250, 360, 120, 15);
        
        this.add.text(width / 2, 280, '最终分数', {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);
        
        this.add.text(width / 2, 320, `${this.finalScore}`, {
            fontSize: '48px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);
        
        this.add.text(width / 2, 355, `坚持到第 ${this.reachedWave} 波`, {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#aaaaaa'
        }).setOrigin(0.5);
    }
    
    createButtons() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        const buttonY = height - 150;
        
        const restartBg = this.add.graphics();
        restartBg.fillStyle(0xaa0000, 1);
        restartBg.fillRoundedRect(width / 2 - 130, buttonY - 25, 260, 50, 10);
        restartBg.lineStyle(2, 0xff0000);
        restartBg.strokeRoundedRect(width / 2 - 130, buttonY - 25, 260, 50, 10);
        
        const restartHitArea = this.add.rectangle(width / 2, buttonY, 260, 50, 0x000000, 0)
            .setInteractive({ useHandCursor: true });
        
        const restartText = this.add.text(width / 2, buttonY, '🔄 重新开始', {
            fontSize: '24px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffffff',
            stroke: '#440000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        restartHitArea.on('pointerover', () => {
            restartBg.clear();
            restartBg.fillStyle(0xcc0000, 1);
            restartBg.fillRoundedRect(width / 2 - 135, buttonY - 30, 270, 60, 10);
            restartBg.lineStyle(2, 0xff3333);
            restartBg.strokeRoundedRect(width / 2 - 135, buttonY - 30, 270, 60, 10);
            restartText.setScale(1.05);
        });
        
        restartHitArea.on('pointerout', () => {
            restartBg.clear();
            restartBg.fillStyle(0xaa0000, 1);
            restartBg.fillRoundedRect(width / 2 - 130, buttonY - 25, 260, 50, 10);
            restartBg.lineStyle(2, 0xff0000);
            restartBg.strokeRoundedRect(width / 2 - 130, buttonY - 25, 260, 50, 10);
            restartText.setScale(1);
        });
        
        restartHitArea.on('pointerdown', () => {
            this.cameras.main.fade(500, 0, 0, 0);
            this.time.delayedCall(500, () => {
                this.scene.start('GameScene');
            });
        });
        
        const menuY = height - 80;
        
        const menuBg = this.add.graphics();
        menuBg.fillStyle(0x444444, 1);
        menuBg.fillRoundedRect(width / 2 - 130, menuY - 25, 260, 50, 10);
        menuBg.lineStyle(2, 0x666666);
        menuBg.strokeRoundedRect(width / 2 - 130, menuY - 25, 260, 50, 10);
        
        const menuHitArea = this.add.rectangle(width / 2, menuY, 260, 50, 0x000000, 0)
            .setInteractive({ useHandCursor: true });
        
        const menuText = this.add.text(width / 2, menuY, '🏠 返回主菜单', {
            fontSize: '24px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffffff',
            stroke: '#222222',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        menuHitArea.on('pointerover', () => {
            menuBg.clear();
            menuBg.fillStyle(0x555555, 1);
            menuBg.fillRoundedRect(width / 2 - 135, menuY - 30, 270, 60, 10);
            menuBg.lineStyle(2, 0x888888);
            menuBg.strokeRoundedRect(width / 2 - 135, menuY - 30, 270, 60, 10);
            menuText.setScale(1.05);
        });
        
        menuHitArea.on('pointerout', () => {
            menuBg.clear();
            menuBg.fillStyle(0x444444, 1);
            menuBg.fillRoundedRect(width / 2 - 130, menuY - 25, 260, 50, 10);
            menuBg.lineStyle(2, 0x666666);
            menuBg.strokeRoundedRect(width / 2 - 130, menuY - 25, 260, 50, 10);
            menuText.setScale(1);
        });
        
        menuHitArea.on('pointerdown', () => {
            this.cameras.main.fade(500, 0, 0, 0);
            this.time.delayedCall(500, () => {
                this.scene.start('StartScene');
            });
        });
    }
}
