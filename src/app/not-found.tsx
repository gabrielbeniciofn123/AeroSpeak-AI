"use client";
import Link from "@/components/shared/app-link";
import { Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/components/providers/app-provider";
export default function NotFound() {
  const { t } = useApp();
  return (
    <main id="main-content" className="standalone-state">
      <Plane size={42} />
      <span className="eyebrow">404 · OFF COURSE</span>
      <h1>{t("Vamos voltar à rota?", "Let's get back on course.")}</h1>
      <p>
        {t("Esta página não está no nosso plano de voo.", "This page is not on our flight plan.")}
      </p>
      <Button asChild>
        <Link href="/">{t("Voltar ao início", "Back to home")}</Link>
      </Button>
    </main>
  );
}
