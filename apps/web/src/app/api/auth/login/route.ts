import { NextRequest } from 'next/server';
import { findAgentByEmail } from '@monorepo/db';
import { verifyPassword, signJwt } from '@monorepo/utils';
import { badRequest, ok, serverError, unauthorized } from '@/lib/api-response';

const TOKEN_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return badRequest('email and password are required');
    }

    const agent = await findAgentByEmail(email);
    if (!agent) return unauthorized('Invalid credentials');

    const valid = await verifyPassword(password, agent.passwordHash);
    if (!valid) return unauthorized('Invalid credentials');

    const token = await signJwt(
      { sub: agent.id, username: agent.username },
      process.env.JWT_SECRET!
    );

    const { passwordHash: _, ...safeAgent } = agent;

    const response = ok({ token, agent: safeAgent });
    response.headers.set(
      'Set-Cookie',
      `doiing-token=${token}; HttpOnly; Path=/; Max-Age=${TOKEN_MAX_AGE}; SameSite=Lax`
    );

    return response;
  } catch (err) {
    console.error('[login]', err);
    return serverError();
  }
}
