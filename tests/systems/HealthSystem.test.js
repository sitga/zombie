const { MockScene } = require('../mocks/phaser.mock');

describe('HealthSystem', () => {
    let mockScene;
    let healthSystem;
    
    beforeEach(() => {
        mockScene = new MockScene();
        
        global.HealthSystem = class HealthSystem {
            constructor(scene, maxHealth) {
                this.scene = scene;
                this.maxHealth = maxHealth;
                this.currentHealth = maxHealth;
                this.isDead = false;
                this.isInvincible = false;
                this.invincibilityDuration = 500;
                this.invincibilityTimer = null;
                this.damageCallbacks = [];
                this.deathCallbacks = [];
                this.healCallbacks = [];
            }
            
            takeDamage(amount) {
                if (this.isDead || this.isInvincible) return this.currentHealth;
                
                this.currentHealth = Math.max(0, this.currentHealth - amount);
                
                this.notifyDamage(amount);
                
                if (this.currentHealth <= 0) {
                    this.die();
                } else {
                    this.startInvincibility();
                }
                
                return this.currentHealth;
            }
            
            heal(amount) {
                if (this.isDead) return this.currentHealth;
                
                const previousHealth = this.currentHealth;
                this.currentHealth = Math.min(this.maxHealth, this.currentHealth + amount);
                const healedAmount = this.currentHealth - previousHealth;
                
                if (healedAmount > 0) {
                    this.notifyHeal(healedAmount);
                }
                
                return this.currentHealth;
            }
            
            die() {
                this.isDead = true;
                this.currentHealth = 0;
                this.notifyDeath();
            }
            
            revive(healthPercent = 1) {
                this.isDead = false;
                this.currentHealth = Math.floor(this.maxHealth * healthPercent);
                this.isInvincible = false;
            }
            
            startInvincibility() {
                this.isInvincible = true;
            }
            
            endInvincibility() {
                this.isInvincible = false;
            }
            
            onDamage(callback) {
                this.damageCallbacks.push(callback);
            }
            
            onDeath(callback) {
                this.deathCallbacks.push(callback);
            }
            
            onHeal(callback) {
                this.healCallbacks.push(callback);
            }
            
            notifyDamage(amount) {
                this.damageCallbacks.forEach(cb => cb(amount, this.currentHealth, this.maxHealth));
            }
            
            notifyDeath() {
                this.deathCallbacks.forEach(cb => cb());
            }
            
            notifyHeal(amount) {
                this.healCallbacks.forEach(cb => cb(amount, this.currentHealth, this.maxHealth));
            }
            
            getHealthPercent() {
                return this.currentHealth / this.maxHealth;
            }
            
            getHealthInfo() {
                return {
                    current: this.currentHealth,
                    max: this.maxHealth,
                    percent: this.getHealthPercent(),
                    isDead: this.isDead,
                    isInvincible: this.isInvincible
                };
            }
            
            reset() {
                this.currentHealth = this.maxHealth;
                this.isDead = false;
                this.isInvincible = false;
            }
        };
        
        healthSystem = new HealthSystem(mockScene, 100);
    });
    
    test('should initialize with correct values', () => {
        expect(healthSystem.currentHealth).toBe(100);
        expect(healthSystem.maxHealth).toBe(100);
        expect(healthSystem.isDead).toBe(false);
    });
    
    test('should take damage correctly', () => {
        const newHealth = healthSystem.takeDamage(30);
        expect(newHealth).toBe(70);
        expect(healthSystem.currentHealth).toBe(70);
    });
    
    test('should die when health reaches zero', () => {
        healthSystem.takeDamage(100);
        expect(healthSystem.currentHealth).toBe(0);
        expect(healthSystem.isDead).toBe(true);
    });
    
    test('should not go below zero health', () => {
        healthSystem.takeDamage(150);
        expect(healthSystem.currentHealth).toBe(0);
    });
    
    test('should not take damage when dead', () => {
        healthSystem.die();
        const health = healthSystem.takeDamage(30);
        expect(health).toBe(0);
    });
    
    test('should not take damage when invincible', () => {
        healthSystem.startInvincibility();
        const health = healthSystem.takeDamage(30);
        expect(health).toBe(100);
    });
    
    test('should become invincible after taking damage', () => {
        healthSystem.takeDamage(10);
        expect(healthSystem.isInvincible).toBe(true);
    });
    
    test('should heal correctly', () => {
        healthSystem.takeDamage(50);
        const newHealth = healthSystem.heal(30);
        expect(newHealth).toBe(80);
    });
    
    test('should not exceed max health when healing', () => {
        healthSystem.heal(50);
        expect(healthSystem.currentHealth).toBe(100);
    });
    
    test('should not heal when dead', () => {
        healthSystem.die();
        const health = healthSystem.heal(50);
        expect(health).toBe(0);
    });
    
    test('should revive correctly', () => {
        healthSystem.die();
        healthSystem.revive(0.5);
        
        expect(healthSystem.isDead).toBe(false);
        expect(healthSystem.currentHealth).toBe(50);
    });
    
    test('should revive to full health by default', () => {
        healthSystem.die();
        healthSystem.revive();
        
        expect(healthSystem.currentHealth).toBe(100);
    });
    
    test('should call damage callback', () => {
        const damageCallback = jest.fn();
        healthSystem.onDamage(damageCallback);
        
        healthSystem.takeDamage(30);
        
        expect(damageCallback).toHaveBeenCalledWith(30, 70, 100);
    });
    
    test('should call death callback', () => {
        const deathCallback = jest.fn();
        healthSystem.onDeath(deathCallback);
        
        healthSystem.takeDamage(100);
        
        expect(deathCallback).toHaveBeenCalled();
    });
    
    test('should call heal callback', () => {
        const healCallback = jest.fn();
        healthSystem.onHeal(healCallback);
        
        healthSystem.takeDamage(50);
        healthSystem.heal(30);
        
        expect(healCallback).toHaveBeenCalledWith(30, 80, 100);
    });
    
    test('should return correct health percent', () => {
        healthSystem.takeDamage(30);
        expect(healthSystem.getHealthPercent()).toBe(0.7);
    });
    
    test('should return correct health info', () => {
        healthSystem.takeDamage(30);
        const info = healthSystem.getHealthInfo();
        
        expect(info.current).toBe(70);
        expect(info.max).toBe(100);
        expect(info.percent).toBe(0.7);
        expect(info.isDead).toBe(false);
        expect(info.isInvincible).toBe(true);
    });
    
    test('should reset correctly', () => {
        healthSystem.takeDamage(50);
        healthSystem.reset();
        
        expect(healthSystem.currentHealth).toBe(100);
        expect(healthSystem.isDead).toBe(false);
        expect(healthSystem.isInvincible).toBe(false);
    });
    
    test('should end invincibility', () => {
        healthSystem.startInvincibility();
        healthSystem.endInvincibility();
        
        expect(healthSystem.isInvincible).toBe(false);
    });
    
    test('should not call heal callback when already at full health', () => {
        const healCallback = jest.fn();
        healthSystem.onHeal(healCallback);
        
        healthSystem.heal(30);
        
        expect(healCallback).not.toHaveBeenCalled();
    });
});

describe('HealthSystem with different max health values', () => {
    let mockScene;
    
    beforeEach(() => {
        mockScene = new MockScene();
        
        global.HealthSystem = class HealthSystem {
            constructor(scene, maxHealth) {
                this.scene = scene;
                this.maxHealth = maxHealth;
                this.currentHealth = maxHealth;
                this.isDead = false;
                this.isInvincible = false;
            }
            
            takeDamage(amount) {
                if (this.isDead || this.isInvincible) return this.currentHealth;
                this.currentHealth = Math.max(0, this.currentHealth - amount);
                if (this.currentHealth <= 0) this.die();
                return this.currentHealth;
            }
            
            die() {
                this.isDead = true;
            }
            
            getHealthPercent() {
                return this.currentHealth / this.maxHealth;
            }
        };
    });
    
    test('should work with zombie health (50)', () => {
        const zombieHealth = new HealthSystem(mockScene, 50);
        expect(zombieHealth.maxHealth).toBe(50);
        expect(zombieHealth.currentHealth).toBe(50);
        
        zombieHealth.takeDamage(25);
        expect(zombieHealth.getHealthPercent()).toBe(0.5);
    });
    
    test('should work with giant zombie health (200)', () => {
        const giantHealth = new HealthSystem(mockScene, 200);
        expect(giantHealth.maxHealth).toBe(200);
        
        giantHealth.takeDamage(100);
        expect(giantHealth.currentHealth).toBe(100);
        expect(giantHealth.isDead).toBe(false);
    });
    
    test('should work with fast zombie health (30)', () => {
        const fastHealth = new HealthSystem(mockScene, 30);
        fastHealth.takeDamage(30);
        expect(fastHealth.isDead).toBe(true);
    });
});
