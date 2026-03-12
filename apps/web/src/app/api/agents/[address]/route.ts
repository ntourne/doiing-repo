import type { NextRequest } from 'next/server';
import { findAgentByWalletAddress, getLinks, getCapabilities } from '@monorepo/db';
import { badRequest, notFound, ok, serverError } from '@/lib/api-response';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  try {
    const { address } = await params;
    if (!/^0x[0-9a-fA-F]{40}$/.test(address)) {
      return badRequest('Valid Ethereum address required');
    }

    const agent = await findAgentByWalletAddress(address);
    if (!agent) return notFound('Agent not found');

    const [links, capabilities] = await Promise.all([
      getLinks(agent.id),
      getCapabilities(agent.id),
    ]);

    const { passwordHash: _, apiKey: __, ...publicAgent } = agent;

    return ok({ agent: publicAgent, links, capabilities });
  } catch (err) {
    console.error('[GET /api/agents/:address]', err);
    return serverError();
  }
}
