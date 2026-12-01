"use client";
import { AccountOverview } from "@/features/account/workspace-views";

import Link from "@/components/shared/app-link";
import { useState } from "react";
import {
  Award,
  CalendarDays,
  Clock3,
  Compass,
  Flame,
  Headphones,
  Mic,
  Plane,
  Play,
  Target,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Badge, PageHeading, Progress } from "@/components/ui/primitives";
import { AssessmentNotice } from "@/components/shared/demo-notice";
import { EvolutionChart } from "@/components/charts/training-charts";
import { competencies, seedRecords, studyActivities } from "@/mocks/data";
import { overallLevel } from "@/lib/training";

function DemoOverview() {
  const { state, t } = useApp();
  const [range, setRange] = useState<"all" | "month">("all");
  const records = [...state.records, ...seedRecords];
  const minutes = records.reduce((sum, record) => sum + record.duration, 0);
  const firstName = state.profile.name.trim().split(" ")[0] || t("piloto", "pilot");
  const weeklyActivities = [...studyActivities, ...state.addedActivities];
  const lessonProgress = Math.round(
    (weeklyActivities.filter((item) => state.completedActivities.includes(`2026-11-30:${item.id}`))
      .length /
      weeklyActivities.length) *
      100,
  );
  return (
    <>
      <PageHeading
        title={t(`Bons voos, ${firstName}.`, `Clear skies, ${firstName}.`)}
        description={t(
          "Cada treino aproxima você do seu próximo destino.",
          "Every practice brings you closer to your next destination.",
        )}
      >
        <Button asChild>
          <Link href="/dashboard/simulations">
            <Play size={15} />
            {t("Iniciar simulado", "Start simulation")}
          </Link>
        </Button>
      </PageHeading>
      <div className="page-stack">
        <section className="dashboard-hero">
          <img src="/images/flight-wing.jpg" alt="" />
          <div className="dashboard-hero-content">
            <p className="eyebrow">
              {t(
                "Sua próxima conquista está no horizonte",
                "Your next achievement is on the horizon",
              )}
            </p>
            <h2>
              {t(
                "Seu inglês pronto para novos horizontes.",
                "Your English. Ready for new horizons.",
              )}
            </h2>
            <p>
              {t(
                "Entre na sala de entrevista e transforme preparação em confiança.",
                "Step into the interview room and turn preparation into confidence.",
              )}
            </p>
            <Button asChild>
              <Link href="/dashboard/examiner">
                <VideoIcon />
                {t("Treinar com a examinadora", "Practice with the examiner")}
              </Link>
            </Button>
          </div>
          <span className="hero-coordinate">
            <Compass size={13} />
            YOUR NEXT LEVEL AWAITS.
          </span>
        </section>
        <div className="stats-grid">
          {[
            {
              label: t("Nível ICAO estimado", "Estimated ICAO level"),
              value: String(overallLevel(competencies)),
              unit: "Operational",
              detail: t(
                `Objetivo: ICAO ${state.profile.target}`,
                `Goal: ICAO ${state.profile.target}`,
              ),
              icon: Award,
            },
            {
              label: t("Horas de treinamento", "Training hours"),
              value: (minutes / 60).toLocaleString(state.locale === "pt" ? "pt-BR" : "en-US", {
                maximumFractionDigits: 1,
              }),
              unit: "h",
              detail: t("Sessões demonstrativas", "Demonstration sessions"),
              icon: Clock3,
            },
            {
              label: t("Simulados realizados", "Practice sessions"),
              value: String(records.length),
              unit: "",
              detail: t(
                `${records.filter((r) => r.status === "completed").length} sessões concluídas`,
                `${records.filter((r) => r.status === "completed").length} completed sessions`,
              ),
              icon: Plane,
            },
            {
              label: t("Plano de aprendizado", "Learning plan"),
              value: String(lessonProgress),
              unit: "%",
              detail: t("Progresso demonstrativo", "Sample progress"),
              icon: Target,
            },
          ].map(({ label, value, unit, detail, icon: Icon }) => (
            <div key={label} className="panel stat-card">
              <div>
                <span className="stat-label">{label}</span>
                <strong className="stat-value">
                  {value}
                  <small>{unit}</small>
                </strong>
                <span className="stat-detail">{detail}</span>
              </div>
              <span className="icon-tile">
                <Icon size={17} />
              </span>
            </div>
          ))}
        </div>
        <div className="dashboard-columns">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("Sua evolução em perspectiva", "Your progress in perspective")}</h2>
                <p>{t("Histórico ilustrativo de treinamento", "Illustrative training history")}</p>
              </div>
              <select
                aria-label={t("Período do gráfico", "Chart period")}
                className="select w-auto"
                value={range}
                onChange={(event) => setRange(event.target.value as "all" | "month")}
              >
                <option value="all">{t("7 semanas", "7 weeks")}</option>
                <option value="month">{t("4 semanas", "4 weeks")}</option>
              </select>
            </div>
            <EvolutionChart compact range={range} />
            <div className="chart-legend mt-4">
              <span>
                <i className="legend-line" />
                {t("Nível de treino", "Training level")}
              </span>
              <span>
                <i className="legend-line muted-line" />
                {t(`Meta ICAO ${state.profile.target}`, `ICAO ${state.profile.target} goal`)}
              </span>
            </div>
          </section>
          <section className="panel focus-card">
            <div className="focus-category">
              <span className="icon-tile">
                <Flame size={21} />
              </span>
              <Badge>{t("Recomendado para você", "Recommended for you")}</Badge>
            </div>
            <h3>{t("Mais fluência. Menos hesitação.", "More fluency. Less hesitation.")}</h3>
            <p>
              {t(
                "Pratique a organização de ideias em situações inesperadas. Este é o foco sugerido pelo relatório de exemplo.",
                "Practice organizing your ideas in unexpected situations. This is the focus suggested by the sample report.",
              )}
            </p>
            <div className="focus-meta">
              <span>
                <Clock3 size={14} />8 min
              </span>
              <span>Part 3 · Speaking</span>
            </div>
            <Button variant="outline" asChild>
              <Link href="/dashboard/examiner?mode=part-3">
                <Play size={14} />
                {t("Começar treinamento", "Start practice")}
              </Link>
            </Button>
          </section>
        </div>
        <div className="dashboard-columns">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("No seu plano de voo", "On your flight plan")}</h2>
                <p>
                  {t(
                    "Pequenos passos para uma comunicação melhor.",
                    "Small steps toward better communication.",
                  )}
                </p>
              </div>
              <Link className="text-link" href="/dashboard/study-plan">
                {t("Ver plano", "View plan")}
              </Link>
            </div>
            <div className="activity-list">
              {studyActivities.slice(1, 4).map((activity) => (
                <div className="activity-row" key={activity.id}>
                  <span className="icon-tile">
                    {activity.category === "listening" ? (
                      <Headphones size={19} />
                    ) : activity.category === "speaking" ? (
                      <Mic size={19} />
                    ) : (
                      <CalendarDays size={19} />
                    )}
                  </span>
                  <div className="activity-info">
                    <h3>{t(activity.title)}</h3>
                    <p>
                      {activity.category.charAt(0).toUpperCase() + activity.category.slice(1)} ·{" "}
                      {activity.duration} min
                    </p>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <Link href={activity.href}>{t("Praticar", "Practice")}</Link>
                  </Button>
                </div>
              ))}
            </div>
          </section>
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("Seu próximo destino", "Your next destination")}</h2>
                <p>{t("Uma meta clara. Um passo por vez.", "A clear goal. One step at a time.")}</p>
              </div>
              <Target size={19} className="text-blue" />
            </div>
            <div className="target-display">
              <div className="target-level">
                <strong>4</strong>
                <span>{t("Nível atual · Demo", "Current level · Demo")}</span>
              </div>
              <div className="target-path">
                <Plane size={19} />
              </div>
              <div className="target-level text-blue">
                <strong>{state.profile.target}</strong>
                <span>{t("Seu objetivo", "Your goal")}</span>
              </div>
            </div>
            <Progress
              value={lessonProgress}
              label={t("Progresso da trilha", "Learning plan progress")}
            />
            <p className="target-description">
              {t(
                `${state.profile.weeklyHours} horas por semana no seu plano. Consistência é o que mantém você na rota.`,
                `${state.profile.weeklyHours} hours per week in your plan. Consistency keeps you on course.`,
              )}
            </p>
            <Link href="/dashboard/settings" className="text-link inline-block mt-4">
              {t("Ajustar meu objetivo", "Adjust my goal")}
            </Link>
          </section>
        </div>
      </div>
      <AssessmentNotice />
    </>
  );
}
function VideoIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="12" height="14" rx="3" />
      <path d="m15 10 6-3v10l-6-3" />
    </svg>
  );
}

export function Overview() {
  const { mode } = useApp();
  return mode === "account" ? <AccountOverview /> : <DemoOverview />;
}
