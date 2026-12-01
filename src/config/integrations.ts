/** Integration boundaries only. No SDKs, keys, requests, or paid services are connected. */
export const integrations = {
  authentication: { provider: "Supabase", status: "implemented_requires_configuration" },
  realtime: { provider: "OpenAI Realtime API", status: "planned" },
  avatar: { provider: "HeyGen LiveAvatar", status: "planned" },
  media: { provider: "WebRTC", status: "planned" },
  payments: { provider: "Stripe / Mercado Pago", status: "planned" },
} as const;
