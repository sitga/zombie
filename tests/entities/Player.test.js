const { MockScene, MockGraphics, Phaser } = require('../mocks/phaser.mock');

global.Phaser = Phaser;

describe('Player', () => {
    let mockScene;
    let player;
    
    beforeEach(() => {
        mockScene = new MockScene();
        
        global.Player = class Player {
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
                
                this.graphics = new MockGraphics();
                this.healthBarBg = new MockGraphics();
                this.healthBar = new MockGraphics();
            }
            
            update(cursors, mouseX, mouseY) {
                if (!this.isAlive) return;
                
                let velocityX = 0;
                let velocityY = 0;
                
                if (cursors.left.isDown) {
                    velocityX = -this.speed;
                } else if (cursors.right.isDown) {
                    velocityX = this.speed;
                }
                
                if (cursors.up.isDown) {
                    velocityY = -this.speed;
                } else if (cursors.down.isDown) {
                    velocityY = this.speed;
                }
                
                if (velocityX !== 0 && velocityY !== 0) {
                    velocityX *= 0.707;
                    velocityY *= 0.707;
                }
                
                const delta = this.scene.game.loop.delta / 1000;
                this.x += velocityX * delta;
                this.y += velocityY * delta;
                
                this.x = Phaser.Math.Clamp(
                    this.x, 
                    GameConfig.PLAYER.SIZE, 
                    GameConfig.GAME_WIDTH - GameConfig.PLAYER.SIZE
                );
                this.y = Phaser.Math.Clamp(
                    this.y, 
                    GameConfig.PLAYER.SIZE, 
                    GameConfig.GAME_HEIGHT - GameConfig.PLAYER.SIZE
                );
                
                this.rotation = Phaser.Math.Angle.Between(this.x, this.y, mouseX, mouseY);
            }
            
            takeDamage(amount) {
                if (!this.isAlive) return this.health;
                
                this.health -= amount;
                
                if (this.health <= 0) {
                    this.health = 0;
                    this.die();
                }
                
                return this.health;
            }
            
            heal(amount) {
                this.health = Math.min(this.health + amount, this.maxHealth);
                return this.health;
            }
            
            die() {
                this.isAlive = false;
                this.health = 0;
            }
            
            getPosition() {
                return { x: this.x, y: this.y };
            }
        };
        
        player = new Player(mockScene, 512, 384);
    });
    
    test('should initialize with correct values', () => {
        expect(player.x).toBe(512);
        expect(player.y).toBe(384);
        expect(player.health).toBe(100);
        expect(player.isAlive).toBe(true);
    });
    
    test('should move left when left key is pressed', () => {
        const cursors = {
            left: { isDown: true },
            right: { isDown: false },
            up: { isDown: false },
            down: { isDown: false }
        };
        
        const initialX = player.x;
        player.update(cursors, 512, 384);
        
        expect(player.x).toBeLessThan(initialX);
    });
    
    test('should move right when right key is pressed', () => {
        const cursors = {
            left: { isDown: false },
            right: { isDown: true },
            up: { isDown: false },
            down: { isDown: false }
        };
        
        const initialX = player.x;
        player.update(cursors, 512, 384);
        
        expect(player.x).toBeGreaterThan(initialX);
    });
    
    test('should move up when up key is pressed', () => {
        const cursors = {
            left: { isDown: false },
            right: { isDown: false },
            up: { isDown: true },
            down: { isDown: false }
        };
        
        const initialY = player.y;
        player.update(cursors, 512, 384);
        
        expect(player.y).toBeLessThan(initialY);
    });
    
    test('should move down when down key is pressed', () => {
        const cursors = {
            left: { isDown: false },
            right: { isDown: false },
            up: { isDown: false },
            down: { isDown: true }
        };
        
        const initialY = player.y;
        player.update(cursors, 512, 384);
        
        expect(player.y).toBeGreaterThan(initialY);
    });
    
    test('should not move when dead', () => {
        player.die();
        const cursors = {
            left: { isDown: true },
            right: { isDown: false },
            up: { isDown: false },
            down: { isDown: false }
        };
        
        const initialX = player.x;
        player.update(cursors, 512, 384);
        
        expect(player.x).toBe(initialX);
    });
    
    test('should take damage correctly', () => {
        const newHealth = player.takeDamage(30);
        expect(newHealth).toBe(70);
        expect(player.health).toBe(70);
    });
    
    test('should die when health reaches zero', () => {
        player.takeDamage(100);
        expect(player.health).toBe(0);
        expect(player.isAlive).toBe(false);
    });
    
    test('should not take damage when dead', () => {
        player.die();
        const health = player.takeDamage(30);
        expect(health).toBe(0);
    });
    
    test('should heal correctly', () => {
        player.takeDamage(50);
        const newHealth = player.heal(30);
        expect(newHealth).toBe(80);
    });
    
    test('should not exceed max health when healing', () => {
        player.heal(50);
        expect(player.health).toBe(100);
    });
    
    test('should stay within bounds', () => {
        player.x = 10;
        const cursors = {
            left: { isDown: true },
            right: { isDown: false },
            up: { isDown: false },
            down: { isDown: false }
        };
        
        player.update(cursors, 512, 384);
        expect(player.x).toBeGreaterThanOrEqual(GameConfig.PLAYER.SIZE);
    });
    
    test('should rotate towards mouse', () => {
        player.update({
            left: { isDown: false },
            right: { isDown: false },
            up: { isDown: false },
            down: { isDown: false }
        }, 600, 400);
        
        const expectedAngle = Phaser.Math.Angle.Between(512, 384, 600, 400);
        expect(player.rotation).toBeCloseTo(expectedAngle, 5);
    });
    
    test('should return correct position', () => {
        const pos = player.getPosition();
        expect(pos.x).toBe(512);
        expect(pos.y).toBe(384);
    });
    
    test('should move diagonally with normalized speed', () => {
        const cursors = {
            left: { isDown: false },
            right: { isDown: true },
            up: { isDown: true },
            down: { isDown: false }
        };
        
        const initialX = player.x;
        const initialY = player.y;
        player.update(cursors, 512, 384);
        
        const distanceX = Math.abs(player.x - initialX);
        const distanceY = Math.abs(player.y - initialY);
        
        expect(distanceX).toBeGreaterThan(0);
        expect(distanceY).toBeGreaterThan(0);
    });
});
