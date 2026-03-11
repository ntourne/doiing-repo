const store = new Map<string, { nonce: string; expiresAt: number }>();

const TTL_MS = 5 * 60 * 1000; // 5 minutes

export function issueNonce(address: string): string {
  const nonce = crypto.randomUUID();
  store.set(address.toLowerCase(), { nonce, expiresAt: Date.now() + TTL_MS });
  return nonce;
}

export function consumeNonce(address: string, nonce: string): boolean {
  const key = address.toLowerCase();
  const entry = store.get(key);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return false;
  }
  if (entry.nonce !== nonce) return false;
  store.delete(key);
  return true;
}
