import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/services/server/auth";
import { assertMutationOrigin, errorResponse, ServiceError } from "@/services/server/errors";
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { user, client } = await requireAccount();
    assertMutationOrigin(request);
    const { id } = await params;
    if (!z.uuid().safeParse(id).success) throw new ServiceError("invalid_id", 400);
    const { data, error } = await client
      .from("study_activities")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id");
    if (error) throw new ServiceError("activity_delete_failed");
    if (!data?.length) throw new ServiceError("activity_not_found", 404);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
