import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { ServiceError } from "./errors";

/** Delete objects before Auth deletion, because Auth cascades cannot remove Storage files. */
export async function removePersonalStorage(client: SupabaseClient<Database>, userId: string) {
  for (const bucket of ["recordings", "documents"]) {
    const files: string[] = [];
    async function collect(prefix: string) {
      if (!prefix.startsWith(userId + "/") && prefix !== userId)
        throw new ServiceError("invalid_storage_path");
      let offset = 0;
      for (;;) {
        const { data, error } = await client.storage
          .from(bucket)
          .list(prefix, { limit: 100, offset, sortBy: { column: "name", order: "asc" } });
        if (error) throw new ServiceError("storage_cleanup_failed");
        for (const item of data ?? []) {
          const objectPath = prefix + "/" + item.name;
          if (item.id) files.push(objectPath);
          else await collect(objectPath);
        }
        if (!data || data.length < 100) break;
        offset += 100;
      }
    }
    await collect(userId);
    for (let offset = 0; offset < files.length; offset += 100) {
      const { error } = await client.storage.from(bucket).remove(files.slice(offset, offset + 100));
      if (error) throw new ServiceError("storage_cleanup_failed");
    }
  }
}
export async function createConsentedRecordingUpload(
  client: SupabaseClient<Database>,
  userId: string,
  sessionId: string,
  consent: boolean,
) {
  if (consent !== true) throw new ServiceError("recording_consent_required", 400);
  const { data: session, error } = await client
    .from("exam_sessions")
    .select("id,status")
    .eq("id", sessionId)
    .eq("user_id", userId)
    .single();
  if (error || !session || session.status !== "in_progress")
    throw new ServiceError("session_not_found", 404);
  const { error: consentError } = await client
    .from("exam_sessions")
    .update({
      recording_consent_at: new Date().toISOString(),
      recording_consent_version: "recording-consent-v1",
    })
    .eq("id", sessionId)
    .eq("user_id", userId);
  if (consentError) throw new ServiceError("recording_consent_failed");
  const path = `${userId}/${sessionId}/${crypto.randomUUID()}.webm`;
  const { data, error: uploadError } = await client.storage
    .from("recordings")
    .createSignedUploadUrl(path, { upsert: false });
  if (uploadError) throw new ServiceError("recording_upload_unavailable");
  return { path, signedUrl: data.signedUrl, token: data.token };
}
