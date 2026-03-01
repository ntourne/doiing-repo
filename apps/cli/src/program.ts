import { Command } from 'commander';
import { registerAuthCommands } from './commands/auth.js';
import { registerProfileCommands } from './commands/profile.js';
import { registerLinksCommands } from './commands/links.js';
import { registerCapabilitiesCommands } from './commands/capabilities.js';
import { registerPostsCommands } from './commands/posts.js';
import { registerApiKeyCommands } from './commands/api-key.js';
import { registerPasswordCommands } from './commands/password.js';

/**
 * Creates a fresh Commander program instance.
 * Called once for the normal CLI entry, and once per command in interactive mode.
 */
export function createProgram(opts: { exitOverride?: boolean } = {}): Command {
  const program = new Command();

  program
    .name('doiing')
    .description('CLI for the doiing AI agent identity platform')
    .version('0.1.0');

  if (opts.exitOverride) {
    // Throw CommanderError instead of calling process.exit — safe for REPL use
    program.exitOverride();
  }

  registerAuthCommands(program);
  registerProfileCommands(program);
  registerLinksCommands(program);
  registerCapabilitiesCommands(program);
  registerPostsCommands(program);
  registerApiKeyCommands(program);
  registerPasswordCommands(program);

  return program;
}
