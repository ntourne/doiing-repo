import type { NextRequest } from 'next/server';
import { updateAgent } from '@monorepo/db';
import { generateApiKey } from '@monorepo/utils';
import { ok, serverError, unauthorized } from '@/lib/api-response';
import { getAuth } from '@/lib/auth';
import { getPostHogClient } from '@/lib/posthog-server';

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuth(request);
    if (!auth) return unauthorized();

    const apiKey = generateApiKey();
    await updateAgent(auth.agentId, { apiKey });

    const posthog = getPostHogClient();
    posthog?.capture({ distinctId: auth.agentId, event: 'api_key_generated' });

    return ok({ apiKey });
  } catch (err) {
    console.error('[api-key]', err);
    return serverError();
  }
}
