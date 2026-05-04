import { v4 as uuid } from 'uuid';
import { GameState, Player, Territory, AttackOrder, FortifyOrder, ActionResult, PlayerColor } from '@risk/shared';
import { territories as initialTerritories } from './mapData';
import { validateAttackOrder, validateFortifyOrder } from './rules';

const AVAILABLE_COLORS: PlayerColor[] = ['red', 'blue', 'green', 'yellow'];

const initializeEmptyTerritories = (): Record<string, Territory> => {
    return initialTerritories.reduce<Record<string, Territory>>((acc, territory) => {
        acc[territory.id] = {
            id: territory.id,
            owner: null,
            troops: 0,
        };
        return acc;
    }, {});
};

const isPlayerAlive = (playerId: string, territories: Record<string, Territory>) => {
    return Object.values(territories).some((territory) => territory.owner === playerId);
};

const getNextAvailableColor = (state: GameState): PlayerColor | null => {
    const usedColors = new Set(state.players.map((p) => p.color));
    return AVAILABLE_COLORS.find((color) => !usedColors.has(color)) ?? null;
};

const distributeInitialTerritories = (state: GameState): Record<string, Territory> => {
    const territories = { ...state.territories };
    const playerIds = state.players.map((p) => p.id);
    let playerIdx = 0;

    initialTerritories.forEach((territory) => {
        territories[territory.id] = {
            id: territory.id,
            owner: playerIds[playerIdx % playerIds.length],
            troops: 1,
        };
        playerIdx++;
    });

    return territories;
};

export const createGame = (playerName: string, maxPlayers: number): GameState => {
    const gameId = `gm_${uuid()}`;
    const playerId = `pl_${uuid()}`;
    const creator: Player = {
        id: playerId,
        name: playerName,
        color: 'red',
        isAlive: true,
    };

    return {
        id: gameId,
        phase: 'waiting',
        players: [creator],
        territories: initializeEmptyTerritories(),
        currentPlayerIndex: 0,
        turnNumber: 1,
        version: 0,
        winner: null,
        maxPlayers,
        createdAt: Date.now(),
    };
};

export const createGameState = (gameId: string, players: Player[]): GameState => {
    const territories = initializeEmptyTerritories();

    return {
        id: gameId,
        phase: 'waiting',
        players: players.map((player) => ({ ...player, isAlive: true })),
        territories,
        currentPlayerIndex: 0,
        turnNumber: 1,
        version: 0,
        winner: null,
        maxPlayers: players.length,
        createdAt: Date.now(),
    };
};

export const addPlayer = (state: GameState, playerName: string): ActionResult => {
    if (state.phase !== 'waiting') {
        return { success: false, error: 'Game is not in waiting phase.' };
    }

    if (state.players.length >= state.maxPlayers) {
        return { success: false, error: 'Game is full.' };
    }

    const nextColor = getNextAvailableColor(state);
    if (!nextColor) {
        return { success: false, error: 'No colors available.' };
    }

    const newPlayer: Player = {
        id: `pl_${uuid()}`,
        name: playerName,
        color: nextColor,
        isAlive: true,
    };

    const updatedPlayers = [...state.players, newPlayer];
    let newState: GameState = {
        ...state,
        players: updatedPlayers,
        version: state.version + 1,
    };

    if (updatedPlayers.length === state.maxPlayers) {
        const startResult = startGame(newState);
        if (!startResult.success || !startResult.newState) {
            return startResult;
        }
        newState = startResult.newState;
    }

    return { success: true, newState };
};

export const startGame = (state: GameState): ActionResult => {
    if (state.phase !== 'waiting') {
        return { success: false, error: 'Game is not in waiting phase.' };
    }

    if (state.players.length < 2) {
        return { success: false, error: 'Need at least 2 players to start.' };
    }

    const distributedTerritories = distributeInitialTerritories(state);

    const newState: GameState = {
        ...state,
        phase: 'active',
        territories: distributedTerritories,
        currentPlayerIndex: 0,
        version: state.version + 1,
    };

    return { success: true, newState };
};

export const applyAttackOrder = (state: GameState, order: AttackOrder): GameState => {
    const validation = validateAttackOrder(state, order);
    if (!validation.valid) {
        throw new Error(validation.reason);
    }

    const attackerTerritory = state.territories[order.attackingTerritoryId];
    const defenderTerritory = state.territories[order.defendingTerritoryId];
    const defenderOwner = defenderTerritory.owner;

    const attackWins = attackerTerritory.troops > defenderTerritory.troops;
    const updatedTerritories = { ...state.territories };

    if (attackWins) {
        updatedTerritories[attackerTerritory.id] = {
            ...attackerTerritory,
            troops: attackerTerritory.troops - order.attackingArmies,
        };
        updatedTerritories[defenderTerritory.id] = {
            ...defenderTerritory,
            owner: order.attackerId,
            troops: order.attackingArmies,
        };
    } else {
        updatedTerritories[attackerTerritory.id] = {
            ...attackerTerritory,
            troops: attackerTerritory.troops - 1,
        };
        updatedTerritories[defenderTerritory.id] = {
            ...defenderTerritory,
            troops: Math.max(defenderTerritory.troops - 1, 0),
        };
    }

    const nextPlayers = state.players.map((player) => {
        if (defenderOwner && player.id === defenderOwner) {
            const alive = isPlayerAlive(defenderOwner, updatedTerritories);
            return { ...player, isAlive: alive };
        }
        return player;
    });

    return {
        ...state,
        territories: updatedTerritories,
        players: nextPlayers,
        version: state.version + 1,
    };
};

export const applyFortifyOrder = (state: GameState, order: FortifyOrder): GameState => {
    const validation = validateFortifyOrder(state, order);
    if (!validation.valid) {
        throw new Error(validation.reason);
    }

    const fromTerritory = state.territories[order.fromTerritoryId];
    const toTerritory = state.territories[order.toTerritoryId];

    const updatedTerritories = {
        ...state.territories,
        [order.fromTerritoryId]: {
            ...fromTerritory,
            troops: fromTerritory.troops - order.movingArmies,
        },
        [order.toTerritoryId]: {
            ...toTerritory,
            troops: toTerritory.troops + order.movingArmies,
        },
    };

    return {
        ...state,
        territories: updatedTerritories,
        version: state.version + 1,
    };
};
