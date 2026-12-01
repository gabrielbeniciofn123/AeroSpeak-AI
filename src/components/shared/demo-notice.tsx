"use client";
import { FlaskConical, Info } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";

export function DemoNotice({ compact = false }: { compact?: boolean }) {
  const { t } = useApp();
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
  const { t } = useApp();
  return (
    <p className="assessment-notice">
      <Info size={15} />
      {t(
        "Estimativas demonstrativas para treinamento. Não constituem certificação oficial da ANAC ou ICAO.",
        "Sample estimates for training. These do not constitute official ANAC or ICAO certification.",
      )}
    </p>
  );
}
