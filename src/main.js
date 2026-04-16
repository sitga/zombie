let game;

document.addEventListener('DOMContentLoaded', () => {
    const config = {
        type: Phaser.AUTO,
        width: GameConfig.GAME_WIDTH,
        height: GameConfig.GAME_HEIGHT,
        parent: 'game-container',
        backgroundColor: GameConfig.COLORS.BACKGROUND,
        physics: {
            default: 'arcade',
            arcade: {
                debug: false
            }
        },
        scene: [BootScene, StartScene, GameScene, GameOverScene, VictoryScene]
    };

    game = new Phaser.Game(config);
});
