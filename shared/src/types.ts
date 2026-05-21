export type PlayerColor = 'red' | 'blue' | 'green' | 'yellow';
export type GamePhase = 'waiting' | 'active' | 'finished';
export type ActionType = 'ATTACK' | 'MOVE' | 'END_TURN';

export interface Player {
    id: string;
    name: string;
    color: PlayerColor;
    isAlive: boolean;
}

export interface Territory {
    id: string;
    owner: string | null;
    troops: number;
}

export interface GameAction {
    type: ActionType;
    playerId: string;
    from?: string;
    to?: string;
    troops?: number;
}

export interface GameState {
    id: string;
    phase: GamePhase;
    players: Player[];
    territories: Record<string, Territory>;
    currentPlayerIndex: number;
    turnNumber: number;
    version: number;
    winner: string | null;
    maxPlayers: number;
    createdAt: number;
}

export interface ActionResult {
    success: boolean;
    newState?: GameState;
    error?: string;
}

export interface TerritoryDef {
    id: string;
    name: string;
    x: number;
    y: number;
    adjacent: string[];
    svgPath?: string;
}

export interface AttackOrder {
    attackerId: string;
    defenderId: string;
    attackingTerritoryId: string;
    defendingTerritoryId: string;
    attackingArmies: number;
}

export interface FortifyOrder {
    playerId: string;
    fromTerritoryId: string;
    toTerritoryId: string;
    movingArmies: number;
}
