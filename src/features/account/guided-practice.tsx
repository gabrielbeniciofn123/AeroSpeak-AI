"use client";
import { useEffect, useState } from "react";
import Link from "@/components/shared/app-link";
import { BookOpen, Check, Clock3, Play, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Badge, Field, PageHeading, Progress, Spinner } from "@/components/ui/primitives";
import { AudioSetup } from "@/components/shared/audio-setup";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { apiRequest } from "@/services/client-api";
import { formatTime } from "@/lib/utils";
import { simulations } from "@/mocks/data";
import type { SimulationId } from "@/types";
import type { SessionRow, SectionRow, QuestionRow, ResponseRow } from "@/types/database";

type PracticeData = {
  session: SessionRow;
  sections: (SectionRow & { question: QuestionRow | null; response: ResponseRow | null })[];
};
export function GuidedPractice() {
  const { t, refresh } = useApp();
  const [mode, setMode] = useState<SimulationId>("complete");
  const [data, setData] = useState<PracticeData | null>(null);
  const [step, setStep] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [endOpen, setEndOpen] = useState(false);
  const [finished, setFinished] = useState(false);
  async function load(id: string) {
    const result = await apiRequest<PracticeData>(`/api/sessions/${id}`);
    setData(result);
    setStep(
      Math.min(
        result.sections.findIndex((s) => !s.response) === -1
          ? result.sections.length - 1
          : result.sections.findIndex((s) => !s.response),
        result.sections.length - 1,
      ),
    );
    setFinished(result.session.status !== "in_progress");
  }
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const value = params.get("mode");
    if (simulations.some((s) => s.id === value)) setMode(value as SimulationId);
    const id = params.get("session");
    if (id) {
      setBusy(true);
      load(id)
        .catch(() => setError("load"))
        .finally(() => setBusy(false));
    }
  }, []);
  useEffect(() => {
    if (!data || finished) return;
    const tick = () =>
      setElapsed(
        Math.max(0, Math.round((Date.now() - Date.parse(data.session.started_at)) / 1000)),
      );
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [data, finished]);
  const current = data?.sections[step];
  async function start() {
    setBusy(true);
    setError("");
    try {
      const { id } = await apiRequest<{ id: string }>("/api/sessions", "POST", { mode });
      await load(id);
      window.history.replaceState(null, "", `?session=${id}`);
      await refresh();
    } catch {
      setError("save");
    } finally {
      setBusy(false);
    }
  }
  async function answer() {
    if (!data || !current?.question) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest(`/api/sessions/${data.session.id}`, "POST", {
        sectionId: current.id,
        questionId: current.question.id,
        text,
      });
      setText("");
      if (step + 1 < data.sections.length) setStep(step + 1);
      else {
        await apiRequest(`/api/sessions/${data.session.id}`, "PATCH", { status: "completed" });
        setFinished(true);
        await refresh();
      }
    } catch {
      setError("save");
    } finally {
      setBusy(false);
    }
  }
  async function end() {
    if (!data) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest(`/api/sessions/${data.session.id}`, "PATCH", { status: "partial" });
      setEndOpen(false);
      setFinished(true);
      await refresh();
    } catch {
      setError("save");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="GUIDED PRACTICE"
        title={t("Sua prática. Seu registro.", "Your practice. Your record.")}
        description={t(
          "Perguntas autorais e respostas escritas, salvas na sua conta. Sem IA ou gravação nesta fase.",
          "Original questions and written responses, saved to your account. No AI or recording in this phase.",
        )}
      >
        <Badge tone="neutral">
          <ShieldCheck size={14} />
          {t("Sem gravação", "No recording")}
        </Badge>
      </PageHeading>
      {error && (
        <p role="alert" className="storage-warning">
          {t(
            "Não foi possível concluir a operação. Suas respostas já salvas continuam na sua conta. Tente novamente.",
            "The operation could not be completed. Previously saved responses remain in your account. Try again.",
          )}
        </p>
      )}
      {finished && data ? (
        <section className="panel interview-completed">
          <span className="completion-icon">
            <Check size={35} />
          </span>
          <h1>{t("Prática registrada.", "Practice recorded.")}</h1>
          <p>
            {t(
              "Seu tempo e suas respostas escritas estão no histórico. Nenhuma nota ICAO foi atribuída.",
              "Your time and written responses are in history. No ICAO score was assigned.",
            )}
          </p>
          <Button asChild>
            <Link href={`/dashboard/performance?session=${data.session.id}`}>
              {t("Ver meu registro", "View my record")}
            </Link>
          </Button>
        </section>
      ) : !data ? (
        <div className="preparation-grid">
          <section className="panel preparation-main">
            <span className="icon-tile">
              <BookOpen size={24} />
            </span>
            <h2 className="mt-6">{t("Uma pergunta de cada vez.", "One question at a time.")}</h2>
            <p className="muted mt-4 mb-6">
              {t(
                "A examinadora com inteligência artificial será conectada em uma próxima fase. Enquanto isso, pratique com perguntas autorais e registre suas respostas em inglês.",
                "The AI examiner will be connected in a future phase. Meanwhile, practice with original questions and save your responses in English.",
              )}
            </p>
            <Field label={t("Modalidade", "Mode")} htmlFor="guided-mode">
              <select
                id="guided-mode"
                className="select"
                value={mode}
                onChange={(e) => setMode(e.target.value as SimulationId)}
              >
                {simulations.map((s) => (
                  <option value={s.id} key={s.id}>
                    {t(s.title)}
                  </option>
                ))}
              </select>
            </Field>
            <Button className="mt-6" onClick={() => void start()} disabled={busy}>
              {busy ? <Spinner /> : <Play size={16} />}{" "}
              {t("Iniciar prática guiada", "Start guided practice")}
            </Button>
            <div className="score-rule mt-6">
              {t(
                "Somente texto enviado por você será salvo. Microfone e câmera não são gravados nem enviados.",
                "Only text you submit will be saved. Microphone and camera are not recorded or uploaded.",
              )}
            </div>
            <Link href="/demo/dashboard/examiner" className="text-link inline-block mt-5">
              {t(
                "Conhecer a sala demonstrativa separada",
                "Explore the separate demonstration room",
              )}
            </Link>
          </section>
          <section className="panel">
            <h2 className="mb-6">{t("Preparar meu áudio", "Prepare my audio")}</h2>
            <AudioSetup />
          </section>
        </div>
      ) : (
        <section className="panel guided-session">
          <div className="panel-heading">
            <Badge>
              {t(
                `Etapa ${step + 1} de ${data.sections.length}`,
                `Part ${step + 1} of ${data.sections.length}`,
              )}
            </Badge>
            <span className="inline-meta">
              <Clock3 size={15} />
              {formatTime(elapsed)}
            </span>
          </div>
          <Progress
            value={(step / data.sections.length) * 100}
            label={t("Progresso da prática", "Practice progress")}
          />
          <h2 className="mt-8 mb-6" lang="en">
            {current?.question?.prompt ??
              t(
                "Nenhuma pergunta disponível para esta etapa.",
                "No question is available for this part.",
              )}
          </h2>
          <Field
            label={t("Sua resposta em inglês", "Your response in English")}
            htmlFor="guided-answer"
            hint={t(
              "Sua resposta será armazenada; ela não será avaliada por IA nesta fase.",
              "Your response will be stored; it will not be assessed by AI in this phase.",
            )}
          >
            <textarea
              id="guided-answer"
              className="textarea"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={12000}
              rows={7}
            />
          </Field>
          <div className="dialog-actions">
            <Button variant="outline" onClick={() => setEndOpen(true)} disabled={busy}>
              {t("Encerrar sessão", "End session")}
            </Button>
            <Button
              disabled={busy || !text.trim() || !current?.question}
              onClick={() => void answer()}
            >
              {busy && <Spinner />}
              {step + 1 === data.sections.length
                ? t("Salvar e concluir", "Save and finish")
                : t("Salvar e continuar", "Save and continue")}
            </Button>
          </div>
        </section>
      )}
      <Dialog open={endOpen} onOpenChange={setEndOpen}>
        <DialogContent
          title={t("Encerrar a prática?", "End practice?")}
          description={t(
            "Respostas já enviadas serão preservadas. O texto que ainda não foi enviado não será salvo.",
            "Already submitted responses will be preserved. Text that has not been submitted will not be saved.",
          )}
        >
          <div className="dialog-actions">
            <Button variant="outline" onClick={() => setEndOpen(false)}>
              {t("Continuar", "Continue")}
            </Button>
            <Button variant="destructive" disabled={busy} onClick={() => void end()}>
              {t("Encerrar e salvar histórico", "End and save history")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
