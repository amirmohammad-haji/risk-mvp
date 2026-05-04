import { API_BASE } from '../config/env';
import { GameState, AttackOrder, FortifyOrder } from '@risk/shared';

const apiUrl = `${API_BASE}/api/game`;

export const initializeGame = async (playerName: string, maxPlayers: number): Promise<GameState> => {
    const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName, maxPlayers }),
    });
    return response.json();
};

export const getGame = async (gameId: string): Promise<GameState> => {
    const response = await fetch(`${apiUrl}/${gameId}`);
    return response.json();
};

export const joinGame = async (gameId: string, playerName: string): Promise<GameState> => {
    const response = await fetch(`${apiUrl}/${gameId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName }),
    });
    return response.json();
};

export const startGame = async (gameId: string): Promise<GameState> => {
    const response = await fetch(`${apiUrl}/${gameId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
    });
    return response.json();
};

export const attack = async (gameId: string, order: AttackOrder): Promise<GameState> => {
    const response = await fetch(`${apiUrl}/${gameId}/attack`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
    });
    return response.json();
};

export const fortify = async (gameId: string, order: FortifyOrder): Promise<GameState> => {
    const response = await fetch(`${apiUrl}/${gameId}/fortify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
    });
    return response.json();
};
