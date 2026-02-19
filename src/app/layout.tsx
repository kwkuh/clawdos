import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import { Providers } from "@/components/providers";

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Jarvis.md — AI Agents For the Masses",
  description: "Deploy your personal AI agent in seconds. Multi-model routing, persistent memory, agent orchestration. Free with BYOK.",
  openGraph: {
    title: "Jarvis.md — AI Agents For the Masses",
    description: "Deploy your personal AI agent in seconds. Free with your own API key, or $15/mo all-in-one.",
    url: "https://jarvis.md",
    siteName: "Jarvis.md",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-jarvis-bg noise">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
