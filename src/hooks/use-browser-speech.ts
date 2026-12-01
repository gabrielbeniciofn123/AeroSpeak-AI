"use client";
import { useEffect, useRef, useState } from "react";

export function useBrowserSpeech() {
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const generationRef = useRef(0);
  useEffect(
    () => () => {
      generationRef.current += 1;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [],
  );
  function stop() {
    generationRef.current += 1;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setStatus("idle");
    setProgress(0);
  }
  function play(text: string, rate: number) {
    if (!("speechSynthesis" in window)) {
      setError(true);
      return;
    }
    if (status === "playing") {
      window.speechSynthesis.pause();
      setStatus("paused");
      return;
    }
    if (status === "paused") {
      window.speechSynthesis.resume();
      setStatus("playing");
      return;
    }
    window.speechSynthesis.cancel();
    generationRef.current += 1;
    const currentGeneration = generationRef.current;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = rate;
    const voices = window.speechSynthesis.getVoices();
    // Prefer a local English voice; the browser/system owns available voices.
    const voice =
      voices.find((value) => value.lang.startsWith("en") && value.localService) ??
      voices.find((value) => value.lang.startsWith("en"));
    if (voice) utterance.voice = voice;
    utterance.onstart = () => {
      if (generationRef.current === currentGeneration) {
        setStatus("playing");
        setError(false);
        setProgress(0);
      }
    };
    utterance.onboundary = (event) => {
      if (generationRef.current === currentGeneration)
        setProgress(Math.round((event.charIndex / text.length) * 100));
    };
    utterance.onend = () => {
      if (generationRef.current === currentGeneration) {
        setStatus("idle");
        setProgress(100);
      }
    };
    utterance.onerror = (event) => {
      if (
        generationRef.current === currentGeneration &&
        event.error !== "interrupted" &&
        event.error !== "canceled"
      ) {
        setStatus("idle");
        setError(true);
      }
    };
    utteranceRef.current = utterance;
    setStatus("playing");
    setProgress(0);
    setError(false);
    window.speechSynthesis.speak(utterance);
  }
  return { status, progress, error, play, stop };
}
