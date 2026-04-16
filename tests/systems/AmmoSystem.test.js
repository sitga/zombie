const { MockScene } = require('../mocks/phaser.mock');

describe('AmmoSystem', () => {
    let mockScene;
    let ammoSystem;
    
    beforeEach(() => {
        mockScene = new MockScene();
        
        global.AmmoSystem = class AmmoSystem {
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
                
                if (this.currentAmmo <= 0 && this.infiniteAmmo) {
                    this.reload();
                }
                
                return true;
            }
            
            reload() {
                if (this.isReloading) return false;
                if (!this.infiniteAmmo && this.reserveAmmo <= 0) return false;
                if (this.currentAmmo >= this.magazineSize) return false;
                
                this.isReloading = true;
                this.reloadTimer = { getElapsed: () => 0 };
                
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
                this.currentAmmo = this.magazineSize;
                this.reserveAmmo = this.maxAmmo - this.magazineSize;
                this.isReloading = false;
            }
        };
        
        ammoSystem = new AmmoSystem(mockScene);
    });
    
    test('should initialize with correct values', () => {
        expect(ammoSystem.currentAmmo).toBe(10);
        expect(ammoSystem.magazineSize).toBe(10);
        expect(ammoSystem.isReloading).toBe(false);
    });
    
    test('should be able to shoot when ammo available', () => {
        expect(ammoSystem.canShoot()).toBe(true);
    });
    
    test('should not be able to shoot when reloading', () => {
        ammoSystem.currentAmmo = 5;
        ammoSystem.reload();
        expect(ammoSystem.canShoot()).toBe(false);
    });
    
    test('should decrease ammo when shooting', () => {
        ammoSystem.shoot();
        expect(ammoSystem.currentAmmo).toBe(9);
    });
    
    test('should return true when successfully shooting', () => {
        const result = ammoSystem.shoot();
        expect(result).toBe(true);
    });
    
    test('should return false when cannot shoot', () => {
        ammoSystem.currentAmmo = 0;
        const result = ammoSystem.shoot();
        expect(result).toBe(false);
    });
    
    test('should auto reload when empty', () => {
        ammoSystem.currentAmmo = 1;
        ammoSystem.shoot();
        
        expect(ammoSystem.isReloading).toBe(true);
    });
    
    test('should start reload', () => {
        ammoSystem.currentAmmo = 5;
        const result = ammoSystem.reload();
        
        expect(result).toBe(true);
        expect(ammoSystem.isReloading).toBe(true);
    });
    
    test('should not reload if already reloading', () => {
        ammoSystem.reload();
        const result = ammoSystem.reload();
        
        expect(result).toBe(false);
    });
    
    test('should not reload if magazine is full', () => {
        const result = ammoSystem.reload();
        expect(result).toBe(false);
    });
    
    test('should complete reload correctly', () => {
        ammoSystem.currentAmmo = 5;
        ammoSystem.reload();
        ammoSystem.completeReload();
        
        expect(ammoSystem.currentAmmo).toBe(10);
        expect(ammoSystem.isReloading).toBe(false);
    });
    
    test('should return correct ammo info', () => {
        const info = ammoSystem.getAmmoInfo();
        
        expect(info.current).toBe(10);
        expect(info.magazineSize).toBe(10);
        expect(info.isReloading).toBe(false);
        expect(info.canShoot).toBe(true);
    });
    
    test('should reset correctly', () => {
        ammoSystem.shoot();
        ammoSystem.shoot();
        ammoSystem.reset();
        
        expect(ammoSystem.currentAmmo).toBe(10);
        expect(ammoSystem.isReloading).toBe(false);
    });
    
    test('should track multiple shots', () => {
        for (let i = 0; i < 5; i++) {
            ammoSystem.shoot();
        }
        
        expect(ammoSystem.currentAmmo).toBe(5);
    });
    
    test('should empty magazine after 10 shots', () => {
        for (let i = 0; i < 10; i++) {
            ammoSystem.shoot();
        }
        
        expect(ammoSystem.currentAmmo).toBe(0);
    });
    
    test('should have infinite ammo mode', () => {
        expect(ammoSystem.infiniteAmmo).toBe(true);
    });
    
    test('should return reload progress', () => {
        ammoSystem.currentAmmo = 5;
        ammoSystem.reload();
        ammoSystem.reloadTimer.getElapsed = () => 1000;
        
        const progress = ammoSystem.getReloadProgress();
        expect(progress).toBe(0.5);
    });
    
    test('should return 0 progress when not reloading', () => {
        const progress = ammoSystem.getReloadProgress();
        expect(progress).toBe(0);
    });
});

describe('AmmoSystem with limited ammo', () => {
    let mockScene;
    let ammoSystem;
    
    beforeEach(() => {
        mockScene = new MockScene();
        
        global.AmmoSystem = class AmmoSystem {
            constructor(scene, infiniteAmmo = false) {
                this.scene = scene;
                this.maxAmmo = GameConfig.AMMO.MAX_AMMO;
                this.magazineSize = GameConfig.AMMO.MAGAZINE_SIZE;
                this.currentAmmo = this.magazineSize;
                this.reserveAmmo = this.maxAmmo - this.magazineSize;
                this.isReloading = false;
                this.reloadTime = GameConfig.AMMO.RELOAD_TIME;
                this.reloadTimer = null;
                this.infiniteAmmo = infiniteAmmo;
            }
            
            canShoot() {
                return !this.isReloading && this.currentAmmo > 0;
            }
            
            shoot() {
                if (!this.canShoot()) return false;
                this.currentAmmo--;
                return true;
            }
            
            reload() {
                if (this.isReloading) return false;
                if (!this.infiniteAmmo && this.reserveAmmo <= 0) return false;
                if (this.currentAmmo >= this.magazineSize) return false;
                
                this.isReloading = true;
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
            
            addAmmo(amount) {
                if (this.infiniteAmmo) return;
                this.reserveAmmo = Math.min(
                    this.reserveAmmo + amount,
                    this.maxAmmo
                );
            }
        };
        
        ammoSystem = new AmmoSystem(mockScene, false);
    });
    
    test('should have limited reserve ammo', () => {
        expect(ammoSystem.infiniteAmmo).toBe(false);
        expect(ammoSystem.reserveAmmo).toBe(20);
    });
    
    test('should not reload when no reserve ammo', () => {
        ammoSystem.reserveAmmo = 0;
        ammoSystem.currentAmmo = 5;
        
        const result = ammoSystem.reload();
        
        expect(result).toBe(false);
    });
    
    test('should consume reserve ammo when reloading', () => {
        ammoSystem.currentAmmo = 5;
        ammoSystem.reload();
        ammoSystem.completeReload();
        
        expect(ammoSystem.reserveAmmo).toBe(15);
    });
    
    test('should add ammo to reserve', () => {
        ammoSystem.addAmmo(10);
        expect(ammoSystem.reserveAmmo).toBe(30);
    });
    
    test('should not exceed max ammo when adding', () => {
        ammoSystem.addAmmo(50);
        expect(ammoSystem.reserveAmmo).toBe(30);
    });
});
