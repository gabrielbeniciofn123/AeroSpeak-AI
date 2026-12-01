import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { safeNextPath, hasSameOrigin, isPrivilegedKey } from "../src/lib/security";
import {
  signupSchema,
  profileSchema,
  preferencesSchema,
  activitySchema,
  progressSchema,
} from "../src/lib/validation";
import { emptyAppState } from "../src/lib/empty-state";

test("authentication redirects cannot leave the application", () => {
  for (const path of [
    "https://attacker.test",
    "//attacker.test",
    "/\\attacker.test",
    "/%2f%2fattacker.test",
    "/dashboard\r\nLocation: attacker",
    "/demo/dashboard",
    "/login",
  ])
    assert.equal(safeNextPath(path), "/dashboard", path);
  assert.equal(safeNextPath("/dashboard/history?session=abc"), "/dashboard/history?session=abc");
  assert.equal(safeNextPath("/onboarding"), "/onboarding");
});
test("mutation origins and public key configuration are validated", () => {
  assert.equal(hasSameOrigin("https://attacker.test", "https://aerospeak.test"), false);
  assert.equal(hasSameOrigin(null, "https://aerospeak.test"), false);
  assert.equal(hasSameOrigin("https://aerospeak.test", "https://aerospeak.test"), true);
  assert.equal(isPrivilegedKey("sb_secret_private"), true);
  assert.equal(isPrivilegedKey("a." + btoa(JSON.stringify({ role: "service_role" })) + ".b"), true);
  assert.equal(isPrivilegedKey("sb_publishable_example"), false);
});
test("registration validates consent, password policy and confirmation", () => {
  const valid = {
    name: "Test Pilot",
    email: "pilot@example.test",
    password: "SafeTestFlight26",
    confirmPassword: "SafeTestFlight26",
    accepted: true,
  };
  assert.equal(signupSchema.safeParse(valid).success, true);
  for (const input of [
    { ...valid, accepted: false },
    { ...valid, password: "short" },
    { ...valid, confirmPassword: "anotherpassword" },
    { ...valid, email: "invalid" },
  ])
    assert.equal(signupSchema.safeParse(input).success, false);
});
test("private preferences cannot set roles, plans, other owners or assessment scores", () => {
  for (const input of [
    { role: "admin" },
    { user_id: crypto.randomUUID() },
    { plan: "command" },
    { level: 6 },
    { signedIn: true },
  ])
    assert.equal(preferencesSchema.safeParse(input).success, false);
  assert.equal(
    profileSchema.safeParse({
      ...emptyAppState().profile,
      email: undefined,
      name: "Test Pilot",
      target: 9,
    }).success,
    false,
  );
  assert.equal(
    activitySchema.safeParse({
      title: { pt: "Teste", en: "Test" },
      category: "speaking",
      day: 1,
      duration: 15,
      href: "javascript:alert(1)",
    }).success,
    false,
  );
  assert.equal(
    progressSchema.safeParse({
      activityId: crypto.randomUUID(),
      week: "2026-12-01",
      completed: true,
    }).success,
    false,
  );
});
test("new real accounts have no fake identity, exam history, grades or progress", () => {
  const state = emptyAppState();
  assert.equal(state.profile.name, "");
  assert.equal(state.profile.email, "");
  assert.equal(state.signedIn, false);
  assert.deepEqual(state.records, []);
  assert.deepEqual(state.completedActivities, []);
  assert.deepEqual(state.addedActivities, []);
});
test("service role is isolated from browser modules", async () => {
  async function walk(dir: string): Promise<string[]> {
    return (
      await Promise.all(
        (await readdir(dir, { withFileTypes: true })).map((entry) =>
          entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`],
        ),
      )
    ).flat();
  }
  for (const file of await walk("src")) {
    if (!/\.(ts|tsx)$/.test(file)) continue;
    const source = await readFile(file, "utf8");
    if (source.trimStart().startsWith('"use client"')) {
      assert.equal(source.includes("SUPABASE_SERVICE_ROLE_KEY"), false, file);
      assert.equal(source.includes("supabase/admin"), false, file);
    }
  }
  const admin = await readFile("src/lib/supabase/admin.ts", "utf8");
  assert.ok(admin.includes('import "server-only"'));
  assert.ok(admin.includes("persistSession:false") || admin.includes("persistSession: false"));
});
