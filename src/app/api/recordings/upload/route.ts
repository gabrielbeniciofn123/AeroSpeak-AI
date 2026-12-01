import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/services/server/auth";
import { assertMutationOrigin, errorResponse, ServiceError } from "@/services/server/errors";
import { readJson } from "@/services/server/http";
import { createConsentedRecordingUpload } from "@/services/server/storage";
export async function POST(request: NextRequest) {
  try {
    const { user, client } = await requireAccount();
    assertMutationOrigin(request);
    const p = z
      .object({ sessionId: z.uuid(), consent: z.literal(true) })
      .strict()
      .safeParse(await readJson(request));
    if (!p.success) throw new ServiceError("recording_consent_required", 400);
    return NextResponse.json(
      await createConsentedRecordingUpload(client, user.id, p.data.sessionId, p.data.consent),
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
