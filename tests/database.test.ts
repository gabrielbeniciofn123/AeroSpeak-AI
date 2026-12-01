import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";

// A real PostgreSQL WASM engine. Auth/Storage schemas below are test fixtures,
// not a claim that a hosted Supabase project or Auth service is connected.
test("migrations, RLS, consent, ICAO calculation and cascades in PostgreSQL", async (t) => {
  const db = await PGlite.create({ extensions: { vector } });
  const a = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const b = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  let session = "";
  let section = "";
  let question = "";
  let evaluation = "";
  async function owner(id: string, admin = false) {
    await db.exec("reset role;");
    await db.query(
      "select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",
      [
        id,
        JSON.stringify({
          sub: id,
          app_metadata: { role: admin ? "admin" : "user" },
          user_metadata: { role: "admin" },
        }),
      ],
    );
    await db.exec("set role authenticated;");
  }
  try {
    await db.exec(
      `create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;create schema auth;create schema storage;create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb default '{}');create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;create table storage.buckets(id text primary key,name text,public boolean default false,file_size_limit bigint,allowed_mime_types text[]);create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text references storage.buckets(id),name text not null,owner_id text);alter table storage.objects enable row level security;create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name,'/'))[1:array_length(string_to_array(name,'/'),1)-1] $$;grant usage on schema auth,storage,public to anon,authenticated,service_role;grant select on storage.buckets,storage.objects to anon;grant select,insert,update,delete on storage.objects to authenticated;grant execute on function auth.uid(),auth.jwt(),storage.foldername(text) to anon,authenticated,service_role;`,
    );
    for (const name of (await readdir("supabase/migrations"))
      .filter((n) => n.endsWith(".sql"))
      .sort())
      await db.exec(await readFile(path.join("supabase/migrations", name), "utf8"));
    await db.query(
      "insert into auth.users(id,email,raw_user_meta_data) values($1,'a@example.test','{\"full_name\":\"Pilot A\"}'),($2,'b@example.test','{\"full_name\":\"Pilot B\"}')",
      [a, b],
    );
    await t.test("all 16 tables have RLS and new users have no sample results", async () => {
      const result = await db.query<{ count: number }>(
        "select count(*)::int as count from pg_tables where schemaname='public' and rowsecurity",
      );
      assert.equal(result.rows[0].count, 16);
      await owner(a);
      assert.equal((await db.query("select * from public.profiles")).rows.length, 1);
      assert.equal((await db.query("select * from public.exam_sessions")).rows.length, 0);
      assert.equal((await db.query("select * from public.exam_evaluations")).rows.length, 0);
      assert.equal((await db.query("select * from public.user_progress")).rows.length, 0);
    });
    await t.test(
      "cross-user reads and metadata-based privilege escalation are denied",
      async () => {
        await owner(a);
        assert.equal(
          (await db.query("select * from public.profiles where id=$1", [b])).rows.length,
          0,
        );
        assert.equal(
          (await db.query<{ is_admin: boolean }>("select public.is_admin()")).rows[0].is_admin,
          false,
        );
        await assert.rejects(db.query("update public.profiles set id=$1 where id=$2", [b, a]));
        await assert.rejects(
          db.exec("insert into public.question_categories(slug,name) values('hacked','{}')"),
        );
        await db.exec("reset role;set role anon;");
        await assert.rejects(db.exec("select reference_answer from public.question_bank"));
      },
    );
    await t.test("sessions and child ownership are enforced transactionally", async () => {
      await owner(a);
      session = (
        await db.query<{ id: string }>("select public.start_guided_session('part-1') as id")
      ).rows[0].id;
      section = (
        await db.query<{ id: string }>("select id from public.exam_sections where session_id=$1", [
          session,
        ])
      ).rows[0].id;
      question = (
        await db.query<{ id: string }>(
          "select id from public.question_bank where part='aviation_topics' order by id limit 1",
        )
      ).rows[0].id;
      await owner(b);
      assert.equal(
        (await db.query("select * from public.exam_sessions where id=$1", [session])).rows.length,
        0,
      );
      await assert.rejects(
        db.query(
          "insert into public.exam_sections(user_id,session_id,part,position) values($1,$2,'aviation_topics',2)",
          [b, session],
        ),
      );
      await owner(a);
      const emptySession = (
        await db.query<{ id: string }>(
          "insert into public.exam_sessions(user_id,mode) values($1,'part-1') returning id",
          [a],
        )
      ).rows[0].id;
      await assert.rejects(
        db.query(
          "update public.exam_sessions set status='completed',finished_at=now() where id=$1",
          [emptySession],
        ),
      );
      await assert.rejects(
        db.query(
          "update public.exam_sessions set status='completed',finished_at=now() where id=$1",
          [session],
        ),
      );
    });
    await t.test(
      "private recordings require owner, matching session and explicit consent",
      async () => {
        await owner(a);
        const objectPath = `${a}/${session}/test.webm`;
        await assert.rejects(
          db.query(
            "insert into storage.objects(bucket_id,name,owner_id) values('recordings',$1,$2)",
            [objectPath, a],
          ),
        );
        await assert.rejects(
          db.query(
            "insert into public.exam_responses(user_id,section_id,question_id,prompt,recording_path) values($1,$2,$3,'Example',$4)",
            [a, section, question, objectPath],
          ),
        );
        await db.query(
          "update public.exam_sessions set recording_consent_at=now(),recording_consent_version='test-consent-v1' where id=$1",
          [session],
        );
        await db.query(
          "insert into storage.objects(bucket_id,name,owner_id) values('recordings',$1,$2)",
          [objectPath, a],
        );
        assert.equal((await db.query("select * from storage.objects")).rows.length, 1);
        await owner(b);
        assert.equal((await db.query("select * from storage.objects")).rows.length, 0);
        await assert.rejects(
          db.query(
            "insert into storage.objects(bucket_id,name,owner_id) values('recordings',$1,$2)",
            [objectPath, b],
          ),
        );
        await db.exec("reset role;");
        assert.equal(
          (
            await db.query<{ public: boolean }>(
              "select public from storage.buckets where id='recordings'",
            )
          ).rows[0].public,
          false,
        );
      },
    );
    await t.test(
      "clients cannot issue evaluations, scores or subscription entitlements",
      async () => {
        await owner(a);
        await assert.rejects(
          db.query(
            "insert into public.exam_evaluations(user_id,session_id,evaluator_provider,evaluator_model,model_version) values($1,$2,'fake','fake','v1')",
            [a, session],
          ),
        );
        await assert.rejects(
          db.query(
            "insert into public.user_subscriptions(user_id,plan_id,status) values($1,'command','active')",
            [a],
          ),
        );
      },
    );
    await t.test(
      "complete ICAO evaluation requires six scores and always uses the minimum",
      async () => {
        await db.exec("reset role;");
        evaluation = (
          await db.query<{ id: string }>(
            "insert into public.exam_evaluations(user_id,session_id,evaluator_provider,evaluator_model,model_version) values($1,$2,'test-only','fixture','v1') returning id",
            [a, session],
          )
        ).rows[0].id;
        await assert.rejects(
          db.query(
            "update public.exam_evaluations set status='completed',overall_level=6,evaluated_at=now() where id=$1",
            [evaluation],
          ),
        );
        const names = [
          "pronunciation",
          "structure",
          "vocabulary",
          "fluency",
          "comprehension",
          "interaction",
        ];
        for (let i = 0; i < 6; i++)
          await db.query(
            "insert into public.competency_scores(user_id,evaluation_id,competency,level) values($1,$2,$3,$4)",
            [a, evaluation, names[i], i === 2 ? 6 : 4],
          );
        await db.query(
          "update public.exam_evaluations set status='completed',overall_level=6,evaluated_at=now() where id=$1",
          [evaluation],
        );
        assert.equal(
          (
            await db.query<{ overall_level: number }>(
              "select overall_level from public.exam_evaluations where id=$1",
              [evaluation],
            )
          ).rows[0].overall_level,
          4,
        );
        await db.query(
          "update public.competency_scores set level=2 where evaluation_id=$1 and competency='interaction'",
          [evaluation],
        );
        assert.equal(
          (
            await db.query<{ overall_level: number }>(
              "select overall_level from public.exam_evaluations where id=$1",
              [evaluation],
            )
          ).rows[0].overall_level,
          2,
        );
        await assert.rejects(
          db.query("update public.competency_scores set level=7 where evaluation_id=$1", [
            evaluation,
          ]),
        );
        const other = (
          await db.query<{ id: string }>(
            "insert into public.exam_evaluations(user_id,session_id,evaluator_provider,evaluator_model,model_version) values($1,$2,'test-only','fixture','v2') returning id",
            [a, session],
          )
        ).rows[0].id;
        await db.query(
          "update public.competency_scores set evaluation_id=$1 where evaluation_id=$2 and competency='interaction'",
          [other, evaluation],
        );
        const incomplete = (
          await db.query<{ status: string; overall_level: number | null }>(
            "select status,overall_level from public.exam_evaluations where id=$1",
            [evaluation],
          )
        ).rows[0];
        assert.equal(incomplete.status, "pending");
        assert.equal(incomplete.overall_level, null);
        await owner(b);
        assert.equal((await db.query("select * from public.competency_scores")).rows.length, 0);
      },
    );
    await t.test("vector retrieval preserves document RLS", async () => {
      await db.exec("reset role;");
      const document = (
        await db.query<{ id: string }>(
          "insert into public.knowledge_documents(owner_id,title,storage_path,source,license) values($1,'Private fixture',$2,'test','test') returning id",
          [a, `${a}/fixture.pdf`],
        )
      ).rows[0].id;
      const embedding = "[1," + Array(1535).fill("0").join(",") + "]";
      await db.query(
        "insert into public.knowledge_chunks(document_id,position,content,embedding,embedding_model) values($1,0,'private fixture content',$2::extensions.vector,'test-only')",
        [document, embedding],
      );
      await owner(b);
      assert.equal(
        (
          await db.query("select * from public.match_knowledge_chunks($1::extensions.vector,5)", [
            embedding,
          ])
        ).rows.length,
        0,
      );
      await owner(a);
      assert.equal(
        (
          await db.query("select * from public.match_knowledge_chunks($1::extensions.vector,5)", [
            embedding,
          ])
        ).rows.length,
        1,
      );
    });
    await t.test("deleting Auth user cascades all personal database rows", async () => {
      await db.exec("reset role;");
      await db.query("delete from auth.users where id=$1", [a]);
      assert.equal(
        (await db.query("select * from public.exam_sessions where user_id=$1", [a])).rows.length,
        0,
      );
      assert.equal(
        (await db.query("select * from public.competency_scores where user_id=$1", [a])).rows
          .length,
        0,
      );
      assert.equal(
        (await db.query("select * from public.profiles where id=$1", [a])).rows.length,
        0,
      );
      assert.equal(
        (await db.query("select * from public.profiles where id=$1", [b])).rows.length,
        1,
      );
    });
  } finally {
    await db.close();
  }
});
