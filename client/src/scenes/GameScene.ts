import Phaser from 'phaser';
import { getGameState } from '../store/gameStore';
import { HUD } from '../ui/HUD';

export class GameScene extends Phaser.Scene {
    private hud?: HUD;

    constructor() {
        super({ key: 'GameScene' });
    }

    create() {
        const gameState = getGameState();
        this.add.text(32, 32, 'Game Scene', { fontSize: '32px', color: '#ffffff' });

        this.hud = new HUD(this, 32, 80, gameState);
        this.add.existing(this.hud);

        this.add.text(32, 140, 'Game rendering will appear here.', { fontSize: '18px', color: '#cccccc' });
    }
}
