import type { GameState, TerritoryDef } from '@risk/shared';

export const store = {
    gameId: null as string | null,
    playerId: null as string | null,
    gameState: null as GameState | null,
    mapDefs: [] as TerritoryDef[],
    lastVersion: -1,

    reset() {
        this.gameId = null;
        this.playerId = null;
        this.gameState = null;
        this.mapDefs = [];
        this.lastVersion = -1;
    },

    isMyTurn(): boolean {
        if (!this.gameState || !this.playerId) return false;
        const currentPlayer = this.gameState.players[this.gameState.currentPlayerIndex];
        return currentPlayer?.id === this.playerId;
    },

    getMyPlayer() {
        if (!this.gameState || !this.playerId) return null;
        return this.gameState.players.find(p => p.id === this.playerId) ?? null;
    },

    getTerritoriesByOwner(ownerId: string) {
        if (!this.gameState) return [];
        return Object.values(this.gameState.territories).filter(
            t => t.owner === ownerId
        );
    },
};