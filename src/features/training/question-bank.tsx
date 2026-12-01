"use client";
import Link from "@/components/shared/app-link";
import { useState } from "react";
import { Bookmark, BookOpen, Lightbulb, Play, Search } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, PageHeading } from "@/components/ui/primitives";
import { toast } from "sonner";
import { questions as demoQuestions } from "@/mocks/data";

export function QuestionBank() {
  const { state, mode, workspace, saveQuestion, t } = useApp();
  const questions = mode === "demo" ? demoQuestions : (workspace?.questions ?? []);
  const [query, setQuery] = useState("");
  const [part, setPart] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [savedOnly, setSavedOnly] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const items = questions.filter(
    (item) =>
      (part === "all" || item.part === Number(part)) &&
      (difficulty === "all" || item.difficulty === difficulty) &&
      (!savedOnly || state.savedQuestions.includes(item.id)) &&
      `${item.prompt} ${t(item.topic)}`.toLowerCase().includes(query.toLowerCase()),
  );
  async function toggleSaved(id: string) {
    try {
      await saveQuestion(id);
    } catch {
      toast.error(t("Não foi possível salvar a questão.", "Unable to save the question."));
    }
  }
  function resetFilters() {
    setQuery("");
    setPart("all");
    setDifficulty("all");
    setSavedOnly(false);
  }
  return (
    <>
      <PageHeading
        eyebrow="QUESTION BANK"
        title={t("Boas respostas começam com prática.", "Good answers start with practice.")}
        description={t(
          "Explore perguntas, organize suas ideias e salve o que quer revisar.",
          "Explore questions, organize your thoughts and save what you want to review.",
        )}
      >
        <Badge tone="neutral">
          <BookOpen size={14} />
          {questions.length} {t("exemplos de prática", "practice examples")}
        </Badge>
      </PageHeading>
      <div className="question-toolbar">
        <div className="search-input-wrap">
          <Search size={18} />
          <input
            className="input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("Buscar assunto ou pergunta…", "Search topic or question…")}
            aria-label={t("Buscar questão", "Search questions")}
          />
        </div>
        <select
          className="select"
          value={part}
          onChange={(event) => setPart(event.target.value)}
          aria-label={t("Filtrar por etapa", "Filter by part")}
        >
          <option value="all">{t("Todas as etapas", "All parts")}</option>
          {[1, 2, 3, 4].map((value) => (
            <option key={value} value={value}>
              Part {value}
            </option>
          ))}
        </select>
        <select
          className="select"
          value={difficulty}
          onChange={(event) => setDifficulty(event.target.value)}
          aria-label={t("Filtrar por dificuldade", "Filter by difficulty")}
        >
          <option value="all">{t("Todos os níveis", "All levels")}</option>
          <option value="intermediate">{t("Intermediário", "Intermediate")}</option>
          <option value="advanced">{t("Avançado", "Advanced")}</option>
        </select>
        <Button variant="outline" aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}>
          <Bookmark size={16} fill={savedOnly ? "currentColor" : "none"} />
          {t("Salvas", "Saved")} <span>{state.savedQuestions.length}</span>
        </Button>
      </div>
      <p className="results-count" aria-live="polite">
        {items.length}{" "}
        {t(
          items.length === 1 ? "questão encontrada" : "questões encontradas",
          items.length === 1 ? "question found" : "questions found",
        )}
      </p>
      <div className="question-list">
        {items.map((item) => (
          <article key={item.id} className="panel question-card">
            <div className="question-card-top">
              <div className="question-tags">
                <Badge>Part {item.part}</Badge>
                <Badge tone="neutral">{t(item.topic)}</Badge>
                <Badge tone={item.difficulty === "advanced" ? "amber" : "neutral"}>
                  {item.difficulty === "advanced"
                    ? t("Avançado", "Advanced")
                    : t("Intermediário", "Intermediate")}
                </Badge>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={
                  state.savedQuestions.includes(item.id)
                    ? t("Remover dos favoritos", "Remove from saved")
                    : t("Salvar questão", "Save question")
                }
                aria-pressed={state.savedQuestions.includes(item.id)}
                onClick={() => toggleSaved(item.id)}
              >
                <Bookmark
                  size={18}
                  fill={state.savedQuestions.includes(item.id) ? "currentColor" : "none"}
                />
              </Button>
            </div>
            <h2 lang="en">{item.prompt}</h2>
            <div className="question-card-actions">
              <Button
                variant="ghost"
                size="sm"
                aria-expanded={openId === item.id}
                aria-controls={`answer-${item.id}`}
                onClick={() => setOpenId(openId === item.id ? null : item.id)}
              >
                {openId === item.id
                  ? t("Ocultar exemplo", "Hide example")
                  : t("Ver exemplo de resposta", "View sample answer")}
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/dashboard/examiner?mode=part-${item.part}`}>
                  <Play size={13} />
                  {t("Praticar esta etapa", "Practice this part")}
                </Link>
              </Button>
            </div>
            {openId === item.id && (
              <div className="question-answer" id={`answer-${item.id}`}>
                <strong>
                  {t(
                    "EXEMPLO ILUSTRATIVO · NÃO É UMA RESPOSTA OFICIAL",
                    "ILLUSTRATIVE EXAMPLE · NOT AN OFFICIAL ANSWER",
                  )}
                </strong>
                <p lang="en">{item.answer}</p>
                <p className="question-tip">
                  <Lightbulb size={17} />
                  {t(item.tip)}
                </p>
              </div>
            )}
          </article>
        ))}
      </div>
      {!items.length && (
        <div className="panel">
          <EmptyState
            icon={<Search size={25} />}
            title={
              savedOnly
                ? t("Seu próximo favorito está por aqui.", "Your next saved question is waiting.")
                : t("Nenhuma questão encontrada.", "No questions found.")
            }
            description={
              savedOnly
                ? t(
                    "Salve questões usando o ícone de marcador para revisar depois.",
                    "Use the bookmark icon to save questions for later review.",
                  )
                : t(
                    "Ajuste a busca ou os filtros para encontrar outro tema.",
                    "Adjust your search or filters to find another topic.",
                  )
            }
          >
            <Button variant="outline" onClick={resetFilters}>
              {t("Ver todas as questões", "View all questions")}
            </Button>
          </EmptyState>
        </div>
      )}
    </>
  );
}
