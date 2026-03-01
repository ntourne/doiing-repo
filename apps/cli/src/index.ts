#!/usr/bin/env node
import { createProgram } from './program.js';
import { startRepl } from './repl.js';

const program = createProgram();

program
  .command('interactive')
  .alias('i')
  .description('Start an interactive session (REPL)')
  .action(async () => {
    await startRepl();
  });

program.parse(process.argv);
