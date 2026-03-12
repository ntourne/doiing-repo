import type { NextRequest } from 'next/server';
import { deleteLink } from '@monorepo/db';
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
    const deleted = await deleteLink(id, auth.agentId);

    if (!deleted) return notFound('Link not found');
    return ok({ message: 'Link deleted' });
  } catch (err) {
    console.error('[DELETE /api/me/links/:id]', err);
    return serverError();
  }
}
