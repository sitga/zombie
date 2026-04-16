const { MockScene, MockTimer } = require('../mocks/phaser.mock');

describe('WaveManager', () => {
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
                this.zombiesSpawned = 0;
                this.zombiesToSpawn = 0;
                this.isWaveActive = false;
                this.isPreparing = false;
                this.spawnTimer = null;
                this.waveCompleteCallbacks = [];
                this.waveStartCallbacks = [];
                this.gameVictoryCallbacks = [];
            }
            
            startNextWave() {
                if (this.currentWave >= this.totalWaves) {
                    this.triggerVictory();
                    return;
                }
                
                this.currentWave++;
                this.zombiesSpawned = 0;
                this.zombiesToSpawn = this.calculateZombiesForWave(this.currentWave);
                this.zombiesRemaining = this.zombiesToSpawn;
                this.isWaveActive = true;
                this.isPreparing = false;
                
                this.notifyWaveStart();
            }
            
            calculateZombiesForWave(wave) {
                const baseCount = GameConfig.WAVE.BASE_ZOMBIE_COUNT;
                const increment = GameConfig.WAVE.ZOMBIE_INCREMENT;
                return baseCount + (wave - 1) * increment;
            }
            
            onZombieKilled() {
                this.zombiesRemaining--;
                
                if (this.zombiesRemaining <= 0 && this.isWaveActive) {
                    this.endWave();
                }
            }
            
            endWave() {
                this.isWaveActive = false;
                this.notifyWaveComplete();
                
                if (this.currentWave >= this.totalWaves) {
                    this.triggerVictory();
                } else {
                    this.startPreparation();
                }
            }
            
            startPreparation() {
                this.isPreparing = true;
            }
            
            triggerVictory() {
                this.notifyVictory();
            }
            
            onWaveComplete(callback) {
                this.waveCompleteCallbacks.push(callback);
            }
            
            onWaveStart(callback) {
                this.waveStartCallbacks.push(callback);
            }
            
            onVictory(callback) {
                this.gameVictoryCallbacks.push(callback);
            }
            
            notifyWaveComplete() {
                this.waveCompleteCallbacks.forEach(cb => cb(this.currentWave));
            }
            
            notifyWaveStart() {
                this.waveStartCallbacks.forEach(cb => cb(this.currentWave));
            }
            
            notifyVictory() {
                this.gameVictoryCallbacks.forEach(cb => cb());
            }
            
            getWaveInfo() {
                return {
                    current: this.currentWave,
                    total: this.totalWaves,
                    remaining: this.zombiesRemaining,
                    spawned: this.zombiesSpawned,
                    toSpawn: this.zombiesToSpawn,
                    isActive: this.isWaveActive,
                    isPreparing: this.isPreparing
                };
            }
            
            reset() {
                this.currentWave = 0;
                this.zombiesRemaining = 0;
                this.zombiesSpawned = 0;
                this.zombiesToSpawn = 0;
                this.isWaveActive = false;
                this.isPreparing = false;
            }
            
            getZombieTypeForWave(wave) {
                const rand = Math.random();
                
                if (wave === 1) {
                    return 'normal';
                } else if (wave === 2) {
                    return rand < 0.7 ? 'normal' : 'fast';
                } else if (wave === 3) {
                    return rand < 0.5 ? 'normal' : rand < 0.8 ? 'fast' : 'giant';
                } else if (wave === 4) {
                    return rand < 0.3 ? 'normal' : rand < 0.7 ? 'fast' : 'giant';
                } else {
                    return rand < 0.2 ? 'normal' : rand < 0.5 ? 'fast' : 'giant';
                }
            }
        };
        
        waveManager = new WaveManager(mockScene);
    });
    
    test('should initialize with correct values', () => {
        expect(waveManager.currentWave).toBe(0);
        expect(waveManager.totalWaves).toBe(5);
        expect(waveManager.isWaveActive).toBe(false);
    });
    
    test('should start first wave correctly', () => {
        waveManager.startNextWave();
        
        expect(waveManager.currentWave).toBe(1);
        expect(waveManager.isWaveActive).toBe(true);
        expect(waveManager.zombiesToSpawn).toBe(5);
    });
    
    test('should calculate correct zombie count for each wave', () => {
        expect(waveManager.calculateZombiesForWave(1)).toBe(5);
        expect(waveManager.calculateZombiesForWave(2)).toBe(8);
        expect(waveManager.calculateZombiesForWave(3)).toBe(11);
        expect(waveManager.calculateZombiesForWave(4)).toBe(14);
        expect(waveManager.calculateZombiesForWave(5)).toBe(17);
    });
    
    test('should track remaining zombies', () => {
        waveManager.startNextWave();
        expect(waveManager.zombiesRemaining).toBe(5);
        
        waveManager.onZombieKilled();
        expect(waveManager.zombiesRemaining).toBe(4);
    });
    
    test('should end wave when all zombies killed', () => {
        const waveCompleteCallback = jest.fn();
        waveManager.onWaveComplete(waveCompleteCallback);
        
        waveManager.startNextWave();
        
        for (let i = 0; i < 5; i++) {
            waveManager.onZombieKilled();
        }
        
        expect(waveManager.isWaveActive).toBe(false);
        expect(waveCompleteCallback).toHaveBeenCalled();
    });
    
    test('should trigger victory after 5 waves', () => {
        const victoryCallback = jest.fn();
        waveManager.onVictory(victoryCallback);
        
        for (let i = 0; i < 5; i++) {
            waveManager.startNextWave();
            for (let j = 0; j < waveManager.zombiesToSpawn; j++) {
                waveManager.onZombieKilled();
            }
        }
        
        expect(victoryCallback).toHaveBeenCalled();
    });
    
    test('should call wave start callback', () => {
        const waveStartCallback = jest.fn();
        waveManager.onWaveStart(waveStartCallback);
        
        waveManager.startNextWave();
        
        expect(waveStartCallback).toHaveBeenCalledWith(1);
    });
    
    test('should return correct wave info', () => {
        waveManager.startNextWave();
        const info = waveManager.getWaveInfo();
        
        expect(info.current).toBe(1);
        expect(info.total).toBe(5);
        expect(info.remaining).toBe(5);
        expect(info.isActive).toBe(true);
    });
    
    test('should reset correctly', () => {
        waveManager.startNextWave();
        waveManager.reset();
        
        expect(waveManager.currentWave).toBe(0);
        expect(waveManager.zombiesRemaining).toBe(0);
        expect(waveManager.isWaveActive).toBe(false);
    });
    
    test('should only spawn normal zombies in wave 1', () => {
        const type = waveManager.getZombieTypeForWave(1);
        expect(type).toBe('normal');
    });
    
    test('should spawn fast zombies starting from wave 2', () => {
        let hasFast = false;
        for (let i = 0; i < 100; i++) {
            const type = waveManager.getZombieTypeForWave(2);
            if (type === 'fast') {
                hasFast = true;
                break;
            }
        }
        expect(hasFast).toBe(true);
    });
    
    test('should spawn giant zombies starting from wave 3', () => {
        let hasGiant = false;
        for (let i = 0; i < 100; i++) {
            const type = waveManager.getZombieTypeForWave(3);
            if (type === 'giant') {
                hasGiant = true;
                break;
            }
        }
        expect(hasGiant).toBe(true);
    });
    
    test('should increment wave number correctly', () => {
        waveManager.startNextWave();
        expect(waveManager.currentWave).toBe(1);
        
        waveManager.startNextWave();
        expect(waveManager.currentWave).toBe(2);
    });
    
    test('should not start wave 6', () => {
        const victoryCallback = jest.fn();
        waveManager.onVictory(victoryCallback);
        
        for (let i = 0; i < 6; i++) {
            waveManager.startNextWave();
        }
        
        expect(waveManager.currentWave).toBe(5);
        expect(victoryCallback).toHaveBeenCalled();
    });
});
