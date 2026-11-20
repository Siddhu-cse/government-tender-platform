import { Router } from 'express';
import { createTenderController } from '../controllers/tenderController.js';
import { createAuthMiddleware } from '../middleware/authMiddleware.js';

export function createTenderRouter(getDatabase) {
  const router = Router();
  const {
    createTender,
    getAllTenders,
    getTenderById,
    updateTender,
    deleteTender
  } = createTenderController(getDatabase);
  const { protect, adminOnly } = createAuthMiddleware(getDatabase);

  router.get('/', getAllTenders);
  router.get('/:id', getTenderById);
  router.post('/', protect, adminOnly, createTender);
  router.put('/:id', protect, adminOnly, updateTender);
  router.delete('/:id', protect, adminOnly, deleteTender);

  return router;
}
