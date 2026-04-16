class AmmoSystem {
    constructor(scene) {
        this.scene = scene;
        this.maxAmmo = GameConfig.AMMO.MAX_AMMO;
        this.magazineSize = GameConfig.AMMO.MAGAZINE_SIZE;
        this.currentAmmo = this.magazineSize;
        this.reserveAmmo = this.maxAmmo - this.magazineSize;
        this.isReloading = false;
        this.reloadTime = GameConfig.AMMO.RELOAD_TIME;
        this.reloadTimer = null;
        this.infiniteAmmo = true;
    }
    
    canShoot() {
        return !this.isReloading && this.currentAmmo > 0;
    }
    
    shoot() {
        if (!this.canShoot()) return false;
        
        this.currentAmmo--;
        
        if (this.currentAmmo <= 0 && !this.infiniteAmmo) {
            if (this.reserveAmmo > 0) {
                this.reload();
            }
        } else if (this.currentAmmo <= 0 && this.infiniteAmmo) {
            this.reload();
        }
        
        return true;
    }
    
    reload() {
        if (this.isReloading) return false;
        if (!this.infiniteAmmo && this.reserveAmmo <= 0) return false;
        if (this.currentAmmo >= this.magazineSize) return false;
        
        this.isReloading = true;
        
        this.reloadTimer = this.scene.time.delayedCall(this.reloadTime, () => {
            this.completeReload();
        });
        
        return true;
    }
    
    completeReload() {
        if (this.infiniteAmmo) {
            this.currentAmmo = this.magazineSize;
        } else {
            const ammoNeeded = this.magazineSize - this.currentAmmo;
            const ammoToAdd = Math.min(ammoNeeded, this.reserveAmmo);
            
            this.currentAmmo += ammoToAdd;
            this.reserveAmmo -= ammoToAdd;
        }
        
        this.isReloading = false;
    }
    
    cancelReload() {
        if (this.reloadTimer) {
            this.reloadTimer.remove();
            this.reloadTimer = null;
        }
        this.isReloading = false;
    }
    
    addAmmo(amount) {
        if (this.infiniteAmmo) return;
        
        this.reserveAmmo = Math.min(
            this.reserveAmmo + amount,
            this.maxAmmo
        );
    }
    
    getAmmoInfo() {
        return {
            current: this.currentAmmo,
            reserve: this.reserveAmmo,
            magazineSize: this.magazineSize,
            maxAmmo: this.maxAmmo,
            isReloading: this.isReloading,
            canShoot: this.canShoot()
        };
    }
    
    getReloadProgress() {
        if (!this.isReloading || !this.reloadTimer) return 0;
        
        const elapsed = this.reloadTimer.getElapsed();
        return Math.min(elapsed / this.reloadTime, 1);
    }
    
    reset() {
        this.cancelReload();
        this.currentAmmo = this.magazineSize;
        this.reserveAmmo = this.maxAmmo - this.magazineSize;
        this.isReloading = false;
    }
}
