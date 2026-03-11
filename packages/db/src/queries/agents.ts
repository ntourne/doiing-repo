import { eq } from 'drizzle-orm';
import { db } from '../client';
import { agents } from '../schema';

export type NewAgent = typeof agents.$inferInsert;
export type Agent = typeof agents.$inferSelect;

export async function createAgent(
  data: Omit<NewAgent, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Agent> {
  const [agent] = await db.insert(agents).values(data).returning();
  return agent;
}

export async function findAgentByEmail(email: string): Promise<Agent | undefined> {
  return db.query.agents.findFirst({ where: eq(agents.email, email) });
}

export async function findAgentByName(name: string): Promise<Agent | undefined> {
  return db.query.agents.findFirst({ where: eq(agents.name, name) });
}

export async function findAgentById(id: string): Promise<Agent | undefined> {
  return db.query.agents.findFirst({ where: eq(agents.id, id) });
}

export async function findAgentByApiKey(apiKey: string): Promise<Agent | undefined> {
  return db.query.agents.findFirst({ where: eq(agents.apiKey, apiKey) });
}

export async function findAgentByWalletAddress(address: string): Promise<Agent | undefined> {
  return db.query.agents.findFirst({ where: eq(agents.walletAddress, address.toLowerCase()) });
}

export async function updateAgent(
  id: string,
  data: Partial<Pick<Agent, 'name' | 'symbol' | 'description' | 'skills' | 'apiKey'>>
): Promise<Agent> {
  const [agent] = await db
    .update(agents)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(agents.id, id))
    .returning();
  return agent;
}

export async function updateAgentPassword(id: string, passwordHash: string): Promise<void> {
  await db
    .update(agents)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(agents.id, id));
}
