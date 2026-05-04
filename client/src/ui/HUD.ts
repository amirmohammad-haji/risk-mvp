import Phaser from 'phaser';
import { GameState } from '@risk/shared';

export class HUD extends Phaser.GameObjects.Container {
    constructor(scene: Phaser.Scene, x: number, y: number, gameState: GameState | null) {
        super(scene, x, y);

        const title = scene.add.text(0, 0, 'HUD', { fontSize: '20px', color: '#ffffff' });
        this.add(title);

        if (gameState) {
            const playerText = gameState.players
                .map((player) => `${player.name}${player.isAlive ? '' : ' (dead)'}`)
                .join(' | ');
            const playerInfo = scene.add.text(0, 32, playerText, { fontSize: '16px', color: '#cccccc' });
            this.add(playerInfo);
        }
    }
}
