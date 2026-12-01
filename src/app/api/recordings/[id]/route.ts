import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/services/server/auth";
import { errorResponse, ServiceError } from "@/services/server/errors";
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user, client } = await requireAccount();
    const { id } = await params;
    if (!z.uuid().safeParse(id).success) throw new ServiceError("invalid_id", 400);
    const { data, error } = await client
      .from("exam_responses")
      .select("recording_path")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (error || !data?.recording_path) throw new ServiceError("recording_not_found", 404);
    const signed = await client.storage.from("recordings").createSignedUrl(data.recording_path, 60);
    if (signed.error) throw new ServiceError("recording_unavailable");
    return NextResponse.json(
      { url: signed.data.signedUrl, expiresIn: 60 },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
