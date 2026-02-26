import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import { Providers } from "@/components/providers";
import { readSettings } from "@/app/api/admin/settings/route";

export const viewport: Viewport = {
  themeColor: "#0A0A0F",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  let seo: any = {};
  let platform: any = {};
  try {
    const settings = readSettings();
    seo = settings.seo || {};
    platform = settings.platform || {};
  } catch (_e) {}

  const title = seo.title || "Jarvis.md  -  Your AI Agent, Always On";
  const description = seo.description || "Deploy your personal AI agent in seconds. It handles email, calendar, research  -  while you focus on what matters.";
  const url = seo.canonicalUrl || platform.domain ? `https://${platform.domain}` : "https://jarvis.md";
  const siteName = platform.name || "Jarvis.md";
  const ogImage = seo.ogImage || seo.ogImageUrl || "";

  return {
    title,
    description,
    keywords: seo.keywords,
    robots: seo.robots || "index, follow",
    alternates: { canonical: url },
    verification: seo.googleSiteVerification ? { google: seo.googleSiteVerification } : undefined,
    openGraph: {
      title,
      description,
      url,
      siteName,
      type: "website",
      ...(ogImage ? { images: [{ url: ogImage, width: 1200, height: 630 }] } : {}),
    },
    twitter: {
      card: (seo.twitterCard as any) || "summary_large_image",
      title,
      description,
      site: seo.twitterSite || undefined,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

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
