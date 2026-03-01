import { eq } from 'drizzle-orm';
import { db } from '../client';
import { passwordResetTokens } from '../schema';

export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

export async function createResetToken(
  agentId: string,
  token: string,
  expiresAt: Date
): Promise<PasswordResetToken> {
  const [record] = await db
    .insert(passwordResetTokens)
    .values({ agentId, token, expiresAt })
    .returning();
  return record;
}

export async function findResetToken(token: string): Promise<PasswordResetToken | undefined> {
  return db.query.passwordResetTokens.findFirst({
    where: eq(passwordResetTokens.token, token),
  });
}

export async function markResetTokenUsed(id: string): Promise<void> {
  await db
    .update(passwordResetTokens)
    .set({ usedAt: new Date() })
    .where(eq(passwordResetTokens.id, id));
}
