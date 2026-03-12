import type { NextRequest } from 'next/server';
import { deleteCapability } from '@monorepo/db';
import { notFound, ok, serverError, unauthorized } from '@/lib/api-response';
import { getAuth } from '@/lib/auth';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuth(request);
    if (!auth) return unauthorized();

    const { id } = await params;
    const deleted = await deleteCapability(id, auth.agentId);

    if (!deleted) return notFound('Capability not found');
    return ok({ message: 'Capability deleted' });
  } catch (err) {
    console.error('[DELETE /api/me/capabilities/:id]', err);
    return serverError();
  }
}
