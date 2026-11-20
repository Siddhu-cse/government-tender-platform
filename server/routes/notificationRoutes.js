import { Router } from 'express';
import { createNotificationController } from '../controllers/notificationController.js';
import { createAuthMiddleware } from '../middleware/authMiddleware.js';

export function createNotificationRouter(getDatabase) {
  const router = Router();
  const { protect } = createAuthMiddleware(getDatabase);
  const {
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification
  } = createNotificationController(getDatabase);

  router.use(protect);
  router.get('/', getNotifications);
  router.patch('/read-all', markAllAsRead);
  router.patch('/:id/read', markAsRead);
  router.delete('/:id', deleteNotification);

  return router;
}
