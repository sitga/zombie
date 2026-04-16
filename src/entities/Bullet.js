class Bullet {
    constructor(scene, x, y, angle, damage) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.angle = angle;
        this.damage = damage || GameConfig.BULLET.DAMAGE;
        this.speed = GameConfig.BULLET.SPEED;
        this.size = GameConfig.BULLET.SIZE;
        this.active = true;
        
        this.velocityX = Math.cos(angle) * this.speed;
        this.velocityY = Math.sin(angle) * this.speed;
        
        this.container = scene.add.container(x, y);
        this.container.setDepth(45);
        
        this.graphics = scene.add.graphics();
        this.drawBullet();
        this.container.add(this.graphics);
    }
    
    drawBullet() {
        this.graphics.clear();
        
        this.graphics.fillStyle(0xffff00, 0.3);
        this.graphics.fillCircle(0, 0, this.size + 4);
        
        this.graphics.fillStyle(0xffff00, 1);
        this.graphics.fillCircle(0, 0, this.size);
        
        this.graphics.fillStyle(0xffffff, 1);
        this.graphics.fillCircle(0, 0, this.size / 2);
        
        this.graphics.lineStyle(1, 0xffaa00);
        this.graphics.strokeCircle(0, 0, this.size);
    }
    
    update() {
        if (!this.active) return false;
        
        const delta = this.scene.game.loop.delta / 1000;
        this.x += this.velocityX * delta;
        this.y += this.velocityY * delta;
        
        this.container.setPosition(this.x, this.y);
        
        if (this.isOutOfBounds()) {
            this.deactivate();
        }
        
        return this.active;
    }
    
    get isActive() {
        return this.active;
    }
    
    isOutOfBounds() {
        return this.x < -this.size || 
               this.x > GameConfig.GAME_WIDTH + this.size ||
               this.y < -this.size || 
               this.y > GameConfig.GAME_HEIGHT + this.size;
    }
    
    deactivate() {
        this.active = false;
        this.container.setVisible(false);
    }
    
    hit() {
        this.deactivate();
    }
    
    getPosition() {
        return { x: this.x, y: this.y };
    }
    
    destroy() {
        this.container.destroy();
    }
}
