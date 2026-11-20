import { randomUUID } from 'node:crypto';

const userRoles = new Set(['msme', 'admin']);

export function createUserDocument({ fullName, email, password, role = 'msme' }) {
  if (typeof fullName !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
    throw new Error('Full name, email and password are required.');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedName = fullName.trim();

  if (!normalizedName || !normalizedEmail || !password) {
    throw new Error('Full name, email and password are required.');
  }

  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }

  if (!userRoles.has(role)) {
    throw new Error('Role must be msme or admin.');
  }

  const now = new Date();

  return {
    id: `user-${randomUUID()}`,
    fullName: normalizedName,
    email: normalizedEmail,
    normalizedEmail,
    password,
    role,
    createdAt: now,
    updatedAt: now
  };
}

export function toPublicUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role || 'msme',
    accountType: user.accountType || (user.role === 'admin' ? 'Admin' : 'MSME Business')
  };
}
