"use client";
import Link from "@/components/shared/app-link";
import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  Clock3,
  CreditCard,
  Download,
  FileText,
  Plane,
  Play,
  Target,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, PageHeading, Progress } from "@/components/ui/primitives";
import { CompetencyRadar } from "@/components/charts/training-charts";
import { AssessmentNotice } from "@/components/shared/demo-notice";
import { competencies, simulations } from "@/mocks/data";
import { downloadFile, formatDate } from "@/lib/utils";
import { overallLevel } from "@/lib/training";
import { apiRequest } from "@/services/client-api";
import type { IcaoLevel } from "@/types";
import type { ResponseRow } from "@/types/database";

export function AccountOverview() {
  const { state, workspace, t } = useApp();
  const completed = state.records.filter((r) => r.status !== "in_progress");
  const minutes = completed.reduce((sum, r) => sum + r.duration, 0);
  const last = workspace?.evaluations.find((e) => e.status === "completed");
  return (
    <>
      <PageHeading
        title={t(
          `Bons voos, ${state.profile.name.split(" ")[0] || "piloto"}.`,
          `Clear skies, ${state.profile.name.split(" ")[0] || "pilot"}.`,
        )}
        description={t(
          "Sua preparação, com dados da sua própria trajetória.",
          "Your preparation, with data from your own journey.",
        )}
      >
        <Button asChild>
          <Link href="/dashboard/examiner">
            <Play size={16} />
            {t("Iniciar prática guiada", "Start guided practice")}
          </Link>
        </Button>
      </PageHeading>
      <div className="page-stack">
        <section className="dashboard-hero">
          <img src="/images/flight-wing.jpg" alt="" />
          <div className="dashboard-hero-content">
            <p className="eyebrow">YOUR ENGLISH. YOUR FLIGHT. YOUR FUTURE.</p>
            <h2>
              {t(
                "Seu próximo capítulo começa com a prática.",
                "Your next chapter starts with practice.",
              )}
            </h2>
            <p>
              {t(
                "Registre respostas, organize seu plano e acompanhe atividades concluídas.",
                "Save responses, organize your plan and track completed activities.",
              )}
            </p>
            <Button asChild>
              <Link href="/dashboard/study-plan">
                <Target size={16} />
                {t("Organizar meu plano", "Organize my plan")}
              </Link>
            </Button>
          </div>
        </section>
        <div className="stats-grid">
          {[
            {
              label: t("Nível ICAO estimado", "Estimated ICAO level"),
              value: last?.overall_level ?? "—",
              detail: last
                ? t("Última avaliação registrada", "Last recorded evaluation")
                : t("Ainda não avaliado", "Not assessed yet"),
              icon: Award,
            },
            {
              label: t("Horas de prática", "Practice hours"),
              value: (minutes / 60).toLocaleString(state.locale === "pt" ? "pt-BR" : "en-US", {
                maximumFractionDigits: 2,
              }),
              detail: t("Tempo de sessões encerradas", "Time in finished sessions"),
              icon: Clock3,
            },
            {
              label: t("Sessões registradas", "Recorded sessions"),
              value: state.records.length,
              detail: t("Somente suas sessões", "Only your sessions"),
              icon: Plane,
            },
            {
              label: t("Atividades planejadas", "Planned activities"),
              value: state.addedActivities.length,
              detail: t("Seu plano pessoal", "Your personal plan"),
              icon: Target,
            },
          ].map(({ label, value, detail, icon: Icon }) => (
            <div className="panel stat-card" key={label}>
              <div>
                <span className="stat-label">{label}</span>
                <strong className="stat-value">{value}</strong>
                <span className="stat-detail">{detail}</span>
              </div>
              <span className="icon-tile">
                <Icon size={18} />
              </span>
            </div>
          ))}
        </div>
        <div className="dashboard-columns">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("Seu plano de estudos", "Your study plan")}</h2>
                <p>
                  {t(
                    `${state.profile.weeklyHours} horas semanais como objetivo.`,
                    `${state.profile.weeklyHours} hours per week as your goal.`,
                  )}
                </p>
              </div>
              <Link href="/dashboard/study-plan" className="text-link">
                {t("Abrir plano", "Open plan")}
              </Link>
            </div>
            {state.addedActivities.length ? (
              <div className="activity-list">
                {state.addedActivities.slice(0, 4).map((a) => (
                  <div className="activity-row" key={a.id}>
                    <span className="icon-tile">
                      <BookOpen size={18} />
                    </span>
                    <div className="activity-info">
                      <h3>{t(a.title)}</h3>
                      <p>{a.duration} min</p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={a.href}>{t("Praticar", "Practice")}</Link>
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Target size={27} />}
                title={t(
                  "Seu plano está aberto a novos destinos.",
                  "Your plan is open to new destinations.",
                )}
                description={t(
                  "Adicione sua primeira atividade. Nenhuma atividade ou progresso fictício foi atribuído à sua conta.",
                  "Add your first activity. No fictional activity or progress has been assigned to your account.",
                )}
              >
                <Button asChild variant="outline">
                  <Link href="/dashboard/study-plan">
                    {t("Criar minha rotina", "Create my routine")}
                  </Link>
                </Button>
              </EmptyState>
            )}
          </section>
          <section className="panel">
            <div className="panel-heading">
              <h2>{t("Seu desempenho", "Your performance")}</h2>
              <Award size={20} className="text-blue" />
            </div>
            {last ? (
              <>
                <p className="overall-level">
                  <strong>{last.overall_level}</strong>
                  <span>ICAO</span>
                </p>
                <Link href="/dashboard/performance" className="text-link">
                  {t("Consultar relatório", "View report")}
                </Link>
              </>
            ) : (
              <EmptyState
                icon={<Award size={27} />}
                title={t("A evolução começa aqui.", "Progress starts here.")}
                description={t(
                  "Você ainda não tem uma avaliação. A prática guiada salva suas respostas, mas não atribui notas ICAO. A avaliação por IA será integrada em uma próxima fase.",
                  "You do not have an assessment yet. Guided practice saves responses but does not assign ICAO scores. AI assessment will be integrated in a future phase.",
                )}
              />
            )}
          </section>
        </div>
      </div>
      <AssessmentNotice />
    </>
  );
}

export function AccountHistory() {
  const { state, t } = useApp();
  const [filter, setFilter] = useState("all");
  const records = state.records.filter((r) => filter === "all" || r.status === filter);
  function exportCsv() {
    downloadFile(
      "aerospeak-history.csv",
      "\uFEFF" +
        [
          ["session", "date", "mode", "minutes", "icao", "status"],
          ...records.map((r) => [
            r.id,
            r.date,
            r.mode,
            String(r.duration),
            String(r.level ?? ""),
            r.status,
          ]),
        ]
          .map((row) => row.map((v) => `"${v.replace(/"/g, '""')}"`).join(","))
          .join("\r\n"),
      "text/csv;charset=utf-8",
    );
  }
  return (
    <>
      <PageHeading
        eyebrow="FLIGHT LOG"
        title={t("Cada sessão, parte da sua história.", "Every session, part of your story.")}
        description={t(
          "Seu histórico pessoal, sem sessões de exemplo.",
          "Your personal history, without sample sessions.",
        )}
      >
        <Button variant="outline" onClick={exportCsv} disabled={!records.length}>
          <Download size={16} />
          {t("Exportar histórico", "Export history")}
        </Button>
      </PageHeading>
      <select
        className="select mb-6"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        aria-label={t("Filtrar sessões", "Filter sessions")}
      >
        <option value="all">{t("Todas as sessões", "All sessions")}</option>
        <option value="in_progress">{t("Em andamento", "In progress")}</option>
        <option value="completed">{t("Concluídas", "Completed")}</option>
        <option value="partial">{t("Parciais", "Partial")}</option>
      </select>
      <section className="panel">
        {!records.length ? (
          <EmptyState
            icon={<Plane size={28} />}
            title={t(
              "Seu diário de voo começa na próxima sessão.",
              "Your flight log starts with your next session.",
            )}
            description={t(
              "Inicie uma prática guiada para registrar perguntas, respostas e o tempo da sessão.",
              "Start guided practice to record questions, answers and session time.",
            )}
          >
            <Button asChild>
              <Link href="/dashboard/examiner">
                {t("Começar prática guiada", "Start guided practice")}
              </Link>
            </Button>
          </EmptyState>
        ) : (
          <div className="account-session-list">
            {records.map((r) => (
              <article className="account-session" key={r.id}>
                <div>
                  <h2>
                    {t(
                      simulations.find((s) => s.id === r.mode)?.title ?? {
                        pt: "Prática guiada",
                        en: "Guided practice",
                      },
                    )}
                  </h2>
                  <p>
                    {formatDate(r.date, state.locale, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    · {r.duration} min
                  </p>
                  <span className="muted text-sm">
                    {r.level ? `ICAO ${r.level}` : t("Sem avaliação ICAO", "No ICAO assessment")}
                  </span>
                </div>
                <div>
                  <Badge tone={r.status === "completed" ? "green" : "neutral"}>
                    {r.status === "completed"
                      ? t("Concluída", "Completed")
                      : r.status === "partial"
                        ? t("Parcial", "Partial")
                        : t("Em andamento", "In progress")}
                  </Badge>
                  <Button size="sm" variant="outline" asChild>
                    <Link
                      href={
                        r.status === "in_progress"
                          ? `/dashboard/examiner?session=${r.id}`
                          : `/dashboard/performance?session=${r.id}`
                      }
                    >
                      {r.status === "in_progress"
                        ? t("Retomar", "Resume")
                        : t("Ver registro", "View record")}
                    </Link>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export function AccountReport() {
  const { state, workspace, t } = useApp();
  const [selected, setSelected] = useState("");
  const [responses, setResponses] = useState<ResponseRow[]>([]);
  const [loadError, setLoadError] = useState(false);
  useEffect(
    () => setSelected(new URLSearchParams(window.location.search).get("session") ?? ""),
    [],
  );
  const record = state.records.find((r) => r.id === selected) ?? state.records[0];
  const evaluation = workspace?.evaluations.find(
    (e) => e.session_id === record?.id && e.status === "completed",
  );
  const scores = workspace?.scores.filter((s) => s.evaluation_id === evaluation?.id) ?? [];
  const items = competencies.map((c) => ({
    ...c,
    score: (scores.find((s) => s.competency === c.id)?.level ?? 1) as IcaoLevel,
  }));
  const complete =
    evaluation && scores.length === 6 && overallLevel(items) === evaluation.overall_level;
  useEffect(() => {
    setResponses([]);
    setLoadError(false);
    if (!record) return;
    let cancelled = false;
    apiRequest<{ sections: { response: ResponseRow | null }[] }>(`/api/sessions/${record.id}`)
      .then((data) => {
        if (!cancelled)
          setResponses(data.sections.flatMap((s) => (s.response ? [s.response] : [])));
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [record]);
  return (
    <>
      <PageHeading
        eyebrow="FLIGHT DEBRIEFING"
        title={t("Seu registro de aprendizagem.", "Your learning record.")}
        description={t(
          "Respostas e avaliações vinculadas somente à sua conta.",
          "Responses and assessments linked only to your account.",
        )}
      />
      {!record ? (
        <section className="panel">
          <EmptyState
            icon={<FileText size={28} />}
            title={t("Ainda não há um relatório.", "No report yet.")}
            description={t(
              "Seus registros aparecerão aqui após a primeira prática. Notas e análises de IA não são geradas nesta fase.",
              "Your records will appear here after your first practice. AI scores and analyses are not generated in this phase.",
            )}
          >
            <Button asChild>
              <Link href="/dashboard/examiner">
                {t("Começar prática guiada", "Start guided practice")}
              </Link>
            </Button>
          </EmptyState>
        </section>
      ) : (
        <div className="page-stack">
          <select
            className="select"
            value={record.id}
            onChange={(e) => setSelected(e.target.value)}
            aria-label={t("Selecionar sessão", "Select session")}
          >
            {state.records.map((r) => (
              <option value={r.id} key={r.id}>
                {formatDate(r.date, state.locale)} ·{" "}
                {t(
                  simulations.find((s) => s.id === r.mode)?.title ?? {
                    pt: "Prática",
                    en: "Practice",
                  },
                )}
              </option>
            ))}
          </select>
          {complete ? (
            <div className="report-summary">
              <section className="panel">
                <h2>{t("Nível ICAO estimado", "Estimated ICAO level")}</h2>
                <div className="overall-level">
                  <strong>{evaluation.overall_level}</strong>
                  <span>ICAO</span>
                </div>
                <p className="muted mt-5">
                  {t(
                    "Menor nota entre as seis competências.",
                    "Lowest score across the six competencies.",
                  )}
                </p>
                <p className="field-hint mt-4">
                  {evaluation.evaluator_model} · {evaluation.model_version} ·{" "}
                  {evaluation.rubric_version}
                </p>
              </section>
              <section className="panel">
                <CompetencyRadar items={items} />
              </section>
            </div>
          ) : (
            <section className="panel">
              <EmptyState
                icon={<Award size={25} />}
                title={t(
                  "Prática registrada. Ainda sem avaliação.",
                  "Practice recorded. Not assessed yet.",
                )}
                description={t(
                  "Este registro contém sua prática real. Nenhuma nota, transcrição ou análise de voz foi inventada. O serviço avaliador será conectado em uma próxima fase.",
                  "This record contains your real practice. No score, transcript or voice analysis has been invented. The assessment service will be connected in a future phase.",
                )}
              />
            </section>
          )}
          {complete && (
            <section className="panel">
              <h2>{t("Competências", "Competencies")}</h2>
              {items.map((item) => (
                <div className="competency-row" key={item.id}>
                  <h3>{item.name}</h3>
                  <Progress value={(item.score / 6) * 100} label={item.name} />
                  <b>{item.score}/6</b>
                  <p>
                    {scores.find((s) => s.competency === item.id)?.observations ||
                      t("Sem observações registradas.", "No observations recorded.")}
                  </p>
                </div>
              ))}
            </section>
          )}
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("Suas respostas escritas", "Your written responses")}</h2>
                <p>
                  {t(
                    "Texto enviado por você durante a prática guiada. Não é uma transcrição de áudio.",
                    "Text you submitted during guided practice. This is not an audio transcript.",
                  )}
                </p>
              </div>
            </div>
            {loadError ? (
              <p role="alert" className="field-error">
                {t(
                  "Não foi possível carregar as respostas. Recarregue a página.",
                  "Unable to load responses. Reload the page.",
                )}
              </p>
            ) : responses.length ? (
              responses.map((response) => (
                <div className="transcript-item" key={response.id}>
                  <p lang="en">
                    <b>{t("Pergunta", "Question")}:</b> {response.prompt}
                  </p>
                  <p className="sample-answer" lang="en">
                    {response.response_text}
                  </p>
                </div>
              ))
            ) : (
              <p className="muted">
                {t(
                  "Nenhuma resposta escrita registrada nesta sessão.",
                  "No written response recorded in this session.",
                )}
              </p>
            )}
          </section>
        </div>
      )}
      <AssessmentNotice />
    </>
  );
}

export function AccountSubscription() {
  const { workspace, t } = useApp();
  const subscription = workspace?.subscription;
  return (
    <>
      <PageHeading
        eyebrow="YOUR BOARDING PASS"
        title={t("Sua assinatura.", "Your subscription.")}
        description={t(
          "Informações persistidas da sua conta.",
          "Persisted information from your account.",
        )}
      />
      <section className="panel">
        <EmptyState
          icon={<CreditCard size={28} />}
          title={
            subscription
              ? t(`Plano ${subscription.plan_id}`, `${subscription.plan_id} plan`)
              : t("Nenhuma assinatura ativa.", "No active subscription.")
          }
          description={
            subscription
              ? t(
                  `Status registrado: ${subscription.status}. Nenhuma cobrança é processada por esta versão.`,
                  `Recorded status: ${subscription.status}. No charges are processed by this version.`,
                )
              : t(
                  "Pagamentos ainda não estão conectados. Você pode usar a prática guiada e organizar seus estudos sem selecionar um plano fictício.",
                  "Payments are not connected yet. You can use guided practice and organize your studies without selecting a fictional plan.",
                )
          }
        >
          <Button asChild variant="outline">
            <Link href="/demo/dashboard/subscription">
              {t("Conhecer planos demonstrativos", "Explore demonstration plans")}
            </Link>
          </Button>
        </EmptyState>
      </section>
    </>
  );
}
