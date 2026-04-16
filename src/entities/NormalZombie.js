class NormalZombie extends Zombie {
    constructor(scene, x, y) {
        super(scene, x, y, GameConfig.ZOMBIE.NORMAL);
        this.type = 'normal';
    }
}
