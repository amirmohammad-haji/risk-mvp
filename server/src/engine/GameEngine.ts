import { v4 as uuid } from 'uuid';
import { GameState, Player, Territory, AttackOrder, FortifyOrder, ActionResult, PlayerColor, GameAction } from '@risk/shared';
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

    const shuffled = [...initialTerritories].sort(() => Math.random() - 0.5);

    shuffled.forEach((territory, idx) => {
        territories[territory.id] = {
            id: territory.id,
            owner: playerIds[idx % playerIds.length],
            troops: 3,
        };
    });

    return territories;
};

export const createGame = (playerName: string, maxPlayers: number): GameState => {
    const gameId = `gm_${uuid().substring(0, 8)}`;
    const playerId = `pl_${uuid().substring(0, 8)}`;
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
        id: `pl_${uuid().substring(0, 8)}`, name: playerName,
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

const getNextAlivePlayerIndex = (state: GameState, currentIndex: number): number => {
    const total = state.players.length;
    let next = (currentIndex + 1) % total;
    while (!state.players[next].isAlive) {
        next = (next + 1) % total;
    }
    return next;
};

const handleEndTurn = (state: GameState, playerId: string): GameState => {
    const nextIndex = getNextAlivePlayerIndex(state, state.currentPlayerIndex);
    const nextPlayerId = state.players[nextIndex].id;

    const updatedTerritories = { ...state.territories };
    Object.values(updatedTerritories).forEach((territory) => {
        if (territory.owner === nextPlayerId) {
            updatedTerritories[territory.id] = {
                ...territory,
                troops: territory.troops + 1,
            };
        }
    });

    const nextTurnNumber =
        nextIndex <= state.currentPlayerIndex ? state.turnNumber + 1 : state.turnNumber;

    return {
        ...state,
        territories: updatedTerritories,
        currentPlayerIndex: nextIndex,
        turnNumber: nextTurnNumber,
        version: state.version + 1,
    };
};

export const applyAction = (state: GameState, action: GameAction): ActionResult => {
    if (state.phase !== 'active')
        return { success: false, error: 'Game is not active.' };

    const currentPlayer = state.players[state.currentPlayerIndex];
    if (action.playerId !== currentPlayer.id)
        return { success: false, error: 'NOT_YOUR_TURN' };

    if (action.type === 'ATTACK') {
        if (!action.from || !action.to || action.troops === undefined)
            return { success: false, error: 'Missing attack parameters.' };
        try {
            const newState = applyAttackOrder(state, {
                attackerId: action.playerId,
                defenderId: state.territories[action.to].owner ?? '',
                attackingTerritoryId: action.from,
                defendingTerritoryId: action.to,
                attackingArmies: action.troops,
            });
            return { success: true, newState };
        } catch (e) {
            return { success: false, error: (e as Error).message };
        }
    }

    if (action.type === 'MOVE') {
        if (!action.from || !action.to || action.troops === undefined)
            return { success: false, error: 'Missing move parameters.' };
        try {
            const newState = applyFortifyOrder(state, {
                playerId: action.playerId,
                fromTerritoryId: action.from,
                toTerritoryId: action.to,
                movingArmies: action.troops,
            });
            return { success: true, newState };
        } catch (e) {
            return { success: false, error: (e as Error).message };
        }
    }

    if (action.type === 'END_TURN') {
        const newState = handleEndTurn(state, action.playerId);
        return { success: true, newState };
    }

    return { success: false, error: 'Unknown action type.' };
};

export const applyAttackOrder = (state: GameState, order: AttackOrder): GameState => {
    const validation = validateAttackOrder(state, order);
    if (!validation.valid) throw new Error(validation.reason);

    const attackerTerritory = state.territories[order.attackingTerritoryId];
    const defenderTerritory = state.territories[order.defendingTerritoryId];
    const defenderOwner = defenderTerritory.owner;

    const attackWins = order.attackingArmies > defenderTerritory.troops;
    const updatedTerritories = { ...state.territories };

    if (attackWins) {
        updatedTerritories[attackerTerritory.id] = {
            ...attackerTerritory,
            troops: attackerTerritory.troops - order.attackingArmies,
        };
        updatedTerritories[defenderTerritory.id] = {
            ...defenderTerritory,
            owner: order.attackerId,
            troops: order.attackingArmies - defenderTerritory.troops,
        };
    } else {
        updatedTerritories[attackerTerritory.id] = {
            ...attackerTerritory,
            troops: attackerTerritory.troops - 1,
        };

    }

    const nextPlayers = state.players.map((player) => {
        if (defenderOwner && player.id === defenderOwner) {
            const alive = isPlayerAlive(defenderOwner, updatedTerritories);
            return { ...player, isAlive: alive };
        }
        return player;
    });

    const nextState: GameState = {
        ...state,
        territories: updatedTerritories,
        players: nextPlayers,
        version: state.version + 1,
    };

    return checkWinner(nextState);
};

const checkWinner = (state: GameState): GameState => {
    const owners = new Set(
        Object.values(state.territories)
            .filter((t) => t.owner !== null)
            .map((t) => t.owner)
    );

    if (owners.size === 1) {
        const winnerId = [...owners][0];
        const nextPlayers = state.players.map((p) =>
            p.id === winnerId ? p : { ...p, isAlive: false }
        );
        return {
            ...state,
            phase: 'finished',
            winner: winnerId,
            players: nextPlayers,
        };
    }

    return state;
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
