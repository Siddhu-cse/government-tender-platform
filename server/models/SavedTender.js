import { randomUUID } from 'node:crypto';

const trackingStatuses = new Set([
  'Interested',
  'Under Review',
  'Preparing Documents',
  'Applied',
  'Not Interested'
]);

export function createSavedTenderDocument({
  userId,
  tenderId,
  savedAt = new Date(),
  trackingStatus = 'Interested',
  notes = ''
}) {
  if (typeof userId !== 'string' || !userId.trim()) {
    throw new Error('A user ID is required to save a tender.');
  }

  if (typeof tenderId !== 'string' || !tenderId.trim()) {
    throw new Error('A tender ID is required.');
  }

  if (!trackingStatuses.has(trackingStatus)) {
    throw new Error('Invalid saved tender tracking status.');
  }

  if (typeof notes !== 'string') {
    throw new Error('Saved tender notes must be a string.');
  }

  const parsedSavedAt = new Date(savedAt);
  if (Number.isNaN(parsedSavedAt.getTime())) {
    throw new Error('savedAt must be a valid date.');
  }

  const now = new Date();

  return {
    id: `saved-tender-${randomUUID()}`,
    user: userId.trim(),
    tender: tenderId.trim(),
    savedAt: parsedSavedAt,
    trackingStatus,
    notes: notes.trim(),
    createdAt: now,
    updatedAt: now
  };
}

export function ensureSavedTenderIndexes(collection) {
  return collection.createIndex(
    { user: 1, tender: 1 },
    { unique: true }
  );
}
