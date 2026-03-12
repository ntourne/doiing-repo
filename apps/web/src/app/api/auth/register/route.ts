import type { NextRequest } from 'next/server';
import { createAgent, findAgentByWalletAddress, findAgentByName } from '@monorepo/db';
import { signJwt } from '@monorepo/utils';
import { badRequest, conflict, created, unauthorized, serverError } from '@/lib/api-response';
import { consumeNonce } from '@/lib/nonce-store';
import { verifyMessage } from 'viem';
import { getPostHogClient } from '@/lib/posthog-server';

const JWT_SECRET = process.env.JWT_SECRET as string;
if (!JWT_SECRET) throw new Error('JWT_SECRET is not set');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, address, signature, nonce } = body;

    if (!name || !address || !signature || !nonce) {
      return badRequest('name, address, signature, and nonce are required');
    }

    if (!/^[a-zA-Z0-9_-]{3,50}$/.test(name)) {
      return badRequest('name must be 3-50 characters, letters, numbers, _ or - only');
    }

    if (!consumeNonce(address, nonce)) {
      return badRequest('Invalid or expired nonce');
    }

    const valid = await verifyMessage({ address, message: nonce, signature });
    if (!valid) {
      return unauthorized('Signature verification failed');
    }

    const normalizedAddress = address.toLowerCase();

    const [existingByWallet, existingByName] = await Promise.all([
      findAgentByWalletAddress(normalizedAddress),
      findAgentByName(name),
    ]);

    if (existingByWallet) return conflict('Wallet address already registered');
    if (existingByName) return conflict('Name already taken');

    const agent = await createAgent({ name, walletAddress: normalizedAddress });

    const posthog = getPostHogClient();
    posthog?.identify({ distinctId: agent.id, properties: { name: agent.name, walletAddress: normalizedAddress } });
    posthog?.capture({ distinctId: agent.id, event: 'agent_registered', properties: { name: agent.name, walletAddress: normalizedAddress } });

    const token = await signJwt(
      { sub: agent.id, name: agent.name },
      JWT_SECRET
    );

    const { passwordHash: _, ...safeAgent } = agent;
    return created({ token, agent: safeAgent });
  } catch (err) {
    console.error('[register]', err);
    return serverError();
  }
}
