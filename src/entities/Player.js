class Player {
    constructor(scene, x, y) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.health = GameConfig.PLAYER.MAX_HEALTH;
        this.maxHealth = GameConfig.PLAYER.MAX_HEALTH;
        this.speed = GameConfig.PLAYER.SPEED;
        this.isAlive = true;
        this.isReloading = false;
        this.rotation = 0;
        
        this.container = scene.add.container(x, y);
        this.container.setDepth(50);
        
        this.graphics = scene.add.graphics();
        this.drawPlayer();
        this.container.add(this.graphics);
        
        this.createHealthBar();
    }
    
    drawPlayer() {
        this.graphics.clear();
        
        this.graphics.fillStyle(0x004400, 1);
        this.graphics.fillCircle(0, 0, GameConfig.PLAYER.SIZE / 2 + 3);
        
        this.graphics.fillStyle(GameConfig.PLAYER.COLOR, 1);
        this.graphics.fillCircle(0, 0, GameConfig.PLAYER.SIZE / 2);
        
        this.graphics.fillStyle(0x00cc00, 1);
        this.graphics.fillCircle(0, 0, GameConfig.PLAYER.SIZE / 3);
        
        this.graphics.lineStyle(3, 0x00ff00);
        this.graphics.strokeCircle(0, 0, GameConfig.PLAYER.SIZE / 2);
        
        this.graphics.fillStyle(0xffffff, 1);
        this.graphics.fillCircle(0, -GameConfig.PLAYER.SIZE / 4, 3);
        this.graphics.fillCircle(0, -GameConfig.PLAYER.SIZE / 4 - 1, 2);
    }
    
    createHealthBar() {
        this.healthBarBg = this.scene.add.graphics();
        this.healthBarBg.fillStyle(0x333333, 1);
        this.healthBarBg.fillRoundedRect(-25, -GameConfig.PLAYER.SIZE - 15, 50, 8, 3);
        this.container.add(this.healthBarBg);
        
        this.healthBar = this.scene.add.graphics();
        this.updateHealthBar();
        this.container.add(this.healthBar);
    }
    
    updateHealthBar() {
        this.healthBar.clear();
        const healthPercent = this.health / this.maxHealth;
        const color = healthPercent > 0.5 ? 0x00ff00 : 
                      healthPercent > 0.25 ? 0xffff00 : 0xff0000;
        this.healthBar.fillStyle(color, 1);
        if (healthPercent > 0) {
            this.healthBar.fillRoundedRect(-24, -GameConfig.PLAYER.SIZE - 14, 48 * healthPercent, 6, 2);
        }
    }
    
    update(cursors, mouseX, mouseY) {
        if (!this.isAlive) return;
        
        let velocityX = 0;
        let velocityY = 0;
        
        if (cursors.left.isDown || this.scene.wasd.A.isDown) {
            velocityX = -this.speed;
        } else if (cursors.right.isDown || this.scene.wasd.D.isDown) {
            velocityX = this.speed;
        }
        
        if (cursors.up.isDown || this.scene.wasd.W.isDown) {
            velocityY = -this.speed;
        } else if (cursors.down.isDown || this.scene.wasd.S.isDown) {
            velocityY = this.speed;
        }
        
        if (velocityX !== 0 && velocityY !== 0) {
            velocityX *= 0.707;
            velocityY *= 0.707;
        }
        
        this.x += velocityX * (this.scene.game.loop.delta / 1000);
        this.y += velocityY * (this.scene.game.loop.delta / 1000);
        
        const margin = GameConfig.PLAYER.SIZE + 5;
        this.x = Phaser.Math.Clamp(
            this.x, 
            margin, 
            GameConfig.GAME_WIDTH - margin
        );
        this.y = Phaser.Math.Clamp(
            this.y, 
            75 + margin,
            GameConfig.GAME_HEIGHT - margin
        );
        
        this.updateRotation(mouseX, mouseY);
        this.updateContainerPosition();
    }
    
    updateRotation(mouseX, mouseY) {
        const angle = Phaser.Math.Angle.Between(this.x, this.y, mouseX, mouseY);
        this.rotation = angle;
    }
    
    updateContainerPosition() {
        this.container.setPosition(this.x, this.y);
    }
    
    takeDamage(amount) {
        if (!this.isAlive) return this.health;
        
        this.health -= amount;
        this.updateHealthBar();
        
        this.flashDamage();
        
        if (this.health <= 0) {
            this.health = 0;
            this.die();
        }
        
        return this.health;
    }
    
    flashDamage() {
        this.graphics.clear();
        this.graphics.fillStyle(0xff0000, 1);
        this.graphics.fillCircle(0, 0, GameConfig.PLAYER.SIZE / 2);
        
        this.scene.time.delayedCall(100, () => {
            if (this.isAlive) {
                this.drawPlayer();
            }
        });
    }
    
    heal(amount) {
        this.health = Math.min(this.health + amount, this.maxHealth);
        this.updateHealthBar();
        return this.health;
    }
    
    die() {
        this.isAlive = false;
        this.graphics.clear();
        this.graphics.fillStyle(0x666666, 1);
        this.graphics.fillCircle(0, 0, GameConfig.PLAYER.SIZE / 2);
    }
    
    getPosition() {
        return { x: this.x, y: this.y };
    }
    
    destroy() {
        this.container.destroy();
    }
}
