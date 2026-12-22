import type { Metadata } from "next";
import Link from "next/link";
import { localReviewEnabled } from "@/local-review";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "David Lynch Weather Report Archive",
    template: "%s · David Lynch Weather Report Archive",
  },
  description: "David Lynch’s historical weather reports and the Los Angeles weather on the same dates.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <nav className="frame" aria-label="Main navigation">
            <Link href="/">David Lynch Weather Archive</Link>
            {localReviewEnabled() && <Link href="/admin/review">Review queue</Link>}
          </nav>
        </header>
        <main className="frame">{children}</main>
      </body>
    </html>
  );
}
