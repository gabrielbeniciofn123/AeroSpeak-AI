import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/services/server/auth";
import { assertMutationOrigin, errorResponse, ServiceError } from "@/services/server/errors";
import { readJson } from "@/services/server/http";
import { finishSchema, responseSchema } from "@/lib/validation";
async function ownedSession(id: string) {
  const account = await requireAccount();
  if (!z.uuid().safeParse(id).success) throw new ServiceError("invalid_id", 400);
  const { data, error } = await account.client
    .from("exam_sessions")
    .select("*")
    .eq("id", id)
    .eq("user_id", account.user.id)
    .maybeSingle();
  if (error) throw new ServiceError("session_unavailable");
  if (!data) throw new ServiceError("session_not_found", 404);
  return { ...account, session: data };
}
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user, client, session } = await ownedSession((await params).id);
    const [sections, questions] = await Promise.all([
      client
        .from("exam_sections")
        .select("*")
        .eq("session_id", session.id)
        .eq("user_id", user.id)
        .order("position"),
      client.from("question_bank").select("*").eq("is_published", true).order("id"),
    ]);
    if (sections.error || questions.error) throw new ServiceError("session_unavailable");
    const responses = sections.data.length
      ? await client
          .from("exam_responses")
          .select("*")
          .eq("user_id", user.id)
          .in(
            "section_id",
            sections.data.map((section) => section.id),
          )
      : { data: [], error: null };
    if (responses.error) throw new ServiceError("session_unavailable");
    return NextResponse.json(
      {
        session,
        sections: (sections.data ?? []).map((section) => ({
          ...section,
          question: questions.data?.find((q) => q.part === section.part) ?? null,
          response: responses.data?.find((r) => r.section_id === section.id) ?? null,
        })),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user, client, session } = await ownedSession((await params).id);
    assertMutationOrigin(request);
    if (session.status !== "in_progress") throw new ServiceError("session_already_finished", 409);
    const p = responseSchema.safeParse(await readJson(request));
    if (!p.success) throw new ServiceError("invalid_fields", 400);
    const { data: section } = await client
      .from("exam_sections")
      .select("id,part")
      .eq("id", p.data.sectionId)
      .eq("session_id", session.id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!section) throw new ServiceError("section_not_found", 404);
    const { data: question } = await client
      .from("question_bank")
      .select("id,prompt")
      .eq("id", p.data.questionId)
      .eq("part", section.part)
      .eq("is_published", true)
      .maybeSingle();
    if (!question) throw new ServiceError("question_not_found", 404);
    const { data: existing, error: lookupError } = await client
      .from("exam_responses")
      .select("id")
      .eq("section_id", section.id)
      .eq("question_id", question.id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (lookupError) throw new ServiceError("response_save_failed");
    const result = existing
      ? await client
          .from("exam_responses")
          .update({ response_text: p.data.text })
          .eq("id", existing.id)
          .eq("user_id", user.id)
      : await client.from("exam_responses").insert({
          user_id: user.id,
          section_id: section.id,
          question_id: question.id,
          prompt: question.prompt,
          response_text: p.data.text,
        });
    if (result.error) throw new ServiceError("response_save_failed");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user, client, session } = await ownedSession((await params).id);
    assertMutationOrigin(request);
    const p = finishSchema.safeParse(await readJson(request));
    if (!p.success) throw new ServiceError("invalid_fields", 400);
    if (session.status === p.data.status) return NextResponse.json({ ok: true });
    if (session.status !== "in_progress") throw new ServiceError("session_already_finished", 409);
    const { error } = await client
      .from("exam_sessions")
      .update({ status: p.data.status, finished_at: new Date().toISOString() })
      .eq("id", session.id)
      .eq("user_id", user.id);
    if (error) throw new ServiceError("session_finish_failed", 400);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
