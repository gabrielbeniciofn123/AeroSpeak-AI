import { NextResponse, type NextRequest } from "next/server";
import { requireAccount } from "@/services/server/auth";
import { assertMutationOrigin, errorResponse, ServiceError } from "@/services/server/errors";
import { readJson } from "@/services/server/http";
import { activitySchema } from "@/lib/validation";
export async function POST(request: NextRequest) {
  try {
    const { user, client } = await requireAccount();
    assertMutationOrigin(request);
    const parsed = activitySchema.safeParse(await readJson(request));
    if (!parsed.success) throw new ServiceError("invalid_fields", 400);
    let { data: plan, error } = await client
      .from("study_plans")
      .select("id")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle();
    if (error) throw new ServiceError("study_plan_unavailable");
    if (!plan) {
      const result = await client
        .from("study_plans")
        .insert({ user_id: user.id })
        .select("id")
        .single();
      plan = result.data;
      error = result.error;
    }
    if (error || !plan) throw new ServiceError("study_plan_unavailable");
    const a = parsed.data;
    const { data, error: insertError } = await client
      .from("study_activities")
      .insert({
        user_id: user.id,
        plan_id: plan.id,
        title: a.title,
        category: a.category,
        day_of_week: a.day,
        duration_minutes: a.duration,
        href: a.href,
      })
      .select("id")
      .single();
    if (insertError) throw new ServiceError("activity_save_failed");
    return NextResponse.json({ id: data.id }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
