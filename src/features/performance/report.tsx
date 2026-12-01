"use client";
import { AccountReport } from "@/features/account/workspace-views";

import Link from "@/components/shared/app-link";
import { useEffect, useState } from "react";
import {
  Award,
  CheckCheck,
  Download,
  Headphones,
  Info,
  Lightbulb,
  Mic,
  Play,
  Target,
  TrendingUp,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Badge, PageHeading, Progress } from "@/components/ui/primitives";
import { AssessmentNotice } from "@/components/shared/demo-notice";
import { CompetencyRadar, EvolutionChart } from "@/components/charts/training-charts";
import { competencies, interviewPrompts, seedRecords, simulations } from "@/mocks/data";
import { overallLevel } from "@/lib/training";
import { downloadFile, formatDate } from "@/lib/utils";
import type { IcaoLevel } from "@/types";

function DemoPerformanceReport() {
  const { state, t } = useApp();
  const records = [...state.records, ...seedRecords];
  const [recordId, setRecordId] = useState("");
  const [range, setRange] = useState<"all" | "month">("all");
  const [tab, setTab] = useState<"analysis" | "transcript">("analysis");
  useEffect(() => {
    setRecordId(new URLSearchParams(window.location.search).get("session") ?? "");
  }, []);
  const record = records.find((item) => item.id === recordId) ?? records[0];
  const scores = competencies.map((item) => ({
    ...item,
    score: Math.min(6, Math.max(1, item.score + (record.level ?? 4) - 4)) as IcaoLevel,
  }));
  const level = overallLevel(scores);
  const mode = simulations.find((item) => item.id === record.mode) ?? simulations[0];
  const transcript = record.mode.startsWith("part-")
    ? interviewPrompts.filter((item) => item.part === Number(record.mode.slice(-1)))
    : interviewPrompts;
  function exportReport() {
    const content = [
      `AEROSPEAK AI — ${t("RELATÓRIO DEMONSTRATIVO", "SAMPLE REPORT")}`,
      `${t("Perfil", "Profile")}: ${state.profile.name}`,
      `${t("Sessão", "Session")}: ${record.id}`,
      `${t("Data", "Date")}: ${formatDate(record.date, state.locale)}`,
      `${t("Modalidade", "Mode")}: ${t(mode.title)}`,
      `ICAO ${level} — ${t("menor nota entre as competências", "lowest competency score")}`,
      "",
      ...scores.map((item) => `${item.name}: ${item.score}/6 — ${t(item.feedback)}`),
      "",
      t("Amostras de respostas e transcrição", "Sample responses and transcript"),
      ...transcript.map(
        (item) =>
          `\n${item.title}\nSarah: ${item.prompt}\n${t("Resposta ilustrativa", "Illustrative answer")}: ${item.sample}`,
      ),
      "",
      t(
        "Dados fictícios para treinamento. Não houve avaliação de áudio, IA ou certificação oficial ANAC/ICAO.",
        "Fictional training data. No audio assessment, AI or official ANAC/ICAO certification was involved.",
      ),
    ].join("\n");
    downloadFile(`aerospeak-demo-${record.id}.txt`, content);
  }
  return (
    <>
      <PageHeading
        eyebrow="FLIGHT DEBRIEFING"
        title={t("Clareza para o seu próximo nível.", "Clarity for your next level.")}
        description={t(
          "Explore o relatório demonstrativo e descubra onde concentrar sua prática.",
          "Explore the sample report and discover where to focus your practice.",
        )}
      >
        <Button variant="outline" onClick={exportReport}>
          <Download size={16} />
          {t("Exportar relatório", "Export report")}
        </Button>
      </PageHeading>
      <div className="page-stack">
        <div className="report-session-selector">
          <span className="muted">{t("Sessão demonstrativa", "Demonstration session")}</span>
          <select
            className="select"
            value={record.id}
            aria-label={t("Selecionar relatório da sessão", "Select session report")}
            onChange={(event) => setRecordId(event.target.value)}
          >
            {records.map((item) => (
              <option key={item.id} value={item.id}>
                {formatDate(item.date, state.locale, { day: "2-digit", month: "short" })} ·{" "}
                {t(simulations.find((mode) => mode.id === item.mode)?.title ?? mode.title)} · ICAO{" "}
                {item.level}
              </option>
            ))}
          </select>
        </div>
        <div className="report-summary">
          <section className="panel level-summary">
            <div className="panel-heading">
              <div>
                <h2>{t("Sua altitude atual", "Your current altitude")}</h2>
                <p>
                  {t(mode.title)} · {formatDate(record.date, state.locale)}
                </p>
              </div>
              <span className="icon-tile">
                <Award size={20} />
              </span>
            </div>
            <Badge className="self-start">
              {t("Resultado ilustrativo", "Illustrative result")}
            </Badge>
            <div className="overall-level">
              <strong>{level}</strong>
              <div>
                <span>ICAO Level</span>
                <small>
                  {level === 3
                    ? "Pre-operational"
                    : level === 4
                      ? "Operational"
                      : level === 5
                        ? "Extended"
                        : "Expert"}
                </small>
              </div>
            </div>
            <p>
              {t(
                `Seu objetivo é o nível ICAO ${state.profile.target}. Use este exemplo para entender como cada habilidade contribui para a sua comunicação.`,
                `Your goal is ICAO level ${state.profile.target}. Use this example to understand how each skill contributes to your communication.`,
              )}
            </p>
            <div className="score-rule">
              <Info size={17} />
              <span>
                {t(
                  "O nível geral corresponde à menor nota entre as seis competências, e não à média das notas.",
                  "The overall level equals the lowest of the six competency scores, rather than their average.",
                )}
              </span>
            </div>
          </section>
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("O mapa das suas competências", "Your competency map")}</h2>
                <p>{t("Escala ilustrativa de 1 a 6", "Illustrative scale from 1 to 6")}</p>
              </div>
              <Badge tone="neutral">ICAO FRAMEWORK</Badge>
            </div>
            <CompetencyRadar items={scores} />
            <div className="chart-legend justify-center">
              <span>
                <i className="legend-line" />
                {t("Perfil demonstrativo", "Demonstration profile")}
              </span>
            </div>
          </section>
        </div>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>{t("Cada habilidade em detalhe", "Every skill in detail")}</h2>
              <p>
                {t(
                  "Feedbacks pré-definidos para apresentar a experiência de avaliação.",
                  "Preset feedback to demonstrate the assessment experience.",
                )}
              </p>
            </div>
            <Badge>DEMO</Badge>
          </div>
          <div className="competency-table">
            {scores.map((item) => (
              <div className="competency-row" key={item.id}>
                <h3>
                  {item.name}
                  <small>{t(item.label)}</small>
                </h3>
                <Progress value={(item.score / 6) * 100} label={`${item.name}: ${item.score}/6`} />
                <span className="competency-score">
                  {item.score}
                  <small className="muted font-normal">/6</small>
                </span>
                <p>{t(item.feedback)}</p>
              </div>
            ))}
          </div>
        </section>
        <div className="feedback-grid">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("O que sustenta sua comunicação", "What supports your communication")}</h2>
                <p>{t("Pontos fortes do perfil de exemplo", "Strengths of the sample profile")}</p>
              </div>
              <CheckCheck size={20} className="text-green-600" />
            </div>
            <div className="feedback-item">
              <CheckCheck size={18} />
              <div>
                <h3>{t("Vocabulário em contexto", "Vocabulary in context")}</h3>
                <p>
                  {t(
                    "Repertório adequado para descrever situações e parafrasear ideias.",
                    "Appropriate vocabulary for describing situations and paraphrasing ideas.",
                  )}
                </p>
              </div>
            </div>
            <div className="feedback-item">
              <CheckCheck size={18} />
              <div>
                <h3>{t("Compreensão da mensagem", "Understanding the message")}</h3>
                <p>
                  {t(
                    "Identificação das informações principais e dos detalhes relevantes.",
                    "Identification of key information and relevant details.",
                  )}
                </p>
              </div>
            </div>
          </section>
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("Seu espaço para evoluir", "Your room to grow")}</h2>
                <p>
                  {t("Oportunidades do perfil de exemplo", "Opportunities in the sample profile")}
                </p>
              </div>
              <Target size={20} className="text-amber-600" />
            </div>
            <div className="feedback-item improve">
              <TrendingUp size={18} />
              <div>
                <h3>{t("Fluência em imprevistos", "Fluency in unexpected situations")}</h3>
                <p>
                  {t(
                    "Planeje a ideia central antes de falar e reduza pausas prolongadas.",
                    "Plan your main idea before speaking and reduce long pauses.",
                  )}
                </p>
              </div>
            </div>
            <div className="feedback-item improve">
              <TrendingUp size={18} />
              <div>
                <h3>{t("Consistência de estruturas", "Structural consistency")}</h3>
                <p>
                  {t(
                    "Revise tempos verbais ao narrar acontecimentos passados.",
                    "Review verb tenses when describing past events.",
                  )}
                </p>
              </div>
            </div>
          </section>
        </div>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>{t("Sua trajetória de treinamento", "Your training journey")}</h2>
              <p>
                {t(
                  "Evolução ilustrativa de outubro a novembro de 2026",
                  "Illustrative progress from October to November 2026",
                )}
              </p>
            </div>
            <div className="tab-bar">
              <button aria-pressed={range === "all"} onClick={() => setRange("all")}>
                {t("7 semanas", "7 weeks")}
              </button>
              <button aria-pressed={range === "month"} onClick={() => setRange("month")}>
                {t("4 semanas", "4 weeks")}
              </button>
            </div>
          </div>
          <EvolutionChart range={range} />
        </section>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>{t("Do exemplo à prática", "From example to practice")}</h2>
              <p>
                {t(
                  "Conteúdo fictício. Não é uma transcrição ou análise da sua voz.",
                  "Fictional content. Not a transcript or analysis of your voice.",
                )}
              </p>
            </div>
          </div>
          <div className="tab-bar mb-6">
            <button aria-pressed={tab === "analysis"} onClick={() => setTab("analysis")}>
              {t("Análise de respostas", "Response analysis")}
            </button>
            <button aria-pressed={tab === "transcript"} onClick={() => setTab("transcript")}>
              {t("Transcrição ilustrativa", "Sample transcript")}
            </button>
          </div>
          {tab === "analysis" ? (
            <div className="response-analysis">
              <div>
                <Badge>Structure</Badge>
                <h3>
                  {t("Relate o passado com consistência.", "Describe the past consistently.")}
                </h3>
                <p className="analysis-before" lang="en">
                  “We was experiencing turbulence during the approach.”
                </p>
                <p className="analysis-after" lang="en">
                  <CheckCheck size={17} />
                  “We were experiencing turbulence during the approach.”
                </p>
                <p className="muted">
                  {t(
                    "O sujeito we pede were no passado. Reserve alguns minutos para narrar situações usando passado simples e contínuo.",
                    "The subject we takes were in the past. Spend a few minutes describing situations using the past simple and continuous.",
                  )}
                </p>
              </div>
              <div>
                <Badge>Fluency</Badge>
                <h3>{t("Dê uma estrutura à sua resposta.", "Give your response a structure.")}</h3>
                <p className="analysis-after" lang="en">
                  “First, I would clarify the situation. Then, I would communicate our intentions.
                  Finally, I would confirm the instruction.”
                </p>
                <p className="muted">
                  {t(
                    "Conectores ajudam a organizar seu raciocínio e tornam sua mensagem mais fácil de acompanhar.",
                    "Connectors help organize your thoughts and make your message easier to follow.",
                  )}
                </p>
              </div>
            </div>
          ) : (
            <div>
              {transcript.map((item, i) => (
                <div className="transcript-item" key={item.part}>
                  <div className="transcript-speaker">
                    <Badge>
                      Part {item.part} · {item.title}
                    </Badge>
                    <span>{String(i * 2).padStart(2, "0")}:32</span>
                  </div>
                  <p lang="en">
                    <b>Sarah:</b> {item.prompt}
                  </p>
                  <p className="sample-answer" lang="en">
                    <b>{t("Candidato ilustrativo", "Sample candidate")}:</b> {item.sample}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
        <section>
          <div className="panel-heading">
            <div>
              <h2>{t("O próximo passo na sua rota", "The next step on your route")}</h2>
              <p>
                {t(
                  "Recomendações demonstrativas para continuar praticando.",
                  "Sample recommendations to keep practicing.",
                )}
              </p>
            </div>
            <Lightbulb size={20} className="text-blue" />
          </div>
          <div className="recommended-grid">
            {[
              {
                title: t("Pronúncia e ritmo", "Pronunciation and rhythm"),
                desc: t("Trabalhe sons e tonicidade.", "Practice sounds and word stress."),
                icon: Mic,
                href: "/dashboard/examiner?mode=pronunciation",
                time: 10,
              },
              {
                title: "Unexpected Situations",
                desc: t("Organize respostas com clareza.", "Organize responses clearly."),
                icon: Target,
                href: "/dashboard/examiner?mode=part-3",
                time: 8,
              },
              {
                title: "Listening ATC",
                desc: t("Ouça e confirme instruções.", "Listen and confirm instructions."),
                icon: Headphones,
                href: "/dashboard/listening",
                time: 12,
              },
            ].map(({ title, desc, icon: Icon, href, time }) => (
              <div className="panel recommended-card" key={title}>
                <span className="icon-tile">
                  <Icon size={20} />
                </span>
                <h3>{title}</h3>
                <p>{desc}</p>
                <div>
                  <span>{time} min</span>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={href}>
                      <Play size={13} />
                      {t("Praticar", "Practice")}
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <AssessmentNotice />
    </>
  );
}

export function PerformanceReport() {
  const { mode } = useApp();
  return mode === "account" ? <AccountReport /> : <DemoPerformanceReport />;
}
