import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/services/server/auth";
import { assertMutationOrigin, errorResponse, ServiceError } from "@/services/server/errors";
import { readJson } from "@/services/server/http";
import { examModeSchema } from "@/lib/validation";
export async function POST(request: NextRequest) {
  try {
    const { client } = await requireAccount();
    assertMutationOrigin(request);
    const parsed = z
      .object({ mode: examModeSchema })
      .strict()
      .safeParse(await readJson(request));
    if (!parsed.success) throw new ServiceError("invalid_fields", 400);
    const { data, error } = await client.rpc("start_guided_session", {
      requested_mode: parsed.data.mode,
    });
    if (error || !data) throw new ServiceError("session_create_failed");
    return NextResponse.json({ id: data }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
