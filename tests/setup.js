global.GameConfig = {
    GAME_WIDTH: 1024,
    GAME_HEIGHT: 768,
    
    PLAYER: {
        SPEED: 200,
        MAX_HEALTH: 100,
        SIZE: 32,
        COLOR: 0x00ff00
    },
    
    BULLET: {
        SPEED: 600,
        DAMAGE: 25,
        SIZE: 8,
        COLOR: 0xffff00,
        MAX_DISTANCE: 800
    },
    
    ZOMBIE: {
        NORMAL: {
            SPEED: 60,
            HEALTH: 50,
            DAMAGE: 10,
            SIZE: 30,
            COLOR: 0x556b2f,
            SCORE: 10
        },
        FAST: {
            SPEED: 120,
            HEALTH: 30,
            DAMAGE: 8,
            SIZE: 24,
            COLOR: 0x8b0000,
            SCORE: 15
        },
        GIANT: {
            SPEED: 40,
            HEALTH: 200,
            DAMAGE: 25,
            SIZE: 50,
            COLOR: 0x4b0082,
            SCORE: 30
        }
    },
    
    AMMO: {
        MAX_AMMO: 30,
        MAGAZINE_SIZE: 10,
        RELOAD_TIME: 2000
    },
    
    WAVE: {
        TOTAL_WAVES: 5,
        PREPARATION_TIME: 5000,
        SPAWN_INTERVAL: 1500,
        BASE_ZOMBIE_COUNT: 5,
        ZOMBIE_INCREMENT: 3
    },
    
    COLORS: {
        BACKGROUND: 0x1a1a2e,
        UI_BACKGROUND: 0x16213e,
        UI_TEXT: '#ffffff',
        HEALTH_BAR: 0x00ff00,
        AMMO_BAR: 0xffa500,
        DANGER: 0xff0000
    }
};

expect.extend({
    toBeWithinRange(received, floor, ceiling) {
        const pass = received >= floor && received <= ceiling;
        if (pass) {
            return {
                message: () => `expected ${received} not to be within range ${floor} - ${ceiling}`,
                pass: true
            };
        } else {
            return {
                message: () => `expected ${received} to be within range ${floor} - ${ceiling}`,
                pass: false
            };
        }
    }
});
