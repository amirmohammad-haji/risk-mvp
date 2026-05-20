import { Router } from 'express';
import {
    handleCreateGame,
    handleGetGame,
    handleJoinGame,
    handleSubmitAction,
    handleGetMap,
} from '../controllers/gameController';

const router = Router();

router.post('/games', handleCreateGame);
router.get('/games/:gameId', handleGetGame);
router.post('/games/:gameId/join', handleJoinGame);
router.post('/games/:gameId/actions', handleSubmitAction);
router.get('/map', handleGetMap);

export default router;