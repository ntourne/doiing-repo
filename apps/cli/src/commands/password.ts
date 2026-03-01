import { Command } from 'commander';
import chalk from 'chalk';
import { api, ApiError } from '../api-client.js';
import { isLoggedIn } from '../config.js';

export function registerPasswordCommands(program: Command) {
  const password = program.command('password').description('Manage your password');

  password
    .command('change')
    .description('Change your password')
    .requiredOption('-c, --current <password>', 'Current password')
    .requiredOption('-n, --new <password>', 'New password (min 8 chars)')
    .action(async (options) => {
      if (!isLoggedIn()) {
        console.error(chalk.red('Not logged in. Run: doiing login'));
        process.exit(1);
      }
      try {
        await api.put('/api/auth/change-password', {
          currentPassword: options.current,
          newPassword: options.new,
        });
        console.log(chalk.green('✓ Password changed successfully'));
      } catch (err) {
        if (err instanceof ApiError) console.error(chalk.red(`Error: ${err.message}`));
        else console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        process.exit(1);
      }
    });

  password
    .command('reset')
    .description('Request a password reset token for an email address')
    .requiredOption('-e, --email <email>', 'Email address')
    .action(async (options) => {
      try {
        const data = await api.post<{ message: string; token?: string }>('/api/auth/forgot-password', {
          email: options.email,
        });
        if (data.token) {
          console.log(chalk.green('✓ Reset token issued:'));
          console.log(chalk.bold(data.token));
          console.log(chalk.dim('\nUse it with: doiing password reset-confirm --token <token> --new <password>'));
        } else {
          console.log(chalk.dim(data.message));
        }
      } catch (err) {
        if (err instanceof ApiError) console.error(chalk.red(`Error: ${err.message}`));
        else console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        process.exit(1);
      }
    });

  password
    .command('reset-confirm')
    .description('Set a new password using a reset token')
    .requiredOption('--token <token>', 'Reset token')
    .requiredOption('-n, --new <password>', 'New password (min 8 chars)')
    .action(async (options) => {
      try {
        await api.post('/api/auth/reset-password', {
          token: options.token,
          newPassword: options.new,
        });
        console.log(chalk.green('✓ Password reset successfully. You can now log in.'));
      } catch (err) {
        if (err instanceof ApiError) console.error(chalk.red(`Error: ${err.message}`));
        else console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        process.exit(1);
      }
    });
}
