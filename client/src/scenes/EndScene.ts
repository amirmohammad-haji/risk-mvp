import Phaser from 'phaser';
import { getGameState } from '../store/gameStore';

export class EndScene extends Phaser.Scene {
    constructor() {
        super({ key: 'EndScene' });
    }

    create() {
        const gameState = getGameState();
        const winner = gameState?.players.find((player) => player.isAlive) ?? null;

        this.add.text(32, 32, 'End Scene', { fontSize: '32px', color: '#ffffff' });
        this.add.text(32, 100, `Winner: ${winner?.name ?? 'TBD'}`, { fontSize: '24px', color: '#ffff00' });
        this.add.text(32, 160, 'Refresh to return to lobby.', { fontSize: '18px', color: '#cccccc' });
    }
}
