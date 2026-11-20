import { randomUUID } from 'node:crypto';

const sourceTypes = new Set(['official', 'demo']);
const tenderStatuses = new Set(['Open', 'Closed', 'Cancelled']);
const tenderFields = [
  'title',
  'department',
  'category',
  'description',
  'location'
];

function requiredText(value, field) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${field} is required.`);
  }

  return value.trim();
}

function validDate(value, field, defaultValue) {
  if ((value === undefined || value === null || value === '') && defaultValue === undefined) {
    throw new Error(`${field} is required.`);
  }

  const date = value === undefined || value === null || value === ''
    ? new Date(defaultValue)
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`${field} must be a valid date.`);
  }

  return date;
}

export function createTenderDocument(tender) {
  if (!tender || typeof tender !== 'object' || Array.isArray(tender)) {
    throw new Error('Tender data is required.');
  }

  const normalizedTender = Object.fromEntries(
    tenderFields.map((field) => [field, requiredText(tender[field], field)])
  );
  const estimatedValue = Number(tender.estimatedValue);

  if (!Number.isFinite(estimatedValue) || estimatedValue < 0) {
    throw new Error('estimatedValue must be a non-negative number.');
  }

  const sourceUrl = requiredText(tender.sourceUrl, 'sourceUrl');
  let parsedSourceUrl;

  try {
    parsedSourceUrl = new URL(sourceUrl);
  } catch {
    throw new Error('sourceUrl must be a valid HTTP or HTTPS URL.');
  }

  if (!['http:', 'https:'].includes(parsedSourceUrl.protocol)) {
    throw new Error('sourceUrl must be a valid HTTP or HTTPS URL.');
  }

  const sourceType = tender.sourceType ?? 'demo';
  if (!sourceTypes.has(sourceType)) {
    throw new Error('sourceType must be official or demo.');
  }

  const status = tender.status ?? 'Open';
  if (!tenderStatuses.has(status)) {
    throw new Error('status must be Open, Closed, or Cancelled.');
  }

  if (tender.requirements !== undefined && !Array.isArray(tender.requirements)) {
    throw new Error('requirements must be an array of strings.');
  }

  const requirements = (tender.requirements ?? []).map((requirement) => {
    if (typeof requirement !== 'string' || !requirement.trim()) {
      throw new Error('requirements must contain non-empty strings.');
    }

    return requirement.trim();
  });

  if (tender.createdBy !== undefined && tender.createdBy !== null &&
      (typeof tender.createdBy !== 'string' || !tender.createdBy.trim())) {
    throw new Error('createdBy must be a non-empty user ID.');
  }

  const now = new Date();
  const publishDate = validDate(tender.publishDate, 'publishDate', now);
  const closingDate = validDate(tender.closingDate, 'closingDate');

  return {
    id: `tender-${randomUUID()}`,
    ...normalizedTender,
    estimatedValue,
    publishDate,
    closingDate,
    requirements,
    sourceUrl: parsedSourceUrl.toString(),
    sourceType,
    lastCheckedAt: validDate(tender.lastCheckedAt, 'lastCheckedAt', now),
    status,
    ...(tender.createdBy ? { createdBy: tender.createdBy.trim() } : {}),
    createdAt: now,
    updatedAt: now
  };
}

export function ensureTenderIndexes(collection) {
  return Promise.all([
    collection.createIndex({ status: 1, closingDate: 1 }),
    collection.createIndex({ category: 1 })
  ]);
}
