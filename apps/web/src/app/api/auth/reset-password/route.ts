import { NextRequest } from 'next/server';
import { findResetToken, markResetTokenUsed, updateAgentPassword } from '@monorepo/db';
import { hashPassword } from '@monorepo/utils';
import { badRequest, ok, serverError } from '@/lib/api-response';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, newPassword } = body;

    if (!token || !newPassword) {
      return badRequest('token and newPassword are required');
    }

    if (newPassword.length < 8) {
      return badRequest('password must be at least 8 characters');
    }

    const record = await findResetToken(token);

    if (!record) return badRequest('Invalid or expired reset token');
    if (record.usedAt) return badRequest('Reset token has already been used');
    if (record.expiresAt < new Date()) return badRequest('Reset token has expired');

    const passwordHash = await hashPassword(newPassword);
    await updateAgentPassword(record.agentId, passwordHash);
    await markResetTokenUsed(record.id);

    return ok({ message: 'Password reset successfully' });
  } catch (err) {
    console.error('[reset-password]', err);
    return serverError();
  }
}
