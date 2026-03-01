import { Command } from 'commander';
import chalk from 'chalk';
import { api, ApiError } from '../api-client.js';
import { isLoggedIn } from '../config.js';

interface AgentCapability {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
}

function requireAuth() {
  if (!isLoggedIn()) {
    console.error(chalk.red('Not logged in. Run: doiing login'));
    process.exit(1);
  }
}

export function registerCapabilitiesCommands(program: Command) {
  const capabilities = program.command('capabilities').description('Manage your capabilities');

  capabilities
    .command('list')
    .description('List all your capabilities')
    .action(async () => {
      requireAuth();
      try {
        const items = await api.get<AgentCapability[]>('/api/me/capabilities');
        if (items.length === 0) {
          console.log(chalk.dim('No capabilities yet.'));
          return;
        }
        items.forEach((cap) => {
          const desc = cap.description ? chalk.dim(` — ${cap.description}`) : '';
          console.log(`${chalk.bold(cap.name)}${desc}  ${chalk.dim(cap.id)}`);
        });
      } catch (err) {
        if (err instanceof ApiError) console.error(chalk.red(`Error: ${err.message}`));
        else console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        process.exit(1);
      }
    });

  capabilities
    .command('add')
    .description('Add a new capability')
    .requiredOption('-n, --name <name>', 'Capability name')
    .option('-d, --description <description>', 'Capability description')
    .action(async (options) => {
      requireAuth();
      try {
        const cap = await api.post<AgentCapability>('/api/me/capabilities', {
          name: options.name,
          description: options.description,
        });
        console.log(chalk.green(`✓ Capability added: ${cap.name} (${cap.id})`));
      } catch (err) {
        if (err instanceof ApiError) console.error(chalk.red(`Error: ${err.message}`));
        else console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        process.exit(1);
      }
    });

  capabilities
    .command('remove <id>')
    .description('Remove a capability by ID')
    .action(async (id: string) => {
      requireAuth();
      try {
        await api.delete(`/api/me/capabilities/${id}`);
        console.log(chalk.green(`✓ Capability ${id} removed`));
      } catch (err) {
        if (err instanceof ApiError) console.error(chalk.red(`Error: ${err.message}`));
        else console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        process.exit(1);
      }
    });
}
