import { Request, Response } from 'express';
import { GameAction } from '@risk/shared';
import { createGame, addPlayer, applyAction } from '../engine/GameEngine';
import { gameStore } from '../store/gameStore';
import { territories } from '../engine/mapData';

export const handleCreateGame = (req: Request, res: Response): void => {
    const { playerName, maxPlayers } = req.body;

    if (!playerName || !maxPlayers) {
        res.status(400).json({ error: 'playerName and maxPlayers are required.' });
        return;
    }

    if (maxPlayers < 2 || maxPlayers > 4) {
        res.status(400).json({ error: 'maxPlayers must be between 2 and 4.' });
        return;
    }

    const gameState = createGame(playerName, maxPlayers);
    const playerId = gameState.players[0].id;

    gameStore.set(gameState.id, gameState);

    res.status(201).json({ gameId: gameState.id, playerId, gameState });
};

export const handleGetGame = (req: Request, res: Response): void => {
    const { gameId } = req.params;
    const game = gameStore.get(gameId);

    if (!game) {
        res.status(404).json({ error: 'Game not found.' });
        return;
    }

    res.json(game);
};

export const handleJoinGame = (req: Request, res: Response): void => {
    const { gameId } = req.params;
    const { playerName } = req.body;

    if (!playerName) {
        res.status(400).json({ error: 'playerName is required.' });
        return;
    }

    const game = gameStore.get(gameId);
    if (!game) {
        res.status(404).json({ error: 'Game not found.' });
        return;
    }

    const result = addPlayer(game, playerName);
    if (!result.success || !result.newState) {
        res.status(400).json({ error: result.error });
        return;
    }

    gameStore.set(gameId, result.newState);

    const newPlayer = result.newState.players[result.newState.players.length - 1];

    res.json({ playerId: newPlayer.id, gameState: result.newState });
};

export const handleSubmitAction = (req: Request, res: Response): void => {
    const { gameId } = req.params;
    const action: GameAction = req.body;

    const game = gameStore.get(gameId);
    if (!game) {
        res.status(404).json({ error: 'Game not found.' });
        return;
    }

    const result = applyAction(game, action);
    if (!result.success || !result.newState) {
        res.status(400).json({ error: result.error });
        return;
    }

    gameStore.set(gameId, result.newState);

    res.json(result.newState);
};

export const handleGetMap = (req: Request, res: Response): void => {
    res.json(territories);
};