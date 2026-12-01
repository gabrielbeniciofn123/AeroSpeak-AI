import type { InterviewPhase } from "@/types";
import { afterResponse } from "@/lib/training";

export interface SessionState {
  phase: InterviewPhase;
  step: number;
  total: number;
  interrupted: boolean;
}
export type SessionEvent =
  | {
      type:
        | "START"
        | "CONNECTED"
        | "EXAMINER_FINISHED"
        | "START_RESPONSE"
        | "FINISH_RESPONSE"
        | "PROCESSED"
        | "NEXT"
        | "FAIL"
        | "RETRY"
        | "END";
    }
  | { type: "RESET"; total: number };
export const initialSession = (total = 4): SessionState => ({
  phase: "preparation",
  step: 0,
  total,
  interrupted: false,
});
export function sessionReducer(state: SessionState, event: SessionEvent): SessionState {
  if (event.type === "RESET") return initialSession(event.total);
  if (event.type === "END" && state.phase !== "preparation" && state.phase !== "completed")
    return { ...state, phase: "completed", interrupted: true };
  if (
    event.type === "FAIL" &&
    !["preparation", "completed", "connection-error"].includes(state.phase)
  )
    return { ...state, phase: "connection-error" };
  const transitions: Partial<
    Record<InterviewPhase, Partial<Record<SessionEvent["type"], InterviewPhase>>>
  > = {
    preparation: { START: "connecting" },
    connecting: { CONNECTED: "examiner-speaking" },
    "examiner-speaking": { EXAMINER_FINISHED: "waiting" },
    waiting: { START_RESPONSE: "candidate-speaking" },
    "candidate-speaking": { FINISH_RESPONSE: "processing" },
    processing: { PROCESSED: afterResponse(state.step, state.total) },
    "next-stage": { NEXT: "examiner-speaking" },
    "connection-error": { RETRY: "connecting" },
  };
  const phase = transitions[state.phase]?.[event.type];
  if (!phase) return state;
  return {
    ...state,
    phase,
    step: state.phase === "next-stage" && event.type === "NEXT" ? state.step + 1 : state.step,
  };
}
