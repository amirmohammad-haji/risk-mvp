import Phaser from 'phaser';
import type { TerritoryDef } from '@risk/shared';

export const PLAYER_COLORS: Record<string, number> = {
    red: 0xe94560,
    blue: 0x4a9eff,
    green: 0x44cc77,
    yellow: 0xffcc00,
};

export const UNOWNED_COLOR = 0x555566;
export const SELECTED_COLOR = 0xffffff;
export const TERRITORY_RADIUS = 28;

export class TerritorySprite extends Phaser.GameObjects.Container {
    private circle!: Phaser.GameObjects.Arc;
    private border!: Phaser.GameObjects.Arc;
    private troopLabel!: Phaser.GameObjects.Text;
    private nameLabel!: Phaser.GameObjects.Text;
    public readonly territoryId: string;

    constructor(scene: Phaser.Scene, def: TerritoryDef) {
        super(scene, def.x, def.y);
        this.territoryId = def.id;

        // Outer border/stroke circle
        this.border = scene.add.arc(0, 0, TERRITORY_RADIUS + 3, 0, 360, false, 0x000000, 1);
        this.add(this.border);

        // Main fill circle
        this.circle = scene.add.arc(0, 0, TERRITORY_RADIUS, 0, 360, false, UNOWNED_COLOR, 1);
        this.add(this.circle);

        // Troop count label
        this.troopLabel = scene.add.text(0, 0, '0', {
            fontSize: '16px',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5);
        this.add(this.troopLabel);

        // Territory name label (below circle)
        this.nameLabel = scene.add.text(0, TERRITORY_RADIUS + 10, def.name, {
            fontSize: '9px',
            color: '#cccccc',
            stroke: '#000000',
            strokeThickness: 2,
        }).setOrigin(0.5);
        this.add(this.nameLabel);

        // Make interactive
        this.circle.setInteractive(
            new Phaser.Geom.Circle(0, 0, TERRITORY_RADIUS),
            Phaser.Geom.Circle.Contains
        );

        this.circle.on('pointerdown', () => {
            this.emit('territory-clicked', this.territoryId);
        });

        this.circle.on('pointerover', () => {
            scene.input.setDefaultCursor('pointer');
        });

        this.circle.on('pointerout', () => {
            scene.input.setDefaultCursor('default');
        });

        scene.add.existing(this);
    }

    updateState(owner: string | null, troops: number, playerColor?: string) {
        const fillColor = owner && playerColor
            ? (PLAYER_COLORS[playerColor] ?? UNOWNED_COLOR)
            : UNOWNED_COLOR;

        this.circle.setFillStyle(fillColor, 1);
        this.troopLabel.setText(String(troops));
    }

    setSelected(selected: boolean) {
        if (selected) {
            this.border.setFillStyle(0xffff00, 1);
            this.border.setRadius(TERRITORY_RADIUS + 5);
        } else {
            this.border.setFillStyle(0x000000, 1);
            this.border.setRadius(TERRITORY_RADIUS + 3);
        }
    }

    setHighlighted(highlighted: boolean) {
        if (highlighted) {
            this.border.setFillStyle(0xff8800, 1);
        } else {
            this.border.setFillStyle(0x000000, 1);
        }
    }
}