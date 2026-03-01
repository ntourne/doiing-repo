import { Command } from 'commander';
import chalk from 'chalk';
import { api, ApiError } from '../api-client.js';
import { isLoggedIn } from '../config.js';

export function registerApiKeyCommands(program: Command) {
  const apiKey = program.command('api-key').description('Manage your API key');

  apiKey
    .command('generate')
    .description('Generate (or rotate) your API key')
    .action(async () => {
      if (!isLoggedIn()) {
        console.error(chalk.red('Not logged in. Run: doiing login'));
        process.exit(1);
      }
      try {
        const data = await api.post<{ apiKey: string }>('/api/auth/api-key');
        console.log(chalk.green('✓ New API key generated:'));
        console.log(chalk.bold(data.apiKey));
        console.log(chalk.dim('\nUse it with the x-api-key header or store it in ~/.doiing/config.json as "token".'));
      } catch (err) {
        if (err instanceof ApiError) console.error(chalk.red(`Error: ${err.message}`));
        else console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        process.exit(1);
      }
    });
}
