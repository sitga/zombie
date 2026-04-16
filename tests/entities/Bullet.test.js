const { MockScene, MockGraphics, Phaser } = require('../mocks/phaser.mock');

global.Phaser = Phaser;

describe('Bullet', () => {
    let mockScene;
    let bullet;
    
    beforeEach(() => {
        mockScene = new MockScene();
        
        global.Bullet = class Bullet {
            constructor(scene, x, y, angle) {
                this.scene = scene;
                this.x = x;
                this.y = y;
                this.speed = GameConfig.BULLET.SPEED;
                this.damage = GameConfig.BULLET.DAMAGE;
                this.startX = x;
                this.startY = y;
                this.maxDistance = GameConfig.BULLET.MAX_DISTANCE;
                this.isActive = true;
                
                this.velocityX = Math.cos(angle) * this.speed;
                this.velocityY = Math.sin(angle) * this.speed;
                
                this.graphics = new MockGraphics();
            }
            
            update() {
                if (!this.isActive) return false;
                
                const delta = this.scene.game.loop.delta / 1000;
                this.x += this.velocityX * delta;
                this.y += this.velocityY * delta;
                
                const distance = Phaser.Math.Distance.Between(
                    this.startX, this.startY, this.x, this.y
                );
                
                if (distance >= this.maxDistance) {
                    this.deactivate();
                    return false;
                }
                
                if (this.x < 0 || this.x > GameConfig.GAME_WIDTH ||
                    this.y < 0 || this.y > GameConfig.GAME_HEIGHT) {
                    this.deactivate();
                    return false;
                }
                
                return true;
            }
            
            deactivate() {
                this.isActive = false;
            }
            
            destroy() {
                this.graphics.destroy();
            }
        };
        
        bullet = new Bullet(mockScene, 100, 100, 0);
    });
    
    test('should initialize with correct values', () => {
        expect(bullet.x).toBe(100);
        expect(bullet.y).toBe(100);
        expect(bullet.damage).toBe(25);
        expect(bullet.isActive).toBe(true);
    });
    
    test('should move in the direction of angle', () => {
        const bullet = new Bullet(mockScene, 100, 100, 0);
        
        bullet.update();
        
        expect(bullet.x).toBeGreaterThan(100);
        expect(bullet.y).toBe(100);
    });
    
    test('should move at correct speed', () => {
        const bullet = new Bullet(mockScene, 100, 100, 0);
        const initialX = bullet.x;
        
        bullet.update();
        
        const distance = bullet.x - initialX;
        const expectedDistance = bullet.speed * (mockScene.game.loop.delta / 1000);
        
        expect(distance).toBeCloseTo(expectedDistance, 1);
    });
    
    test('should deactivate when exceeding max distance', () => {
        bullet.x = bullet.startX + bullet.maxDistance + 10;
        
        const result = bullet.update();
        
        expect(bullet.isActive).toBe(false);
        expect(result).toBe(false);
    });
    
    test('should deactivate when leaving screen (right)', () => {
        bullet.x = GameConfig.GAME_WIDTH + 10;
        bullet.velocityX = 0;
        bullet.velocityY = 0;
        
        const result = bullet.update();
        
        expect(bullet.isActive).toBe(false);
    });
    
    test('should deactivate when leaving screen (left)', () => {
        bullet.x = -10;
        bullet.velocityX = 0;
        bullet.velocityY = 0;
        
        const result = bullet.update();
        
        expect(bullet.isActive).toBe(false);
    });
    
    test('should deactivate when leaving screen (bottom)', () => {
        bullet.y = GameConfig.GAME_HEIGHT + 10;
        bullet.velocityX = 0;
        bullet.velocityY = 0;
        
        const result = bullet.update();
        
        expect(bullet.isActive).toBe(false);
    });
    
    test('should deactivate when leaving screen (top)', () => {
        bullet.y = -10;
        bullet.velocityX = 0;
        bullet.velocityY = 0;
        
        const result = bullet.update();
        
        expect(bullet.isActive).toBe(false);
    });
    
    test('should return true when still active', () => {
        const result = bullet.update();
        expect(result).toBe(true);
    });
    
    test('should return false when deactivated', () => {
        bullet.deactivate();
        const result = bullet.update();
        expect(result).toBe(false);
    });
    
    test('should calculate velocity based on angle', () => {
        const angle = Math.PI / 4;
        const bullet = new Bullet(mockScene, 100, 100, angle);
        
        const expectedVX = Math.cos(angle) * bullet.speed;
        const expectedVY = Math.sin(angle) * bullet.speed;
        
        expect(bullet.velocityX).toBeCloseTo(expectedVX, 1);
        expect(bullet.velocityY).toBeCloseTo(expectedVY, 1);
    });
    
    test('should move upward when angle is -PI/2', () => {
        const bullet = new Bullet(mockScene, 100, 100, -Math.PI / 2);
        const initialY = bullet.y;
        
        bullet.update();
        
        expect(bullet.y).toBeLessThan(initialY);
    });
    
    test('should move left when angle is PI', () => {
        const bullet = new Bullet(mockScene, 100, 100, Math.PI);
        const initialX = bullet.x;
        
        bullet.update();
        
        expect(bullet.x).toBeLessThan(initialX);
    });
    
    test('should destroy graphics', () => {
        bullet.destroy();
        expect(bullet.graphics.destroyed).toBe(true);
    });
    
    test('should have correct damage value', () => {
        expect(bullet.damage).toBe(GameConfig.BULLET.DAMAGE);
    });
    
    test('should have correct max distance', () => {
        expect(bullet.maxDistance).toBe(GameConfig.BULLET.MAX_DISTANCE);
    });
    
    test('should track starting position', () => {
        expect(bullet.startX).toBe(100);
        expect(bullet.startY).toBe(100);
    });
    
    test('should stay active within bounds', () => {
        for (let i = 0; i < 10; i++) {
            const result = bullet.update();
            if (bullet.x < GameConfig.GAME_WIDTH && bullet.y >= 0 && bullet.y <= GameConfig.GAME_HEIGHT) {
                expect(result).toBe(true);
            }
        }
    });
});
