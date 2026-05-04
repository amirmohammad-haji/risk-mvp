import { GameState } from '@risk/shared';

const store = new Map<string, GameState>();

export const createGameId = () => `game-${Math.random().toString(36).slice(2, 10)}`;

export const saveGameState = (gameState: GameState) => {
    store.set(gameState.id, gameState);
};

export const getGameState = (gameId: string): GameState | undefined => {
    return store.get(gameId);
};

export const getAllGameStates = (): GameState[] => {
    return Array.from(store.values());
};
