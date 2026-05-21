import Phaser from 'phaser';
import type { GameState, TerritoryDef } from '@risk/shared';

export const PLAYER_COLORS_CSS: Record<string, string> = {
    red: '#e94560',
    blue: '#4a9eff',
    green: '#44cc77',
    yellow: '#ffcc00',
};

const UNOWNED_COLOR = '#3a3a5c';
const SELECTED_STROKE = '#ffff00';
const HIGHLIGHTED_STROKE = '#ff8800';

export class IranMap {
    private dom: Phaser.GameObjects.DOMElement;
    private svgEl: Element | null = null;
    private onClickCallback: (id: string) => void;

    constructor(
        scene: Phaser.Scene,
        mapDefs: TerritoryDef[],
        onClick: (id: string) => void
    ) {
        this.onClickCallback = onClick;
        const svgHTML = this.buildSVG(mapDefs);
        this.dom = scene.add.dom(195, 390).createFromHTML(svgHTML);
        this.svgEl = this.dom.getChildByID('iran-map-svg');
        this.attachEvents();
    }

    private buildSVG(defs: TerritoryDef[]): string {
        const style = `
        <style>
            .territory {
                stroke: #0a0a1a;
                stroke-width: 1px;
                cursor: pointer;
                transition: filter 0.15s ease;
            }
            .territory:hover { filter: brightness(1.35); }
            .territory.selected {
                stroke: ${SELECTED_STROKE};
                stroke-width: 3px;
                filter: brightness(1.2);
            }
            .territory.highlighted {
                stroke: ${HIGHLIGHTED_STROKE};
                stroke-width: 2.5px;
            }
            .province-label {
                font-family: Tahoma, Arial, sans-serif;
                font-size: 6.5px;
                fill: rgba(255,255,255,0.92);
                text-anchor: middle;
                dominant-baseline: middle;
                pointer-events: none;
            }
            .troop-circle {
                fill: rgba(0,0,0,0.65);
                stroke: rgba(255,255,255,0.5);
                stroke-width: 1px;
            }
            .troop-text {
                font-family: Arial, sans-serif;
                font-size: 9px;
                font-weight: bold;
                fill: #fff;
                text-anchor: middle;
                dominant-baseline: middle;
                pointer-events: none;
            }
        </style>`;

        const paths = defs.map(def => {
            const p = def.svgPath ?? '';
            return `
            <g data-tid="${def.id}">
                <path class="territory" data-tid="${def.id}"
                    d="${p}"
                    fill="${UNOWNED_COLOR}"
                    id="path-${def.id}"
                />
                <text class="province-label"
                    x="${def.x}" y="${def.y + 18}"
                    id="label-${def.id}"
                >${def.name}</text>
                <circle class="troop-circle" r="9"
                    cx="${def.x}" cy="${def.y}"
                    id="troop-circle-${def.id}"
                />
                <text class="troop-text"
                    x="${def.x}" y="${def.y}"
                    id="troop-${def.id}"
                >0</text>
            </g>`;
        }).join('');

        return `<svg id="iran-map-svg"
            viewBox="0 0 798 724"
            width="390" height="550"
            xmlns="http://www.w3.org/2000/svg"
        >${style}${paths}</svg>`;
    }

    private attachEvents(): void {
        if (!this.svgEl) return;
        this.svgEl.querySelectorAll('[data-tid]').forEach(el => {
            if (el.tagName === 'path') {
                el.addEventListener('click', () => {
                    const tid = (el as Element).getAttribute('data-tid');
                    if (tid) this.onClickCallback(tid);
                });
            }
        });
    }

    updateState(state: GameState, playerColorMap: Record<string, string>): void {
        if (!this.svgEl) return;
        for (const [id, territory] of Object.entries(state.territories)) {
            const pathEl = this.svgEl.querySelector(`#path-${id}`) as SVGPathElement | null;
            const troopEl = this.svgEl.querySelector(`#troop-${id}`) as SVGTextElement | null;

            if (pathEl) {
                const color = territory.owner
                    ? (playerColorMap[territory.owner] ?? UNOWNED_COLOR)
                    : UNOWNED_COLOR;
                pathEl.setAttribute('fill', color);
            }
            if (troopEl) {
                troopEl.textContent = String(territory.troops);
            }
        }
    }

    setSelected(id: string | null): void {
        if (!this.svgEl) return;
        this.svgEl.querySelectorAll('.territory.selected').forEach(el => {
            el.classList.remove('selected');
        });
        if (id) {
            const el = this.svgEl.querySelector(`#path-${id}`);
            el?.classList.add('selected');
        }
    }

    setHighlighted(ids: string[]): void {
        if (!this.svgEl) return;
        this.svgEl.querySelectorAll('.territory.highlighted').forEach(el => {
            el.classList.remove('highlighted');
        });
        ids.forEach(id => {
            const el = this.svgEl!.querySelector(`#path-${id}`);
            el?.classList.add('highlighted');
        });
    }

    destroy(): void {
        this.dom.destroy();
    }
}