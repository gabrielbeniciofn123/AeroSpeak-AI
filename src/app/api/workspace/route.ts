import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/services/server/auth";
import { loadWorkspace } from "@/services/server/workspace";
import { assertMutationOrigin, errorResponse, ServiceError } from "@/services/server/errors";
import { readJson } from "@/services/server/http";
import { preferencesSchema, profileSchema } from "@/lib/validation";
export async function GET() {
  try {
    const { user } = await requireAccount();
    return NextResponse.json(await loadWorkspace(user), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
export async function PATCH(request: NextRequest) {
  try {
    const { client, user } = await requireAccount();
    assertMutationOrigin(request);
    const parsed = z
      .object({ profile: profileSchema.optional(), preferences: preferencesSchema.optional() })
      .strict()
      .safeParse(await readJson(request));
    if (!parsed.success) throw new ServiceError("invalid_fields", 400);
    if (parsed.data.profile) {
      const { error } = await client.rpc("save_profile_and_goal", {
        profile_data: parsed.data.profile,
      });
      if (error) throw new ServiceError("profile_save_failed");
    }
    const p = parsed.data.preferences;
    if (p) {
      if (p.savedQuestions?.length) {
        const { data, error } = await client
          .from("question_bank")
          .select("id")
          .in("id", p.savedQuestions)
          .eq("is_published", true);
        if (error || data.length !== new Set(p.savedQuestions).size)
          throw new ServiceError("invalid_question", 400);
      }
      const changes = {
        ...(p.locale !== undefined && { locale: p.locale }),
        ...(p.theme !== undefined && { theme: p.theme }),
        ...(p.sidebarCollapsed !== undefined && { sidebar_collapsed: p.sidebarCollapsed }),
        ...(p.notifications !== undefined && { activity_suggestions: p.notifications }),
        ...(p.savedQuestions !== undefined && {
          saved_question_ids: [...new Set(p.savedQuestions)],
        }),
      };
      if (Object.keys(changes).length) {
        const { error } = await client
          .from("user_preferences")
          .update(changes)
          .eq("user_id", user.id);
        if (error) throw new ServiceError("preferences_save_failed");
      }
    }
    return NextResponse.json(await loadWorkspace(user), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
