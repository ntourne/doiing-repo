/**
 * Splits a shell-like command string into an argv array.
 * Handles single- and double-quoted strings so arguments with spaces work.
 *
 * Examples:
 *   'links add --title "My Site" --url https://example.com'
 *   => ['links', 'add', '--title', 'My Site', '--url', 'https://example.com']
 */
export function shellParse(input: string): string[] {
  const args: string[] = [];
  let current = '';
  let quote: string | null = null;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ' ' || ch === '\t') {
      if (current.length > 0) {
        args.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }

  if (current.length > 0) args.push(current);
  return args;
}
