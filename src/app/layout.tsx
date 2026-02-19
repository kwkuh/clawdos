import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import { Providers } from "@/components/providers";

export const viewport: Viewport = {
  themeColor: "#0A0A0F",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Jarvis.md — Your AI Agent, Always On",
  description: "Deploy your personal AI agent in seconds. It handles email, calendar, research — while you focus on what matters.",
  openGraph: {
    title: "Jarvis.md — Your AI Agent, Always On",
    description: "Deploy your personal AI agent in seconds. Multi-model, persistent memory, agent orchestration.",
    url: "https://jarvis.md",
    siteName: "Jarvis.md",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" style={{ scrollBehavior: "smooth" }}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-jarvis-bg">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
