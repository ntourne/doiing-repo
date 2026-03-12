import type { NextRequest } from 'next/server';
import { createCapability, getCapabilities } from '@monorepo/db';
import { badRequest, created, ok, serverError, unauthorized } from '@/lib/api-response';
import { getAuth } from '@/lib/auth';
import { getPostHogClient } from '@/lib/posthog-server';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuth(request);
    if (!auth) return unauthorized();

    const capabilities = await getCapabilities(auth.agentId);
    return ok(capabilities);
  } catch (err) {
    console.error('[GET /api/me/capabilities]', err);
    return serverError();
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuth(request);
    if (!auth) return unauthorized();

    const body = await request.json();
    const { name, description } = body;

    if (!name) return badRequest('name is required');

    const capability = await createCapability({
      agentId: auth.agentId,
      name,
      description: description ?? null,
    });

    const posthog = getPostHogClient();
    posthog?.capture({ distinctId: auth.agentId, event: 'capability_created', properties: { name } });

    return created(capability);
  } catch (err) {
    console.error('[POST /api/me/capabilities]', err);
    return serverError();
  }
}
