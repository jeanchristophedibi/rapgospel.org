import assert from "node:assert/strict";
import { test } from "node:test";
import { releaseDate } from "./release-date.ts";

test("the day a title was added is not its release, unless it was sent to Rap Gospel", () => {
  const added = { created_at: "2026-12-29T09:00:00+00:00" };
  assert.equal(releaseDate({ ...added, source: "external", release_date: "2024-05-01" }), "2024-05-01");
  assert.equal(releaseDate({ ...added, source: "external", release_date: null }), "");
  assert.equal(releaseDate({ ...added, source: "hosted", release_date: null }), "2026-12-29");
  assert.equal(releaseDate(added), ""); // an album: the API gives no source
});
