"use client";
import { AccountSubscription } from "@/features/account/workspace-views";

import { useState } from "react";
import { Check, CreditCard, FlaskConical, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, PageHeading } from "@/components/ui/primitives";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { BillingToggle, PricingCards } from "@/features/billing/pricing-cards";
import { plans } from "@/mocks/data";
import type { PlanId } from "@/types";

function DemoSubscription() {
  const { state, update, t } = useApp();
  const [pending, setPending] = useState<PlanId | null>(null);
  const current = plans.find((plan) => plan.id === state.plan) ?? plans[1];
  const nextPlan = plans.find((plan) => plan.id === pending);
  return (
    <>
      <PageHeading
        eyebrow="YOUR BOARDING PASS"
        title={t("Um plano para o seu horizonte.", "A plan for your horizon.")}
        description={t(
          "Explore a experiência de assinatura. Nenhum pagamento é processado.",
          "Explore the subscription experience. No payment is processed.",
        )}
      />
      <div className="page-stack">
        <section className="panel subscription-current">
          <div>
            <Badge tone="green">
              <Check size={13} />
              {t("Selecionado na demonstração", "Selected in demonstration")}
            </Badge>
            <h2>{current.name}</h2>
            <p>{t(current.description)}</p>
            <div className="inline-meta mt-4">
              <span>
                <FlaskConical size={14} />
                {t(
                  "Acesso demonstrativo a todos os recursos",
                  "Demonstration access to all features",
                )}
              </span>
            </div>
          </div>
          <div className="subscription-price">
            <strong>R$ {state.billingAnnual ? current.yearly : current.monthly}</strong>
            <span>/{t("mês", "mo")}</span>
            <small>
              {t(
                "Preço ilustrativo. Valor cobrado: R$ 0.",
                "Illustrative price. Amount charged: R$ 0.",
              )}
            </small>
          </div>
        </section>
        <section>
          <div className="panel-heading">
            <div>
              <h2>{t("Escolha seu próximo destino", "Choose your next destination")}</h2>
              <p>
                {t(
                  "A seleção altera apenas seu perfil local de demonstração.",
                  "Your selection only changes your local demo profile.",
                )}
              </p>
            </div>
          </div>
          <BillingToggle
            annual={state.billingAnnual}
            onChange={(annual) => update({ billingAnnual: annual })}
          />
          <PricingCards annual={state.billingAnnual} selected={state.plan} onSelect={setPending} />
          <p className="pricing-disclaimer">
            {t(
              "Benefícios e valores são ilustrativos. Não existe contratação, cobrança ou renovação automática.",
              "Benefits and prices are illustrative. There is no real subscription, billing or automatic renewal.",
            )}
          </p>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>{t("Histórico de cobranças", "Billing history")}</h2>
              <p>
                {t(
                  "Nenhum dado de cartão é solicitado nesta versão.",
                  "No card details are requested in this version.",
                )}
              </p>
            </div>
            <ShieldCheck size={20} className="text-blue" />
          </div>
          <EmptyState
            icon={<CreditCard size={26} />}
            title={t("Seu cartão pode ficar guardado.", "Your card can stay put.")}
            description={t(
              "Não há faturas ou cobranças. A integração com um provedor de pagamentos está prevista para uma próxima etapa.",
              "There are no invoices or charges. Payment provider integration is planned for a future phase.",
            )}
          />
        </section>
      </div>
      <Dialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
      >
        <DialogContent
          title={t(
            `Explorar o plano ${nextPlan?.name ?? ""}?`,
            `Explore the ${nextPlan?.name ?? ""} plan?`,
          )}
          description={t(
            "Esta escolha será salva apenas neste navegador. Nenhum contrato ou pagamento será criado.",
            "This choice will be saved only in this browser. No contract or payment will be created.",
          )}
        >
          <div className="score-rule">
            <ShieldCheck size={19} />
            <span>
              {t(
                "Sem cartão, sem cobrança e sem renovação. Todos os recursos permanecem disponíveis na demonstração.",
                "No card, no charge and no renewal. All features remain available in the demonstration.",
              )}
            </span>
          </div>
          <div className="dialog-actions">
            <Button variant="outline" onClick={() => setPending(null)}>
              {t("Cancelar", "Cancel")}
            </Button>
            <Button
              onClick={() => {
                if (pending) {
                  update({ plan: pending });
                  setPending(null);
                  toast.success(t("Plano demonstrativo atualizado.", "Demo plan updated."));
                }
              }}
            >
              {t("Confirmar plano demonstrativo", "Confirm demo plan")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function Subscription() {
  const { mode } = useApp();
  return mode === "account" ? <AccountSubscription /> : <DemoSubscription />;
}
