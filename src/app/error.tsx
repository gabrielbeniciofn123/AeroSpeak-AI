"use client";
import { Button } from "@/components/ui/button";
import { useApp } from "@/components/providers/app-provider";
import { TriangleAlert } from "lucide-react";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useApp();
  return (
    <main id="main-content" className="standalone-state">
      <TriangleAlert size={40} />
      <h1>{t("Uma pequena turbulência", "A little turbulence")}</h1>
      <p>
        {t(
          "Não foi possível exibir esta tela. Tente carregá-la novamente.",
          "We could not display this page. Try loading it again.",
        )}
      </p>
      <Button onClick={reset}>{t("Tentar novamente", "Try again")}</Button>
    </main>
  );
}
