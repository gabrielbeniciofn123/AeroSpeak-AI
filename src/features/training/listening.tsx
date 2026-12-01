"use client";
import { useState } from "react";
import {
  Check,
  CheckCheck,
  Headphones,
  ListMusic,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Badge, PageHeading, Progress } from "@/components/ui/primitives";
import { Waveform } from "@/components/shared/waveform";
import { listeningTracks } from "@/mocks/data";
import { useBrowserSpeech } from "@/hooks/use-browser-speech";
import { cn } from "@/lib/utils";

export function Listening() {
  const { state, update, t, mode } = useApp();
  const [trackIndex, setTrackIndex] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [showTranscript, setShowTranscript] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const { status, progress, error, play, stop } = useBrowserSpeech();
  const track = listeningTracks[trackIndex];
  function selectTrack(index: number) {
    stop();
    setTrackIndex(index);
    setAnswer(null);
    setChecked(false);
    setShowTranscript(false);
  }
  function checkAnswer() {
    setChecked(true);
    if (answer === track.correct && mode === "demo")
      update((current) => ({
        completedActivities: [
          ...new Set([...current.completedActivities, `listening:${track.id}`]),
        ],
      }));
  }
  return (
    <>
      <PageHeading
        eyebrow="LISTENING LAB"
        title={t("Sintonize sua compreensão.", "Tune in to understanding.")}
        description={t(
          "Ouça, identifique as informações e confira sua compreensão.",
          "Listen, identify information and check your understanding.",
        )}
      >
        <Badge tone="neutral">
          <Headphones size={14} />
          {t("Áudio sintetizado pelo navegador", "Browser-synthesized audio")}
        </Badge>
      </PageHeading>
      <div className="listening-layout">
        <aside className="panel listening-library">
          <div className="panel-heading">
            <div>
              <h2>{t("Na sua frequência", "On your frequency")}</h2>
              <p>{t("Exercícios de comunicação", "Communication exercises")}</p>
            </div>
            <ListMusic size={19} className="text-blue" />
          </div>
          {listeningTracks.map((item, i) => (
            <button
              key={item.id}
              className={cn("listening-track", trackIndex === i && "selected")}
              onClick={() => selectTrack(i)}
            >
              <span className="icon-tile">
                {state.completedActivities.includes(`listening:${item.id}`) ? (
                  <CheckCheck size={19} />
                ) : (
                  <Radio size={19} />
                )}
              </span>
              <span>
                <b>{t(item.title)}</b>
                <small>{item.subtitle}</small>
              </span>
              <span className="track-duration">{item.duration}</span>
            </button>
          ))}
          <p className="field-hint mt-6">
            {t(
              "Comunicações fictícias para prática de idioma. Não substituem instrução ou procedimentos operacionais.",
              "Fictional communications for language practice. Not a substitute for instruction or operational procedures.",
            )}
          </p>
        </aside>
        <div className="page-stack">
          <section className="audio-player">
            <div className="player-label">
              <span>
                <Radio size={15} />
                AEROSPEAK TRAINING FREQUENCY
              </span>
              <span>DEMO</span>
            </div>
            <div className="player-headline">
              <span className="player-icon">
                <Headphones size={30} />
              </span>
              <h2>{t(track.title)}</h2>
              <p>{track.subtitle}</p>
            </div>
            <Waveform active={status === "playing"} />
            <div className="audio-timeline">
              <Progress value={progress} label={t("Progresso do áudio", "Audio progress")} />
              <div>
                <span>
                  {status === "playing"
                    ? t("Reproduzindo", "Playing")
                    : status === "paused"
                      ? t("Pausado", "Paused")
                      : progress === 100
                        ? t("Concluído", "Finished")
                        : t("Pronto para ouvir", "Ready to listen")}
                </span>
                <span>
                  {t("Referência", "Reference")}: {track.duration}
                </span>
              </div>
            </div>
            <div className="player-controls">
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("Reiniciar áudio", "Restart audio")}
                onClick={stop}
              >
                <RotateCcw size={19} />
              </Button>
              <Button
                className="player-play"
                size="icon"
                onClick={() => play(track.text, speed)}
                aria-label={
                  status === "playing"
                    ? t("Pausar áudio", "Pause audio")
                    : t("Reproduzir áudio", "Play audio")
                }
              >
                {status === "playing" ? (
                  <Pause size={21} fill="currentColor" />
                ) : (
                  <Play size={21} fill="currentColor" />
                )}
              </Button>
              <select
                className="player-speed select"
                value={speed}
                onChange={(event) => {
                  stop();
                  setSpeed(Number(event.target.value));
                }}
                aria-label={t("Velocidade do áudio", "Audio speed")}
              >
                <option value={0.75}>0.75×</option>
                <option value={1}>1×</option>
                <option value={1.25}>1.25×</option>
              </select>
            </div>
            <p className="player-disclaimer">
              <Volume2 size={13} />
              {t(
                "Voz do navegador ou sistema. Não é uma gravação real de ATC.",
                "Browser or system voice. Not a real ATC recording.",
              )}
            </p>
          </section>
          {error && (
            <p className="storage-warning" role="alert">
              {t(
                "A voz não está disponível neste navegador. Use a transcrição para continuar o exercício.",
                "Speech is unavailable in this browser. Use the transcript to continue the exercise.",
              )}
            </p>
          )}
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("O que você ouviu?", "What did you hear?")}</h2>
                <p>
                  {t("Identifique a informação essencial.", "Identify the essential information.")}
                </p>
              </div>
              <Badge>Listening</Badge>
            </div>
            <h3 className="listening-question">{t(track.question)}</h3>
            <div className="answer-options">
              {track.options.map((option, i) => (
                <label
                  key={option}
                  className={cn(
                    "answer-option",
                    answer === i && "chosen",
                    checked && i === track.correct && "correct",
                    checked && answer === i && i !== track.correct && "incorrect",
                  )}
                >
                  <input
                    type="radio"
                    name="listening-answer"
                    checked={answer === i}
                    disabled={checked}
                    onChange={() => setAnswer(i)}
                  />
                  <span>{option}</span>
                  {checked && i === track.correct && <Check size={17} />}
                </label>
              ))}
            </div>
            {checked ? (
              <div className="listening-feedback" role="status">
                <Badge tone={answer === track.correct ? "green" : "amber"}>
                  {answer === track.correct
                    ? t("Boa escuta. Resposta correta!", "Good listening. Correct answer!")
                    : t(
                        `Resposta correta: ${track.options[track.correct]}`,
                        `Correct answer: ${track.options[track.correct]}`,
                      )}
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setChecked(false);
                    setAnswer(null);
                  }}
                >
                  {t("Praticar novamente", "Practice again")}
                </Button>
              </div>
            ) : (
              <Button disabled={answer === null} onClick={checkAnswer}>
                {t("Conferir resposta", "Check answer")}
              </Button>
            )}
          </section>
          <section className="panel">
            <div className="panel-heading mb-0">
              <div>
                <h2>{t("Transcrição da comunicação", "Communication transcript")}</h2>
                <p>
                  {t(
                    "Consulte depois de praticar sua compreensão.",
                    "Check after practicing your comprehension.",
                  )}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-expanded={showTranscript}
                aria-controls="listening-transcript"
                onClick={() => setShowTranscript(!showTranscript)}
              >
                {showTranscript ? t("Ocultar", "Hide") : t("Mostrar", "Show")}
              </Button>
            </div>
            {showTranscript && (
              <p className="listening-transcript" id="listening-transcript" lang="en">
                {track.text}
              </p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
