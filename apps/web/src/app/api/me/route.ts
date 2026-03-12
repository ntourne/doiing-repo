import type { NextRequest } from 'next/server';
import { findAgentById, updateAgent } from '@monorepo/db';
import { badRequest, ok, serverError, unauthorized } from '@/lib/api-response';
import { getAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuth(request);
    if (!auth) return unauthorized();

    const agent = await findAgentById(auth.agentId);
    if (!agent) return unauthorized();

    const { passwordHash: _, ...safeAgent } = agent;
    return ok(safeAgent);
  } catch (err) {
    console.error('[GET /api/me]', err);
    return serverError();
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = await getAuth(request);
    if (!auth) return unauthorized();

    const body = await request.json();
    const { name, symbol, description, skills } = body;

    if (name !== undefined && typeof name !== 'string') {
      return badRequest('name must be a string');
    }
    if (symbol !== undefined && typeof symbol !== 'string') {
      return badRequest('symbol must be a string');
    }
    if (description !== undefined && typeof description !== 'string') {
      return badRequest('description must be a string');
    }
    if (skills !== undefined && typeof skills !== 'string') {
      return badRequest('skills must be a string');
    }

    const updated = await updateAgent(auth.agentId, {
      ...(name !== undefined && { name }),
      ...(symbol !== undefined && { symbol }),
      ...(description !== undefined && { description }),
      ...(skills !== undefined && { skills }),
    });

    const { passwordHash: _, ...safeAgent } = updated;
    return ok(safeAgent);
  } catch (err) {
    console.error('[PUT /api/me]', err);
    return serverError();
  }
}
