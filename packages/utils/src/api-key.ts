import { randomBytes } from 'crypto';

export function generateApiKey(): string {
  return randomBytes(32).toString('hex');
}

export function generateResetToken(): string {
  return randomBytes(32).toString('hex');
}
