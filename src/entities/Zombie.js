class Zombie {
    constructor(scene, x, y, config) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.config = config || GameConfig.ZOMBIE.NORMAL;
        
        this.health = this.config.HEALTH;
        this.maxHealth = this.config.HEALTH;
        this.speed = this.config.SPEED;
        this.damage = this.config.DAMAGE;
        this.size = this.config.SIZE;
        this.score = this.config.SCORE;
        this.color = this.config.COLOR;
        
        this.isAlive = true;
        this.target = null;
        this.attackCooldown = 0;
        this.attackDelay = 1000;
        
        this.container = scene.add.container(x, y);
        this.container.setDepth(40);
        
        this.graphics = scene.add.graphics();
        this.drawZombie();
        this.container.add(this.graphics);
        
        this.createHealthBar();
    }
    
    drawZombie() {
        this.graphics.clear();
        
        this.graphics.fillStyle(0x000000, 0.5);
        this.graphics.fillCircle(2, 2, this.size / 2);
        
        this.graphics.fillStyle(this.color, 1);
        this.graphics.fillCircle(0, 0, this.size / 2);
        
        this.graphics.fillStyle(this.darkenColor(this.color), 1);
        this.graphics.fillCircle(0, 0, this.size / 3);
        
        this.graphics.lineStyle(2, 0x000000);
        this.graphics.strokeCircle(0, 0, this.size / 2);
        
        this.drawEyes();
    }
    
    drawEyes() {
        const eyeOffset = this.size / 6;
        const eyeSize = this.size / 10;
        
        this.graphics.fillStyle(0xff0000, 1);
        this.graphics.fillCircle(-eyeOffset, -eyeOffset / 2, eyeSize);
        this.graphics.fillCircle(eyeOffset, -eyeOffset / 2, eyeSize);
        
        this.graphics.fillStyle(0xffff00, 1);
        this.graphics.fillCircle(-eyeOffset, -eyeOffset / 2, eyeSize / 2);
        this.graphics.fillCircle(eyeOffset, -eyeOffset / 2, eyeSize / 2);
    }
    
    darkenColor(color) {
        const r = ((color >> 16) & 0xff) * 0.6;
        const g = ((color >> 8) & 0xff) * 0.6;
        const b = (color & 0xff) * 0.6;
        return (Math.floor(r) << 16) | (Math.floor(g) << 8) | Math.floor(b);
    }
    
    createHealthBar() {
        this.healthBarBg = this.scene.add.graphics();
        this.healthBarBg.fillStyle(0x333333, 1);
        this.healthBarBg.fillRoundedRect(-this.size / 2, -this.size - 12, this.size, 6, 2);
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
            this.healthBar.fillRoundedRect(-this.size / 2 + 1, -this.size - 11, (this.size - 2) * healthPercent, 4, 1);
        }
    }
    
    setTarget(target) {
        this.target = target;
    }
    
    update() {
        if (!this.isAlive || !this.target) return;
        
        this.updateAI();
        this.updatePosition();
        this.updateContainerPosition();
        
        if (this.attackCooldown > 0) {
            this.attackCooldown -= this.scene.game.loop.delta;
        }
    }
    
    updateAI() {
        if (!this.target || !this.target.isAlive) {
            this.findNewTarget();
            return;
        }
        
        const distance = Phaser.Math.Distance.Between(
            this.x, this.y, 
            this.target.x, this.target.y
        );
        
        if (distance < this.size / 2 + GameConfig.PLAYER.SIZE / 2) {
            this.attack();
        }
    }
    
    findNewTarget() {
    }
    
    updatePosition() {
        if (!this.target || !this.target.isAlive) return;
        
        const angle = Phaser.Math.Angle.Between(
            this.x, this.y,
            this.target.x, this.target.y
        );
        
        const delta = this.scene.game.loop.delta / 1000;
        this.x += Math.cos(angle) * this.speed * delta;
        this.y += Math.sin(angle) * this.speed * delta;
    }
    
    updateContainerPosition() {
        this.container.setPosition(this.x, this.y);
    }
    
    attack() {
        if (this.attackCooldown > 0) return;
        
        if (this.target && typeof this.target.takeDamage === 'function') {
            this.target.takeDamage(this.damage);
            this.attackCooldown = this.attackDelay;
        }
    }
    
    takeDamage(amount) {
        if (!this.isAlive) return 0;
        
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
        this.graphics.fillStyle(0xffffff, 1);
        this.graphics.fillCircle(0, 0, this.size / 2);
        
        this.scene.time.delayedCall(50, () => {
            if (this.isAlive) {
                this.drawZombie();
            }
        });
    }
    
    die() {
        this.isAlive = false;
        
        this.graphics.clear();
        this.graphics.fillStyle(0x333333, 0.5);
        this.graphics.fillCircle(0, 0, this.size / 2);
        
        this.healthBar.setVisible(false);
        this.healthBarBg.setVisible(false);
    }
    
    getPosition() {
        return { x: this.x, y: this.y };
    }
    
    getDistanceToTarget() {
        if (!this.target) return Infinity;
        return Phaser.Math.Distance.Between(
            this.x, this.y,
            this.target.x, this.target.y
        );
    }
    
    destroy() {
        this.container.destroy();
    }
}
