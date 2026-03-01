import readline from 'readline';
import chalk from 'chalk';
import { createProgram } from './program.js';
import { shellParse } from './utils/shell-parse.js';

const PROMPT = chalk.cyan('doiing') + chalk.dim('> ');

const BANNER = `
${chalk.bold('doiing')} interactive mode
${chalk.dim('Type a command and press Enter. Type "help" to list commands, "exit" to quit.')}
`;

// Capture the real process.exit at startup, before any command handlers can replace it.
// This guarantees exit/quit always terminates the process even if a concurrent command
// has temporarily suppressed process.exit.
const realExit = process.exit.bind(process);

export async function startRepl(): Promise<void> {
  console.log(BANNER);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true,
    prompt: PROMPT,
    historySize: 100,
  });

  // Serialize command execution: pause readline while a command is running so
  // buffered input lines don't fire until the current command finishes.
  const runCommand = async (line: string): Promise<void> => {
    if (!line) return;

    // Handle exit before any async work or process.exit suppression.
    if (line === 'exit' || line === 'quit') {
      rl.close(); // triggers 'close' event which prints Goodbye! and exits
      return;
    }

    const args = shellParse(line);

    // Each command gets a fresh Commander instance with exitOverride so it throws
    // CommanderError instead of calling process.exit for --help/--version/bad input.
    const program = createProgram({ exitOverride: true });

    // Temporarily replace process.exit so command error handlers (which call
    // process.exit(1)) don't kill the REPL session.
    const originalExit = process.exit.bind(process);
    process.exit = ((code?: number) => {
      void code; // suppressed; the command already printed the error message
    }) as typeof process.exit;

    try {
      await program.parseAsync(['node', 'doiing', ...args]);
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'code' in err) {
        const ce = err as { code: string; message: string };
        if (ce.code === 'commander.helpDisplayed' || ce.code === 'commander.version') {
          // Help/version already printed — nothing to do
        } else if (ce.code === 'commander.unknownCommand') {
          console.error(chalk.red('Unknown command. Type "help" to list available commands.'));
        } else {
          console.error(chalk.red(`Error: ${ce.message}`));
        }
      }
    } finally {
      process.exit = originalExit;
    }
  };

  rl.prompt();

  rl.on('line', async (raw) => {
    // Pause so buffered lines don't fire while we await the command
    rl.pause();
    await runCommand(raw.trim());
    rl.resume();
    rl.prompt();
  });

  rl.on('close', () => {
    // Fired by Ctrl+D or rl.close()
    console.log(chalk.dim('\nGoodbye!'));
    realExit(0);
  });
}
