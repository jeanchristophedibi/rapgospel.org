import assert from "node:assert/strict";
import { test } from "node:test";
import { de, longestWord } from "./artist-name.ts";

test("« de » before a vowel", () => {
  assert.deepEqual(["Othaka", "EMMANUEL KING", "Élie", "Œuvre", "Åsa", "yann faith's", "Lynn"].map(de), ["d'Othaka", "d'EMMANUEL KING", "d'Élie", "d'Œuvre", "d'Åsa", "de yann faith's", "de Lynn"]);
});
test("the longest word sets the size of a name, never the whole name", () => {
  assert.equal(longestWord("EMMANUEL KING"), longestWord("EMMANUEL"));
  assert.ok(Math.abs(longestWord("EMMANUEL") - 7.73) < 0.5); // measured in the browser
  assert.ok(Math.abs(longestWord("Mschiméa") - 6.61) < 0.5);
});
