"use client";
import { FlaskConical, Info } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";

export function DemoNotice({ compact = false }: { compact?: boolean }) {
  const { t, mode } = useApp();
  if (mode === "public") return null;
  if (mode === "account")
    return (
      <div className="demo-notice">
        <Info size={16} />
        <p>
          {t("Conta pessoal", "Personal account")}
          <span>
            {" "}
            ·{" "}
            {t(
              "Seus dados são privados. A prática guiada não utiliza IA.",
              "Your data is private. Guided practice does not use AI.",
            )}
          </span>
        </p>
        <span className="demo-tag">{t("PRIVADO", "PRIVATE")}</span>
      </div>
    );
  return (
    <div className={compact ? "demo-notice compact" : "demo-notice"}>
      <FlaskConical size={16} />
      <p>
        {t("Ambiente de demonstração", "Demonstration environment")}
        {!compact && (
          <span>
            {" "}
            ·{" "}
            {t(
              "Dados ilustrativos. Nenhuma IA ou pagamento conectado.",
              "Sample data. No AI or payment service connected.",
            )}
          </span>
        )}
      </p>
      <span className="demo-tag">DEMO</span>
    </div>
  );
}
export function AssessmentNotice() {
  const { t, mode } = useApp();
  return (
    <p className="assessment-notice">
      <Info size={15} />
      {mode === "account"
        ? t(
            "O treinamento não constitui certificação oficial da ANAC ou ICAO. A avaliação por IA não está ativa nesta fase.",
            "Training does not constitute official ANAC or ICAO certification. AI assessment is not active in this phase.",
          )
        : t(
            "Estimativas demonstrativas para treinamento. Não constituem certificação oficial da ANAC ou ICAO.",
            "Sample estimates for training. These do not constitute official ANAC or ICAO certification.",
          )}
    </p>
  );
}
