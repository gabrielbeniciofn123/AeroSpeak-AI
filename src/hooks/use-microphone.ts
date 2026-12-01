"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export function useMicrophone() {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState("default");
  const [status, setStatus] = useState<"idle" | "requesting" | "testing" | "ready" | "error">(
    "idle",
  );
  const [level, setLevel] = useState(0);
  const [error, setError] = useState<"unsupported" | "denied" | "missing" | "unknown" | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const context = useRef<AudioContext | null>(null);
  const frame = useRef<number>(0);
  const generation = useRef(0);
  const mounted = useRef(true);
  const release = useCallback(() => {
    generation.current += 1;
    cancelAnimationFrame(frame.current);
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    void context.current?.close().catch(() => {});
    context.current = null;
  }, []);
  const refreshDevices = useCallback(async () => {
    try {
      const available = await navigator.mediaDevices?.enumerateDevices();
      if (mounted.current && available) setDevices(available);
    } catch {
      /* Device enumeration is optional; the system default remains available. */
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    void refreshDevices();
    navigator.mediaDevices?.addEventListener("devicechange", refreshDevices);
    return () => {
      mounted.current = false;
      release();
      navigator.mediaDevices?.removeEventListener("devicechange", refreshDevices);
    };
  }, [refreshDevices, release]);
  const stopTest = useCallback(() => {
    release();
    setLevel(0);
    setStatus("ready");
  }, [release]);
  async function startTest() {
    release();
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
      setError("unsupported");
      setStatus("error");
      return;
    }
    setStatus("requesting");
    const requestGeneration = generation.current;
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        audio: selectedDevice === "default" ? true : { deviceId: { exact: selectedDevice } },
        video: false,
      });
      if (!mounted.current || requestGeneration !== generation.current) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = media;
      const audio = new AudioContext();
      context.current = audio;
      await audio.resume();
      if (!mounted.current || requestGeneration !== generation.current) {
        release();
        return;
      }
      const analyser = audio.createAnalyser();
      analyser.fftSize = 256;
      audio.createMediaStreamSource(media).connect(analyser);
      const buffer = new Uint8Array(analyser.fftSize);
      const tick = () => {
        analyser.getByteTimeDomainData(buffer);
        const rms = Math.sqrt(
          buffer.reduce((sum, value) => sum + ((value - 128) / 128) ** 2, 0) / buffer.length,
        );
        setLevel(Math.min(100, rms * 350));
        frame.current = requestAnimationFrame(tick);
      };
      setStatus("testing");
      tick();
      void refreshDevices();
    } catch (cause) {
      if (!mounted.current || requestGeneration !== generation.current) return;
      release();
      const errorName = cause instanceof DOMException ? cause.name : "";
      setError(
        errorName === "NotAllowedError" || errorName === "SecurityError"
          ? "denied"
          : errorName === "NotFoundError" || errorName === "OverconstrainedError"
            ? "missing"
            : "unknown",
      );
      setStatus("error");
    }
  }
  function chooseDevice(id: string) {
    release();
    setLevel(0);
    setStatus("idle");
    setError(null);
    setSelectedDevice(id);
  }
  return { devices, selectedDevice, chooseDevice, status, level, error, startTest, stopTest };
}
