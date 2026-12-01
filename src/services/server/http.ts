import "server-only";
import type { NextRequest } from "next/server";
import { ServiceError } from "./errors";
export async function readJson(request: NextRequest): Promise<unknown> {
  if (!request.headers.get("content-type")?.includes("application/json"))
    throw new ServiceError("invalid_content_type", 415);
  if (Number(request.headers.get("content-length") ?? 0) > 32768)
    throw new ServiceError("payload_too_large", 413);
  const reader = request.body?.getReader();
  if (!reader) throw new ServiceError("invalid_json", 400);
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 32768) {
        await reader.cancel();
        throw new ServiceError("payload_too_large", 413);
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new ServiceError("invalid_json", 400);
  }
}
