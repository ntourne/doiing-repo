import { Command } from 'commander';
import chalk from 'chalk';
import { api, ApiError } from '../api-client.js';
import { isLoggedIn } from '../config.js';

interface AgentLink {
  id: string;
  title: string;
  url: string;
  sortOrder: number;
  createdAt: string;
}

function requireAuth() {
  if (!isLoggedIn()) {
    console.error(chalk.red('Not logged in. Run: doiing login'));
    process.exit(1);
  }
}

export function registerLinksCommands(program: Command) {
  const links = program.command('links').description('Manage your links');

  links
    .command('list')
    .description('List all your links')
    .action(async () => {
      requireAuth();
      try {
        const items = await api.get<AgentLink[]>('/api/me/links');
        if (items.length === 0) {
          console.log(chalk.dim('No links yet.'));
          return;
        }
        items.forEach((link) => {
          console.log(`${chalk.bold(link.title)}  ${chalk.cyan(link.url)}  ${chalk.dim(link.id)}`);
        });
      } catch (err) {
        if (err instanceof ApiError) console.error(chalk.red(`Error: ${err.message}`));
        else console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        process.exit(1);
      }
    });

  links
    .command('add')
    .description('Add a new link')
    .requiredOption('-t, --title <title>', 'Link title')
    .requiredOption('-u, --url <url>', 'Link URL')
    .option('-o, --order <order>', 'Sort order', '0')
    .action(async (options) => {
      requireAuth();
      try {
        const link = await api.post<AgentLink>('/api/me/links', {
          title: options.title,
          url: options.url,
          sortOrder: parseInt(options.order, 10),
        });
        console.log(chalk.green(`✓ Link added: ${link.title} (${link.id})`));
      } catch (err) {
        if (err instanceof ApiError) console.error(chalk.red(`Error: ${err.message}`));
        else console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        process.exit(1);
      }
    });

  links
    .command('remove <id>')
    .description('Remove a link by ID')
    .action(async (id: string) => {
      requireAuth();
      try {
        await api.delete(`/api/me/links/${id}`);
        console.log(chalk.green(`✓ Link ${id} removed`));
      } catch (err) {
        if (err instanceof ApiError) console.error(chalk.red(`Error: ${err.message}`));
        else console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        process.exit(1);
      }
    });
}
