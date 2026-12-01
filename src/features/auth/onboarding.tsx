"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAppRouter as useRouter } from "@/components/shared/app-link";
import { Check, Plane, UserRound, GraduationCap, Globe2, BriefcaseBusiness } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { Logo } from "@/components/shared/logo";
import { LanguageToggle, ThemeToggle } from "@/components/shared/preferences";
import { Button } from "@/components/ui/button";
import { Field, Progress, Spinner } from "@/components/ui/primitives";
import { mockDelay } from "@/services/mock-service";
import type { IcaoLevel, Profile } from "@/types";

export function Onboarding() {
  const { state, saveProfile, t, hydrated, mode } = useApp();
  const [draft, setDraft] = useState<Profile>(state.profile);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  useEffect(() => {
    if (hydrated) setDraft(state.profile);
  }, [hydrated, state.profile]);
  const patch = (key: keyof Profile, value: string | number) =>
    setDraft((current) => ({ ...current, [key]: value }));
  async function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    setLoading(true);
    try {
      if (mode === "demo") await mockDelay(300);
      await saveProfile({ ...draft, onboarded: true });
      toast.success(t("Seu plano de voo está pronto.", "Your flight plan is ready."));
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error(
        t(
          "Não foi possível salvar seu perfil. Tente novamente.",
          "Unable to save your profile. Try again.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="onboarding">
      <header className="onboarding-header">
        <Logo />
        <div className="flex items-center gap-1">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>
      <main id="main-content" className="onboarding-card panel">
        <div className="step-header">
          <span>{t("SEU PLANO DE VOO", "YOUR FLIGHT PLAN")}</span>
          <span>{t(`Etapa ${step + 1} de 3`, `Step ${step + 1} of 3`)}</span>
        </div>
        <Progress
          value={((step + 1) / 3) * 100}
          label={t("Etapas do onboarding", "Onboarding progress")}
        />
        <h1>
          {step === 0
            ? t("Vamos conhecer sua trajetória.", "Let's get to know your journey.")
            : step === 1
              ? t("Qual é o seu próximo destino?", "What's your next destination?")
              : t("Uma rotina que funciona para você.", "A routine that works for you.")}
        </h1>
        <p>
          {step === 0
            ? t(
                "Sua experiência é o ponto de partida do seu plano.",
                "Your experience is the starting point for your plan.",
              )
            : step === 1
              ? t(
                  "Defina a meta que vai orientar seus estudos.",
                  "Set the goal that will guide your studies.",
                )
              : t(
                  "Reserve um espaço na agenda para sua evolução.",
                  "Make room in your schedule for your progress.",
                )}
        </p>
        <form onSubmit={next}>
          <div className="form-stack">
            {step === 0 && (
              <>
                <div className="field">
                  <label>{t("Experiência na aviação", "Aviation experience")}</label>
                  <div className="choice-grid" aria-label={t("Sua experiência", "Your experience")}>
                    {[
                      {
                        id: "student",
                        icon: GraduationCap,
                        pt: "Aluno em formação",
                        en: "Student pilot",
                      },
                      { id: "private", icon: UserRound, pt: "Piloto privado", en: "Private pilot" },
                      {
                        id: "commercial",
                        icon: Plane,
                        pt: "Piloto comercial",
                        en: "Commercial pilot",
                      },
                      {
                        id: "airline",
                        icon: BriefcaseBusiness,
                        pt: "Piloto de linha aérea",
                        en: "Airline pilot",
                      },
                    ].map(({ id, icon: Icon, pt, en }) => (
                      <button
                        key={id}
                        className="choice-card"
                        type="button"
                        aria-pressed={draft.experience === id}
                        onClick={() => patch("experience", id)}
                      >
                        <Icon size={20} />
                        {t(pt, en)}
                      </button>
                    ))}
                  </div>
                </div>
                <Field
                  label={t("Nível atual de inglês", "Current English level")}
                  htmlFor="english-level"
                >
                  <select
                    id="english-level"
                    className="select"
                    value={draft.english}
                    onChange={(event) => patch("english", event.target.value)}
                  >
                    <option value="beginner">
                      {t("Básico — começando a me comunicar", "Basic — starting to communicate")}
                    </option>
                    <option value="intermediate">
                      {t(
                        "Intermediário — consigo manter uma conversa",
                        "Intermediate — I can hold a conversation",
                      )}
                    </option>
                    <option value="advanced">
                      {t(
                        "Avançado — me comunico com autonomia",
                        "Advanced — I communicate independently",
                      )}
                    </option>
                  </select>
                </Field>
              </>
            )}
            {step === 1 && (
              <>
                <div className="field">
                  <label>{t("Nível ICAO desejado", "Target ICAO level")}</label>
                  <div className="choice-grid">
                    {([4, 5, 6] as IcaoLevel[]).map((level) => (
                      <button
                        className="choice-card"
                        type="button"
                        key={level}
                        aria-pressed={draft.target === level}
                        onClick={() => patch("target", level)}
                      >
                        <Globe2 size={20} />
                        ICAO {level} ·{" "}
                        {level === 4 ? "Operational" : level === 5 ? "Extended" : "Expert"}
                      </button>
                    ))}
                  </div>
                </div>
                <Field
                  label={t("Objetivo profissional", "Professional goal")}
                  htmlFor="professional-goal"
                >
                  <select
                    id="professional-goal"
                    className="select"
                    value={draft.objective}
                    onChange={(event) => patch("objective", event.target.value)}
                  >
                    <option value="international">
                      {t("Voar em operações internacionais", "Fly international operations")}
                    </option>
                    <option value="first-assessment">
                      {t("Realizar minha primeira avaliação", "Take my first assessment")}
                    </option>
                    <option value="renewal">
                      {t("Preparar uma revalidação", "Prepare for revalidation")}
                    </option>
                    <option value="confidence">
                      {t("Ganhar confiança na comunicação", "Build communication confidence")}
                    </option>
                  </select>
                </Field>
              </>
            )}
            {step === 2 && (
              <>
                <Field
                  label={t("Data prevista da avaliação", "Expected assessment date")}
                  htmlFor="assessment-date"
                  hint={t(
                    "Opcional. Você pode ajustar depois.",
                    "Optional. You can adjust this later.",
                  )}
                >
                  <input
                    className="input"
                    id="assessment-date"
                    type="date"
                    min="2026-12-01"
                    value={draft.assessmentDate}
                    onChange={(event) => patch("assessmentDate", event.target.value)}
                  />
                </Field>
                <Field
                  label={t("Disponibilidade semanal", "Weekly availability")}
                  htmlFor="weekly-hours"
                >
                  <select
                    className="select"
                    id="weekly-hours"
                    value={draft.weeklyHours}
                    onChange={(event) => patch("weeklyHours", Number(event.target.value))}
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10].map((hours) => (
                      <option key={hours} value={hours}>
                        {hours}{" "}
                        {t(
                          hours === 1 ? "hora por semana" : "horas por semana",
                          hours === 1 ? "hour per week" : "hours per week",
                        )}
                      </option>
                    ))}
                  </select>
                </Field>
                <div className="score-rule">
                  <Check size={18} />
                  <p>
                    {t(
                      mode === "demo"
                        ? "Seu perfil e suas preferências serão salvos apenas neste navegador. Este é um plano demonstrativo."
                        : "Seu perfil e suas preferências serão salvos na sua conta.",
                      mode === "demo"
                        ? "Your profile and preferences will be saved only in this browser. This is a sample plan."
                        : "Your profile and preferences will be saved to your account.",
                    )}
                  </p>
                </div>
              </>
            )}
          </div>
          <div className="onboarding-actions">
            <Button
              type="button"
              variant="ghost"
              onClick={() => (step > 0 ? setStep(step - 1) : router.push("/signup"))}
            >
              {t("Voltar", "Back")}
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Spinner />}
              {step < 2
                ? t("Continuar", "Continue")
                : t("Preparar meu painel", "Prepare my dashboard")}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
