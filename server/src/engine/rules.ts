import { GameState, AttackOrder, FortifyOrder } from '@risk/shared';
import { territories as MAP } from './mapData';

export function areAdjacent(fromId: string, toId: string): boolean {
    const territory = MAP.find((t) => t.id === fromId);
    return territory?.adjacent.includes(toId) ?? false;
}

export const validateAttackOrder = (state: GameState, order: AttackOrder) => {
    const attackerTerritory = state.territories[order.attackingTerritoryId];
    const defenderTerritory = state.territories[order.defendingTerritoryId];

    if (!attackerTerritory || !defenderTerritory) {
        return { valid: false, reason: 'Attacking or defending territory not found.' };
    }

    if (attackerTerritory.owner !== order.attackerId) {
        return { valid: false, reason: 'Attacker does not own the attacking territory.' };
    }

    if (defenderTerritory.owner === order.attackerId) {
        return { valid: false, reason: 'Cannot attack your own territory.' };
    }

    if (!areAdjacent(attackerTerritory.id, defenderTerritory.id)) {
        return { valid: false, reason: 'Territories are not adjacent.' };
    }

    if (order.attackingArmies < 1 || order.attackingArmies >= attackerTerritory.troops) {
        return { valid: false, reason: 'Invalid attacking army count.' };
    }

    return { valid: true };
};

export const validateFortifyOrder = (state: GameState, order: FortifyOrder) => {
    const fromTerritory = state.territories[order.fromTerritoryId];
    const toTerritory = state.territories[order.toTerritoryId];

    if (!fromTerritory || !toTerritory) {
        return { valid: false, reason: 'Source or destination territory not found.' };
    }

    if (fromTerritory.owner !== order.playerId || toTerritory.owner !== order.playerId) {
        return { valid: false, reason: 'Both territories must belong to the same player.' };
    }

    if (!areAdjacent(fromTerritory.id, toTerritory.id)) {
        return { valid: false, reason: 'Territories are not adjacent.' };
    }

    if (order.movingArmies < 1 || order.movingArmies >= fromTerritory.troops) {
        return { valid: false, reason: 'Invalid number of armies to move.' };
    }

    return { valid: true };
};
