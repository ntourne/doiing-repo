import type { NextRequest } from 'next/server';
import { createLink, getLinks } from '@monorepo/db';
import { badRequest, created, ok, serverError, unauthorized } from '@/lib/api-response';
import { getAuth } from '@/lib/auth';
import { getPostHogClient } from '@/lib/posthog-server';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuth(request);
    if (!auth) return unauthorized();

    const links = await getLinks(auth.agentId);
    return ok(links);
  } catch (err) {
    console.error('[GET /api/me/links]', err);
    return serverError();
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuth(request);
    if (!auth) return unauthorized();

    const body = await request.json();
    const { title, url, sortOrder } = body;

    if (!title || !url) return badRequest('title and url are required');

    const link = await createLink({
      agentId: auth.agentId,
      title,
      url,
      sortOrder: sortOrder ?? 0,
    });

    const posthog = getPostHogClient();
    posthog?.capture({ distinctId: auth.agentId, event: 'link_created', properties: { title } });

    return created(link);
  } catch (err) {
    console.error('[POST /api/me/links]', err);
    return serverError();
  }
}
