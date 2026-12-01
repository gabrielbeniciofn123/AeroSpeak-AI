"use client";

import Link from "@/components/shared/app-link";
import { useState, type FormEvent } from "react";
import {
  BookOpen,
  CalendarDays,
  Check,
  Clock3,
  Headphones,
  Mic,
  Plus,
  RotateCcw,
  Target,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, Field, PageHeading, Progress } from "@/components/ui/primitives";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { studyActivities } from "@/mocks/data";
import { studyWeek } from "@/lib/study-week";
import { activityKey } from "@/lib/training";
import { cn, formatDate } from "@/lib/utils";
import type { StudyActivity } from "@/types";

const categories = {
  speaking: {
    pt: "Speaking",
    en: "Speaking",
    icon: Mic,
    href: "/dashboard/examiner?mode=pronunciation",
  },
  listening: { pt: "Listening", en: "Listening", icon: Headphones, href: "/dashboard/listening" },
  vocabulary: { pt: "Vocabulário", en: "Vocabulary", icon: BookOpen, href: "/dashboard/questions" },
  review: {
    pt: "Revisão de erros",
    en: "Error review",
    icon: RotateCcw,
    href: "/dashboard/performance",
  },
};
const templates = [
  {
    title: { pt: "Pronúncia e tonicidade", en: "Pronunciation and word stress" },
    category: "speaking" as const,
  },
  {
    title: { pt: "Listening: instruções ATC", en: "Listening: ATC instructions" },
    category: "listening" as const,
  },
  {
    title: { pt: "Vocabulário aeronáutico", en: "Aviation vocabulary" },
    category: "vocabulary" as const,
  },
  {
    title: { pt: "Revisar pontos de melhoria", en: "Review improvement areas" },
    category: "review" as const,
  },
];
export function StudyPlan() {
  const {
    state,
    mode,
    t,
    saveActivity,
    removeActivity,
    toggleActivity: persistActivity,
  } = useApp();
  const [weekOffset, setWeekOffset] = useState(0);
  const [day, setDay] = useState(studyWeek(mode === "demo").day);
  const [pending, setPending] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [templateIndex, setTemplateIndex] = useState(0);
  const [activityDay, setActivityDay] = useState(1);
  const [duration, setDuration] = useState(15);
  const { monday } = studyWeek(mode === "demo", weekOffset);
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday);
    date.setUTCDate(date.getUTCDate() + i);
    return date;
  });
  const weekKey = monday.toISOString().slice(0, 10);
  const activities = [...(mode === "demo" ? studyActivities : []), ...state.addedActivities];
  const done = (activity: StudyActivity) =>
    state.completedActivities.includes(activityKey(activity.id, weekKey));
  const completedMinutes = activities.filter(done).reduce((sum, item) => sum + item.duration, 0);
  const plannedMinutes = activities.reduce((sum, item) => sum + item.duration, 0);
  const dailyActivities = activities.filter((item) => item.day === day);
  const weeklyGoal = state.profile.weeklyHours * 60;
  async function toggleActivity(activity: StudyActivity) {
    setPending(true);
    try {
      await persistActivity(activity.id, weekKey);
    } catch {
      toast.error(t("Não foi possível salvar o progresso.", "Unable to save progress."));
    } finally {
      setPending(false);
    }
  }
  async function removeAddedActivity(id: string) {
    setPending(true);
    try {
      await removeActivity(id);
    } catch {
      toast.error(t("Não foi possível remover a atividade.", "Unable to remove activity."));
    } finally {
      setPending(false);
    }
  }
  async function addActivity(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    const template = templates[templateIndex];
    const activity: StudyActivity = {
      id: crypto.randomUUID(),
      title: template.title,
      category: template.category,
      day: activityDay,
      duration,
      href: categories[template.category].href,
    };
    try {
      await saveActivity(activity);
      setAddOpen(false);
      setDay(activityDay);
      toast.success(t("Atividade adicionada ao seu plano.", "Activity added to your plan."));
    } catch {
      toast.error(t("Não foi possível adicionar a atividade.", "Unable to add activity."));
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="YOUR FLIGHT PLAN"
        title={t("Consistência leva você mais longe.", "Consistency takes you further.")}
        description={t(
          "Um espaço na sua agenda para o seu próximo nível.",
          "A place in your schedule for your next level.",
        )}
      >
        <Button
          onClick={() => {
            setActivityDay(day);
            setAddOpen(true);
          }}
        >
          <Plus size={16} />
          {t("Adicionar atividade", "Add activity")}
        </Button>
      </PageHeading>
      <div className="page-stack">
        <div className="study-summary-grid">
          <div className="panel study-goal">
            <span className="icon-tile">
              <Target size={22} />
            </span>
            <div>
              <span>{t("Sua meta semanal", "Your weekly goal")}</span>
              <strong>
                {state.profile.weeklyHours}h <small>{t("de preparação", "of preparation")}</small>
              </strong>
            </div>
            <Link href="/dashboard/settings" className="text-link">
              {t("Ajustar", "Adjust")}
            </Link>
          </div>
          <div className="panel study-week-progress">
            <div>
              <span>{t("Tempo concluído na semana", "Time completed this week")}</span>
              <strong>
                {completedMinutes} <small>/ {weeklyGoal} min</small>
              </strong>
            </div>
            <Progress
              value={(completedMinutes / weeklyGoal) * 100}
              label={t("Meta semanal de estudo", "Weekly study goal")}
            />
            <p>
              {plannedMinutes} min{" "}
              {t(
                mode === "demo"
                  ? "planejados na rotina · atividades demonstrativas"
                  : "planejados na sua rotina",
                mode === "demo"
                  ? "planned in your routine · sample activities"
                  : "planned in your routine",
              )}
            </p>
          </div>
        </div>
        <section className="panel weekly-calendar">
          <div className="panel-heading">
            <div>
              <h2>{t("Sua semana de treinamento", "Your training week")}</h2>
              <p>
                {formatDate(days[0], state.locale, { day: "numeric", month: "short" })} —{" "}
                {formatDate(days[6], state.locale, {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
            <div className="calendar-navigation">
              <Button
                variant="outline"
                size="sm"
                disabled={weekOffset <= -4}
                aria-label={t("Semana anterior", "Previous week")}
                onClick={() => setWeekOffset(weekOffset - 1)}
              >
                {t("Anterior", "Previous")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setWeekOffset(0);
                  setDay(studyWeek(mode === "demo").day);
                }}
              >
                {t("Hoje", "Today")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={weekOffset >= 4}
                aria-label={t("Próxima semana", "Next week")}
                onClick={() => setWeekOffset(weekOffset + 1)}
              >
                {t("Próxima", "Next")}
              </Button>
            </div>
          </div>
          <div className="calendar-days">
            {days.map((date, i) => {
              const count = activities.filter((item) => item.day === i).length;
              const allDone = count > 0 && activities.filter((item) => item.day === i).every(done);
              return (
                <button
                  className={cn(
                    "calendar-day",
                    day === i && "selected",
                    weekOffset === 0 && i === studyWeek(mode === "demo").day && "today",
                  )}
                  key={date.toISOString()}
                  onClick={() => setDay(i)}
                  aria-pressed={day === i}
                  aria-label={`${formatDate(date, state.locale, { weekday: "long", day: "numeric", month: "long" })}, ${count} ${t("atividades", "activities")}`}
                >
                  <span>
                    {formatDate(date, state.locale, { weekday: "short" }).replace(".", "")}
                  </span>
                  <strong>{formatDate(date, state.locale, { day: "numeric" })}</strong>
                  <small>
                    {allDone ? (
                      <Check size={13} />
                    ) : count > 0 ? (
                      `${count} ${t(count === 1 ? "treino" : "treinos", count === 1 ? "task" : "tasks")}`
                    ) : (
                      "—"
                    )}
                  </small>
                </button>
              );
            })}
          </div>
        </section>
        <div className="study-content-grid">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("Metas do dia", "Daily goals")}</h2>
                <p>
                  {formatDate(days[day], state.locale, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </p>
              </div>
              <Badge tone="neutral">
                {dailyActivities.filter(done).length}/{dailyActivities.length}{" "}
                {t("concluídas", "complete")}
              </Badge>
            </div>
            <div className="study-activities">
              {dailyActivities.map((activity) => {
                const Icon = categories[activity.category].icon;
                return (
                  <div
                    key={activity.id}
                    className={cn("study-activity", done(activity) && "activity-done")}
                  >
                    <button
                      className="activity-check"
                      aria-label={`${done(activity) ? t("Marcar como pendente", "Mark incomplete") : t("Marcar como concluída", "Mark complete")}: ${t(activity.title)}`}
                      aria-pressed={done(activity)}
                      disabled={pending}
                      onClick={() => void toggleActivity(activity)}
                    >
                      {done(activity) && <Check size={15} />}
                    </button>
                    <div className="study-activity-content">
                      <span className="activity-category">
                        <Icon size={13} />
                        {t(categories[activity.category])}
                      </span>
                      <h3>{t(activity.title)}</h3>
                      <p>
                        <Clock3 size={12} />
                        {activity.duration} min · {t("Prática guiada", "Guided practice")}
                      </p>
                    </div>
                    <Button asChild variant="outline" size="sm">
                      <Link href={activity.href}>{t("Praticar", "Practice")}</Link>
                    </Button>
                    {state.addedActivities.some((item) => item.id === activity.id) && (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t("Remover atividade adicionada", "Remove added activity")}
                        onClick={() => void removeAddedActivity(activity.id)}
                      >
                        <X size={15} />
                      </Button>
                    )}
                  </div>
                );
              })}
              {!dailyActivities.length && (
                <EmptyState
                  icon={<CalendarDays size={26} />}
                  title={t("Um respiro na sua agenda.", "Some room in your schedule.")}
                  description={t(
                    "Use este dia para descansar ou adicione uma atividade curta.",
                    "Use this day to rest or add a short activity.",
                  )}
                >
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActivityDay(day);
                      setAddOpen(true);
                    }}
                  >
                    <Plus size={14} />
                    {t("Adicionar treino", "Add practice")}
                  </Button>
                </EmptyState>
              )}
            </div>
          </section>
          <section className="panel study-tip">
            <span className="icon-tile">
              <Mic size={22} />
            </span>
            <p className="eyebrow">{t("SEU FOCO DESTA SEMANA", "YOUR FOCUS THIS WEEK")}</p>
            <h2>{t("Organize. Conecte. Comunique.", "Organize. Connect. Communicate.")}</h2>
            <p>
              {t(
                "Antes de responder, escolha uma ideia principal. Use conectores simples para construir uma mensagem clara, com começo, meio e fim.",
                "Before answering, choose one main idea. Use simple connectors to build a clear message with a beginning, middle and end.",
              )}
            </p>
            <Badge tone="neutral">Fluency · Interaction</Badge>
            <Button variant="outline" asChild>
              <Link href="/dashboard/examiner?mode=part-3">
                {t("Praticar esse foco", "Practice this focus")}
              </Link>
            </Button>
          </section>
        </div>
        <section>
          <div className="panel-heading">
            <div>
              <h2>{t("Suas trilhas de aprendizagem", "Your learning paths")}</h2>
              <p>
                {t(
                  "Explore as habilidades e acompanhe as tarefas da semana.",
                  "Explore skills and track your weekly tasks.",
                )}
              </p>
            </div>
          </div>
          <div className="learning-paths">
            {Object.entries(categories).map(([category, info]) => {
              const Icon = info.icon;
              const items = activities.filter((item) => item.category === category);
              const completed = items.filter(done).length;
              return (
                <Link className="panel learning-path" href={info.href} key={category}>
                  <span className="icon-tile">
                    <Icon size={20} />
                  </span>
                  <h3>{t(info)}</h3>
                  <p>
                    {completed}/{items.length} {t("atividades na semana", "weekly activities")}
                  </p>
                  <Progress
                    value={items.length ? (completed / items.length) * 100 : 0}
                    label={t(info)}
                  />
                </Link>
              );
            })}
          </div>
        </section>
      </div>
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent
          title={t("Abra espaço para evoluir.", "Make room to grow.")}
          description={t(
            "Inclua uma atividade recorrente no seu plano semanal.",
            "Add a recurring activity to your weekly plan.",
          )}
        >
          <form onSubmit={addActivity} className="form-stack">
            <Field label={t("Atividade", "Activity")} htmlFor="activity-template">
              <select
                id="activity-template"
                className="select"
                value={templateIndex}
                onChange={(event) => setTemplateIndex(Number(event.target.value))}
              >
                {templates.map((item, i) => (
                  <option key={i} value={i}>
                    {t(item.title)}
                  </option>
                ))}
              </select>
            </Field>
            <div className="form-grid">
              <Field label={t("Dia da semana", "Day of the week")} htmlFor="activity-day">
                <select
                  id="activity-day"
                  className="select"
                  value={activityDay}
                  onChange={(event) => setActivityDay(Number(event.target.value))}
                >
                  {days.map((date, i) => (
                    <option key={i} value={i}>
                      {formatDate(date, state.locale, { weekday: "long" })}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("Duração", "Duration")} htmlFor="activity-duration">
                <select
                  id="activity-duration"
                  className="select"
                  value={duration}
                  onChange={(event) => setDuration(Number(event.target.value))}
                >
                  {[5, 10, 15, 20, 30, 45, 60].map((value) => (
                    <option key={value} value={value}>
                      {value} min
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="dialog-actions">
              <Button variant="outline" type="button" onClick={() => setAddOpen(false)}>
                {t("Cancelar", "Cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {t("Adicionar ao plano", "Add to plan")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
