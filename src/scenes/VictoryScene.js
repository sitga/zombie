class VictoryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'VictoryScene' });
    }
    
    init(data) {
        this.finalScore = data.score || 0;
    }
    
    create() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        this.createBackground();
        this.createContent();
        this.createButtons();
        this.createCelebration();
    }
    
    createBackground() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x001a00, 0x001a00, 0x000a00, 0x000a00, 1);
        bg.fillRect(0, 0, width, height);
        
        for (let i = 0; i < 50; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const size = Phaser.Math.Between(2, 8);
            const color = Phaser.Math.RND.pick([0x00ff00, 0xffff00, 0x00ffff]);
            this.add.circle(x, y, size, color, 0.2);
        }
    }
    
    createContent() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        const titleShadow = this.add.text(width / 2 + 4, 84, '胜利！', {
            fontSize: '100px',
            fontFamily: 'Arial Black, Arial',
            color: '#003300'
        }).setOrigin(0.5);
        
        const title = this.add.text(width / 2, 80, '胜利！', {
            fontSize: '100px',
            fontFamily: 'Arial Black, Arial',
            color: '#00ff00',
            stroke: '#000000',
            strokeThickness: 10
        }).setOrigin(0.5);
        
        this.tweens.add({
            targets: title,
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        this.add.text(width / 2, 170, '🎉 恭喜你成功存活！', {
            fontSize: '28px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);
        
        this.add.text(width / 2, 210, '你击败了所有5波僵尸！', {
            fontSize: '20px',
            fontFamily: 'Arial',
            color: '#88ff88'
        }).setOrigin(0.5);
        
        const statsBg = this.add.graphics();
        statsBg.fillStyle(0x000000, 0.5);
        statsBg.fillRoundedRect(width / 2 - 180, 240, 360, 180, 15);
        statsBg.lineStyle(2, 0x00ff00);
        statsBg.strokeRoundedRect(width / 2 - 180, 240, 360, 180, 15);
        
        this.add.text(width / 2, 270, '最终分数', {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#888888'
        }).setOrigin(0.5);
        
        this.add.text(width / 2, 310, `${this.finalScore}`, {
            fontSize: '56px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);
        
        let rank = 'C';
        let rankColor = '#ffffff';
        let rankDesc = '继续努力！';
        
        if (this.finalScore >= 500) {
            rank = 'S';
            rankColor = '#ff00ff';
            rankDesc = '完美！僵尸杀手！';
        } else if (this.finalScore >= 400) {
            rank = 'A';
            rankColor = '#00ffff';
            rankDesc = '优秀！生存专家！';
        } else if (this.finalScore >= 300) {
            rank = 'B';
            rankColor = '#00ff00';
            rankDesc = '不错！继续加油！';
        }
        
        this.add.text(width / 2, 360, `评级: ${rank}`, {
            fontSize: '36px',
            fontFamily: 'Arial Black, Arial',
            color: rankColor,
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);
        
        this.add.text(width / 2, 400, rankDesc, {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#aaaaaa'
        }).setOrigin(0.5);
    }
    
    createButtons() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        const restartY = height - 120;
        
        const restartBg = this.add.graphics();
        restartBg.fillStyle(0x00aa00, 1);
        restartBg.fillRoundedRect(width / 2 - 280, restartY - 25, 200, 50, 10);
        restartBg.lineStyle(2, 0x00ff00);
        restartBg.strokeRoundedRect(width / 2 - 280, restartY - 25, 200, 50, 10);
        
        const restartHitArea = this.add.rectangle(width / 2 - 180, restartY, 200, 50, 0x000000, 0)
            .setInteractive({ useHandCursor: true });
        
        const restartText = this.add.text(width / 2 - 180, restartY, '🔄 再玩一次', {
            fontSize: '22px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffffff',
            stroke: '#004400',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        restartHitArea.on('pointerover', () => {
            restartBg.clear();
            restartBg.fillStyle(0x00cc00, 1);
            restartBg.fillRoundedRect(width / 2 - 285, restartY - 30, 210, 60, 10);
            restartBg.lineStyle(2, 0x00ff00);
            restartBg.strokeRoundedRect(width / 2 - 285, restartY - 30, 210, 60, 10);
            restartText.setScale(1.05);
        });
        
        restartHitArea.on('pointerout', () => {
            restartBg.clear();
            restartBg.fillStyle(0x00aa00, 1);
            restartBg.fillRoundedRect(width / 2 - 280, restartY - 25, 200, 50, 10);
            restartBg.lineStyle(2, 0x00ff00);
            restartBg.strokeRoundedRect(width / 2 - 280, restartY - 25, 200, 50, 10);
            restartText.setScale(1);
        });
        
        restartHitArea.on('pointerdown', () => {
            this.cameras.main.fade(500, 0, 0, 0);
            this.time.delayedCall(500, () => {
                this.scene.start('GameScene');
            });
        });
        
        const menuY = height - 120;
        
        const menuBg = this.add.graphics();
        menuBg.fillStyle(0x444444, 1);
        menuBg.fillRoundedRect(width / 2 + 80, menuY - 25, 200, 50, 10);
        menuBg.lineStyle(2, 0x666666);
        menuBg.strokeRoundedRect(width / 2 + 80, menuY - 25, 200, 50, 10);
        
        const menuHitArea = this.add.rectangle(width / 2 + 180, menuY, 200, 50, 0x000000, 0)
            .setInteractive({ useHandCursor: true });
        
        const menuText = this.add.text(width / 2 + 180, menuY, '🏠 返回主菜单', {
            fontSize: '22px',
            fontFamily: 'Arial Black, Arial',
            color: '#ffffff',
            stroke: '#222222',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        menuHitArea.on('pointerover', () => {
            menuBg.clear();
            menuBg.fillStyle(0x555555, 1);
            menuBg.fillRoundedRect(width / 2 + 75, menuY - 30, 210, 60, 10);
            menuBg.lineStyle(2, 0x888888);
            menuBg.strokeRoundedRect(width / 2 + 75, menuY - 30, 210, 60, 10);
            menuText.setScale(1.05);
        });
        
        menuHitArea.on('pointerout', () => {
            menuBg.clear();
            menuBg.fillStyle(0x444444, 1);
            menuBg.fillRoundedRect(width / 2 + 80, menuY - 25, 200, 50, 10);
            menuBg.lineStyle(2, 0x666666);
            menuBg.strokeRoundedRect(width / 2 + 80, menuY - 25, 200, 50, 10);
            menuText.setScale(1);
        });
        
        menuHitArea.on('pointerdown', () => {
            this.cameras.main.fade(500, 0, 0, 0);
            this.time.delayedCall(500, () => {
                this.scene.start('StartScene');
            });
        });
    }
    
    createCelebration() {
        const width = GameConfig.GAME_WIDTH;
        const height = GameConfig.GAME_HEIGHT;
        
        for (let i = 0; i < 40; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(height, height + 100);
            const color = Phaser.Math.RND.pick([0x00ff00, 0xffff00, 0x00ffff, 0xff00ff, 0xffffff]);
            
            const particle = this.add.circle(x, y, Phaser.Math.Between(3, 8), color, 0.8);
            
            this.tweens.add({
                targets: particle,
                y: Phaser.Math.Between(-50, height / 2),
                alpha: 0,
                duration: Phaser.Math.Between(2000, 4000),
                delay: Phaser.Math.Between(0, 2000),
                repeat: -1,
                onRepeat: () => {
                    particle.x = Phaser.Math.Between(0, width);
                    particle.y = height + 50;
                    particle.alpha = 0.8;
                }
            });
        }
    }
}
