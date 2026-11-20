import { Router } from 'express';
import { createBusinessController } from '../controllers/businessController.js';
import { createAuthMiddleware } from '../middleware/authMiddleware.js';

export function createBusinessRouter(getDatabase) {
  const router = Router();
  const { protect } = createAuthMiddleware(getDatabase);
  const { createProfile, getProfile, updateProfile } =
    createBusinessController(getDatabase);

  router.post('/', protect, createProfile);
  router.get('/me', protect, getProfile);
  router.put('/me', protect, updateProfile);

  return router;
}
