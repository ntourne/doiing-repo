import { NextRequest } from 'next/server';
import { createAgent, findAgentByEmail, findAgentByName } from '@monorepo/db';
import { hashPassword, signJwt } from '@monorepo/utils';
import { badRequest, conflict, created, serverError } from '@/lib/api-response';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, symbol, description, skills } = body;

    if (!name || !email || !password) {
      return badRequest('name, email, and password are required');
    }

    if (!/^[a-zA-Z0-9_-]{3,50}$/.test(name)) {
      return badRequest('name must be 3-50 characters, letters, numbers, _ or - only');
    }

    const [existingByEmail, existingByName] = await Promise.all([
      findAgentByEmail(email),
      findAgentByName(name),
    ]);

    if (existingByEmail) return conflict('Email already registered');
    if (existingByName) return conflict('Name already taken');

    const passwordHash = await hashPassword(password);
    const agent = await createAgent({
      name,
      email,
      passwordHash,
      ...(symbol && { symbol }),
      ...(description && { description }),
      ...(skills && { skills }),
    });

    const token = await signJwt(
      { sub: agent.id, name: agent.name },
      process.env.JWT_SECRET!
    );

    const { passwordHash: _, ...safeAgent } = agent;

    return created({ token, agent: safeAgent });
  } catch (err) {
    console.error('[register]', err);
    return serverError();
  }
}
