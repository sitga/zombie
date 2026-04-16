class WaveManager {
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
        this.startSpawning();
    }
    
    calculateZombiesForWave(wave) {
        const baseCount = GameConfig.WAVE.BASE_ZOMBIE_COUNT;
        const increment = GameConfig.WAVE.ZOMBIE_INCREMENT;
        return baseCount + (wave - 1) * increment;
    }
    
    startSpawning() {
        if (this.spawnTimer) {
            this.spawnTimer.remove();
        }
        
        this.spawnTimer = this.scene.time.addEvent({
            delay: GameConfig.WAVE.SPAWN_INTERVAL,
            callback: this.spawnZombie,
            callbackScope: this,
            repeat: this.zombiesToSpawn - 1
        });
    }
    
    spawnZombie() {
        if (this.zombiesSpawned >= this.zombiesToSpawn) return;
        
        const spawnPoint = this.getSpawnPoint();
        const zombieType = this.getZombieTypeForWave();
        
        this.scene.spawnZombie(spawnPoint.x, spawnPoint.y, zombieType);
        this.zombiesSpawned++;
    }
    
    getSpawnPoint() {
        const side = Phaser.Math.Between(0, 3);
        let x, y;
        
        switch (side) {
            case 0:
                x = Phaser.Math.Between(0, GameConfig.GAME_WIDTH);
                y = -50;
                break;
            case 1:
                x = GameConfig.GAME_WIDTH + 50;
                y = Phaser.Math.Between(0, GameConfig.GAME_HEIGHT);
                break;
            case 2:
                x = Phaser.Math.Between(0, GameConfig.GAME_WIDTH);
                y = GameConfig.GAME_HEIGHT + 50;
                break;
            case 3:
                x = -50;
                y = Phaser.Math.Between(0, GameConfig.GAME_HEIGHT);
                break;
        }
        
        return { x, y };
    }
    
    getZombieTypeForWave() {
        const wave = this.currentWave;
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
    
    onZombieKilled() {
        this.zombiesRemaining--;
        
        if (this.zombiesRemaining <= 0 && this.isWaveActive) {
            this.endWave();
        }
    }
    
    endWave() {
        this.isWaveActive = false;
        
        if (this.spawnTimer) {
            this.spawnTimer.remove();
            this.spawnTimer = null;
        }
        
        this.notifyWaveComplete();
        
        if (this.currentWave >= this.totalWaves) {
            this.triggerVictory();
        } else {
            this.startPreparation();
        }
    }
    
    startPreparation() {
        this.isPreparing = true;
        
        this.scene.time.delayedCall(GameConfig.WAVE.PREPARATION_TIME, () => {
            this.startNextWave();
        });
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
        
        if (this.spawnTimer) {
            this.spawnTimer.remove();
            this.spawnTimer = null;
        }
    }
}
