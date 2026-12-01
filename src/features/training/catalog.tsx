"use client";
import Link from "@/components/shared/app-link";
import { useState } from "react";
import {
  AlertTriangle,
  AudioLines,
  Clock3,
  Headphones,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  Plane,
  Play,
  Radio,
  Search,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, PageHeading } from "@/components/ui/primitives";
import { AssessmentNotice } from "@/components/shared/demo-notice";
import { simulations } from "@/mocks/data";
import type { Simulation } from "@/types";

export function SimulationIcon({ name }: { name: Simulation["icon"] }) {
  const icons = {
    plane: Plane,
    radio: Radio,
    alert: AlertTriangle,
    image: ImageIcon,
    message: MessageSquare,
    mic: Mic,
    headphones: Headphones,
  };
  const Icon = icons[name];
  return <Icon size={22} />;
}
export function Catalog({ training = false }: { training?: boolean }) {
  const { t, mode } = useApp();
  const [filter, setFilter] = useState<"all" | "exam" | "practice">(training ? "exam" : "all");
  const [query, setQuery] = useState("");
  const items = simulations.filter(
    (item) =>
      item.id !== "complete" &&
      (filter === "all" || item.category === filter) &&
      `${item.title.pt} ${item.title.en} ${item.subtitle}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const difficulty = {
    guided: t("Guiado", "Guided"),
    intermediate: t("Intermediário", "Intermediate"),
    advanced: t("Avançado", "Advanced"),
  };
  return (
    <>
      <PageHeading
        eyebrow={training ? "FOCUSED PRACTICE" : "FLIGHT SIMULATOR"}
        title={
          training
            ? t("Uma habilidade de cada vez.", "One skill at a time.")
            : t("Qual é a sua missão de hoje?", "What's your mission today?")
        }
        description={t(
          "Escolha seu treinamento e mantenha a sua evolução na rota.",
          "Choose your training and keep your progress on course.",
        )}
      />
      {!training && (
        <section className="panel featured-simulation">
          <div>
            <p className="eyebrow">FULL FLIGHT EXPERIENCE</p>
            <h2>{t("Simulado completo SDEA", "Full SDEA simulation")}</h2>
            <p>
              {mode === "account"
                ? t(
                    "Pratique as quatro partes com perguntas autorais e registre respostas escritas. A avaliação por IA será integrada em uma próxima fase.",
                    "Practice all four parts with original questions and save written responses. AI assessment will be integrated in a future phase.",
                  )
                : t(
                    "Percorra as quatro etapas em uma sala de entrevista imersiva e conheça o relatório demonstrativo das seis competências.",
                    "Move through all four parts in an immersive interview room and explore the sample six-competency report.",
                  )}
            </p>
            <div className="inline-meta">
              <span>
                <Clock3 size={14} />
                {mode === "account" ? t("No seu ritmo", "At your pace") : "35 min"}
              </span>
              <span>
                <AudioLines size={14} />
                {t("4 etapas", "4 parts")}
              </span>
              <span>{t("Avançado", "Advanced")}</span>
            </div>
          </div>
          <Button asChild size="lg">
            <Link href="/dashboard/examiner?mode=complete">
              <Play size={16} />
              {mode === "account"
                ? t("Iniciar prática guiada", "Start guided practice")
                : t("Iniciar simulado", "Start simulation")}
            </Link>
          </Button>
        </section>
      )}
      <div className="catalog-toolbar">
        <div className="tab-bar" aria-label={t("Categoria do treinamento", "Training category")}>
          {(["all", "exam", "practice"] as const).map((item) => (
            <button key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>
              {item === "all"
                ? t("Todos os treinos", "All training")
                : item === "exam"
                  ? t("Etapas do SDEA", "SDEA parts")
                  : t("Prática direcionada", "Focused practice")}
            </button>
          ))}
        </div>
        <div className="search-input-wrap">
          <Search size={17} />
          <input
            className="input"
            aria-label={t("Buscar treinamento", "Search training")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("Buscar treinamento…", "Search training…")}
          />
        </div>
      </div>
      <div className="catalog-grid">
        {items.map((item) => (
          <article className="panel simulation-card" key={item.id}>
            <div className="simulation-card-header">
              <span className="icon-tile">
                <SimulationIcon name={item.icon} />
              </span>
              <Badge
                tone={
                  item.difficulty === "guided"
                    ? "green"
                    : item.difficulty === "advanced"
                      ? "amber"
                      : "neutral"
                }
              >
                {difficulty[item.difficulty]}
              </Badge>
            </div>
            <p className="eyebrow">{item.subtitle}</p>
            <h2>{t(item.title)}</h2>
            <p>{t(item.description)}</p>
            <div className="inline-meta">
              <span>
                <Clock3 size={14} />
                {mode === "account" ? t("No seu ritmo", "At your pace") : `${item.duration} min`}
              </span>
              <span>
                {mode === "account"
                  ? t("Prática sem avaliação automática", "Practice without automatic assessment")
                  : t("Sessão demonstrativa", "Demonstration session")}
              </span>
            </div>
            <Button variant="outline" asChild>
              <Link
                href={
                  ["atc", "listening"].includes(item.id)
                    ? "/dashboard/listening"
                    : `/dashboard/examiner?mode=${item.id}`
                }
              >
                <Play size={14} />
                {t("Iniciar treinamento", "Start practice")}
              </Link>
            </Button>
          </article>
        ))}
      </div>
      {!items.length && (
        <EmptyState
          icon={<Search size={25} />}
          title={t("Nenhum treino nesta busca.", "No training matches your search.")}
          description={t(
            "Experimente outro termo ou selecione todas as categorias.",
            "Try a different term or select all categories.",
          )}
        >
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
          >
            {t("Limpar filtros", "Clear filters")}
          </Button>
        </EmptyState>
      )}
      <AssessmentNotice />
    </>
  );
}
