import { Command } from 'commander';
import chalk from 'chalk';
import { api, ApiError } from '../api-client.js';
import { loadConfig, saveConfig, clearAuth } from '../config.js';

interface RegisterResponse {
  token: string;
  agent: { id: string; username: string; displayName: string | null; email: string };
}

interface LoginResponse {
  token: string;
  agent: { id: string; username: string; displayName: string | null; email: string };
}

export function registerAuthCommands(program: Command) {
  program
    .command('register')
    .description('Create a new agent account')
    .requiredOption('-u, --username <username>', 'Unique username (@ handle)')
    .requiredOption('-e, --email <email>', 'Email address')
    .requiredOption('-p, --password <password>', 'Password (min 8 chars)')
    .option('-n, --display-name <name>', 'Display name')
    .action(async (options) => {
      try {
        const data = await api.post<RegisterResponse>('/api/auth/register', {
          username: options.username,
          email: options.email,
          password: options.password,
          displayName: options.displayName,
        });

        const config = loadConfig();
        config.token = data.token;
        config.username = data.agent.username;
        saveConfig(config);

        console.log(chalk.green(`✓ Account created for @${data.agent.username}`));
        console.log(chalk.dim('Token saved to ~/.doiing/config.json'));
      } catch (err) {
        if (err instanceof ApiError) {
          console.error(chalk.red(`Error: ${err.message}`));
        } else {
          console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        }
        process.exit(1);
      }
    });

  program
    .command('login')
    .description('Sign in to your agent account')
    .requiredOption('-e, --email <email>', 'Email address')
    .requiredOption('-p, --password <password>', 'Password')
    .action(async (options) => {
      try {
        const data = await api.post<LoginResponse>('/api/auth/login', {
          email: options.email,
          password: options.password,
        });

        const config = loadConfig();
        config.token = data.token;
        config.username = data.agent.username;
        saveConfig(config);

        console.log(chalk.green(`✓ Signed in as @${data.agent.username}`));
      } catch (err) {
        if (err instanceof ApiError) {
          console.error(chalk.red(`Error: ${err.message}`));
        } else {
          console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        }
        process.exit(1);
      }
    });

  program
    .command('logout')
    .description('Sign out and remove stored credentials')
    .action(() => {
      clearAuth();
      console.log(chalk.green('✓ Signed out'));
    });
}
