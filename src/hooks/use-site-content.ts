"use client";
import { useState, useEffect } from "react";

const DEFAULTS = {
  heroTitle: "Your AI Agent, Always On",
  heroSubtitle: "Deploy your personal AI agent in seconds. It handles email, calendar, research  -  while you focus on what matters.",
  ctaText: "Get Started",
  tagline: "AI Agents Without Infrastructure",
  platformName: "Jarvis.md",
  accentColor: "#E23D28",
  loginPageNote: "",
  announcementBannerActive: false,
  announcementBanner: "",
};

let _cache: typeof DEFAULTS | null = null;

export function useSiteContent() {
  const [content, setContent] = useState<typeof DEFAULTS>(_cache || DEFAULTS);

  useEffect(() => {
    if (_cache) return;
    fetch("/api/public/settings")
      .then(r => r.json())
      .then(d => {
        const merged = {
          heroTitle: d.content?.heroTitle || DEFAULTS.heroTitle,
          heroSubtitle: d.content?.heroSubtitle || DEFAULTS.heroSubtitle,
          ctaText: d.content?.ctaText || DEFAULTS.ctaText,
          tagline: d.platform?.tagline || DEFAULTS.tagline,
          platformName: d.platform?.name || DEFAULTS.platformName,
          accentColor: d.branding?.accentColor || DEFAULTS.accentColor,
          loginPageNote: d.content?.loginPageNote || "",
          announcementBannerActive: d.content?.announcementBannerActive || false,
          announcementBanner: d.content?.announcementBanner || "",
        };
        _cache = merged;
        setContent(merged);
      })
      .catch(() => {});
  }, []);

  return content;
}
