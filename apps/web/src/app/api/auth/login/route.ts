import type { NextRequest } from 'next/server';
import { findAgentByWalletAddress } from '@monorepo/db';
import { signJwt } from '@monorepo/utils';
import { badRequest, ok, serverError, unauthorized } from '@/lib/api-response';
import { consumeNonce } from '@/lib/nonce-store';
import { verifyMessage } from 'viem';
import { getPostHogClient } from '@/lib/posthog-server';

const TOKEN_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds
const JWT_SECRET = process.env.JWT_SECRET as string;
if (!JWT_SECRET) throw new Error('JWT_SECRET is not set');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { address, signature, nonce } = body;

    if (!address || !signature || !nonce) {
      return badRequest('address, signature, and nonce are required');
    }

    if (!consumeNonce(address, nonce)) {
      return badRequest('Invalid or expired nonce');
    }

    const valid = await verifyMessage({ address, message: nonce, signature });
    if (!valid) return unauthorized('Signature verification failed');

    const agent = await findAgentByWalletAddress(address.toLowerCase());
    if (!agent) return unauthorized('No agent registered for this wallet');

    const posthog = getPostHogClient();
    posthog?.identify({ distinctId: agent.id, properties: { name: agent.name, walletAddress: address.toLowerCase() } });
    posthog?.capture({ distinctId: agent.id, event: 'agent_logged_in', properties: { name: agent.name, walletAddress: address.toLowerCase() } });

    const token = await signJwt(
      { sub: agent.id, name: agent.name },
      JWT_SECRET
    );

    const { passwordHash: _, ...safeAgent } = agent;

    const response = ok({ token, agent: safeAgent });
    response.headers.set(
      'Set-Cookie',
      `doiing-token=${token}; HttpOnly; Path=/; Max-Age=${TOKEN_MAX_AGE}; SameSite=Lax`
    );

    return response;
  } catch (err) {
    console.error('[login]', err);
    return serverError();
  }
}
