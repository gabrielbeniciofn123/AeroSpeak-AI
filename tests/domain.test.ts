import test from "node:test";
import assert from "node:assert/strict";
import { overallLevel, sessionProgress, activityKey } from "../src/lib/training";
import { initialSession, sessionReducer, type SessionState } from "../src/lib/session-machine";
import { parseStoredState } from "../src/services/local-store";
import { competencies, defaultState } from "../src/mocks/data";

test("ICAO estimate uses the lowest competency instead of the average", () => {
  assert.equal(overallLevel(competencies), 4);
  assert.equal(overallLevel([{ score: 6 }, { score: 6 }, { score: 2 }, { score: 6 }]), 2);
  assert.equal(overallLevel([]), null);
});
test("interview reaches completion only after all questions and ignores illegal events", () => {
  let state = initialSession(4);
  assert.equal(sessionReducer(state, { type: "FINISH_RESPONSE" }), state);
  state = sessionReducer(state, { type: "START" });
  state = sessionReducer(state, { type: "CONNECTED" });
  for (let step = 0; step < 4; step++) {
    assert.equal(state.step, step);
    assert.equal(state.phase, "examiner-speaking");
    for (const type of [
      "EXAMINER_FINISHED",
      "START_RESPONSE",
      "FINISH_RESPONSE",
      "PROCESSED",
    ] as const)
      state = sessionReducer(state, { type });
    if (step < 3) {
      assert.equal(state.phase, "next-stage");
      state = sessionReducer(state, { type: "NEXT" });
    }
  }
  assert.equal(state.phase, "completed");
  assert.equal(state.interrupted, false);
  assert.equal(sessionProgress(state.step, state.total, state.phase), 100);
});
test("interview connection recovery preserves the question; ending marks a partial session", () => {
  let state: SessionState = { phase: "candidate-speaking", step: 2, total: 4, interrupted: false };
  state = sessionReducer(state, { type: "FAIL" });
  assert.equal(state.phase, "connection-error");
  state = sessionReducer(state, { type: "RETRY" });
  assert.equal(state.phase, "connecting");
  assert.equal(state.step, 2);
  state = sessionReducer(state, { type: "END" });
  assert.equal(state.interrupted, true);
  assert.equal(state.phase, "completed");
  assert.deepEqual(sessionReducer(state, { type: "RESET", total: 1 }), initialSession(1));
});
test("local storage recovers safely from missing, malformed and invalid data", () => {
  assert.deepEqual(parseStoredState(null), defaultState);
  assert.deepEqual(parseStoredState("invalid-json"), defaultState);
  const restored = parseStoredState(
    JSON.stringify({
      profile: { name: "Test Pilot", target: 99, weeklyHours: -1 },
      theme: "dark",
      locale: "en",
      savedQuestions: ["q1", 123],
      records: [{ id: "bad" }],
      addedActivities: [{ href: "javascript:alert(1)" }],
    }),
  );
  assert.equal(restored.profile.name, "Test Pilot");
  assert.equal(restored.profile.target, 5);
  assert.equal(restored.profile.weeklyHours, 4);
  assert.equal(restored.theme, "dark");
  assert.deepEqual(restored.savedQuestions, ["q1"]);
  assert.deepEqual(restored.records, []);
  assert.deepEqual(restored.addedActivities, []);
  assert.equal("password" in restored, false);
});
test("weekly activity completion is scoped to a particular week", () => {
  assert.notEqual(activityKey("s1", "2026-11-30"), activityKey("s1", "2026-12-07"));
  assert.equal(sessionProgress(0, 0, "preparation"), 0);
});
