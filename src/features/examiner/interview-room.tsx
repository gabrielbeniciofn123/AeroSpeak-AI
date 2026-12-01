"use client";
import { GuidedPractice } from "@/features/account/guided-practice";

import Link from "@/components/shared/app-link";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  AudioLines,
  Check,
  CheckCheck,
  CircleHelp,
  Clock3,
  Flag,
  Headphones,
  Image as ImageIcon,
  Mic,
  MicOff,
  MoreHorizontal,
  PhoneOff,
  Play,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Video,
  VideoOff,
  Volume2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Badge, PageHeading, Progress, Spinner } from "@/components/ui/primitives";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { AudioSetup } from "@/components/shared/audio-setup";
import { Waveform } from "@/components/shared/waveform";
import { AssessmentNotice } from "@/components/shared/demo-notice";
import { competencies, interviewPrompts, simulations } from "@/mocks/data";
import { initialSession, sessionReducer } from "@/lib/session-machine";
import { overallLevel, sessionProgress } from "@/lib/training";
import { cn, formatTime, initials } from "@/lib/utils";
import type { InterviewPhase, SimulationId, TrainingRecord } from "@/types";

function getPrompts(mode: SimulationId) {
  if (mode.startsWith("part-"))
    return interviewPrompts.filter((prompt) => prompt.part === Number(mode.slice(-1)));
  if (mode === "pronunciation")
    return [
      {
        part: 1,
        title: "Pronunciation Practice",
        prompt:
          "Please read this sentence clearly: We encountered moderate turbulence during the approach and requested a different altitude.",
        sample:
          "We encountered moderate turbulence during the approach and requested a different altitude.",
      },
    ];
  if (mode === "conversation")
    return [
      interviewPrompts[0],
      {
        part: 1,
        title: "Free Conversation",
        prompt: "What is one destination you would like to fly to, and why?",
        sample:
          "I would like to fly to a destination with challenging terrain because it would be a valuable opportunity to develop my preparation and communication skills.",
      },
    ];
  return interviewPrompts;
}

function DemoInterviewRoom() {
  const { state, update, t } = useApp();
  const [mode, setMode] = useState<SimulationId>("complete");
  const prompts = useMemo(() => getPrompts(mode), [mode]);
  const [session, dispatch] = useReducer(sessionReducer, initialSession());
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [showCandidate, setShowCandidate] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraStream = useRef<MediaStream | null>(null);
  const cameraGeneration = useRef(0);
  const recordId = useRef("");
  const saved = useRef(false);
  const active = !["preparation", "completed", "connection-error"].includes(session.phase);
  const current = prompts[Math.min(session.step, prompts.length - 1)];
  const simulation = simulations.find((item) => item.id === mode) ?? simulations[0];
  const stopCamera = useCallback(() => {
    cameraGeneration.current += 1;
    cameraStream.current?.getTracks().forEach((track) => track.stop());
    cameraStream.current = null;
  }, []);
  useEffect(() => {
    const selectedMode = new URLSearchParams(window.location.search).get("mode");
    if (simulations.some((item) => item.id === selectedMode)) setMode(selectedMode as SimulationId);
    recordId.current = crypto.randomUUID();
    return () => stopCamera();
  }, [stopCamera]);
  useEffect(() => {
    dispatch({ type: "RESET", total: prompts.length });
  }, [prompts]);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [active]);
  useEffect(() => {
    const timed: Partial<
      Record<
        InterviewPhase,
        { delay: number; event: "CONNECTED" | "EXAMINER_FINISHED" | "PROCESSED" }
      >
    > = {
      connecting: { delay: 1200, event: "CONNECTED" },
      "examiner-speaking": { delay: 4000, event: "EXAMINER_FINISHED" },
      processing: { delay: 1400, event: "PROCESSED" },
    };
    const transition = timed[session.phase];
    if (!transition) return;
    const timer = setTimeout(() => dispatch({ type: transition.event }), transition.delay);
    return () => clearTimeout(timer);
  }, [session.phase]);
  useEffect(() => {
    if (session.phase !== "completed" || saved.current) return;
    saved.current = true;
    stopCamera();
    setCameraOn(false);
    update((currentState) => ({
      records: [
        {
          id: recordId.current,
          date: new Date().toISOString(),
          mode,
          duration: Math.max(1, Math.round(seconds / 60)),
          level: overallLevel(competencies) ?? 4,
          status: session.interrupted ? "partial" : "completed",
          demo: true,
        } satisfies TrainingRecord,
        ...currentState.records,
      ].slice(0, 200),
    }));
  }, [session.phase, session.interrupted, mode, seconds, update, stopCamera]);
  useEffect(() => {
    if (cameraOn && videoRef.current && cameraStream.current)
      videoRef.current.srcObject = cameraStream.current;
  }, [cameraOn]);
  async function toggleCamera() {
    if (cameraOn) {
      stopCamera();
      setCameraOn(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error(t("Câmera indisponível neste navegador.", "Camera unavailable in this browser."));
      return;
    }
    setCameraLoading(true);
    const generation = cameraGeneration.current;
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (generation !== cameraGeneration.current) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      cameraStream.current = media;
      setCameraOn(true);
    } catch {
      toast.error(
        t(
          "Não foi possível acessar a câmera. Você pode continuar sem ela.",
          "Unable to access camera. You can continue without it.",
        ),
      );
    } finally {
      setCameraLoading(false);
    }
  }
  function restart() {
    saved.current = false;
    recordId.current = crypto.randomUUID();
    setSeconds(0);
    setMuted(false);
    dispatch({ type: "RESET", total: prompts.length });
  }
  const statusText: Record<InterviewPhase, string> = {
    preparation: t("Preparação", "Preparation"),
    connecting: t("Conectando demonstração…", "Connecting demonstration…"),
    "examiner-speaking": t("Examinadora falando · Ilustração", "Examiner speaking · Illustration"),
    waiting: t("Aguardando sua resposta", "Waiting for your response"),
    "candidate-speaking": t("Sua vez de falar · Demo", "Your turn to speak · Demo"),
    processing: t("Processando · Simulação", "Processing · Simulation"),
    "next-stage": t("Tudo pronto para avançar", "Ready to move forward"),
    completed: t("Entrevista concluída", "Interview complete"),
    "connection-error": t("Falha de conexão simulada", "Simulated connection failure"),
  };
  if (session.phase === "preparation")
    return (
      <>
        <PageHeading
          eyebrow="INTERVIEW ROOM"
          title={t("Antes da decolagem.", "Before takeoff.")}
          description={t(
            "Ajuste seu ambiente e conheça o que vem pela frente.",
            "Set up your environment and discover what's ahead.",
          )}
        />
        <div className="preparation-grid">
          <section className="panel preparation-main">
            <div className="preparation-examiner">
              <img
                src="/images/examiner.jpg"
                alt={t(
                  "Imagem ilustrativa da examinadora virtual",
                  "Illustrative virtual examiner image",
                )}
              />
              <div>
                <Badge>{t("Examinadora demonstrativa", "Demonstration examiner")}</Badge>
                <h2>Meet Sarah Mitchell.</h2>
                <p>
                  {t("Sua parceira no próximo treino.", "Your partner for your next practice.")}
                </p>
              </div>
            </div>
            <div className="preparation-intro">
              <p className="eyebrow">{t(simulation.title)}</p>
              <h2>
                {t(
                  "Um ambiente tranquilo. Uma conversa com propósito.",
                  "A quiet space. A conversation with purpose.",
                )}
              </h2>
              <p>
                {t(
                  "Nesta demonstração, você controla o ritmo. Explore as perguntas e avance pelos estados da entrevista para conhecer a experiência.",
                  "In this demonstration, you control the pace. Explore the questions and move through interview states to discover the experience.",
                )}
              </p>
            </div>
            <div className="preparation-facts">
              <div>
                <Clock3 size={19} />
                <span>
                  {t("Duração de referência", "Reference duration")}
                  <b>{simulation.duration} min</b>
                </span>
              </div>
              <div>
                <Flag size={19} />
                <span>
                  {t("Nesta demonstração", "In this demonstration")}
                  <b>
                    {prompts.length}{" "}
                    {t(
                      prompts.length === 1 ? "pergunta" : "perguntas",
                      prompts.length === 1 ? "question" : "questions",
                    )}
                  </b>
                </span>
              </div>
              <div>
                <Headphones size={19} />
                <span>
                  {t("Recomendação", "Recommendation")}
                  <b>{t("Use fones de ouvido", "Use headphones")}</b>
                </span>
              </div>
            </div>
            <div className="preparation-checks">
              <p>
                <CheckCheck size={17} />
                {t(
                  "Escolha um local silencioso e confortável.",
                  "Choose a quiet, comfortable place.",
                )}
              </p>
              <p>
                <CheckCheck size={17} />
                {t(
                  "Leia as perguntas e pratique sua resposta em voz alta.",
                  "Read the questions and practice your response aloud.",
                )}
              </p>
              <p>
                <CheckCheck size={17} />
                {t(
                  "Áudio e vídeo não são gravados ou enviados.",
                  "Audio and video are not recorded or uploaded.",
                )}
              </p>
            </div>
            <div className="score-rule">
              <CircleHelp size={19} />
              <p>
                {t(
                  "Sarah é uma personagem com imagem estática. As falas, ondas de áudio e resultados são ilustrativos. Não há IA, reconhecimento de voz ou avaliação da sua resposta nesta versão.",
                  "Sarah is a character with a static image. Speech states, waveforms and results are illustrative. There is no AI, speech recognition or assessment of your response in this version.",
                )}
              </p>
            </div>
            <Button size="lg" onClick={() => dispatch({ type: "START" })} className="mt-6">
              <Play size={17} />
              {t("Entrar na sala de demonstração", "Enter demonstration room")}
            </Button>
          </section>
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t("Prepare seu áudio", "Prepare your audio")}</h2>
                <p>{t("Teste opcional antes de começar.", "Optional test before you start.")}</p>
              </div>
              <Mic size={19} className="text-blue" />
            </div>
            <AudioSetup />
          </section>
        </div>
      </>
    );
  if (session.phase === "completed")
    return (
      <div className="interview-completed panel">
        <span className="completion-icon">
          <Check size={36} />
        </span>
        <Badge>{t("Demonstração concluída", "Demonstration complete")}</Badge>
        <h1>
          {session.interrupted
            ? t("Sessão encerrada. Sua jornada continua.", "Session ended. Your journey continues.")
            : t("Mais um passo na sua trajetória.", "Another step on your journey.")}
        </h1>
        <p>
          {t(
            "Você conheceu a experiência da sala de entrevista. Explore agora o relatório de exemplo e veja como o feedback será apresentado.",
            "You've explored the interview room experience. Now discover the sample report and see how feedback will be presented.",
          )}
        </p>
        <div className="completion-stats">
          <div>
            <span>{t("Tempo na sala", "Time in room")}</span>
            <b>{formatTime(seconds)}</b>
          </div>
          <div>
            <span>{t("Modalidade", "Mode")}</span>
            <b>{t(simulation.title)}</b>
          </div>
          <div>
            <span>{t("Nível ilustrativo", "Sample level")}</span>
            <b>ICAO {overallLevel(competencies)}</b>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/dashboard/performance">
              {t("Ver relatório demonstrativo", "View sample report")}
            </Link>
          </Button>
          <Button variant="outline" onClick={restart}>
            <RotateCcw size={16} />
            {t("Nova sessão", "New session")}
          </Button>
        </div>
        <AssessmentNotice />
      </div>
    );
  return (
    <>
      <PageHeading
        eyebrow="AEROSPEAK INTERVIEW ROOM"
        title={t(simulation.title)}
        description={t(
          "Presença, clareza e confiança. Uma pergunta de cada vez.",
          "Presence, clarity and confidence. One question at a time.",
        )}
      >
        <Badge tone={session.phase === "connection-error" ? "amber" : "green"}>
          {session.phase === "connection-error" ? <WifiOff size={13} /> : <Wifi size={13} />}
          {t("Conexão simulada", "Simulated connection")}
        </Badge>
      </PageHeading>
      <section className="interview-room">
        <div className="interview-room-top">
          <div>
            <span className="room-dot" />
            {t("SALA DE ENTREVISTA · DEMO", "INTERVIEW ROOM · DEMO")}
          </div>
          <span>
            <Clock3 size={14} />
            {formatTime(seconds)}
          </span>
        </div>
        <div className="interview-body">
          <div className="examiner-stage">
            <img
              className="examiner-stage-image"
              src="/images/examiner.jpg"
              alt={t(
                "Imagem estática ilustrativa da examinadora Sarah Mitchell",
                "Illustrative static image of examiner Sarah Mitchell",
              )}
            />
            <div className="stage-top-label">
              <span>
                <ShieldCheck size={13} />
                {t("Imagem ilustrativa · Sem IA", "Illustrative image · No AI")}
              </span>
              <Badge>DEMO</Badge>
            </div>
            <div className="stage-identity">
              <div>
                <h2>Sarah Mitchell</h2>
                <p>
                  {t(
                    "Examinadora virtual · personagem demonstrativa",
                    "Virtual examiner · demo character",
                  )}
                </p>
              </div>
              <div className="stage-speaking">
                <Waveform active={session.phase === "examiner-speaking"} small />
              </div>
            </div>
            {showCandidate && (
              <div className="candidate-preview">
                {cameraOn ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    aria-label={t("Prévia local da sua câmera", "Local camera preview")}
                  />
                ) : (
                  <div className="candidate-placeholder">
                    <span>{initials(state.profile.name)}</span>
                    <VideoOff size={16} />
                  </div>
                )}
                <div className="candidate-name">
                  {t("Você", "You")}
                  <MicOff size={11} />
                </div>
              </div>
            )}
            {session.phase === "connecting" && (
              <div className="stage-overlay">
                <Spinner />
                <h3>{t("Preparando a sala…", "Preparing the room…")}</h3>
                <p>
                  {t(
                    "Transição ilustrativa. Nenhum servidor conectado.",
                    "Illustrative transition. No server connected.",
                  )}
                </p>
              </div>
            )}
            {session.phase === "connection-error" && (
              <div className="stage-overlay">
                <WifiOff size={32} />
                <h3>{t("Vamos retomar a conexão?", "Let's reconnect.")}</h3>
                <p>
                  {t(
                    "Este erro foi simulado para demonstrar a recuperação.",
                    "This error was simulated to demonstrate recovery.",
                  )}
                </p>
                <Button onClick={() => dispatch({ type: "RETRY" })}>
                  <RotateCcw size={16} />
                  {t("Reconectar demonstração", "Reconnect demonstration")}
                </Button>
              </div>
            )}
          </div>
          <aside className="interview-guide">
            <div className="guide-stage">
              <span>
                {t(
                  `Pergunta ${session.step + 1} de ${prompts.length}`,
                  `Question ${session.step + 1} of ${prompts.length}`,
                )}
              </span>
              <b>Part {current.part}</b>
            </div>
            <Progress
              value={sessionProgress(session.step, prompts.length, session.phase)}
              label={t("Progresso da entrevista", "Interview progress")}
            />
            <p className="eyebrow">{current.title}</p>
            <div className="interview-status" role="status" aria-live="polite">
              <span
                className={cn(
                  "status-indicator",
                  session.phase === "candidate-speaking" && "candidate-indicator",
                )}
              />
              {statusText[session.phase]}
            </div>
            <div className="interview-prompt">
              <Volume2 size={19} />
              <p>{current.prompt}</p>
            </div>
            {current.part === 4 && (
              <div className="picture-prompt">
                <img
                  src="/images/aircraft.jpg"
                  alt={t(
                    "Aeronave comercial estacionada no pátio ao entardecer",
                    "Commercial aircraft parked on the apron at dusk",
                  )}
                />
                <span>
                  <ImageIcon size={12} />
                  {t("Imagem para discussão", "Picture for discussion")}
                </span>
              </div>
            )}
            <div className="interview-action-area">
              {session.phase === "examiner-speaking" && (
                <Button variant="secondary" onClick={() => dispatch({ type: "EXAMINER_FINISHED" })}>
                  {t("Avançar para minha resposta", "Continue to my response")}
                </Button>
              )}
              {session.phase === "waiting" && (
                <>
                  <p>
                    {t(
                      "Pratique em voz alta. Sua fala não será gravada ou analisada.",
                      "Practice aloud. Your speech will not be recorded or analyzed.",
                    )}
                  </p>
                  <Button
                    onClick={() => {
                      setMuted(false);
                      dispatch({ type: "START_RESPONSE" });
                    }}
                  >
                    <Mic size={16} />
                    {t("Iniciar minha resposta", "Start my response")}
                  </Button>
                </>
              )}
              {session.phase === "candidate-speaking" && (
                <>
                  <Waveform active={!muted} />
                  <p>
                    {t(
                      "Visualização ilustrativa do microfone.",
                      "Illustrative microphone visualization.",
                    )}
                  </p>
                  <Button onClick={() => dispatch({ type: "FINISH_RESPONSE" })}>
                    <Check size={16} />
                    {t("Concluir minha resposta", "Finish my response")}
                  </Button>
                </>
              )}
              {session.phase === "processing" && (
                <div className="processing-state">
                  <Spinner />
                  <p>
                    {t(
                      "Preparando o próximo estado da demonstração…",
                      "Preparing the next demonstration state…",
                    )}
                  </p>
                </div>
              )}
              {session.phase === "next-stage" && (
                <>
                  <div className="next-stage-note">
                    <CheckCheck size={23} />
                    <h3>{t("Pronto para a próxima etapa.", "Ready for the next part.")}</h3>
                    <p>
                      {t(
                        "A resposta não foi avaliada. Esta é uma transição demonstrativa.",
                        "The response was not assessed. This is a demonstration transition.",
                      )}
                    </p>
                  </div>
                  <Button onClick={() => dispatch({ type: "NEXT" })}>
                    {t("Próxima etapa", "Next part")}
                  </Button>
                </>
              )}
            </div>
            <p className="guide-disclaimer">
              {t(
                "Demonstração navegável. Perguntas e transições pré-definidas, sem áudio de IA.",
                "Navigable demonstration. Preset questions and transitions, without AI audio.",
              )}
            </p>
          </aside>
        </div>
        <footer className="room-controls">
          <div className="room-mic-label">
            <AudioLines size={18} />
            <span>
              {muted
                ? t("Microfone simulado desativado", "Simulated microphone off")
                : t("Microfone simulado ativado", "Simulated microphone on")}
            </span>
          </div>
          <div className="room-control-buttons">
            <Button
              variant="ghost"
              size="icon"
              className={cn("room-control", muted && "muted-control")}
              aria-label={
                muted
                  ? t("Ativar microfone simulado", "Unmute simulated microphone")
                  : t("Desativar microfone simulado", "Mute simulated microphone")
              }
              onClick={() => setMuted(!muted)}
            >
              {muted ? <MicOff size={20} /> : <Mic size={20} />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="room-control"
              disabled={cameraLoading}
              aria-label={
                cameraOn
                  ? t("Desativar câmera", "Turn camera off")
                  : t("Ativar câmera local", "Turn local camera on")
              }
              onClick={() => void toggleCamera()}
            >
              {cameraLoading ? (
                <Spinner />
              ) : cameraOn ? (
                <Video size={20} />
              ) : (
                <VideoOff size={20} />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="room-control"
              aria-label={t("Configurar áudio", "Audio settings")}
              onClick={() => setAudioOpen(true)}
            >
              <Settings2 size={19} />
            </Button>
            <Button
              variant="destructive"
              className="end-interview"
              onClick={() => setEndOpen(true)}
            >
              <PhoneOff size={18} />
              <span>{t("Encerrar", "End session")}</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="room-control"
              aria-label={t("Opções da demonstração", "Demonstration options")}
              onClick={() => setToolsOpen(true)}
            >
              <MoreHorizontal size={22} />
            </Button>
          </div>
          <span className="room-private">
            <ShieldCheck size={14} />
            {t("Sem gravação", "Not recording")}
          </span>
        </footer>
      </section>
      <Dialog open={endOpen} onOpenChange={setEndOpen}>
        <DialogContent
          title={t("Encerrar esta sessão?", "End this session?")}
          description={t(
            "Seu histórico local receberá uma sessão demonstrativa parcial. O relatório de exemplo continuará disponível.",
            "Your local history will receive a partial demonstration session. The sample report will remain available.",
          )}
        >
          <div className="dialog-actions">
            <Button variant="outline" onClick={() => setEndOpen(false)}>
              {t("Continuar treinando", "Keep practicing")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setEndOpen(false);
                dispatch({ type: "END" });
              }}
            >
              {t("Encerrar sessão", "End session")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={audioOpen} onOpenChange={setAudioOpen}>
        {audioOpen && (
          <DialogContent
            title={t("Seu ambiente de áudio", "Your audio environment")}
            description={t(
              "O teste acessa apenas seu dispositivo local.",
              "The test only accesses your local device.",
            )}
          >
            <AudioSetup />
          </DialogContent>
        )}
      </Dialog>
      <Dialog open={toolsOpen} onOpenChange={setToolsOpen}>
        <DialogContent
          title={t("Explore os estados da sala", "Explore room states")}
          description={t(
            "Controles de prévia para conhecer os comportamentos da interface.",
            "Preview controls to discover interface behaviors.",
          )}
        >
          <div className="form-stack">
            <Button
              variant="outline"
              onClick={() => {
                setShowCandidate(!showCandidate);
                setToolsOpen(false);
                if (showCandidate) {
                  stopCamera();
                  setCameraOn(false);
                }
              }}
            >
              {showCandidate
                ? t("Ocultar prévia do candidato", "Hide candidate preview")
                : t("Mostrar prévia do candidato", "Show candidate preview")}
            </Button>
            <Button
              variant="outline"
              disabled={session.phase === "connection-error"}
              onClick={() => {
                setToolsOpen(false);
                dispatch({ type: "FAIL" });
              }}
            >
              <WifiOff size={16} />
              {t("Simular falha de conexão", "Simulate connection failure")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function InterviewRoom() {
  const { mode } = useApp();
  return mode === "account" ? <GuidedPractice /> : <DemoInterviewRoom />;
}
