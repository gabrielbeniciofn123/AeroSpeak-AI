import type { MetadataRoute } from "next";
import { getAppOrigin } from "@/config/environment";
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/reset-password/", "/onboarding/", "/demo/", "/api/", "/auth/"],
    },
    sitemap: `${getAppOrigin() ?? "https://aerospeak-ai-flight-training.advocacia592644.chatgpt.site"}/sitemap.xml`,
  };
}
