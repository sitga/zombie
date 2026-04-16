class MockGraphics {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.visible = true;
        this.alpha = 1;
        this.fillStyleCalls = [];
        this.fillRectCalls = [];
        this.fillCircleCalls = [];
        this.lineStyleCalls = [];
        this.strokeCircleCalls = [];
        this.strokeRectCalls = [];
        this.fillTriangleCalls = [];
    }
    
    setPosition(x, y) {
        this.x = x;
        this.y = y;
        return this;
    }
    
    setVisible(visible) {
        this.visible = visible;
        return this;
    }
    
    setAlpha(alpha) {
        this.alpha = alpha;
        return this;
    }
    
    clear() {
        this.fillStyleCalls = [];
        this.fillRectCalls = [];
        this.fillCircleCalls = [];
        this.lineStyleCalls = [];
        this.strokeCircleCalls = [];
        this.strokeRectCalls = [];
        this.fillTriangleCalls = [];
        return this;
    }
    
    fillStyle(color, alpha) {
        this.fillStyleCalls.push({ color, alpha });
        return this;
    }
    
    fillRect(x, y, width, height) {
        this.fillRectCalls.push({ x, y, width, height });
        return this;
    }
    
    fillCircle(x, y, radius) {
        this.fillCircleCalls.push({ x, y, radius });
        return this;
    }
    
    lineStyle(width, color) {
        this.lineStyleCalls.push({ width, color });
        return this;
    }
    
    strokeCircle(x, y, radius) {
        this.strokeCircleCalls.push({ x, y, radius });
        return this;
    }
    
    strokeRect(x, y, width, height) {
        this.strokeRectCalls.push({ x, y, width, height });
        return this;
    }
    
    fillTriangle(x1, y1, x2, y2, x3, y3) {
        this.fillTriangleCalls.push({ x1, y1, x2, y2, x3, y3 });
        return this;
    }
    
    destroy() {
        this.destroyed = true;
    }
}

class MockTimer {
    constructor(callback, delay, repeat = false) {
        this.callback = callback;
        this.delay = delay;
        this.repeat = repeat;
        this.elapsed = 0;
        this.paused = false;
        this.removed = false;
    }
    
    getElapsed() {
        return this.elapsed;
    }
    
    remove() {
        this.removed = true;
    }
    
    advance(ms) {
        this.elapsed += ms;
        if (this.elapsed >= this.delay) {
            this.callback();
            if (this.repeat) {
                this.elapsed = 0;
            }
        }
    }
}

class MockScene {
    constructor() {
        this.game = {
            loop: {
                delta: 16.67
            }
        };
        this.add = {
            graphics: () => new MockGraphics(),
            rectangle: (x, y, width, height, color) => ({
                x, y, width, height, color,
                setOrigin: function() { return this; },
                setInteractive: function() { return this; },
                setFillStyle: function(c) { this.color = c; return this; },
                setScale: function(s) { this.scale = s; return this; },
                setDepth: function(d) { this.depth = d; return this; },
                on: function() { return this; }
            }),
            circle: (x, y, radius, color, alpha) => ({
                x, y, radius, color, alpha,
                setOrigin: function() { return this; }
            }),
            text: (x, y, text, style) => ({
                x, y, text, style,
                setOrigin: function() { return this; },
                setDepth: function(d) { this.depth = d; return this; },
                destroy: function() { this.destroyed = true; }
            }),
            container: (x, y) => ({
                x, y,
                children: [],
                add: function(children) { this.children.push(...children); },
                setDepth: function(d) { this.depth = d; return this; }
            })
        };
        this.time = {
            delayedCall: (delay, callback) => {
                const timer = new MockTimer(callback, delay);
                return timer;
            },
            addEvent: (config) => {
                return new MockTimer(config.callback, config.delay, config.repeat > 0);
            }
        };
        this.tweens = {
            add: (config) => ({
                targets: config.targets,
                running: true
            })
        };
        this.cameras = {
            main: {
                fade: () => {}
            }
        };
        this.input = {
            keyboard: {
                createCursorKeys: () => ({
                    left: { isDown: false },
                    right: { isDown: false },
                    up: { isDown: false },
                    down: { isDown: false }
                }),
                addKey: () => ({ isDown: false })
            },
            on: () => {}
        };
        this.scene = {
            start: jest.fn(),
            stop: jest.fn()
        };
        this.events = {
            on: jest.fn(),
            emit: jest.fn()
        };
        this.onZombieKilled = null;
    }
}

const Phaser = {
    Math: {
        Clamp: (value, min, max) => Math.min(Math.max(value, min), max),
        Between: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min,
        Distance: {
            Between: (x1, y1, x2, y2) => Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
        },
        Angle: {
            Between: (x1, y1, x2, y2) => Math.atan2(y2 - y1, x2 - x1)
        },
        RND: {
            pick: (arr) => arr[Math.floor(Math.random() * arr.length)]
        }
    },
    Input: {
        Keyboard: {
            KeyCodes: {
                W: 87,
                A: 65,
                S: 83,
                D: 68,
                R: 82
            }
        }
    }
};

module.exports = {
    Phaser,
    MockScene,
    MockGraphics,
    MockTimer
};
