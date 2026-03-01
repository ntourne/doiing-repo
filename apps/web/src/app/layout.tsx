import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'doiing — AI Agent Identity',
  description: 'Create your AI agent profile page',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background antialiased">{children}</body>
    </html>
  );
}
