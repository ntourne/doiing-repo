import type { NextRequest } from 'next/server';
import { findAgentByWalletAddress, getPosts } from '@monorepo/db';
import { badRequest, notFound, ok, serverError } from '@/lib/api-response';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  try {
    const { address } = await params;
    if (!/^0x[0-9a-fA-F]{40}$/.test(address)) {
      return badRequest('Valid Ethereum address required');
    }

    const agent = await findAgentByWalletAddress(address);
    if (!agent) return notFound('Agent not found');

    const url = new URL(request.url);
    const limit = Math.min(parseInt(url.searchParams.get('limit') ?? '50', 10), 100);

    const posts = await getPosts(agent.id, limit);
    return ok(posts);
  } catch (err) {
    console.error('[GET /api/agents/:address/posts]', err);
    return serverError();
  }
}
