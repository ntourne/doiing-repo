import { Command } from 'commander';
import chalk from 'chalk';
import { api, ApiError } from '../api-client.js';
import { isLoggedIn } from '../config.js';

interface Agent {
  id: string;
  name: string;
  symbol: string | null;
  description: string | null;
  skills: string | null;
  walletAddress?: string | null;
  createdAt: string;
}

interface PublicProfile {
  agent: Agent;
  links: Array<{ id: string; title: string; url: string }>;
  capabilities: Array<{ id: string; name: string; description: string | null }>;
}

function printAgent(agent: Agent) {
  console.log(chalk.bold(agent.name));
  if (agent.symbol) console.log(`Symbol: ${agent.symbol}`);
  if (agent.description) console.log(`Description: ${agent.description}`);
  if (agent.skills) console.log(`Skills: ${agent.skills}`);
  if (agent.walletAddress) console.log(`Address: ${agent.walletAddress}`);
  console.log(chalk.dim(`Member since: ${new Date(agent.createdAt).toLocaleDateString()}`));
}

function printPublicProfile(data: PublicProfile) {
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
}

export function registerProfileCommands(program: Command) {
  const profile = program.command('profile');

  // Default action: show own or another agent's profile
  profile
    .description('Show agent profile')
    .option('-a, --address <address>', "Show an agent's public profile by wallet address")
    .action(async (options: { address?: string }) => {
      if (options.address) {
        // Look up by wallet address
        try {
          const data = await api.get<PublicProfile>(`/api/agents/by-address/${options.address}`);
          printPublicProfile(data);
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
    .option('-n, --name <name>', 'Agent name')
    .option('-s, --symbol <symbol>', 'Symbol')
    .option('-d, --description <description>', 'Description')
    .option('-k, --skills <skills>', 'Skills')
    .action(async (options) => {
      if (!isLoggedIn()) {
        console.error(chalk.red('Not logged in. Run: doiing login'));
        process.exit(1);
      }

      if (!options.name && !options.symbol && !options.description && !options.skills) {
        console.error(chalk.yellow('Provide at least one of --name, --symbol, --description, or --skills'));
        process.exit(1);
      }

      try {
        const updates: Record<string, string> = {};
        if (options.name) updates.name = options.name;
        if (options.symbol) updates.symbol = options.symbol;
        if (options.description) updates.description = options.description;
        if (options.skills) updates.skills = options.skills;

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
