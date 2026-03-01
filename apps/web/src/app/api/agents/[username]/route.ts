import { NextRequest } from 'next/server';
import { findAgentByUsername, getLinks, getCapabilities } from '@monorepo/db';
import { notFound, ok, serverError } from '@/lib/api-response';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const agent = await findAgentByUsername(username);
    if (!agent) return notFound('Agent not found');

    const [links, capabilities] = await Promise.all([
      getLinks(agent.id),
      getCapabilities(agent.id),
    ]);

    const { passwordHash: _, apiKey: __, ...publicAgent } = agent;

    return ok({ agent: publicAgent, links, capabilities });
  } catch (err) {
    console.error('[GET /api/agents/:username]', err);
    return serverError();
  }
}
