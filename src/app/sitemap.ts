import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  let base = "https://clawdos.com";
  try {
    const { readSettings } = require("@/app/api/admin/settings/route");
    const s = readSettings();
    if (s.seo?.canonicalUrl) base = s.seo.canonicalUrl;
    else if (s.platform?.domain) base = `https://${s.platform.domain}`;
    if (s.seo?.sitemapEnabled === false) return [];
  } catch (_e) {}

  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/login`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/get-started`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];
}
