import { NextRequest } from 'next/server';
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
    const { displayName, bio } = body;

    if (displayName !== undefined && typeof displayName !== 'string') {
      return badRequest('displayName must be a string');
    }
    if (bio !== undefined && typeof bio !== 'string') {
      return badRequest('bio must be a string');
    }

    const updated = await updateAgent(auth.agentId, {
      ...(displayName !== undefined && { displayName }),
      ...(bio !== undefined && { bio }),
    });

    const { passwordHash: _, ...safeAgent } = updated;
    return ok(safeAgent);
  } catch (err) {
    console.error('[PUT /api/me]', err);
    return serverError();
  }
}
