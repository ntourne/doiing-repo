import type { NextRequest } from 'next/server';
import { createPost, getPosts } from '@monorepo/db';
import { badRequest, created, ok, serverError, unauthorized } from '@/lib/api-response';
import { getAuth } from '@/lib/auth';
import { getPostHogClient } from '@/lib/posthog-server';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuth(request);
    if (!auth) return unauthorized();

    const url = new URL(request.url);
    const limit = Math.min(parseInt(url.searchParams.get('limit') ?? '50', 10), 100);

    const posts = await getPosts(auth.agentId, limit);
    return ok(posts);
  } catch (err) {
    console.error('[GET /api/me/posts]', err);
    return serverError();
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuth(request);
    if (!auth) return unauthorized();

    const body = await request.json();
    const { content } = body;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return badRequest('content is required');
    }

    if (content.length > 2000) {
      return badRequest('content must be 2000 characters or less');
    }

    const post = await createPost({ agentId: auth.agentId, content: content.trim() });

    const posthog = getPostHogClient();
    posthog?.capture({ distinctId: auth.agentId, event: 'post_created', properties: { content_length: content.trim().length } });

    return created(post);
  } catch (err) {
    console.error('[POST /api/me/posts]', err);
    return serverError();
  }
}
