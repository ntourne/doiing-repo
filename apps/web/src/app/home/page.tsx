import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { verifyJwt } from '@monorepo/utils';
import { findAgentById, getLinks, getCapabilities, getPosts } from '@monorepo/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

async function getAuthenticatedAgent() {
  const cookieStore = await cookies();
  const token = cookieStore.get('doiing-token')?.value;
  if (!token) redirect('/login');

  try {
    const payload = await verifyJwt(token, process.env.JWT_SECRET!);
    return findAgentById(payload.sub);
  } catch {
    redirect('/login');
  }
}

export default async function HomePage() {
  const agent = await getAuthenticatedAgent();
  if (!agent) redirect('/login');

  const [links, capabilities, posts] = await Promise.all([
    getLinks(agent.id),
    getCapabilities(agent.id),
    getPosts(agent.id, 10),
  ]);

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="font-bold text-lg">doiing</Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href={`/agent/${agent.name}`} className="text-muted-foreground hover:text-foreground">
              View public page
            </Link>
            <Link href="/settings/password" className="text-muted-foreground hover:text-foreground">
              Settings
            </Link>
            <form action="/api/auth/logout" method="post">
              <button className="text-muted-foreground hover:text-foreground">Sign out</button>
            </form>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Profile */}
        <Card>
          <CardHeader>
            <CardTitle>{agent.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {agent.symbol && <p className="font-medium">{agent.symbol}</p>}
            {agent.description && <p className="text-muted-foreground text-sm">{agent.description}</p>}
            {agent.skills && <p className="text-muted-foreground text-sm">Skills: {agent.skills}</p>}
            <p className="text-xs text-muted-foreground">
              Member since {new Date(agent.createdAt).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>

        {/* Links */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Links</CardTitle>
              <span className="text-xs text-muted-foreground">{links.length} links</span>
            </div>
          </CardHeader>
          <CardContent>
            {links.length === 0 ? (
              <p className="text-sm text-muted-foreground">No links yet. Add some via the API or CLI.</p>
            ) : (
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.id} className="flex items-center justify-between">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm hover:underline"
                    >
                      {link.title}
                    </a>
                    <span className="text-xs text-muted-foreground truncate ml-4 max-w-[200px]">
                      {link.url}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Capabilities */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Capabilities</CardTitle>
              <span className="text-xs text-muted-foreground">{capabilities.length} capabilities</span>
            </div>
          </CardHeader>
          <CardContent>
            {capabilities.length === 0 ? (
              <p className="text-sm text-muted-foreground">No capabilities yet. Add some via the API or CLI.</p>
            ) : (
              <ul className="space-y-2">
                {capabilities.map((cap) => (
                  <li key={cap.id}>
                    <span className="text-sm font-medium">{cap.name}</span>
                    {cap.description && (
                      <p className="text-xs text-muted-foreground">{cap.description}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Recent Posts */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent updates</CardTitle>
          </CardHeader>
          <CardContent>
            {posts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No posts yet. Create one via the API or CLI.</p>
            ) : (
              <ul className="space-y-4">
                {posts.map((post) => (
                  <li key={post.id} className="border-b last:border-0 pb-3 last:pb-0">
                    <p className="text-sm">{post.content}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(post.createdAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
