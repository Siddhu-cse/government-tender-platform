import { randomUUID } from 'node:crypto';

const notificationTypes = new Set(['tender', 'deadline', 'match', 'profile', 'system']);

export function createNotificationDocument({
  userId,
  title,
  message,
  tenderId = null,
  link = null,
  type = 'tender',
  read = false
}) {
  if (typeof userId !== 'string' || !userId.trim()) {
    throw new Error('User ID is required for a notification.');
  }

  if (typeof title !== 'string' || !title.trim()) {
    throw new Error('Notification title is required.');
  }

  if (typeof message !== 'string' || !message.trim()) {
    throw new Error('Notification message is required.');
  }

  const normalizedType = notificationTypes.has(type) ? type : 'tender';
  const now = new Date();

  return {
    id: `notif-${randomUUID()}`,
    user: userId.trim(),
    title: title.trim(),
    message: message.trim(),
    tenderId: tenderId ? String(tenderId).trim() : null,
    link: link || (tenderId ? `/tenders/${String(tenderId).trim()}` : null),
    type: normalizedType,
    read: Boolean(read),
    createdAt: now,
    updatedAt: now
  };
}

export function ensureNotificationIndexes(collection) {
  return Promise.all([
    collection.createIndex({ user: 1, createdAt: -1 }),
    collection.createIndex({ user: 1, read: 1 })
  ]);
}
