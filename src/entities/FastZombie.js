class FastZombie extends Zombie {
    constructor(scene, x, y) {
        super(scene, x, y, GameConfig.ZOMBIE.FAST);
        this.type = 'fast';
        this.zigzagPhase = Math.random() * Math.PI * 2;
        this.zigzagSpeed = 3;
        this.zigzagAmplitude = 30;
    }
    
    updateAI() {
        super.updateAI();
    }
    
    updatePosition() {
        if (!this.target || !this.target.isAlive) return;
        
        const angle = Phaser.Math.Angle.Between(
            this.x, this.y,
            this.target.x, this.target.y
        );
        
        this.zigzagPhase += this.zigzagSpeed * (this.scene.game.loop.delta / 1000);
        const zigzagOffset = Math.sin(this.zigzagPhase) * this.zigzagAmplitude;
        
        const perpAngle = angle + Math.PI / 2;
        
        const delta = this.scene.game.loop.delta / 1000;
        this.x += Math.cos(angle) * this.speed * delta;
        this.y += Math.sin(angle) * this.speed * delta;
        
        this.x += Math.cos(perpAngle) * zigzagOffset * delta;
        this.y += Math.sin(perpAngle) * zigzagOffset * delta;
    }
    
    drawZombie() {
        this.graphics.clear();
        
        this.graphics.fillStyle(this.color, 1);
        const points = [
            { x: 0, y: -this.size / 2 },
            { x: this.size / 2, y: this.size / 2 },
            { x: -this.size / 2, y: this.size / 2 }
        ];
        this.graphics.fillTriangle(
            points[0].x, points[0].y,
            points[1].x, points[1].y,
            points[2].x, points[2].y
        );
        
        this.graphics.fillStyle(0xff0000, 1);
        this.graphics.fillCircle(0, 0, this.size / 8);
    }
}
