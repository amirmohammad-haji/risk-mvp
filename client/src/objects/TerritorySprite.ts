import Phaser from 'phaser';

export class TerritorySprite extends Phaser.GameObjects.Container {
    constructor(scene: Phaser.Scene, x: number, y: number, label: string) {
        super(scene, x, y);

        const background = scene.add.rectangle(0, 0, 140, 80, 0x334455).setOrigin(0);
        const text = scene.add.text(10, 10, label, { fontSize: '14px', color: '#ffffff' });

        this.add([background, text]);
    }
}
