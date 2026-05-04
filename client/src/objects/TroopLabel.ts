import Phaser from 'phaser';

export class TroopLabel extends Phaser.GameObjects.Text {
    constructor(scene: Phaser.Scene, x: number, y: number, count: number) {
        super(scene, x, y, String(count), { fontSize: '16px', color: '#ffffff' });
    }
}
