import { API_BASE } from '../config/env';
import type { GameAction } from '@risk/shared';

export const apiClient = {
    createGame: (playerName: string, maxPlayers: number) =>
        fetch(`${API_BASE}/api/games`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ playerName, maxPlayers }),
        }).then(r => r.json()),

    getGame: (gameId: string) =>
        fetch(`${API_BASE}/api/games/${gameId}`).then(r => r.json()),

    joinGame: (gameId: string, playerName: string) =>
        fetch(`${API_BASE}/api/games/${gameId}/join`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ playerName }),
        }).then(r => r.json()),

    sendAction: (gameId: string, action: GameAction) =>
        fetch(`${API_BASE}/api/games/${gameId}/actions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(action),
        }).then(r => r.json()),

    getMap: () =>
        fetch(`${API_BASE}/api/map`).then(r => r.json()),
};