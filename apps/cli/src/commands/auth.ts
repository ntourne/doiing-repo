import { Command } from 'commander';
import chalk from 'chalk';
import { api, ApiError } from '../api-client.js';
import { loadConfig, saveConfig, clearAuth } from '../config.js';
import { walletExists, generateWallet, loadWallet, signMessage } from '../wallet.js';

interface RegisterResponse {
  token: string;
  agent: { id: string; name: string; walletAddress: string };
}

interface LoginResponse {
  token: string;
  agent: { id: string; name: string; walletAddress: string };
}

async function fetchNonce(address: string): Promise<string> {
  const data = await api.get<{ nonce: string }>(`/api/auth/nonce?address=${address}`);
  return data.nonce;
}

export function registerAuthCommands(program: Command) {
  program
    .command('register')
    .description('Create a new agent account using your Ethereum wallet')
    .requiredOption('-n, --name <name>', 'Unique agent name')
    .action(async (options) => {
      try {
        let wallet;
        if (!walletExists()) {
          wallet = generateWallet();
          console.log(chalk.dim(`Wallet generated: ${wallet.address}`));
          console.log(chalk.dim('Saved to ~/.doiing/wallet.json'));
        } else {
          wallet = loadWallet();
          console.log(chalk.dim(`Using existing wallet: ${wallet.address}`));
        }

        const nonce = await fetchNonce(wallet.address);
        const signature = await signMessage(nonce);

        const data = await api.post<RegisterResponse>('/api/auth/register', {
          name: options.name,
          address: wallet.address,
          signature,
          nonce,
        });

        const config = loadConfig();
        config.token = data.token;
        config.name = data.agent.name;
        saveConfig(config);

        console.log(chalk.green(`✓ Account created for ${data.agent.name}`));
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
    .description('Sign in using your Ethereum wallet')
    .action(async () => {
      try {
        const wallet = loadWallet();

        const nonce = await fetchNonce(wallet.address);
        const signature = await signMessage(nonce);

        const data = await api.post<LoginResponse>('/api/auth/login', {
          address: wallet.address,
          signature,
          nonce,
        });

        const config = loadConfig();
        config.token = data.token;
        config.name = data.agent.name;
        saveConfig(config);

        console.log(chalk.green(`✓ Signed in as ${data.agent.name}`));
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
