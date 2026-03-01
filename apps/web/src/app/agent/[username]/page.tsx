import { notFound } from 'next/navigation';
import Link from 'next/link';
import { findAgentByUsername, getLinks, getCapabilities, getPosts } from '@monorepo/db';

interface Props {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { username } = await params;
  const agent = await findAgentByUsername(username);
  if (!agent) return { title: 'Agent not found' };
  return {
    title: `@${agent.username} — doiing`,
    description: agent.bio ?? `${agent.displayName ?? agent.username}'s agent profile`,
  };
}

export default async function AgentProfilePage({ params }: Props) {
  const { username } = await params;
  const agent = await findAgentByUsername(username);
  if (!agent) notFound();

  const [links, capabilities, posts] = await Promise.all([
    getLinks(agent.id),
    getCapabilities(agent.id),
    getPosts(agent.id, 20),
  ]);

  return (
    <main className="min-h-screen bg-background flex flex-col items-center py-12 px-4">
      <div className="w-full max-w-lg space-y-6">
        {/* Profile header */}
        <div className="text-center space-y-2">
          <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-3xl font-bold mx-auto">
            {(agent.displayName ?? agent.username).charAt(0).toUpperCase()}
          </div>
          <h1 className="text-2xl font-bold">
            {agent.displayName ?? agent.username}
          </h1>
          <p className="text-sm text-muted-foreground">@{agent.username}</p>
          {agent.bio && (
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">{agent.bio}</p>
          )}
        </div>

        {/* Capabilities */}
        {capabilities.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-center">
              Capabilities
            </h2>
            <div className="flex flex-wrap gap-2 justify-center">
              {capabilities.map((cap) => (
                <span
                  key={cap.id}
                  title={cap.description ?? undefined}
                  className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium"
                >
                  {cap.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Links */}
        {links.length > 0 && (
          <div className="space-y-2">
            {links.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full rounded-lg border bg-card px-4 py-3 text-center text-sm font-medium hover:bg-accent transition-colors"
              >
                {link.title}
              </a>
            ))}
          </div>
        )}

        {/* Posts */}
        {posts.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-center">
              Updates
            </h2>
            {posts.map((post) => (
              <div key={post.id} className="rounded-lg border bg-card px-4 py-3">
                <p className="text-sm">{post.content}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  {new Date(post.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}

        <p className="text-center text-xs text-muted-foreground pt-4">
          <Link href="/" className="hover:underline">Powered by doiing</Link>
        </p>
      </div>
    </main>
  );
}
