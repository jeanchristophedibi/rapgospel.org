// node --test src/lib/embed-listen.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { EMBED_LISTEN_SECONDS, heardAfter, nothingHeard } from "./embed-listen.ts";

const play = (id: string, from: number, to: number, state = nothingHeard) => {
  let next = state;
  for (let at = from; at <= to; at += 0.5) next = heardAfter(next, id, at);
  return next;
};

test("a title played on is counted once 30 seconds were heard", () => {
  assert.ok(play("a", 0, 29).seconds < EMBED_LISTEN_SECONDS);
  assert.ok(play("a", 0, 31).seconds >= EMBED_LISTEN_SECONDS);
});

test("a seek is not listening", () => {
  const heard = heardAfter(play("a", 0, 5), "a", 120); // jump to 2:00
  assert.ok(heard.seconds <= 5);
  assert.equal(heard.last, 120);
  assert.ok(play("a", 120, 130, heard).seconds < EMBED_LISTEN_SECONDS);
});

test("a pause repeats the position and adds nothing", () => {
  let state = play("a", 0, 10);
  const before = state.seconds;
  for (let i = 0; i < 40; i++) state = heardAfter(state, "a", 10);
  assert.equal(state.seconds, before);
});

test("another title starts again from zero", () => {
  const state = heardAfter(play("a", 0, 40), "b", 3);
  assert.deepEqual(state, { id: "b", last: 3, seconds: 0 });
});
