// node --test src/lib/share-card.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { cardFormat, cardLink, clampText, FORMATS, titleSize } from "./share-card.ts";

test("formats: three sizes, anything else falls back to square", () => {
  assert.deepEqual([FORMATS.square, FORMATS.story, FORMATS.wide].map((f) => [f.width, f.height]), [[1080, 1080], [1080, 1920], [1200, 630]]);
  assert.equal(cardFormat("story"), "story");
  assert.equal(cardFormat("toString"), "square");
  assert.equal(cardFormat(null), "square");
});

test("link: the smart link with the same title, else the track page", () => {
  const links = [{ title: "Autre", public_url: "https://rapgospel.org/smart-link/a/projects/autre" }, { title: "ALLELUIA !", public_url: "https://rapgospel.org/smart-link/a/projects/alleluia" }];
  assert.equal(cardLink({ slug: "alleluia", title: "Alléluia" }, links, "https://rapgospel.org"), "https://rapgospel.org/smart-link/a/projects/alleluia");
  assert.equal(cardLink({ slug: "grace", title: "Grâce" }, links, "https://rapgospel.org"), "https://rapgospel.org/tracks/grace");
  assert.equal(cardLink({ slug: "x", title: "X" }, [{ title: "X", public_url: "javascript:alert(1)" }, null], "https://rapgospel.org"), "https://rapgospel.org/tracks/x");
});

test("a very long title shrinks and is cut, never past the card", () => {
  const long = "Le jour où la grâce a frappé à ma porte et que tout a changé pour toujours dans ma vie";
  assert.equal(titleSize("Grâce", 120), 120);
  assert.equal(titleSize(long, 120), 54);
  assert.equal([...clampText(long, 60)].length, 60);
  assert.ok(clampText(long, 60).endsWith("…"));
  assert.equal(clampText("Alléluia", 60), "Alléluia");
});
