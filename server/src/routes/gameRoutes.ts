import { Router } from 'express';
import {
    initializeGame,
    getGame,
    joinGame,
    startGameHandler,
    attackTerritory,
    fortifyTerritory,
    listGames,
} from '../controllers/gameController';

const router = Router();

router.get('/', listGames);
router.get('/:id', getGame);
router.post('/', initializeGame);
router.post('/:id/join', joinGame);
router.post('/:id/start', startGameHandler);
router.post('/:id/attack', attackTerritory);
router.post('/:id/fortify', fortifyTerritory);

export default router;
