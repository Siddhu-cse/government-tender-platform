import { Router } from 'express';
import { createAuthController } from '../controllers/authController.js';
import { createAuthMiddleware } from '../middleware/authMiddleware.js';

export function createAuthRouter(getDatabase) {
  const router = Router();
  const { registerUser, loginUser, logoutUser } = createAuthController(getDatabase);
  const { protect } = createAuthMiddleware(getDatabase);

  router.post('/register', registerUser);
  router.post('/login', loginUser);
  router.post('/logout', logoutUser);
  router.get('/me', protect, (req, res) => {
    res.status(200).json({
      success: true,
      user: req.user
    });
  });

  return router;
}
