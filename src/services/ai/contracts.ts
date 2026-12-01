import type { CompetencyName, SdeaPart } from "@/types/database";
import type { IcaoLevel } from "@/types";

export interface RealtimeExaminerService {
  connect(input: { sessionId: string; part: SdeaPart; stream: MediaStream }): Promise<void>;
  disconnect(): Promise<void>;
}
export interface SpeechTranscriptionService {
  transcribe(input: {
    recordingPath: string;
    userId: string;
    consentVersion: string;
  }): Promise<{ text: string; modelVersion: string }>;
}
export interface ExamEvaluationService {
  evaluate(sessionId: string): Promise<{
    scores: Record<CompetencyName, IcaoLevel>;
    evidence: unknown[];
    recommendations: string[];
    modelVersion: string;
    rubricVersion: string;
  }>;
}
export interface KnowledgeRetrievalService {
  retrieve(input: {
    query: string;
    userId: string;
    limit: number;
  }): Promise<{ documentId: string; content: string; similarity: number }[]>;
}
export interface AvatarService {
  attach(video: HTMLVideoElement, sessionId: string): Promise<void>;
  detach(): Promise<void>;
}
export class IntegrationNotEnabledError extends Error {
  constructor(service: string) {
    super(`${service} is not enabled. No paid provider is connected.`);
    this.name = "IntegrationNotEnabledError";
  }
}
