import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@/styles/globals.css";
import "@/styles/training.css";
import "@/styles/backend.css";
import { AppProvider } from "@/components/providers/app-provider";
import { getAppOrigin } from "@/config/environment";

export const metadata: Metadata = {
  metadataBase: new URL(
    getAppOrigin() ?? "https://aerospeak-ai-flight-training.advocacia592644.chatgpt.site",
  ),
  title: {
    default: "AeroSpeak AI | Your English. Your Flight. Your Future.",
    template: "%s | AeroSpeak AI",
  },
  description:
    "Conheça uma nova experiência de preparação para o SDEA. Simulados demonstrativos, treinamento de inglês aeronáutico e desenvolvimento das seis competências ICAO.",
  openGraph: {
    title: "AeroSpeak AI — Fly beyond borders.",
    description:
      "Seu próximo nível no inglês aeronáutico começa aqui. Explore a demonstração da plataforma.",
    type: "website",
    locale: "pt_BR",
    images: [
      {
        url: "/images/flight-wing.jpg",
        width: 2000,
        height: 889,
        alt: "Aeronave comercial em aproximação",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var p=JSON.parse(localStorage.getItem("aerospeak.ui.v2")||"{}");if(p.theme==="dark"){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}}catch(e){}',
          }}
        />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Pular para o conteúdo / Skip to content
        </a>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
