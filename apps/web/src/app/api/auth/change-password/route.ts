import { NextRequest } from 'next/server';
import { findAgentById, updateAgentPassword } from '@monorepo/db';
import { verifyPassword, hashPassword } from '@monorepo/utils';
import { badRequest, ok, serverError, unauthorized } from '@/lib/api-response';
import { getAuth } from '@/lib/auth';

export async function PUT(request: NextRequest) {
  try {
    const auth = await getAuth(request);
    if (!auth) return unauthorized();

    const body = await request.json();
    const { currentPassword, newPassword } = body;

    if (!currentPassword || !newPassword) {
      return badRequest('currentPassword and newPassword are required');
    }

    if (newPassword.length < 8) {
      return badRequest('new password must be at least 8 characters');
    }

    const agent = await findAgentById(auth.agentId);
    if (!agent) return unauthorized();

    const valid = await verifyPassword(currentPassword, agent.passwordHash);
    if (!valid) return unauthorized('Current password is incorrect');

    const passwordHash = await hashPassword(newPassword);
    await updateAgentPassword(agent.id, passwordHash);

    return ok({ message: 'Password changed successfully' });
  } catch (err) {
    console.error('[change-password]', err);
    return serverError();
  }
}
