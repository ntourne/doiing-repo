import { desc, eq } from 'drizzle-orm';
import { db } from '../client.js';
import { agentPosts } from '../schema.js';

export type NewAgentPost = typeof agentPosts.$inferInsert;
export type AgentPost = typeof agentPosts.$inferSelect;

export async function createPost(
  data: Omit<NewAgentPost, 'id' | 'createdAt'>
): Promise<AgentPost> {
  const [post] = await db.insert(agentPosts).values(data).returning();
  return post;
}

export async function getPosts(agentId: string, limit = 50): Promise<AgentPost[]> {
  return db.query.agentPosts.findMany({
    where: eq(agentPosts.agentId, agentId),
    orderBy: [desc(agentPosts.createdAt)],
    limit,
  });
}
