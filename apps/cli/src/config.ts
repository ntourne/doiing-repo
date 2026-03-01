import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';

const CONFIG_DIR = join(homedir(), '.doiing');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

export interface Config {
  apiUrl: string;
  token?: string;
  username?: string;
}

const DEFAULT_CONFIG: Config = {
  apiUrl: 'http://localhost:3000',
};

export function loadConfig(): Config {
  if (!existsSync(CONFIG_FILE)) return { ...DEFAULT_CONFIG };
  try {
    return JSON.parse(readFileSync(CONFIG_FILE, 'utf-8'));
  } catch {
    return { ...DEFAULT_CONFIG };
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
