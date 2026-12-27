// node --test src/lib/chercher-titre.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { correspond, motDe } from "./chercher-titre.ts";

const x = { titre: "Été de grâce", nom: "Lynn", invites: [{ nom: "Sonikaa" }], genres: ["rap-gospel", "coupe-decale"] };

test("un mot, avec ou sans accents, dans le titre, l'artiste ou un invité", () => {
  for (const q of ["", "  ", "ete", "ÉTÉ", "grace", "lynn", " sonik"]) assert.ok(correspond(x, q), q);
  assert.ok(!correspond(x, "zzz"));
});
test("un genre se cherche en entier", () => {
  for (const q of ["rap gospel", "rap-gospel", "Coupé décalé"]) assert.ok(correspond(x, q), q);
  for (const q of ["rap", "gospel"]) assert.ok(!correspond(x, q), q);
});
test("le mot vient de l'adresse", () => {
  const mot = (adresse: string) => motDe(new URLSearchParams(adresse));
  assert.deepEqual([mot("q=l%C3%A9a"), mot("tag=coupe-decale"), mot("q=a&tag=b"), mot("utm_source=x")], ["léa", "coupe decale", "a", ""]);
});
