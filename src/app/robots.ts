import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  let base = "https://clawdos.com";
  let robots = "index, follow";
  try {
    const { readSettings } = require("@/app/api/admin/settings/route");
    const s = readSettings();
    if (s.seo?.canonicalUrl) base = s.seo.canonicalUrl;
    else if (s.platform?.domain) base = `https://${s.platform.domain}`;
    if (s.seo?.robots) robots = s.seo.robots;
    if (s.features?.maintenance) robots = "noindex, nofollow";
  } catch (_e) {}

  const noindex = robots.includes("noindex");
  return {
    rules: { userAgent: "*", allow: noindex ? [] : "/", disallow: ["/api/", "/admin/"] },
    sitemap: noindex ? undefined : `${base}/sitemap.xml`,
  };
}
