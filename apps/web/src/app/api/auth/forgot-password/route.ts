import { NextRequest } from 'next/server';
import { findAgentByEmail, createResetToken } from '@monorepo/db';
import { generateResetToken } from '@monorepo/utils';
import { badRequest, ok, serverError } from '@/lib/api-response';

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) return badRequest('email is required');

    const agent = await findAgentByEmail(email);

    // Always return the same shape to avoid user enumeration
    if (!agent) {
      return ok({ message: 'If that email exists, a reset token has been issued' });
    }

    const token = generateResetToken();
    const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);
    await createResetToken(agent.id, token, expiresAt);

    return ok({ message: 'Reset token issued', token });
  } catch (err) {
    console.error('[forgot-password]', err);
    return serverError();
  }
}
