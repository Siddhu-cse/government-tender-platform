import { Router } from 'express';
import { createSavedTenderController } from '../controllers/savedTenderController.js';
import { createAuthMiddleware } from '../middleware/authMiddleware.js';

export function createSavedTenderRouter(getDatabase) {
  const router = Router();
  const { protect } = createAuthMiddleware(getDatabase);
  const {
    saveTender,
    getSavedTenders,
    checkSaved,
    removeSavedTender
  } = createSavedTenderController(getDatabase);

  router.use(protect);
  router.post('/', saveTender);
  router.get('/', getSavedTenders);
  router.get('/check/:tenderId', checkSaved);
  router.delete('/:id', removeSavedTender);

  return router;
}
