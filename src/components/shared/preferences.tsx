"use client";

import { Moon, Sun, Globe2 } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";

export function LanguageToggle() {
  const { state, update, t } = useApp();
  return (
    <Button
      variant="ghost"
      size="sm"
      className="language-toggle"
      onClick={() => update({ locale: state.locale === "pt" ? "en" : "pt" })}
      aria-label={t("Switch to English", "Mudar para português")}
    >
      <Globe2 size={16} />
      <span>{state.locale === "pt" ? "PT" : "EN"}</span>
    </Button>
  );
}
export function ThemeToggle() {
  const { state, update, t } = useApp();
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => update({ theme: state.theme === "dark" ? "light" : "dark" })}
      aria-label={
        state.theme === "dark"
          ? t("Ativar tema claro", "Use light theme")
          : t("Ativar tema escuro", "Use dark theme")
      }
      title={t("Alterar tema", "Change theme")}
    >
      {state.theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
    </Button>
  );
}
