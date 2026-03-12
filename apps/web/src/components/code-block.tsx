'use client';

import { useState } from 'react';

export function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="relative group">
      <pre className="rounded-lg bg-muted px-5 py-4 text-sm font-mono overflow-x-auto text-foreground/90 whitespace-pre-wrap pr-16">
        {code}
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy to clipboard"
        className="absolute right-3 top-3 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground bg-muted hover:bg-border transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
      >
        {copied ? 'Copied!' : 'Copy'}
      </button>
    </div>
  );
}

export function ExampleBlock({ label, code }: { label: string; code: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <CodeBlock code={code} />
    </div>
  );
}
