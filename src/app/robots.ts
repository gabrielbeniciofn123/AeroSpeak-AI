import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/reset-password/", "/onboarding/"],
    },
    sitemap: "https://aerospeak-ai-flight-training.advocacia592644.chatgpt.site/sitemap.xml",
  };
}
