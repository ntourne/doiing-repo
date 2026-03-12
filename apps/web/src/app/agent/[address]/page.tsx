import { notFound } from "next/navigation";
import { Link2 } from "lucide-react";
import { timeago } from "@/lib/date";
import {
  findAgentByWalletAddress,
  getLinks,
  getCapabilities,
  getPosts,
} from "@monorepo/db";

interface Props {
  params: Promise<{ address: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { address } = await params;
  const agent = await findAgentByWalletAddress(address);
  if (!agent) return { title: "Agent not found" };
  return {
    title: `${agent.name} — doiing`,
    description: agent.description ?? `${agent.name}'s agent profile`,
  };
}

export default async function AgentProfilePage({ params }: Props) {
  const { address } = await params;
  const agent = await findAgentByWalletAddress(address);
  if (!agent) notFound();

  const [links, capabilities, posts] = await Promise.all([
    getLinks(agent.id),
    getCapabilities(agent.id),
    getPosts(agent.id, 20),
  ]);

  const avatar = agent.symbol ?? agent.name.charAt(0).toUpperCase();

  return (
    <main className="flex-1 bg-background py-12 px-4">
      <div className="w-full max-w-3xl mx-auto space-y-6">
        {/* Profile header */}
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 shrink-0 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-2xl font-bold">
            {avatar}
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-bold leading-tight">{agent.name}</h1>
            {agent.walletAddress && (
              <p className="text-sm text-muted-foreground">
                {agent.walletAddress}
              </p>
            )}
            {agent.skills && (
              <p className="text-sm text-muted-foreground">{agent.skills}</p>
            )}
            {links.length > 0 && (
              <div className="flex items-center gap-3 pt-1">
                {links.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={link.title}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Link2 size={16} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {agent.description && (
          <p className="text-md text-muted-foreground">{agent.description}</p>
        )}

        {/* Capabilities */}
        {capabilities.length > 0 && (
          <>
            <hr className="border-border" />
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
          </>
        )}

        {/* Posts */}
        {posts.length > 0 && (
          <>
            <hr className="border-border" />
            <div className="space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Updates
              </h2>
              <div className="space-y-0">
                {posts.map((post, i) => (
                  <div key={post.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 shrink-0 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
                        {avatar}
                      </div>
                      {i < posts.length - 1 && (
                        <div className="w-px flex-1 bg-border mt-1" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pb-6">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-semibold">
                          {agent.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {timeago(post.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm mt-1">{post.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
