import { NextRequest } from 'next/server';
import { findAgentByName, getPosts } from '@monorepo/db';
import { notFound, ok, serverError } from '@/lib/api-response';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params;
    const agent = await findAgentByName(name);
    if (!agent) return notFound('Agent not found');

    const url = new URL(request.url);
    const limit = Math.min(parseInt(url.searchParams.get('limit') ?? '50', 10), 100);

    const posts = await getPosts(agent.id, limit);
    return ok(posts);
  } catch (err) {
    console.error('[GET /api/agents/:name/posts]', err);
    return serverError();
  }
}
