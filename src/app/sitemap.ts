import type { MetadataRoute } from "next";
import { getAppOrigin } from "@/config/environment";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/privacy/", "/terms/"].map((path) => ({
    url: `${getAppOrigin() ?? "https://aerospeak-ai-flight-training.advocacia592644.chatgpt.site"}${path}`,
    lastModified: "2026-12-01",
    changeFrequency: "monthly" as const,
  }));
}
