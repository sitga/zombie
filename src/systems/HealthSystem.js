class HealthSystem {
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
        this.notifyDeath();
    }
    
    revive(healthPercent = 1) {
        this.isDead = false;
        this.currentHealth = Math.floor(this.maxHealth * healthPercent);
        this.isInvincible = false;
        
        if (this.invincibilityTimer) {
            this.invincibilityTimer.remove();
            this.invincibilityTimer = null;
        }
    }
    
    startInvincibility() {
        this.isInvincible = true;
        
        if (this.invincibilityTimer) {
            this.invincibilityTimer.remove();
        }
        
        this.invincibilityTimer = this.scene.time.delayedCall(
            this.invincibilityDuration,
            () => {
                this.isInvincible = false;
            }
        );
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
        
        if (this.invincibilityTimer) {
            this.invincibilityTimer.remove();
            this.invincibilityTimer = null;
        }
    }
}
