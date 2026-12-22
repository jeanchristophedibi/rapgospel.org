// node --test src/lib/lyrics-line.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { currentLine } from "./lyrics-line.ts";

test("the line being sung is the last one started", () => {
  const lines = [{ t: 4, text: "Un" }, { t: null, text: "" }, { t: 9.5, text: "Deux" }, { t: null, text: "Trois" }];
  assert.equal(currentLine(lines, 0), -1);
  assert.equal(currentLine(lines, 4), 0);
  assert.equal(currentLine(lines, 9.4), 2); // a quarter of a second early: the eye reads ahead
  assert.equal(currentLine(lines, 60), 2);
});
