"use client";
import { useRef, useState, useEffect } from "react";
import { Check, Mic, Square, Volume2 } from "lucide-react";
import { useMicrophone } from "@/hooks/use-microphone";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Badge, Field, Progress, Spinner } from "@/components/ui/primitives";

export function AudioSetup() {
  const { t } = useApp();
  const { devices, selectedDevice, chooseDevice, status, level, error, startTest, stopTest } =
    useMicrophone();
  const [output, setOutput] = useState("default");
  const [speakerError, setSpeakerError] = useState(false);
  const [sinkSupported, setSinkSupported] = useState(false);
  const speakerContext = useRef<AudioContext | null>(null);
  useEffect(() => {
    setSinkSupported(typeof AudioContext !== "undefined" && "setSinkId" in AudioContext.prototype);
    return () => {
      void speakerContext.current?.close().catch(() => {});
    };
  }, []);
  const errors = {
    unsupported: t(
      "O teste requer um navegador compatível em HTTPS ou localhost. Você pode continuar na demonstração.",
      "The test requires a compatible browser on HTTPS or localhost. You can continue with the demo.",
    ),
    denied: t(
      "A permissão foi negada. Libere o microfone nas opções do navegador ou continue sem ele.",
      "Permission was denied. Allow the microphone in browser settings or continue without it.",
    ),
    missing: t(
      "Nenhum microfone compatível foi encontrado. Escolha outro dispositivo ou continue na demo.",
      "No compatible microphone was found. Choose another device or continue in demo mode.",
    ),
    unknown: t(
      "Não foi possível acessar o microfone. Feche outros aplicativos que possam estar usando o dispositivo.",
      "Unable to access the microphone. Close other applications that may be using it.",
    ),
  };
  async function playTone() {
    setSpeakerError(false);
    try {
      await speakerContext.current?.close();
      const audio = new AudioContext();
      speakerContext.current = audio;
      if (output !== "default" && "setSinkId" in audio)
        await (audio as AudioContext & { setSinkId: (id: string) => Promise<void> }).setSinkId(
          output,
        );
      await audio.resume();
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      tone.type = "sine";
      tone.frequency.value = 660;
      gain.gain.setValueAtTime(0, audio.currentTime);
      gain.gain.linearRampToValueAtTime(0.09, audio.currentTime + 0.03);
      gain.gain.linearRampToValueAtTime(0, audio.currentTime + 0.35);
      tone.connect(gain);
      gain.connect(audio.destination);
      tone.start();
      tone.stop(audio.currentTime + 0.4);
      tone.onended = () => {
        void audio.close().catch(() => {});
      };
    } catch {
      setSpeakerError(true);
    }
  }
  return (
    <div className="audio-test">
      <Field label={t("Microfone", "Microphone")} htmlFor="input-device">
        <select
          id="input-device"
          className="select"
          value={selectedDevice}
          onChange={(event) => chooseDevice(event.target.value)}
          disabled={status === "requesting"}
        >
          <option value="default">
            {t("Microfone padrão do sistema", "System default microphone")}
          </option>
          {devices
            .filter(
              (device) =>
                device.kind === "audioinput" && device.deviceId && device.deviceId !== "default",
            )
            .map((device, i) => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.label || `${t("Microfone", "Microphone")} ${i + 1}`}
              </option>
            ))}
        </select>
      </Field>
      <div className="mic-meter">
        <div className="mic-meter-label">
          <span>{t("Nível de entrada", "Input level")}</span>
          {status === "testing" ? (
            <Badge tone="green">{t("Teste local ativo", "Local test active")}</Badge>
          ) : status === "ready" ? (
            <span className="text-blue flex items-center gap-1">
              <Check size={13} />
              {t("Teste encerrado", "Test stopped")}
            </span>
          ) : (
            <span>{t("Aguardando teste", "Waiting for test")}</span>
          )}
        </div>
        <Progress value={level} label={t("Nível do microfone", "Microphone level")} />
      </div>
      <Button
        variant="outline"
        onClick={() => (status === "testing" ? stopTest() : void startTest())}
        disabled={status === "requesting"}
      >
        {status === "requesting" ? (
          <Spinner />
        ) : status === "testing" ? (
          <Square size={15} />
        ) : (
          <Mic size={16} />
        )}
        {status === "requesting"
          ? t("Aguardando permissão…", "Waiting for permission…")
          : status === "testing"
            ? t("Encerrar teste", "Stop test")
            : t("Testar microfone", "Test microphone")}
      </Button>
      {error && (
        <p className="field-error" role="alert">
          {errors[error]}
        </p>
      )}
      <Field
        label={t("Saída de áudio", "Audio output")}
        htmlFor="output-device"
        hint={
          !sinkSupported
            ? t(
                "Este navegador usa a saída definida nas configurações do sistema.",
                "This browser uses the output selected in system settings.",
              )
            : undefined
        }
      >
        <select
          className="select"
          id="output-device"
          value={output}
          onChange={(event) => setOutput(event.target.value)}
        >
          <option value="default">{t("Saída padrão do sistema", "System default output")}</option>
          {sinkSupported &&
            devices
              .filter(
                (device) =>
                  device.kind === "audiooutput" && device.deviceId && device.deviceId !== "default",
              )
              .map((device, i) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label || `${t("Saída", "Output")} ${i + 1}`}
                </option>
              ))}
        </select>
      </Field>
      <Button variant="ghost" onClick={() => void playTone()}>
        <Volume2 size={17} />
        {t("Reproduzir som de teste", "Play test sound")}
      </Button>
      {speakerError && (
        <p className="field-error" role="alert">
          {t(
            "Não foi possível reproduzir o som. Confira sua saída de áudio.",
            "Unable to play sound. Check your audio output.",
          )}
        </p>
      )}
      <p className="field-hint">
        {t(
          "Teste local e opcional. Áudio não é gravado nem enviado. Você pode explorar a entrevista sem conceder acesso.",
          "Local, optional test. Audio is not recorded or uploaded. You can explore the interview without granting access.",
        )}
      </p>
    </div>
  );
}
