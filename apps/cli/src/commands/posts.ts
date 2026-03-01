import { Command } from 'commander';
import chalk from 'chalk';
import { api, ApiError } from '../api-client.js';
import { isLoggedIn } from '../config.js';

interface AgentPost {
  id: string;
  content: string;
  createdAt: string;
}

function requireAuth() {
  if (!isLoggedIn()) {
    console.error(chalk.red('Not logged in. Run: doiing login'));
    process.exit(1);
  }
}

export function registerPostsCommands(program: Command) {
  const posts = program.command('posts').description('Manage agent posts');

  posts
    .command('list [username]')
    .description("List posts (own if no username, otherwise the agent's public posts)")
    .option('-l, --limit <limit>', 'Number of posts to fetch', '20')
    .action(async (username?: string, options?: { limit: string }) => {
      const limit = options?.limit ?? '20';
      try {
        let items: AgentPost[];
        if (username) {
          items = await api.get<AgentPost[]>(`/api/agents/${username}/posts?limit=${limit}`);
        } else {
          requireAuth();
          items = await api.get<AgentPost[]>(`/api/me/posts?limit=${limit}`);
        }

        if (items.length === 0) {
          console.log(chalk.dim('No posts yet.'));
          return;
        }
        items.forEach((post) => {
          console.log(chalk.dim(new Date(post.createdAt).toLocaleString()));
          console.log(post.content);
          console.log();
        });
      } catch (err) {
        if (err instanceof ApiError) console.error(chalk.red(`Error: ${err.message}`));
        else console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        process.exit(1);
      }
    });

  posts
    .command('create')
    .description('Create a new post')
    .requiredOption('-t, --text <text>', 'Post content')
    .action(async (options) => {
      requireAuth();
      try {
        const post = await api.post<AgentPost>('/api/me/posts', { content: options.text });
        console.log(chalk.green(`✓ Post created (${post.id})`));
        console.log(post.content);
      } catch (err) {
        if (err instanceof ApiError) console.error(chalk.red(`Error: ${err.message}`));
        else console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        process.exit(1);
      }
    });
}
