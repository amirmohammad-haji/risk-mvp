import Phaser from 'phaser';
import type { GameState, TerritoryDef } from '@risk/shared';
import { apiClient } from '../api/client';
import { store } from '../store/gameStore';
import { IranMap, PLAYER_COLORS_CSS } from '../objects/IranMap';
import { HUD } from '../ui/HUD';

export class GameScene extends Phaser.Scene {
    private iranMap: IranMap | null = null;
    private endTurnButton: HTMLButtonElement | null = null;
    private hud!: HUD;
    private pollingInterval: ReturnType<typeof setInterval> | null = null;
    private selectedTerritoryId: string | null = null;
    private actionOverlay: HTMLDivElement | null = null;
    private isSubmitting = false;
    private gameIdWidget: Phaser.GameObjects.DOMElement | null = null;

    constructor() {
        super({ key: 'GameScene' });
    }

    async create() {
        this.selectedTerritoryId = null;
        this.isSubmitting = false;

        if (store.mapDefs.length === 0) {
            try {
                const mapData: TerritoryDef[] = await apiClient.getMap();
                store.mapDefs = mapData;
            } catch {
                console.error('Failed to load map');
                return;
            }
        }


        this.iranMap = new IranMap(this, store.mapDefs, (id: string) => this.onTerritoryClicked(id));


        this.hud = new HUD(this);

        if (store.gameState) {
            this.renderState(store.gameState);
        }

        this.startPolling();

        // End Turn button
        const endTurnBtn = document.createElement('button');
        endTurnBtn.id = 'end-turn-btn';
        endTurnBtn.textContent = 'END TURN';
        endTurnBtn.style.cssText = `
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 14px 40px;
  background: #e94560;
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  z-index: 50;
  letter-spacing: 1px;
`;
        endTurnBtn.addEventListener('click', () => this.endTurn());
        document.body.appendChild(endTurnBtn);
        this.endTurnButton = endTurnBtn;
        this.createGameIdWidget();
    }

    private createGameIdWidget(): void {
        const gameId = store.gameId ?? '';

        const html = `
    <div id="gid-widget" style="
        background: rgba(22,33,62,0.92);
        border: 1px solid #4a9eff;
        border-radius: 10px;
        padding: 8px 12px;
        min-width: 160px;
        box-shadow: 0 2px 12px rgba(74,158,255,0.25);
        font-family: Arial, sans-serif;
        user-select: none;
    ">
        <div style="font-size:9px;color:#4a9eff;letter-spacing:1px;margin-bottom:3px;">GAME ID</div>
        <div style="display:flex;align-items:center;gap:8px;">
            <span id="gid-text" style="font-family:monospace;font-size:13px;font-weight:bold;color:#fff;flex:1;">${gameId}</span>
            <button id="gid-copy" style="
                background:none;border:1px solid #4a9eff;border-radius:5px;
                color:#4a9eff;font-size:10px;padding:2px 7px;cursor:pointer;
                white-space:nowrap;
            ">📋 COPY</button>
        </div>
    </div>`;

        this.gameIdWidget = this.add.dom(
            this.scale.width - 102, 700
        ).createFromHTML(html);

        const btn = this.gameIdWidget.getChildByID('gid-copy') as HTMLButtonElement;
        btn?.addEventListener('click', () => {
            navigator.clipboard.writeText(gameId).then(() => {
                btn.textContent = '✓ COPIED!';
                btn.style.color = '#44cc77';
                btn.style.borderColor = '#44cc77';
                setTimeout(() => {
                    btn.textContent = '📋 COPY';
                    btn.style.color = '#4a9eff';
                    btn.style.borderColor = '#4a9eff';
                }, 1500);
            });
        });
    }


    private renderState(state: GameState) {
        const colorMap: Record<string, string> = {};
        for (const player of state.players) {
            colorMap[player.id] = PLAYER_COLORS_CSS[player.color] ?? '#3a3a5c';
        }

        this.iranMap?.updateState(state, colorMap);
        this.iranMap?.setSelected(this.selectedTerritoryId);

        if (this.selectedTerritoryId) {
            this.highlightValidTargets(this.selectedTerritoryId, state);
        } else {
            this.iranMap?.setHighlighted([]);
        }

        this.hud.update(state, store.playerId);
    }

    private highlightValidTargets(fromId: string, state: GameState) {
        const def = store.mapDefs.find(d => d.id === fromId);
        if (!def) return;
        this.iranMap?.setHighlighted(def.adjacent);
    }

    private onTerritoryClicked(id: string) {
        if (this.isSubmitting) return;
        if (!store.gameState || !store.isMyTurn()) {
            this.hud.showMessage("It's not your turn!", '#ff6b6b', 1500);
            return;
        }

        const state = store.gameState;
        const clickedTerritory = state.territories[id];
        if (!clickedTerritory) return;

        if (!this.selectedTerritoryId) {
            if (clickedTerritory.owner !== store.playerId) {
                this.hud.showMessage('Select one of your territories first.', '#ff6b6b', 1500);
                return;
            }
            if (clickedTerritory.troops < 2) {
                this.hud.showMessage('Need at least 2 troops to act.', '#ff6b6b', 1500);
                return;
            }

            this.selectedTerritoryId = id;
            this.renderState(state);
            return;
        }

        if (this.selectedTerritoryId === id) {
            this.selectedTerritoryId = null;
            this.renderState(state);
            return;
        }

        const fromTerritory = state.territories[this.selectedTerritoryId];
        const fromDef = store.mapDefs.find(d => d.id === this.selectedTerritoryId);

        if (!fromDef?.adjacent.includes(id)) {
            this.hud.showMessage('Territories are not adjacent.', '#ff6b6b', 1500);
            this.selectedTerritoryId = null;
            this.renderState(state);
            return;
        }

        const isEnemy = clickedTerritory.owner !== store.playerId;
        const actionType = isEnemy ? 'ATTACK' : 'MOVE';

        this.showTroopInput(
            this.selectedTerritoryId,
            id,
            actionType,
            fromTerritory.troops - 1
        );
    }

    private showTroopInput(
        fromId: string,
        toId: string,
        type: 'ATTACK' | 'MOVE',
        maxTroops: number
    ) {
        this.removeTroopInput();

        const overlay = document.createElement('div');
        overlay.style.cssText = `
      position: absolute;
      bottom: 80px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(20, 20, 40, 0.97);
      border: 1px solid rgba(255,255,255,0.2);
      border-radius: 12px;
      padding: 16px 20px;
      width: 300px;
      z-index: 100;
      font-family: Arial, sans-serif;
      color: white;
    `;

        const actionColor = type === 'ATTACK' ? '#e94560' : '#4a9eff';
        const fromName = store.mapDefs.find(d => d.id === fromId)?.name ?? fromId;
        const toName = store.mapDefs.find(d => d.id === toId)?.name ?? toId;

        overlay.innerHTML = `
      <div style="font-weight:bold; color:${actionColor}; margin-bottom:8px; font-size:15px;">
        ${type === 'ATTACK' ? '⚔️ Attack' : '🔀 Move'}
      </div>
      <div style="font-size:12px; color:#aaa; margin-bottom:12px;">
        ${fromName} → ${toName}
      </div>
      <div style="display:flex; align-items:center; gap:10px; margin-bottom:14px;">
        <label style="font-size:13px; white-space:nowrap;">Troops (1–${maxTroops}):</label>
        <input id="troop-input" type="number"
          min="1" max="${maxTroops}" value="${Math.min(maxTroops, 1)}"
          style="
            flex:1; padding:8px;
            background: rgba(255,255,255,0.1);
            border: 1px solid rgba(255,255,255,0.3);
            border-radius:6px; color:white;
            font-size:14px; text-align:center;
            outline:none;
          "
        />
      </div>
      <div style="display:flex; gap:10px;">
        <button id="troop-cancel" style="
          flex:1; padding:10px;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.2);
          border-radius:8px; color:white;
          font-size:14px; cursor:pointer;
        ">Cancel</button>
        <button id="troop-confirm" style="
          flex:1; padding:10px;
          background: ${actionColor};
          border:none; border-radius:8px;
          color:white; font-size:14px;
          font-weight:bold; cursor:pointer;
        ">Confirm</button>
      </div>
    `;

        document.body.appendChild(overlay);
        this.actionOverlay = overlay;

        const input = overlay.querySelector('#troop-input') as HTMLInputElement;
        input.focus();
        input.select();

        overlay.querySelector('#troop-cancel')!.addEventListener('click', () => {
            this.removeTroopInput();
            this.selectedTerritoryId = null;
            if (store.gameState) this.renderState(store.gameState);
        });

        overlay.querySelector('#troop-confirm')!.addEventListener('click', () => {
            const troops = parseInt(input.value);
            if (isNaN(troops) || troops < 1 || troops > maxTroops) {
                input.style.borderColor = '#e94560';
                return;
            }
            this.submitAction(type, fromId, toId, troops);
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const troops = parseInt(input.value);
                if (!isNaN(troops) && troops >= 1 && troops <= maxTroops) {
                    this.submitAction(type, fromId, toId, troops);
                }
            }
            if (e.key === 'Escape') {
                this.removeTroopInput();
                this.selectedTerritoryId = null;
                if (store.gameState) this.renderState(store.gameState);
            }
        });
    }

    private removeTroopInput() {
        if (this.actionOverlay && this.actionOverlay.parentNode) {
            this.actionOverlay.parentNode.removeChild(this.actionOverlay);
            this.actionOverlay = null;
        }
    }

    private async submitAction(
        type: 'ATTACK' | 'MOVE',
        fromId: string,
        toId: string,
        troops: number
    ) {
        if (this.isSubmitting || !store.gameId || !store.playerId) return;
        this.isSubmitting = true;
        this.removeTroopInput();

        try {
            const newState: GameState = await apiClient.sendAction(store.gameId, {
                type,
                playerId: store.playerId,
                from: fromId,
                to: toId,
                troops,
            });

            if ((newState as any).error) {
                this.hud.showMessage((newState as any).error, '#ff6b6b', 2000);
            } else {
                store.gameState = newState;
                store.lastVersion = newState.version;
                this.renderState(newState);

                if (newState.phase === 'finished') {
                    this.stopPolling();
                    this.time.delayedCall(1500, () => this.scene.start('EndScene'));
                }
            }
        } catch {
            this.hud.showMessage('Action failed. Try again.', '#ff6b6b', 2000);
        } finally {
            this.isSubmitting = false;
            this.selectedTerritoryId = null;
            if (store.gameState) this.renderState(store.gameState);
        }
    }

    private async endTurn() {
        if (this.isSubmitting || !store.gameId || !store.playerId) return;
        if (!store.isMyTurn()) return;
        this.isSubmitting = true;

        try {
            const newState: GameState = await apiClient.sendAction(store.gameId, {
                type: 'END_TURN',
                playerId: store.playerId,
            });

            if ((newState as any).error) {
                this.hud.showMessage((newState as any).error, '#ff6b6b', 2000);
            } else {
                store.gameState = newState;
                store.lastVersion = newState.version;
                this.selectedTerritoryId = null;
                this.renderState(newState);
            }
        } catch {
            this.hud.showMessage('Failed to end turn.', '#ff6b6b', 2000);
        } finally {
            this.isSubmitting = false;
        }
    }

    private startPolling() {
        this.pollingInterval = setInterval(async () => {
            if (!store.gameId) return;

            try {
                const data: GameState = await apiClient.getGame(store.gameId);
                if (!data || (data as any).error) return;

                if (data.version !== store.lastVersion) {
                    store.gameState = data;
                    store.lastVersion = data.version;
                    this.selectedTerritoryId = null;
                    this.removeTroopInput();
                    this.renderState(data);

                    if (data.phase === 'finished') {
                        this.stopPolling();
                        this.time.delayedCall(1500, () => this.scene.start('EndScene'));
                    }
                }
            } catch {
            }
        }, 3000);
    }

    private stopPolling() {
        if (this.pollingInterval !== null) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
        }
    }

    shutdown() {
        this.stopPolling();
        this.removeTroopInput();
        if (this.endTurnButton && this.endTurnButton.parentNode) {
            this.endTurnButton.parentNode.removeChild(this.endTurnButton);
            this.endTurnButton = null;
        }
        if (this.gameIdWidget) {
            this.gameIdWidget.destroy();
            this.gameIdWidget = null;
        }
        this.iranMap?.destroy();
        this.iranMap = null;

    }
}