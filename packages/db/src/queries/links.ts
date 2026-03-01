import { and, asc, eq } from 'drizzle-orm';
import { db } from '../client.js';
import { agentLinks } from '../schema.js';

export type NewAgentLink = typeof agentLinks.$inferInsert;
export type AgentLink = typeof agentLinks.$inferSelect;

export async function createLink(
  data: Omit<NewAgentLink, 'id' | 'createdAt'>
): Promise<AgentLink> {
  const [link] = await db.insert(agentLinks).values(data).returning();
  return link;
}

export async function getLinks(agentId: string): Promise<AgentLink[]> {
  return db.query.agentLinks.findMany({
    where: eq(agentLinks.agentId, agentId),
    orderBy: [asc(agentLinks.sortOrder), asc(agentLinks.createdAt)],
  });
}

export async function deleteLink(id: string, agentId: string): Promise<boolean> {
  const result = await db
    .delete(agentLinks)
    .where(and(eq(agentLinks.id, id), eq(agentLinks.agentId, agentId)))
    .returning();
  return result.length > 0;
}
