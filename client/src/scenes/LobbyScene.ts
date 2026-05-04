import Phaser from 'phaser';
import { initializeGame } from '../api/client';
import { setGameState } from '../store/gameStore';

export class LobbyScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LobbyScene' });
    }

    create() {
        this.add.text(32, 32, 'Risk MVP Lobby', { fontSize: '32px', color: '#ffffff' });
        const button = this.add.text(32, 120, 'Create Game', { fontSize: '24px', color: '#00ff00' })
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', async () => {
                const game = await initializeGame('Player 1', 2);
                setGameState(game);
                this.scene.start('GameScene');
            });

        this.add.text(32, 180, 'Click to start a new game', { fontSize: '18px', color: '#cccccc' });
    }
}
