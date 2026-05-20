import { GameState } from '@risk/shared';

const store = new Map<string, GameState>();

export const gameStore = {
    get: (id: string): GameState | undefined => store.get(id),

    set: (id: string, state: GameState): void => {
        store.set(id, state);
    },

    delete: (id: string): void => {
        store.delete(id);
    },
};

const TWO_HOURS = 2 * 60 * 60 * 1000;

setInterval(() => {
    const now = Date.now();
    store.forEach((state, id) => {
        if (now - state.createdAt > TWO_HOURS) {
            store.delete(id);
        }
    });
}, 60 * 60 * 1000);