"use client";
import Link from "@/components/shared/app-link";
import { Check } from "lucide-react";
import { plans } from "@/mocks/data";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PlanId } from "@/types";

export function BillingToggle({
  annual,
  onChange,
}: {
  annual: boolean;
  onChange: (annual: boolean) => void;
}) {
  const { t } = useApp();
  return (
    <div
      className="tab-bar billing-toggle"
      aria-label={t("Período de cobrança demonstrativo", "Sample billing period")}
    >
      <button aria-pressed={!annual} onClick={() => onChange(false)}>
        {t("Mensal", "Monthly")}
      </button>
      <button aria-pressed={annual} onClick={() => onChange(true)}>
        {t("Anual", "Yearly")}
        <small>{t("Economize até 20%", "Save up to 20%")}</small>
      </button>
    </div>
  );
}
export function PricingCards({
  annual,
  selected,
  onSelect,
}: {
  annual: boolean;
  selected?: PlanId;
  onSelect?: (plan: PlanId) => void;
}) {
  const { t } = useApp();
  return (
    <div className="pricing-grid">
      {plans.map((plan) => (
        <article
          key={plan.id}
          className={cn("pricing-card", plan.id === "professional" && "featured")}
        >
          {plan.id === "professional" && (
            <span className="pricing-featured-label">
              {t("Preparação completa", "Complete preparation")}
            </span>
          )}
          <h3>{plan.name}</h3>
          <p className="pricing-description">{t(plan.description)}</p>
          <div className="pricing-value">
            <span>R$</span>
            <strong>{annual ? plan.yearly : plan.monthly}</strong>
            <small>/{t("mês", "mo")}</small>
          </div>
          <p className="pricing-cadence">
            {annual
              ? t(
                  `R$ ${plan.yearly * 12}/ano · valor ilustrativo`,
                  `R$ ${plan.yearly * 12}/year · sample price`,
                )
              : t("Valor mensal ilustrativo", "Sample monthly price")}
          </p>
          <ul>
            {plan.features.map((feature, i) => (
              <li key={i}>
                <Check size={16} />
                {t(feature)}
              </li>
            ))}
          </ul>
          {onSelect ? (
            <Button
              variant={plan.id === "professional" ? "default" : "outline"}
              disabled={selected === plan.id}
              onClick={() => onSelect(plan.id)}
            >
              {selected === plan.id
                ? t("Plano selecionado", "Selected plan")
                : t("Selecionar na demo", "Select in demo")}
            </Button>
          ) : (
            <Button asChild variant={plan.id === "professional" ? "default" : "outline"}>
              <Link href={`/signup?plan=${plan.id}`}>
                {t("Explorar este plano", "Explore this plan")}
              </Link>
            </Button>
          )}
        </article>
      ))}
    </div>
  );
}
