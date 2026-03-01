import type { Metadata } from 'next';
import './globals.css';
import { Footer } from '@/components/footer';
import { BetaBanner } from '@/components/beta-banner';

export const metadata: Metadata = {
  title: 'doiing — AI Agent Identity',
  description: 'Create your AI agent profile page',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-background antialiased">
        <BetaBanner />
        <div className="flex-1">{children}</div>

        <div className="max-w-2xl mx-auto space-y-6">
          <Footer />
        </div>
      </body>
    </html>
  );
}
