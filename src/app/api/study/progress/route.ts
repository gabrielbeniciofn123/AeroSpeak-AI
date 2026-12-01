import { NextResponse, type NextRequest } from "next/server";
import { requireAccount } from "@/services/server/auth";
import { assertMutationOrigin, errorResponse, ServiceError } from "@/services/server/errors";
import { readJson } from "@/services/server/http";
import { progressSchema } from "@/lib/validation";
export async function POST(request: NextRequest) {
  try {
    const { user, client } = await requireAccount();
    assertMutationOrigin(request);
    const p = progressSchema.safeParse(await readJson(request));
    if (!p.success) throw new ServiceError("invalid_fields", 400);
    const { activityId, week, completed } = p.data;
    const { data: activity } = await client
      .from("study_activities")
      .select("id")
      .eq("id", activityId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!activity) throw new ServiceError("activity_not_found", 404);
    const result = completed
      ? await client.from("user_progress").upsert(
          {
            user_id: user.id,
            activity_id: activityId,
            week_start: week,
            completed_at: new Date().toISOString(),
          },
          { onConflict: "user_id,activity_id,week_start" },
        )
      : await client
          .from("user_progress")
          .delete()
          .eq("user_id", user.id)
          .eq("activity_id", activityId)
          .eq("week_start", week);
    if (result.error) throw new ServiceError("progress_save_failed");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
