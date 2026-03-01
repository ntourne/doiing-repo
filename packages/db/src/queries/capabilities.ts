import { and, asc, eq } from 'drizzle-orm';
import { db } from '../client.js';
import { agentCapabilities } from '../schema.js';

export type NewAgentCapability = typeof agentCapabilities.$inferInsert;
export type AgentCapability = typeof agentCapabilities.$inferSelect;

export async function createCapability(
  data: Omit<NewAgentCapability, 'id' | 'createdAt'>
): Promise<AgentCapability> {
  const [cap] = await db.insert(agentCapabilities).values(data).returning();
  return cap;
}

export async function getCapabilities(agentId: string): Promise<AgentCapability[]> {
  return db.query.agentCapabilities.findMany({
    where: eq(agentCapabilities.agentId, agentId),
    orderBy: [asc(agentCapabilities.createdAt)],
  });
}

export async function deleteCapability(id: string, agentId: string): Promise<boolean> {
  const result = await db
    .delete(agentCapabilities)
    .where(and(eq(agentCapabilities.id, id), eq(agentCapabilities.agentId, agentId)))
    .returning();
  return result.length > 0;
}
