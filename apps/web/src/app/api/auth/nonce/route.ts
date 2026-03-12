import type { NextRequest } from 'next/server';
import { badRequest, ok } from '@/lib/api-response';
import { issueNonce } from '@/lib/nonce-store';

export async function GET(request: NextRequest) {
  const address = request.nextUrl.searchParams.get('address');
  if (!address || !/^0x[0-9a-fA-F]{40}$/.test(address)) {
    return badRequest('Valid Ethereum address required');
  }
  const nonce = issueNonce(address);
  return ok({ nonce });
}
