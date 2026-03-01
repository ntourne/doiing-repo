import { verifyJwt } from '@monorepo/utils';
import { findAgentByApiKey } from '@monorepo/db';

export interface AuthContext {
  agentId: string;
  username: string;
}

export async function getAuth(request: Request): Promise<AuthContext | null> {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) return null;

  // 1. Authorization: Bearer <jwt>
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      const payload = await verifyJwt(token, jwtSecret);
      return { agentId: payload.sub, username: payload.username };
    } catch {
      // fall through
    }
  }

  // 2. x-api-key header
  const apiKey = request.headers.get('x-api-key');
  if (apiKey) {
    const agent = await findAgentByApiKey(apiKey);
    if (agent) {
      return { agentId: agent.id, username: agent.username };
    }
  }

  // 3. Cookie (browser sessions)
  const cookieHeader = request.headers.get('cookie');
  if (cookieHeader) {
    const match = cookieHeader.match(/doiing-token=([^;]+)/);
    if (match) {
      try {
        const payload = await verifyJwt(decodeURIComponent(match[1]), jwtSecret);
        return { agentId: payload.sub, username: payload.username };
      } catch {
        // fall through
      }
    }
  }

  return null;
}
