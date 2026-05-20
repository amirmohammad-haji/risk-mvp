import Phaser from 'phaser';
import { store } from '../store/gameStore';

export class EndScene extends Phaser.Scene {
    constructor() {
        super({ key: 'EndScene' });
    }

    create() {
        const { width, height } = this.scale;

        this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

        const state = store.gameState;
        let winnerName = 'Unknown';
        let winnerColor = 0xffffff;

        if (state && state.winner) {
            const winner = state.players.find(p => p.id === state.winner);
            if (winner) {
                winnerName = winner.name;
                const colorMap: Record<string, number> = {
                    red: 0xe74c3c,
                    blue: 0x3498db,
                    green: 0x2ecc71,
                    yellow: 0xf1c40f,
                };
                winnerColor = colorMap[winner.color] ?? 0xffffff;
            }
        }

        this.add.text(width / 2, height * 0.25, '👑', {
            fontSize: '64px',
        }).setOrigin(0.5);

        this.add.text(width / 2, height * 0.38, 'GAME OVER', {
            fontSize: '28px',
            color: '#ffffff',
            fontStyle: 'bold',
            letterSpacing: 4,
        }).setOrigin(0.5);

        this.add.text(width / 2, height * 0.48, `${winnerName} wins!`, {
            fontSize: '32px',
            color: '#' + winnerColor.toString(16).padStart(6, '0'),
            fontStyle: 'bold',
        }).setOrigin(0.5);

        this.add.circle(width / 2, height * 0.58, 30, winnerColor);

        const btnBg = this.add.rectangle(width / 2, height * 0.72, 200, 54, 0x16213e)
            .setStrokeStyle(2, 0x4a9eff)
            .setInteractive({ useHandCursor: true });

        const btnText = this.add.text(width / 2, height * 0.72, 'Play Again', {
            fontSize: '22px',
            color: '#4a9eff',
            fontStyle: 'bold',
        }).setOrigin(0.5);

        // hover effect
        btnBg.on('pointerover', () => {
            btnBg.setFillStyle(0x4a9eff);
            btnText.setColor('#ffffff');
        });

        btnBg.on('pointerout', () => {
            btnBg.setFillStyle(0x16213e);
            btnText.setColor('#4a9eff');
        });

        btnBg.on('pointerdown', () => {
            store.gameId = null;
            store.playerId = null;
            store.gameState = null;
            store.lastVersion = -1;

            this.scene.start('LobbyScene');
        });
    }
}