"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import { defaultState } from "@/mocks/data";
import { parseStoredState, STORAGE_KEY } from "@/services/local-store";
import type { AppState, Localized } from "@/types";

interface AppContextValue {
  state: AppState;
  hydrated: boolean;
  storageAvailable: boolean;
  update: (patch: Partial<AppState> | ((state: AppState) => Partial<AppState>)) => void;
  t: (text: string | Localized, english?: string) => string;
  reset: () => void;
}
const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const [hydrated, setHydrated] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  useEffect(() => {
    try {
      setState(parseStoredState(localStorage.getItem(STORAGE_KEY)));
    } catch {
      setStorageAvailable(false);
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", state.theme === "dark");
    document.documentElement.lang = state.locale === "pt" ? "pt-BR" : "en";
    document.documentElement.style.colorScheme = state.theme;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      setStorageAvailable(false);
    }
  }, [state, hydrated]);
  const update = useCallback(
    (patch: Partial<AppState> | ((current: AppState) => Partial<AppState>)) => {
      setState((current) => ({
        ...current,
        ...(typeof patch === "function" ? patch(current) : patch),
      }));
    },
    [],
  );
  const t = useCallback(
    (text: string | Localized, english?: string) => {
      if (typeof text === "object") return text[state.locale];
      return state.locale === "en" ? (english ?? text) : text;
    },
    [state.locale],
  );
  const reset = useCallback(
    () =>
      setState((current) => ({
        ...structuredClone(defaultState),
        locale: current.locale,
        theme: current.theme,
      })),
    [],
  );
  return (
    <AppContext.Provider value={{ state, hydrated, storageAvailable, update, t, reset }}>
      <MotionConfig reducedMotion="user">
        {children}
        <Toaster position="bottom-right" richColors closeButton theme={state.theme} />
      </MotionConfig>
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
