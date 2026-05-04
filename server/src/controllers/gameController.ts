import { Request, Response } from 'express';
import { GameState, Player, AttackOrder, FortifyOrder } from '@risk/shared';
import { createGame as createNewGame, createGameState, addPlayer, startGame, applyAttackOrder, applyFortifyOrder } from '../engine/GameEngine';
import { getGameState, saveGameState, getAllGameStates } from '../store/gameStore';

export const listGames = (_req: Request, res: Response) => {
    const games = getAllGameStates();
    res.json(games);
};

export const initializeGame = (req: Request, res: Response) => {
    const { playerName, maxPlayers } = req.body;

    if (!playerName || typeof playerName !== 'string') {
        return res.status(400).json({ error: 'playerName is required.' });
    }

    if (!maxPlayers || typeof maxPlayers !== 'number' || maxPlayers < 2 || maxPlayers > 4) {
        return res.status(400).json({ error: 'maxPlayers must be between 2 and 4.' });
    }

    const gameState = createNewGame(playerName, maxPlayers);
    saveGameState(gameState);

    res.status(201).json(gameState);
};

export const getGame = (req: Request, res: Response) => {
    const game = getGameState(req.params.id);
    if (!game) {
        return res.status(404).json({ error: 'Game not found.' });
    }
    res.json(game);
};

export const joinGame = (req: Request, res: Response) => {
    const { playerName } = req.body;
    const gameId = req.params.id;

    if (!playerName || typeof playerName !== 'string') {
        return res.status(400).json({ error: 'playerName is required.' });
    }

    const game = getGameState(gameId);
    if (!game) {
        return res.status(404).json({ error: 'Game not found.' });
    }

    const result = addPlayer(game, playerName);
    if (!result.success) {
        return res.status(400).json({ error: result.error });
    }

    if (result.newState) {
        saveGameState(result.newState);
        res.json(result.newState);
    }
};

export const startGameHandler = (req: Request, res: Response) => {
    const gameId = req.params.id;

    const game = getGameState(gameId);
    if (!game) {
        return res.status(404).json({ error: 'Game not found.' });
    }

    const result = startGame(game);
    if (!result.success) {
        return res.status(400).json({ error: result.error });
    }

    if (result.newState) {
        saveGameState(result.newState);
        res.json(result.newState);
    }
};

export const attackTerritory = (req: Request, res: Response) => {
    const order: AttackOrder = req.body;
    const game = getGameState(req.params.id);

    if (!game) {
        return res.status(404).json({ error: 'Game not found.' });
    }

    try {
        const nextState = applyAttackOrder(game, order);
        saveGameState(nextState);
        return res.json(nextState);
    } catch (error: unknown) {
        return res.status(400).json({ error: (error as Error).message });
    }
};

export const fortifyTerritory = (req: Request, res: Response) => {
    const order: FortifyOrder = req.body;
    const game = getGameState(req.params.id);

    if (!game) {
        return res.status(404).json({ error: 'Game not found.' });
    }

    try {
        const nextState = applyFortifyOrder(game, order);
        saveGameState(nextState);
        return res.json(nextState);
    } catch (error: unknown) {
        return res.status(400).json({ error: (error as Error).message });
    }
};
