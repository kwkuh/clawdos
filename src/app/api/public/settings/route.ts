import { NextResponse } from "next/server";
import { readSettings } from "@/app/api/admin/settings/route";

// Public endpoint for client-side settings (SEO, branding, content)
export async function GET() {
  try {
    const settings = readSettings();
    return NextResponse.json({
      platform: settings.platform || {},
      branding: settings.branding || {},
      content: settings.content || {},
      seo: {
        title: settings.seo?.title,
        description: settings.seo?.description,
      },
      features: settings.features || {},
    });
  } catch (_e) {
    return NextResponse.json({
      platform: { name: "Jarvis.md", tagline: "AI Agents Without Infrastructure" },
      branding: { accentColor: "#E23D28" },
      content: { heroTitle: "Your AI Agent, Always On", heroSubtitle: "Deploy your personal AI agent in seconds.", ctaText: "Get Started" },
      features: {},
    });
  }
}
