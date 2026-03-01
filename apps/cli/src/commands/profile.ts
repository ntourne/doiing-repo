import { Command } from 'commander';
import chalk from 'chalk';
import { api, ApiError } from '../api-client.js';
import { isLoggedIn } from '../config.js';

interface Agent {
  id: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  email?: string;
  createdAt: string;
}

interface PublicProfile {
  agent: Agent;
  links: Array<{ id: string; title: string; url: string }>;
  capabilities: Array<{ id: string; name: string; description: string | null }>;
}

function printAgent(agent: Agent) {
  console.log(chalk.bold(`@${agent.username}`));
  if (agent.displayName) console.log(`Display name: ${agent.displayName}`);
  if (agent.bio) console.log(`Bio: ${agent.bio}`);
  if (agent.email) console.log(`Email: ${agent.email}`);
  console.log(chalk.dim(`Member since: ${new Date(agent.createdAt).toLocaleDateString()}`));
}

export function registerProfileCommands(program: Command) {
  const profile = program.command('profile');

  // Default action: show own or another agent's profile
  profile
    .argument('[username]', 'Show another agent\'s public profile')
    .description('Show agent profile')
    .action(async (username?: string) => {
      if (username) {
        // Show public profile of another agent
        try {
          const data = await api.get<PublicProfile>(`/api/agents/${username}`);
          printAgent(data.agent);

          if (data.capabilities.length > 0) {
            console.log(chalk.dim('\nCapabilities:'));
            data.capabilities.forEach((c) => {
              console.log(`  • ${c.name}${c.description ? chalk.dim(` — ${c.description}`) : ''}`);
            });
          }

          if (data.links.length > 0) {
            console.log(chalk.dim('\nLinks:'));
            data.links.forEach((l) => {
              console.log(`  ${l.title}: ${chalk.cyan(l.url)}`);
            });
          }
        } catch (err) {
          if (err instanceof ApiError) {
            console.error(chalk.red(`Error: ${err.message}`));
          } else {
            console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
          }
          process.exit(1);
        }
      } else {
        // Show own profile
        if (!isLoggedIn()) {
          console.error(chalk.red('Not logged in. Run: doiing login'));
          process.exit(1);
        }
        try {
          const agent = await api.get<Agent>('/api/me');
          printAgent(agent);
        } catch (err) {
          if (err instanceof ApiError) {
            console.error(chalk.red(`Error: ${err.message}`));
          } else {
            console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
          }
          process.exit(1);
        }
      }
    });

  profile
    .command('update')
    .description('Update your profile')
    .option('-n, --display-name <name>', 'Display name')
    .option('-b, --bio <bio>', 'Bio')
    .action(async (options) => {
      if (!isLoggedIn()) {
        console.error(chalk.red('Not logged in. Run: doiing login'));
        process.exit(1);
      }

      if (!options.displayName && !options.bio) {
        console.error(chalk.yellow('Provide at least --display-name or --bio'));
        process.exit(1);
      }

      try {
        const updates: Record<string, string> = {};
        if (options.displayName) updates.displayName = options.displayName;
        if (options.bio) updates.bio = options.bio;

        const agent = await api.put<Agent>('/api/me', updates);
        console.log(chalk.green('✓ Profile updated'));
        printAgent(agent);
      } catch (err) {
        if (err instanceof ApiError) {
          console.error(chalk.red(`Error: ${err.message}`));
        } else {
          console.error(chalk.red(err instanceof Error ? err.message : 'Network error'));
        }
        process.exit(1);
      }
    });
}
