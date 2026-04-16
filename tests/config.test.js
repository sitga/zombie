const { MockScene } = require('./mocks/phaser.mock');

require('../src/config/GameConfig.js');

describe('GameConfig', () => {
    test('should have correct game dimensions', () => {
        expect(GameConfig.GAME_WIDTH).toBe(1024);
        expect(GameConfig.GAME_HEIGHT).toBe(768);
    });
    
    test('should have player configuration', () => {
        expect(GameConfig.PLAYER).toBeDefined();
        expect(GameConfig.PLAYER.SPEED).toBe(200);
        expect(GameConfig.PLAYER.MAX_HEALTH).toBe(100);
        expect(GameConfig.PLAYER.SIZE).toBe(32);
    });
    
    test('should have bullet configuration', () => {
        expect(GameConfig.BULLET).toBeDefined();
        expect(GameConfig.BULLET.SPEED).toBe(600);
        expect(GameConfig.BULLET.DAMAGE).toBe(25);
    });
    
    test('should have three zombie types', () => {
        expect(GameConfig.ZOMBIE.NORMAL).toBeDefined();
        expect(GameConfig.ZOMBIE.FAST).toBeDefined();
        expect(GameConfig.ZOMBIE.GIANT).toBeDefined();
    });
    
    test('normal zombie should have balanced stats', () => {
        const normal = GameConfig.ZOMBIE.NORMAL;
        expect(normal.SPEED).toBe(60);
        expect(normal.HEALTH).toBe(50);
        expect(normal.DAMAGE).toBe(10);
    });
    
    test('fast zombie should be faster but weaker', () => {
        const fast = GameConfig.ZOMBIE.FAST;
        const normal = GameConfig.ZOMBIE.NORMAL;
        expect(fast.SPEED).toBeGreaterThan(normal.SPEED);
        expect(fast.HEALTH).toBeLessThan(normal.HEALTH);
    });
    
    test('giant zombie should be slower but stronger', () => {
        const giant = GameConfig.ZOMBIE.GIANT;
        const normal = GameConfig.ZOMBIE.NORMAL;
        expect(giant.SPEED).toBeLessThan(normal.SPEED);
        expect(giant.HEALTH).toBeGreaterThan(normal.HEALTH);
        expect(giant.DAMAGE).toBeGreaterThan(normal.DAMAGE);
    });
    
    test('should have ammo configuration', () => {
        expect(GameConfig.AMMO).toBeDefined();
        expect(GameConfig.AMMO.MAGAZINE_SIZE).toBe(10);
        expect(GameConfig.AMMO.RELOAD_TIME).toBe(2000);
    });
    
    test('should have wave configuration', () => {
        expect(GameConfig.WAVE).toBeDefined();
        expect(GameConfig.WAVE.TOTAL_WAVES).toBe(5);
        expect(GameConfig.WAVE.BASE_ZOMBIE_COUNT).toBe(5);
    });
});
