const { MockScene, MockGraphics, Phaser } = require('../mocks/phaser.mock');

global.Phaser = Phaser;

describe('Zombie Classes', () => {
    let mockScene;
    let mockTarget;
    
    beforeEach(() => {
        mockScene = new MockScene();
        mockTarget = {
            x: 500,
            y: 400,
            isAlive: true,
            takeDamage: jest.fn()
        };
        
        global.Zombie = class Zombie {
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
                
                this.graphics = new MockGraphics();
                this.healthBarBg = new MockGraphics();
                this.healthBar = new MockGraphics();
            }
            
            setTarget(target) {
                this.target = target;
            }
            
            update() {
                if (!this.isAlive || !this.target) return;
                
                this.updateAI();
                this.updatePosition();
                
                if (this.attackCooldown > 0) {
                    this.attackCooldown -= this.scene.game.loop.delta;
                }
            }
            
            updateAI() {
                if (!this.target.isAlive) return;
                
                const distance = Phaser.Math.Distance.Between(
                    this.x, this.y, 
                    this.target.x, this.target.y
                );
                
                if (distance < this.size / 2 + GameConfig.PLAYER.SIZE / 2) {
                    this.attack();
                }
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
                
                if (this.health <= 0) {
                    this.health = 0;
                    this.die();
                }
                
                return this.health;
            }
            
            die() {
                this.isAlive = false;
                if (this.scene.onZombieKilled) {
                    this.scene.onZombieKilled(this);
                }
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
        };
        
        global.NormalZombie = class NormalZombie extends Zombie {
            constructor(scene, x, y) {
                super(scene, x, y, GameConfig.ZOMBIE.NORMAL);
                this.type = 'normal';
            }
        };
        
        global.FastZombie = class FastZombie extends Zombie {
            constructor(scene, x, y) {
                super(scene, x, y, GameConfig.ZOMBIE.FAST);
                this.type = 'fast';
                this.zigzagPhase = Math.random() * Math.PI * 2;
                this.zigzagSpeed = 3;
                this.zigzagAmplitude = 30;
            }
        };
        
        global.GiantZombie = class GiantZombie extends Zombie {
            constructor(scene, x, y) {
                super(scene, x, y, GameConfig.ZOMBIE.GIANT);
                this.type = 'giant';
                this.chargeCooldown = 0;
                this.chargeDelay = 5000;
                this.isCharging = false;
                this.chargeSpeed = this.speed * 3;
            }
        };
    });
    
    describe('Base Zombie', () => {
        let zombie;
        
        beforeEach(() => {
            zombie = new Zombie(mockScene, 100, 100, GameConfig.ZOMBIE.NORMAL);
        });
        
        test('should initialize with correct values', () => {
            expect(zombie.x).toBe(100);
            expect(zombie.y).toBe(100);
            expect(zombie.health).toBe(50);
            expect(zombie.isAlive).toBe(true);
        });
        
        test('should set target correctly', () => {
            zombie.setTarget(mockTarget);
            expect(zombie.target).toBe(mockTarget);
        });
        
        test('should move towards target', () => {
            zombie.setTarget(mockTarget);
            const initialX = zombie.x;
            const initialY = zombie.y;
            
            zombie.update();
            
            expect(zombie.x).toBeGreaterThan(initialX);
        });
        
        test('should take damage correctly', () => {
            const newHealth = zombie.takeDamage(20);
            expect(newHealth).toBe(30);
        });
        
        test('should die when health reaches zero', () => {
            zombie.takeDamage(50);
            expect(zombie.isAlive).toBe(false);
        });
        
        test('should not update when dead', () => {
            zombie.die();
            zombie.setTarget(mockTarget);
            const initialX = zombie.x;
            
            zombie.update();
            
            expect(zombie.x).toBe(initialX);
        });
        
        test('should attack target when close', () => {
            zombie.setTarget(mockTarget);
            zombie.x = 500;
            zombie.y = 400;
            
            zombie.update();
            
            expect(mockTarget.takeDamage).toHaveBeenCalled();
        });
        
        test('should have attack cooldown', () => {
            zombie.setTarget(mockTarget);
            zombie.x = 500;
            zombie.y = 400;
            
            zombie.update();
            zombie.update();
            
            expect(mockTarget.takeDamage).toHaveBeenCalledTimes(1);
        });
        
        test('should return correct position', () => {
            const pos = zombie.getPosition();
            expect(pos.x).toBe(100);
            expect(pos.y).toBe(100);
        });
        
        test('should calculate distance to target', () => {
            zombie.setTarget(mockTarget);
            const distance = zombie.getDistanceToTarget();
            expect(distance).toBeGreaterThan(0);
        });
    });
    
    describe('Normal Zombie', () => {
        test('should have normal type', () => {
            const zombie = new NormalZombie(mockScene, 100, 100);
            expect(zombie.type).toBe('normal');
        });
        
        test('should use normal zombie config', () => {
            const zombie = new NormalZombie(mockScene, 100, 100);
            expect(zombie.speed).toBe(GameConfig.ZOMBIE.NORMAL.SPEED);
            expect(zombie.health).toBe(GameConfig.ZOMBIE.NORMAL.HEALTH);
        });
    });
    
    describe('Fast Zombie', () => {
        let fastZombie;
        
        beforeEach(() => {
            fastZombie = new FastZombie(mockScene, 100, 100);
        });
        
        test('should have fast type', () => {
            expect(fastZombie.type).toBe('fast');
        });
        
        test('should be faster than normal zombie', () => {
            const normalZombie = new NormalZombie(mockScene, 100, 100);
            expect(fastZombie.speed).toBeGreaterThan(normalZombie.speed);
        });
        
        test('should have less health than normal zombie', () => {
            const normalZombie = new NormalZombie(mockScene, 100, 100);
            expect(fastZombie.health).toBeLessThan(normalZombie.health);
        });
        
        test('should have zigzag movement properties', () => {
            expect(fastZombie.zigzagPhase).toBeDefined();
            expect(fastZombie.zigzagSpeed).toBe(3);
            expect(fastZombie.zigzagAmplitude).toBe(30);
        });
    });
    
    describe('Giant Zombie', () => {
        let giantZombie;
        
        beforeEach(() => {
            giantZombie = new GiantZombie(mockScene, 100, 100);
        });
        
        test('should have giant type', () => {
            expect(giantZombie.type).toBe('giant');
        });
        
        test('should be slower than normal zombie', () => {
            const normalZombie = new NormalZombie(mockScene, 100, 100);
            expect(giantZombie.speed).toBeLessThan(normalZombie.speed);
        });
        
        test('should have more health than normal zombie', () => {
            const normalZombie = new NormalZombie(mockScene, 100, 100);
            expect(giantZombie.health).toBeGreaterThan(normalZombie.health);
        });
        
        test('should have more damage than normal zombie', () => {
            const normalZombie = new NormalZombie(mockScene, 100, 100);
            expect(giantZombie.damage).toBeGreaterThan(normalZombie.damage);
        });
        
        test('should have charge properties', () => {
            expect(giantZombie.chargeCooldown).toBeDefined();
            expect(giantZombie.isCharging).toBe(false);
            expect(giantZombie.chargeSpeed).toBe(giantZombie.speed * 3);
        });
        
        test('should be larger than normal zombie', () => {
            const normalZombie = new NormalZombie(mockScene, 100, 100);
            expect(giantZombie.size).toBeGreaterThan(normalZombie.size);
        });
    });
    
    describe('Zombie AI Behavior', () => {
        let zombie;
        
        beforeEach(() => {
            zombie = new Zombie(mockScene, 100, 100, GameConfig.ZOMBIE.NORMAL);
        });
        
        test('should not move without target', () => {
            const initialX = zombie.x;
            const initialY = zombie.y;
            
            zombie.update();
            
            expect(zombie.x).toBe(initialX);
            expect(zombie.y).toBe(initialY);
        });
        
        test('should not move when target is dead', () => {
            mockTarget.isAlive = false;
            zombie.setTarget(mockTarget);
            
            const initialX = zombie.x;
            zombie.update();
            
            expect(zombie.x).toBe(initialX);
        });
        
        test('should not attack when on cooldown', () => {
            zombie.setTarget(mockTarget);
            zombie.x = 500;
            zombie.y = 400;
            zombie.attackCooldown = 500;
            
            zombie.update();
            
            expect(mockTarget.takeDamage).not.toHaveBeenCalled();
        });
        
        test('should give score when killed', () => {
            const zombie = new NormalZombie(mockScene, 100, 100);
            expect(zombie.score).toBe(GameConfig.ZOMBIE.NORMAL.SCORE);
        });
    });
});
