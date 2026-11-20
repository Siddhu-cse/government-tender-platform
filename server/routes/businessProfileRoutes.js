import { Router } from 'express';
import { createBusinessProfileController } from '../controllers/businessProfileController.js';
import { createAuthMiddleware } from '../middleware/authMiddleware.js';

export function createBusinessProfileRouter(getDatabase) {
  const router = Router();
  const { protect } = createAuthMiddleware(getDatabase);
  const {
    getMyProfile,
    createMyProfile,
    updateMyProfile
  } = createBusinessProfileController(getDatabase);

  router.use(protect);
  router.get('/', getMyProfile);
  router.post('/', createMyProfile);
  router.put('/', updateMyProfile);

  return router;
}
