class GiantZombie extends Zombie {
    constructor(scene, x, y) {
        super(scene, x, y, GameConfig.ZOMBIE.GIANT);
        this.type = 'giant';
        this.chargeCooldown = 0;
        this.chargeDelay = 5000;
        this.isCharging = false;
        this.chargeSpeed = this.speed * 3;
        this.chargeDuration = 500;
        this.chargeTimer = 0;
        this.chargeDirection = { x: 0, y: 0 };
    }
    
    updateAI() {
        super.updateAI();
        
        if (this.chargeCooldown > 0) {
            this.chargeCooldown -= this.scene.game.loop.delta;
        }
        
        if (this.isCharging) {
            this.chargeTimer -= this.scene.game.loop.delta;
            if (this.chargeTimer <= 0) {
                this.isCharging = false;
            }
        }
        
        const distance = this.getDistanceToTarget();
        if (!this.isCharging && this.chargeCooldown <= 0 && distance < 300 && distance > 100) {
            this.startCharge();
        }
    }
    
    startCharge() {
        if (!this.target) return;
        
        this.isCharging = true;
        this.chargeTimer = this.chargeDuration;
        this.chargeCooldown = this.chargeDelay;
        
        const angle = Phaser.Math.Angle.Between(
            this.x, this.y,
            this.target.x, this.target.y
        );
        this.chargeDirection = {
            x: Math.cos(angle),
            y: Math.sin(angle)
        };
        
        this.flashCharge();
    }
    
    flashCharge() {
        this.graphics.clear();
        this.graphics.fillStyle(0xff00ff, 1);
        this.graphics.fillCircle(0, 0, this.size / 2);
        
        this.scene.time.delayedCall(200, () => {
            if (this.isAlive) {
                this.drawZombie();
            }
        });
    }
    
    updatePosition() {
        if (!this.target || !this.target.isAlive) return;
        
        const delta = this.scene.game.loop.delta / 1000;
        
        if (this.isCharging) {
            this.x += this.chargeDirection.x * this.chargeSpeed * delta;
            this.y += this.chargeDirection.y * this.chargeSpeed * delta;
        } else {
            const angle = Phaser.Math.Angle.Between(
                this.x, this.y,
                this.target.x, this.target.y
            );
            
            this.x += Math.cos(angle) * this.speed * delta;
            this.y += Math.sin(angle) * this.speed * delta;
        }
    }
    
    attack() {
        const originalDamage = this.damage;
        if (this.isCharging) {
            this.damage *= 2;
        }
        super.attack();
        this.damage = originalDamage;
    }
    
    drawZombie() {
        this.graphics.clear();
        
        this.graphics.fillStyle(this.color, 1);
        this.graphics.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        
        this.graphics.fillStyle(this.darkenColor(this.color), 1);
        this.graphics.fillRect(-this.size / 3, -this.size / 3, this.size * 0.66, this.size * 0.66);
        
        this.graphics.lineStyle(3, 0x000000);
        this.graphics.strokeRect(-this.size / 2, -this.size / 2, this.size, this.size);
        
        this.graphics.fillStyle(0xff0000, 1);
        this.graphics.fillCircle(-this.size / 4, -this.size / 6, this.size / 10);
        this.graphics.fillCircle(this.size / 4, -this.size / 6, this.size / 10);
        
        this.graphics.fillStyle(0x000000, 1);
        this.graphics.fillRect(-this.size / 4, this.size / 8, this.size / 2, this.size / 8);
    }
}
