import { territories } from './mapData';
import { areAdjacent } from './rules';

let symmetric = true;

territories.forEach((territory) => {
    territory.adjacent.forEach((neighborId) => {
        const forward = areAdjacent(territory.id, neighborId);
        const backward = areAdjacent(neighborId, territory.id);
        console.log(`${territory.id} -> ${neighborId}: forward=${forward}, reverse=${backward}`);
        if (!backward) {
            symmetric = false;
        }
    });
});

console.log(`Adjacency symmetric: ${symmetric ? 'YES' : 'NO'}`);
