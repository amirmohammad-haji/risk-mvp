import { GameState } from '@risk/shared';

let currentGame: GameState | null = null;

export const getGameState = (): GameState | null => currentGame;

export const setGameState = (game: GameState) => {
    currentGame = game;
};

export const resetGameState = () => {
    currentGame = null;
};
