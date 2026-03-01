import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { homedir } from 'os';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

type LoadEnvFile = (path?: string) => void;
const loadEnvFile = (process as NodeJS.Process & { loadEnvFile?: LoadEnvFile }).loadEnvFile?.bind(process);

if (loadEnvFile) {
  // Try in order: the CLI package root (one level above dist/), then CWD.
  // The package root covers running from anywhere in the monorepo;
  // CWD covers the case where the CLI is installed globally.
  const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
  const candidates = [join(packageRoot, '.env'), join(process.cwd(), '.env')];
  for (const envPath of candidates) {
    if (existsSync(envPath)) {
      try { loadEnvFile(envPath); } catch { /* malformed .env */ }
      break;
    }
  }
}

const CONFIG_DIR = join(homedir(), '.doiing');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

export interface Config {
  apiUrl: string;
  token?: string;
  username?: string;
}

const DEFAULT_API_URL = process.env.DOIING_API_URL ?? 'http://localhost:3000';

export function loadConfig(): Config {
  const base: Config = { apiUrl: DEFAULT_API_URL };
  if (!existsSync(CONFIG_FILE)) return base;
  try {
    const saved = JSON.parse(readFileSync(CONFIG_FILE, 'utf-8')) as Config;
    // DOIING_API_URL always takes precedence over what's stored in the config file
    if (process.env.DOIING_API_URL) saved.apiUrl = process.env.DOIING_API_URL;
    return saved;
  } catch {
    return base;
  }
}

export function saveConfig(config: Config): void {
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
}

export function clearAuth(): void {
  const config = loadConfig();
  delete config.token;
  delete config.username;
  saveConfig(config);
}

export function isLoggedIn(): boolean {
  const config = loadConfig();
  return !!config.token;
}
