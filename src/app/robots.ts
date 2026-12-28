import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // everything behind sign-in, plus pages that are not meant for search
      disallow: ["/login", "/auth/", "/onboarding", "/dashboard", "/tracker", "/consult", "/appointments", "/records", "/profile", "/notifications", "/doctor", "/admin", "/learn", "/pcod", "/pregnancy", "/menopause", "/logo-options", "/sb/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
