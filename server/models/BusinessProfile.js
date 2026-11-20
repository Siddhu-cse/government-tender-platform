import { randomUUID } from 'node:crypto';

const requiredFields = [
  'businessName',
  'ownerName',
  'email',
  'phone',
  'category',
  'state',
  'city'
];

export function normalizeBusinessProfileFields(profile) {
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
    throw new Error('Business profile data is required.');
  }

  for (const field of requiredFields) {
    if (typeof profile[field] !== 'string' || !profile[field].trim()) {
      throw new Error(`${field} is required.`);
    }
  }

  const products = Array.isArray(profile.products)
    ? profile.products.map((product) => String(product).trim()).filter(Boolean)
    : typeof profile.products === 'string' && profile.products.trim()
      ? [profile.products.trim()]
      : [];

  if (products.length === 0) {
    throw new Error('At least one product or service is required.');
  }

  return {
    businessName: profile.businessName.trim(),
    ownerName: profile.ownerName.trim(),
    email: profile.email.trim().toLowerCase(),
    phone: profile.phone.trim(),
    category: profile.category.trim(),
    products,
    state: profile.state.trim(),
    city: profile.city.trim(),
    udyamNumber: typeof profile.udyamNumber === 'string' ? profile.udyamNumber.trim() : '',
    description: typeof profile.description === 'string' ? profile.description.trim() : ''
  };
}

export function createBusinessProfileDocument({ userId, ...profile }) {
  if (typeof userId !== 'string' || !userId.trim()) {
    throw new Error('A user ID is required for a business profile.');
  }

  const now = new Date();

  return {
    id: `profile-${randomUUID()}`,
    user: userId.trim(),
    ...normalizeBusinessProfileFields(profile),
    createdAt: now,
    updatedAt: now
  };
}

export function ensureBusinessProfileIndexes(collection) {
  return collection.createIndex({ user: 1 }, { unique: true, sparse: true });
}
