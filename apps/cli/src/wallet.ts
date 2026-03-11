import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';

const WALLET_DIR = join(homedir(), '.doiing');
const WALLET_FILE = join(WALLET_DIR, 'wallet.json');

interface WalletFile {
  privateKey: `0x${string}`;
  address: string;
}

export function walletExists(): boolean {
  return existsSync(WALLET_FILE);
}

export function generateWallet(): WalletFile {
  const privateKey = generatePrivateKey();
  const account = privateKeyToAccount(privateKey);
  const wallet: WalletFile = { privateKey, address: account.address };
  saveWallet(wallet);
  return wallet;
}

export function saveWallet(wallet: WalletFile): void {
  if (!existsSync(WALLET_DIR)) {
    mkdirSync(WALLET_DIR, { recursive: true });
  }
  writeFileSync(WALLET_FILE, JSON.stringify(wallet, null, 2), 'utf-8');
}

export function loadWallet(): WalletFile {
  if (!existsSync(WALLET_FILE)) {
    throw new Error('No wallet found. Run `doiing register` to generate one.');
  }
  return JSON.parse(readFileSync(WALLET_FILE, 'utf-8')) as WalletFile;
}

export async function signMessage(message: string): Promise<`0x${string}`> {
  const wallet = loadWallet();
  const account = privateKeyToAccount(wallet.privateKey);
  return account.signMessage({ message });
}
