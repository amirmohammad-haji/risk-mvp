import Phaser from 'phaser';
import type { GameState } from '@risk/shared';
import { PLAYER_COLORS } from '../objects/TerritorySprite';

export class HUD {
    private scene: Phaser.Scene;
    private turnText!: Phaser.GameObjects.Text;
    private playerText!: Phaser.GameObjects.Text;
    private statusText!: Phaser.GameObjects.Text;
    private playerListTexts: Phaser.GameObjects.Text[] = [];
    private background!: Phaser.GameObjects.Rectangle;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        this.create();
    }

    private create() {
        // Top HUD background
        this.background = this.scene.add.rectangle(195, 30, 390, 60, 0x000000, 0.6);

        this.turnText = this.scene.add.text(10, 8, '', {
            fontSize: '12px',
            color: '#aaaaaa',
        });

        this.playerText = this.scene.add.text(195, 18, '', {
            fontSize: '15px',
            color: '#ffffff',
            fontStyle: 'bold',
        }).setOrigin(0.5, 0);

        this.statusText = this.scene.add.text(195, 36, '', {
            fontSize: '12px',
            color: '#ffcc00',
            wordWrap: { width: 360 },
            align: 'center',
        }).setOrigin(0.5, 0);
    }

    update(state: GameState, myPlayerId: string | null) {
        const currentPlayer = state.players[state.currentPlayerIndex];
        const isMyTurn = currentPlayer?.id === myPlayerId;

        this.turnText.setText(`Turn ${state.turnNumber}`);

        const colorHex = this.colorToHex(currentPlayer?.color);
        this.playerText.setText(`${currentPlayer?.name ?? '?'}'s turn`);
        this.playerText.setColor(colorHex);

        if (isMyTurn) {
            this.statusText.setText('🟢 Your turn');
            this.statusText.setColor('#44ff88');
        } else {
            this.statusText.setText(`⏳ Waiting for ${currentPlayer?.name ?? '?'}...`);
            this.statusText.setColor('#ffcc00');
        }

        // Update player list (bottom area)
        this.playerListTexts.forEach(t => t.destroy());
        this.playerListTexts = [];

        state.players.forEach((player, i) => {
            const territories = Object.values(state.territories).filter(
                t => t.owner === player.id
            );
            const totalTroops = territories.reduce((sum, t) => sum + t.troops, 0);
            const colorHex = this.colorToHex(player.color);
            const alive = player.isAlive ? '' : ' ☠️';

            const text = this.scene.add.text(
                10,
                790 + i * 14,
                `${player.name}${alive}: ${territories.length} terr, ${totalTroops} troops`,
                {
                    fontSize: '11px',
                    color: player.isAlive ? colorHex : '#555555',
                }
            );
            this.playerListTexts.push(text);
        });
    }

    showMessage(msg: string, color = '#ffffff', duration = 2000) {
        const text = this.scene.add.text(195, 420, msg, {
            fontSize: '18px',
            color,
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4,
            backgroundColor: '#00000088',
            padding: { x: 12, y: 8 },
        }).setOrigin(0.5);

        this.scene.time.delayedCall(duration, () => {
            text.destroy();
        });
    }

    private colorToHex(color?: string): string {
        const map: Record<string, string> = {
            red: '#e94560',
            blue: '#4a9eff',
            green: '#44cc77',
            yellow: '#ffcc00',
        };
        return map[color ?? ''] ?? '#ffffff';
    }

    destroy() {
        this.turnText.destroy();
        this.playerText.destroy();
        this.statusText.destroy();
        this.background.destroy();
        this.playerListTexts.forEach(t => t.destroy());
    }
}