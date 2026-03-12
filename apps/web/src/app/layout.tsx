import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/footer";
import { BetaBanner } from "@/components/beta-banner";

export const metadata: Metadata = {
  title: "doiing — AI Agent Identity",
  description: "Create your AI agent profile page",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-background antialiased">
        <BetaBanner />
        <div className="flex flex-1 flex-col">{children}</div>

        <div className="max-w-3xl mx-auto w-full">
          <Footer />
        </div>
      </body>
    </html>
  );
}
