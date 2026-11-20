import { createNotificationDocument } from '../models/Notification.js';

export function createNotificationController(getDatabase) {
  const getNotifications = async (req, res, next) => {
    const database = getDatabase();
    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Not authorized.' });
    }

    try {
      const notifCollection = database.collection('notifications');
      let notifications = await notifCollection
        .find({ user: userId }, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .toArray();

      // If user has zero notifications, seed initial notifications linked to actual tenders in DB
      if (notifications.length === 0) {
        const liveTenders = await database.collection('tenders')
          .find({}, { projection: { _id: 0 } })
          .limit(3)
          .toArray();

        const defaultNotifications = [];

        if (liveTenders.length > 0) {
          const t1 = liveTenders[0];
          defaultNotifications.push(createNotificationDocument({
            userId,
            title: `New Matching Tender: ${t1.title}`,
            message: `A new government procurement notice in ${t1.category} (${t1.location}) was published. Check eligibility requirements.`,
            tenderId: t1.id,
            link: `/tenders/${t1.id}`,
            type: 'match',
            read: false
          }));
        }

        if (liveTenders.length > 1) {
          const t2 = liveTenders[1];
          defaultNotifications.push(createNotificationDocument({
            userId,
            title: `Tender Deadline Approaching: ${t2.title}`,
            message: `Submission deadline is coming up for ${t2.department}. Ensure all digital signatures and compliance forms are ready.`,
            tenderId: t2.id,
            link: `/tenders/${t2.id}`,
            type: 'deadline',
            read: false
          }));
        }

        defaultNotifications.push(createNotificationDocument({
          userId,
          title: 'Complete Your Udyam Business Profile',
          message: 'Update your products, state, and Udyam Registration number to receive AI-matched tender alerts.',
          tenderId: null,
          link: '/profile',
          type: 'profile',
          read: true
        }));

        if (defaultNotifications.length > 0) {
          await notifCollection.insertMany(defaultNotifications);
          notifications = defaultNotifications;
        }
      }

      const unreadCount = notifications.filter((n) => !n.read).length;

      return res.status(200).json({
        success: true,
        count: notifications.length,
        unreadCount,
        notifications
      });
    } catch (error) {
      return next(error);
    }
  };

  const markAsRead = async (req, res, next) => {
    const database = getDatabase();
    if (!database) {
      return res.status(503).json({ success: false, message: 'Database is unavailable.' });
    }

    try {
      const result = await database.collection('notifications').updateOne(
        { id: req.params.id, user: req.user.id },
        { $set: { read: true, updatedAt: new Date() } }
      );

      return res.status(200).json({
        success: true,
        message: 'Notification marked as read.',
        updated: result.modifiedCount > 0
      });
    } catch (error) {
      return next(error);
    }
  };

  const markAllAsRead = async (req, res, next) => {
    const database = getDatabase();
    if (!database) {
      return res.status(503).json({ success: false, message: 'Database is unavailable.' });
    }

    try {
      await database.collection('notifications').updateMany(
        { user: req.user.id, read: false },
        { $set: { read: true, updatedAt: new Date() } }
      );

      return res.status(200).json({
        success: true,
        message: 'All notifications marked as read.'
      });
    } catch (error) {
      return next(error);
    }
  };

  const deleteNotification = async (req, res, next) => {
    const database = getDatabase();
    if (!database) {
      return res.status(503).json({ success: false, message: 'Database is unavailable.' });
    }

    try {
      const result = await database.collection('notifications').deleteOne({
        id: req.params.id,
        user: req.user.id
      });

      if (result.deletedCount === 0) {
        return res.status(404).json({
          success: false,
          message: 'Notification not found.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Notification deleted successfully.'
      });
    } catch (error) {
      return next(error);
    }
  };

  return {
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification
  };
}
