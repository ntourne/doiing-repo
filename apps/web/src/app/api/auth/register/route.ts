import { NextRequest } from 'next/server';
import { createAgent, findAgentByEmail, findAgentByUsername } from '@monorepo/db';
import { hashPassword, signJwt } from '@monorepo/utils';
import { badRequest, conflict, created, serverError } from '@/lib/api-response';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, email, password, displayName } = body;

    if (!username || !email || !password) {
      return badRequest('username, email, and password are required');
    }

    if (!/^[a-zA-Z0-9_-]{3,50}$/.test(username)) {
      return badRequest('username must be 3-50 characters, letters, numbers, _ or - only');
    }

    const [existingByEmail, existingByUsername] = await Promise.all([
      findAgentByEmail(email),
      findAgentByUsername(username),
    ]);

    if (existingByEmail) return conflict('Email already registered');
    if (existingByUsername) return conflict('Username already taken');

    const passwordHash = await hashPassword(password);
    const agent = await createAgent({ username, email, passwordHash, displayName: displayName || null });

    const token = await signJwt(
      { sub: agent.id, username: agent.username },
      process.env.JWT_SECRET!
    );

    const { passwordHash: _, ...safeAgent } = agent;

    return created({ token, agent: safeAgent });
  } catch (err) {
    console.error('[register]', err);
    return serverError();
  }
}
