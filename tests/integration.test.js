const { MockScene, Phaser } = require('./mocks/phaser.mock');

global.Phaser = Phaser;

describe('Game Integration Tests', () => {
    describe('Player-Zombie Interaction', () => {
        let mockScene;
        let player;
        let zombie;
        
        beforeEach(() => {
            mockScene = new MockScene();
            
            global.Player = class Player {
                constructor(scene, x, y) {
                    this.scene = scene;
                    this.x = x;
                    this.y = y;
                    this.health = GameConfig.PLAYER.MAX_HEALTH;
                    this.maxHealth = GameConfig.PLAYER.MAX_HEALTH;
                    this.isAlive = true;
                }
                
                takeDamage(amount) {
                    if (!this.isAlive) return this.health;
                    this.health -= amount;
                    if (this.health <= 0) {
                        this.health = 0;
                        this.isAlive = false;
                    }
                    return this.health;
                }
            };
            
            global.Zombie = class Zombie {
                constructor(scene, x, y, config) {
                    this.scene = scene;
                    this.x = x;
                    this.y = y;
                    this.config = config;
                    this.health = config.HEALTH;
                    this.damage = config.DAMAGE;
                    this.size = config.SIZE;
                    this.isAlive = true;
                    this.target = null;
                    this.attackCooldown = 0;
                }
                
                setTarget(target) {
                    this.target = target;
                }
                
                attack() {
                    if (this.attackCooldown > 0 || !this.target) return;
                    this.target.takeDamage(this.damage);
                    this.attackCooldown = 1000;
                }
                
                takeDamage(amount) {
                    if (!this.isAlive) return 0;
                    this.health -= amount;
                    if (this.health <= 0) {
                        this.health = 0;
                        this.isAlive = false;
                    }
                    return this.health;
                }
            };
            
            player = new Player(mockScene, 500, 400);
            zombie = new Zombie(mockScene, 500, 400, GameConfig.ZOMBIE.NORMAL);
        });
        
        test('zombie should damage player', () => {
            zombie.setTarget(player);
            zombie.attack();
            
            expect(player.health).toBe(90);
        });
        
        test('player should die after enough damage', () => {
            zombie.setTarget(player);
            
            for (let i = 0; i < 10; i++) {
                zombie.attackCooldown = 0;
                zombie.attack();
            }
            
            expect(player.isAlive).toBe(false);
        });
        
        test('fast zombie should deal less damage', () => {
            const fastZombie = new Zombie(mockScene, 500, 400, GameConfig.ZOMBIE.FAST);
            fastZombie.setTarget(player);
            fastZombie.attack();
            
            expect(player.health).toBe(92);
        });
        
        test('giant zombie should deal more damage', () => {
            const giantZombie = new Zombie(mockScene, 500, 400, GameConfig.ZOMBIE.GIANT);
            giantZombie.setTarget(player);
            giantZombie.attack();
            
            expect(player.health).toBe(75);
        });
    });
    
    describe('Bullet-Zombie Interaction', () => {
        let mockScene;
        let bullet;
        let zombie;
        
        beforeEach(() => {
            mockScene = new MockScene();
            
            global.Bullet = class Bullet {
                constructor(scene, x, y, angle) {
                    this.scene = scene;
                    this.x = x;
                    this.y = y;
                    this.damage = GameConfig.BULLET.DAMAGE;
                    this.isActive = true;
                }
                
                deactivate() {
                    this.isActive = false;
                }
            };
            
            global.Zombie = class Zombie {
                constructor(scene, x, y, config) {
                    this.scene = scene;
                    this.x = x;
                    this.y = y;
                    this.health = config.HEALTH;
                    this.size = config.SIZE;
                    this.isAlive = true;
                }
                
                takeDamage(amount) {
                    if (!this.isAlive) return 0;
                    this.health -= amount;
                    if (this.health <= 0) {
                        this.health = 0;
                        this.isAlive = false;
                    }
                    return this.health;
                }
            };
        });
        
        test('bullet should damage zombie', () => {
            bullet = new Bullet(mockScene, 100, 100, 0);
            zombie = new Zombie(mockScene, 100, 100, GameConfig.ZOMBIE.NORMAL);
            
            zombie.takeDamage(bullet.damage);
            
            expect(zombie.health).toBe(25);
        });
        
        test('normal zombie should die after 2 bullets', () => {
            bullet = new Bullet(mockScene, 100, 100, 0);
            zombie = new Zombie(mockScene, 100, 100, GameConfig.ZOMBIE.NORMAL);
            
            zombie.takeDamage(bullet.damage);
            zombie.takeDamage(bullet.damage);
            
            expect(zombie.isAlive).toBe(false);
        });
        
        test('fast zombie should die after 2 bullets', () => {
            bullet = new Bullet(mockScene, 100, 100, 0);
            zombie = new Zombie(mockScene, 100, 100, GameConfig.ZOMBIE.FAST);
            
            zombie.takeDamage(bullet.damage);
            expect(zombie.health).toBe(5);
            
            zombie.takeDamage(bullet.damage);
            expect(zombie.isAlive).toBe(false);
        });
        
        test('giant zombie should survive multiple bullets', () => {
            bullet = new Bullet(mockScene, 100, 100, 0);
            zombie = new Zombie(mockScene, 100, 100, GameConfig.ZOMBIE.GIANT);
            
            for (let i = 0; i < 8; i++) {
                zombie.takeDamage(bullet.damage);
            }
            
            expect(zombie.isAlive).toBe(false);
        });
    });
    
    describe('Wave Progression', () => {
        let mockScene;
        let waveManager;
        
        beforeEach(() => {
            mockScene = new MockScene();
            
            global.WaveManager = class WaveManager {
                constructor(scene) {
                    this.scene = scene;
                    this.currentWave = 0;
                    this.totalWaves = GameConfig.WAVE.TOTAL_WAVES;
                    this.zombiesRemaining = 0;
                    this.zombiesToSpawn = 0;
                    this.isWaveActive = false;
                }
                
                startNextWave() {
                    if (this.currentWave >= this.totalWaves) return false;
                    
                    this.currentWave++;
                    this.zombiesToSpawn = this.calculateZombiesForWave(this.currentWave);
                    this.zombiesRemaining = this.zombiesToSpawn;
                    this.isWaveActive = true;
                    
                    return true;
                }
                
                calculateZombiesForWave(wave) {
                    return GameConfig.WAVE.BASE_ZOMBIE_COUNT + (wave - 1) * GameConfig.WAVE.ZOMBIE_INCREMENT;
                }
                
                onZombieKilled() {
                    this.zombiesRemaining--;
                    if (this.zombiesRemaining <= 0) {
                        this.isWaveActive = false;
                    }
                }
            };
            
            waveManager = new WaveManager(mockScene);
        });
        
        test('should progress through waves correctly', () => {
            waveManager.startNextWave();
            expect(waveManager.currentWave).toBe(1);
            
            waveManager.startNextWave();
            expect(waveManager.currentWave).toBe(2);
        });
        
        test('should increase zombie count each wave', () => {
            waveManager.startNextWave();
            const wave1Count = waveManager.zombiesToSpawn;
            
            waveManager.startNextWave();
            const wave2Count = waveManager.zombiesToSpawn;
            
            expect(wave2Count).toBeGreaterThan(wave1Count);
        });
        
        test('should track remaining zombies', () => {
            waveManager.startNextWave();
            
            for (let i = 0; i < 5; i++) {
                waveManager.onZombieKilled();
            }
            
            expect(waveManager.zombiesRemaining).toBe(0);
            expect(waveManager.isWaveActive).toBe(false);
        });
        
        test('should not exceed 5 waves', () => {
            for (let i = 0; i < 6; i++) {
                waveManager.startNextWave();
            }
            
            expect(waveManager.currentWave).toBe(5);
        });
    });
    
    describe('Score System', () => {
        test('should calculate score correctly for normal zombie', () => {
            expect(GameConfig.ZOMBIE.NORMAL.SCORE).toBe(10);
        });
        
        test('should calculate score correctly for fast zombie', () => {
            expect(GameConfig.ZOMBIE.FAST.SCORE).toBe(15);
        });
        
        test('should calculate score correctly for giant zombie', () => {
            expect(GameConfig.ZOMBIE.GIANT.SCORE).toBe(30);
        });
        
        test('giant zombie should give most points', () => {
            expect(GameConfig.ZOMBIE.GIANT.SCORE).toBeGreaterThan(GameConfig.ZOMBIE.FAST.SCORE);
            expect(GameConfig.ZOMBIE.FAST.SCORE).toBeGreaterThan(GameConfig.ZOMBIE.NORMAL.SCORE);
        });
    });
    
    describe('Game Balance', () => {
        test('player should survive 10 normal zombie hits', () => {
            const playerHealth = GameConfig.PLAYER.MAX_HEALTH;
            const zombieDamage = GameConfig.ZOMBIE.NORMAL.DAMAGE;
            
            const hitsToKill = Math.ceil(playerHealth / zombieDamage);
            expect(hitsToKill).toBe(10);
        });
        
        test('player should survive 4 giant zombie hits', () => {
            const playerHealth = GameConfig.PLAYER.MAX_HEALTH;
            const giantDamage = GameConfig.ZOMBIE.GIANT.DAMAGE;
            
            const hitsToKill = Math.ceil(playerHealth / giantDamage);
            expect(hitsToKill).toBe(4);
        });
        
        test('bullets needed to kill each zombie type', () => {
            const bulletDamage = GameConfig.BULLET.DAMAGE;
            
            const normalBullets = Math.ceil(GameConfig.ZOMBIE.NORMAL.HEALTH / bulletDamage);
            const fastBullets = Math.ceil(GameConfig.ZOMBIE.FAST.HEALTH / bulletDamage);
            const giantBullets = Math.ceil(GameConfig.ZOMBIE.GIANT.HEALTH / bulletDamage);
            
            expect(normalBullets).toBe(2);
            expect(fastBullets).toBe(2);
            expect(giantBullets).toBe(8);
        });
        
        test('total zombies across all waves', () => {
            let totalZombies = 0;
            for (let wave = 1; wave <= 5; wave++) {
                totalZombies += GameConfig.WAVE.BASE_ZOMBIE_COUNT + (wave - 1) * GameConfig.WAVE.ZOMBIE_INCREMENT;
            }
            
            expect(totalZombies).toBe(55);
        });
    });
});
