// node --test src/lib/share-card.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { cardFormat, cardLink, clampText, fitTitle, FORMATS, titleSize } from "./share-card.ts";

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

test("the whole title holds: no word wider than its place", () => {
  assert.ok(fitTitle("CONSECRATION", 84, 546, 3) * 8.97 < 546); // 8.97: its real width in the font; it was cut at « CONSECRATI »
  assert.ok(fitTitle("CONSECRATION", 128, 940, 3) * 8.97 < 940);
  assert.equal(fitTitle("Grâce", 84, 546, 3), 84); // what already held does not change
  assert.equal(fitTitle("LOUANGE TRAP 1 #VENEZVOIR", 84, 546, 3), titleSize("LOUANGE TRAP 1 #VENEZVOIR", 84));
  assert.equal(fitTitle("RÉCONCILIATION", 84, 546, 3), fitTitle("RECONCILIATION", 84, 546, 3));
  const long = "Le jour où la grâce a frappé à ma porte (feat. Divine Troupe) ".repeat(2).slice(0, 120);
  assert.ok(fitTitle(long, 84, 546, 3) > 20 && fitTitle(long, 84, 546, 3) < titleSize(long, 84)); // smaller, still readable, on three lines
  assert.equal(fitTitle("W".repeat(60), 84, 546, 3), 20); // stops there, and the word breaks
});
