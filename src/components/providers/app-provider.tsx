"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";
import { Toaster, toast } from "sonner";
import { defaultState } from "@/mocks/data";
import { emptyAppState } from "@/lib/empty-state";
import { parseStoredState, STORAGE_KEY } from "@/services/local-store";
import { apiRequest, getWorkspace } from "@/services/client-api";
import type { AppMode, AppState, Localized, Profile, StudyActivity, WorkspaceData } from "@/types";
const UI_STORAGE_NAME = "aerospeak.ui.v2";
interface AppContextValue {
  state: AppState;
  mode: AppMode;
  workspace: WorkspaceData | null;
  hydrated: boolean;
  storageAvailable: boolean;
  update: (patch: Partial<AppState> | ((state: AppState) => Partial<AppState>)) => void;
  t: (text: string | Localized, english?: string) => string;
  reset: () => void;
  saveProfile: (profile: Profile) => Promise<void>;
  saveActivity: (activity: StudyActivity) => Promise<void>;
  removeActivity: (id: string) => Promise<void>;
  toggleActivity: (id: string, week: string) => Promise<void>;
  saveQuestion: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}
const AppContext = createContext<AppContextValue | null>(null);
export function AppProvider({
  children,
  mode = "public",
  initialWorkspace,
}: {
  children: ReactNode;
  mode?: AppMode;
  initialWorkspace?: WorkspaceData;
}) {
  const parent = useContext(AppContext);
  const [state, setState] = useState<AppState>(
    () =>
      initialWorkspace?.state ??
      (mode === "demo" ? structuredClone(defaultState) : emptyAppState()),
  );
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(initialWorkspace ?? null);
  const [hydrated, setHydrated] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const current = useRef(state);
  const queue = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => {
    current.current = state;
  }, [state]);
  useEffect(() => {
    try {
      if (mode === "demo") setState(parseStoredState(localStorage.getItem(STORAGE_KEY)));
      else if (mode === "public") {
          const saved: unknown = JSON.parse(localStorage.getItem(UI_STORAGE_NAME) ?? "{}");
        if (saved && typeof saved === "object")
          setState((value) => ({
            ...value,
            locale: "locale" in saved && saved.locale === "en" ? "en" : "pt",
            theme: "theme" in saved && saved.theme === "dark" ? "dark" : "light",
          }));
      }
    } catch {
      setStorageAvailable(false);
    }
    setHydrated(true);
  }, [mode]);
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", state.theme === "dark");
    document.documentElement.lang = state.locale === "pt" ? "pt-BR" : "en";
    document.documentElement.style.colorScheme = state.theme;
    try {
      if (mode === "demo") localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem(UI_STORAGE_NAME, JSON.stringify({ locale: state.locale, theme: state.theme }));
    } catch {
      setStorageAvailable(false);
    }
  }, [state, hydrated, mode]);
  const applyWorkspace = useCallback((data: WorkspaceData) => {
    setWorkspace(data);
    setState(data.state);
    current.current = data.state;
  }, []);
  const refresh = useCallback(async () => {
    if (mode === "account") applyWorkspace(await getWorkspace());
  }, [mode, applyWorkspace]);
  const t = useCallback(
    (text: string | Localized, en?: string) =>
      typeof text === "object" ? text[state.locale] : state.locale === "en" ? (en ?? text) : text,
    [state.locale],
  );
  const update = useCallback(
    (patch: Partial<AppState> | ((value: AppState) => Partial<AppState>)) => {
      const change = typeof patch === "function" ? patch(current.current) : patch;
      if (mode !== "account") {
        setState((value) => ({ ...value, ...change }));
        current.current = { ...current.current, ...change };
        return;
      }
      const preferences = {
        ...(change.locale !== undefined && { locale: change.locale }),
        ...(change.theme !== undefined && { theme: change.theme }),
        ...(change.sidebarCollapsed !== undefined && { sidebarCollapsed: change.sidebarCollapsed }),
        ...(change.notifications !== undefined && { notifications: change.notifications }),
      };
      if (!Object.keys(preferences).length) return;
      const previous = current.current;
      current.current = { ...previous, ...preferences };
      setState(current.current);
      queue.current = queue.current
        .catch(() => {})
        .then(async () => {
          try {
            const data = await apiRequest<WorkspaceData>("/api/workspace", "PATCH", {
              preferences,
            });
            setWorkspace(data);
          } catch {
            setState((value) => ({
              ...value,
              ...Object.fromEntries(
                Object.keys(preferences).map((key) => [key, previous[key as keyof AppState]]),
              ),
            }));
            toast.error(
              previous.locale === "pt"
                ? "Não foi possível salvar a preferência. Tente novamente."
                : "Unable to save preference. Try again.",
            );
          }
        });
    },
    [mode],
  );
  const saveProfile = useCallback(
    async (profile: Profile) => {
      if (mode !== "account") {
        update({ profile });
        return;
      }
      const { email: _email, ...persisted } = profile;
      void _email;
      applyWorkspace(
        await apiRequest<WorkspaceData>("/api/workspace", "PATCH", { profile: persisted }),
      );
    },
    [mode, update, applyWorkspace],
  );
  const saveActivity = useCallback(
    async (activity: StudyActivity) => {
      if (mode !== "account") {
        update((value) => ({ addedActivities: [...value.addedActivities, activity] }));
        return;
      }
      const { id: _id, ...data } = activity;
      void _id;
      await apiRequest("/api/study", "POST", data);
      await refresh();
    },
    [mode, update, refresh],
  );
  const removeActivity = useCallback(
    async (id: string) => {
      if (mode !== "account") {
        update((value) => ({ addedActivities: value.addedActivities.filter((a) => a.id !== id) }));
        return;
      }
      await apiRequest(`/api/study/${id}`, "DELETE");
      await refresh();
    },
    [mode, update, refresh],
  );
  const toggleActivity = useCallback(
    async (id: string, week: string) => {
      const key = `${week}:${id}`;
      const done = current.current.completedActivities.includes(key);
      if (mode !== "account") {
        update((value) => ({
          completedActivities: done
            ? value.completedActivities.filter((k) => k !== key)
            : [...value.completedActivities, key],
        }));
        return;
      }
      await apiRequest("/api/study/progress", "POST", { activityId: id, week, completed: !done });
      await refresh();
    },
    [mode, update, refresh],
  );
  const saveQuestion = useCallback(
    async (id: string) => {
      const saved = current.current.savedQuestions;
      const next = saved.includes(id) ? saved.filter((q) => q !== id) : [...saved, id];
      if (mode !== "account") {
        update({ savedQuestions: next });
        return;
      }
      applyWorkspace(
        await apiRequest<WorkspaceData>("/api/workspace", "PATCH", {
          preferences: { savedQuestions: next },
        }),
      );
    },
    [mode, update, applyWorkspace],
  );
  const reset = useCallback(() => {
    if (mode === "demo")
      setState((value) => ({
        ...structuredClone(defaultState),
        locale: value.locale,
        theme: value.theme,
      }));
  }, [mode]);
  return (
    <AppContext.Provider
      value={{
        state,
        mode,
        workspace,
        hydrated,
        storageAvailable,
        update,
        t,
        reset,
        saveProfile,
        saveActivity,
        removeActivity,
        toggleActivity,
        saveQuestion,
        refresh,
      }}
    >
      <MotionConfig reducedMotion="user">
        {children}
        {!parent && <Toaster position="bottom-right" richColors closeButton theme={state.theme} />}
      </MotionConfig>
    </AppContext.Provider>
  );
}
export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("AppProvider is required");
  return value;
}
