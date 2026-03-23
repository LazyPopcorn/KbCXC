import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HK Commuter — Kowloon Bay to CXC",
  description: "Live commute times from Kowloon Bay to CXC",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.className} h-full`}>
      <body className="min-h-full flex flex-col bg-gray-950 text-gray-100 antialiased">
        <nav className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10">
          <div className="mx-auto max-w-2xl px-4 h-12 flex items-center justify-between">
            <Link
              href="/"
              className="text-sm font-semibold text-gray-100 hover:text-sky-400 transition-colors"
            >
              🚌 KB → CXC
            </Link>
            <Link
              href="/live"
              className="rounded-lg bg-sky-500 px-3 py-1 text-sm font-medium text-white hover:bg-sky-400 transition-colors"
            >
              Live Times
            </Link>
          </div>
        </nav>

        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
          {children}
        </main>

        <footer className="border-t border-gray-800 py-4 text-center text-xs text-gray-600">
          Data: CityBus Open Data API · Refreshes every 20s
        </footer>
      </body>
    </html>
  );
}
