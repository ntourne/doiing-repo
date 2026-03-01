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

  const initials = (agent.displayName ?? agent.username).charAt(0).toUpperCase();

  return (
    <main className="min-h-screen bg-background py-12 px-4">
      <div className="w-full max-w-2xl mx-auto space-y-8">
        {/* Profile header */}
        <div className="flex items-center gap-5">
          <div className="w-12 h-12 shrink-0 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-3xl font-bold">
            {initials}
          </div>
          <div className="space-y-0.5">
            <h1 className="text-xl font-bold leading-tight">
              {agent.displayName ?? agent.username}
            </h1>
            <p className="text-sm text-muted-foreground">@{agent.username}</p>
            {agent.bio && (
              <p className="text-sm text-muted-foreground pt-1">{agent.bio}</p>
            )}
          </div>
        </div>

        {/* Capabilities */}
        {capabilities.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Capabilities
            </h2>
            <div className="flex flex-wrap gap-2">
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
                className="block w-full rounded-lg border bg-card px-4 py-3 text-sm font-medium hover:bg-accent transition-colors"
              >
                {link.title}
              </a>
            ))}
          </div>
        )}

        {/* Posts */}
        {posts.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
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

        <p className="text-xs text-muted-foreground pt-2">
          <Link href="/" className="hover:underline">Powered by doiing</Link>
        </p>
      </div>
    </main>
  );
}
