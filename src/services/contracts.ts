import type { Competency, PlanId, Profile, SimulationId, TrainingRecord } from "@/types";

// Extension points for future providers. Real email/password auth is implemented
// in app/actions/auth.ts with the server-only official Supabase SDK.
// A future Google OAuth adapter must use the same PKCE callback and verified DAL.
export interface AuthGateway {
  signIn(email: string, password: string): Promise<Profile>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
}
export interface TrainingGateway {
  createSession(mode: SimulationId): Promise<{ id: string }>;
  listHistory(): Promise<TrainingRecord[]>;
  getAssessment(sessionId: string): Promise<Competency[]>;
}
export interface RealtimeGateway {
  connect(sessionId: string, stream: MediaStream): Promise<void>;
  disconnect(): void;
}
export interface AvatarGateway {
  attach(element: HTMLVideoElement): Promise<void>;
  detach(): void;
}
export interface BillingGateway {
  createCheckout(plan: PlanId): Promise<{ url: string }>;
}
