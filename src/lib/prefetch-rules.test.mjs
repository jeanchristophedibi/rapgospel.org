// Run: node --test src/lib/prefetch-rules.test.mjs   (Node 24 reads the .ts file directly)
import assert from "node:assert/strict";
import { test } from "node:test";
import { prefetchBudget, prefetchTarget } from "./prefetch-rules.ts";

const origin = "https://rapgospel.org";
const target = (href, extra = {}) => prefetchTarget({ href, ...extra }, origin);

test("public catalogue pages are prefetched", () => {
  for (const path of ["/", "/tracks", "/tracks?tag=rap-gospel", "/tracks/happier-lynn", "/artists/lynn", "/playlists/x", "/releases/x", "/albums", "/about"]) {
    assert.equal(target(path), path);
  }
  assert.equal(target("https://rapgospel.org/artists/lynn#bio"), "/artists/lynn");
});

test("session, state-changing and foreign links are left alone", () => {
  for (const href of ["/dashboard", "/users/sign_in", "/api/auth/sign-out", "/api/backend/tracks", "/tracks/new", "/playlists/new", "/artists/recommend", "/tracks/x/edit", "/lynn/followers", "https://open.spotify.com/track/1", "mailto:a@b.c", "//evil.example/tracks"]) {
    assert.equal(target(href), null, href);
  }
  assert.equal(target("/tracks", { target: "_blank" }), null);
  assert.equal(target("/tracks", { download: true }), null);
});

test("the data plan is respected", () => {
  assert.equal(prefetchBudget(undefined), "all"); // Safari and Firefox do not expose the connection
  assert.equal(prefetchBudget({ effectiveType: "4g" }), "all");
  assert.equal(prefetchBudget({ effectiveType: "3g" }), "intent");
  assert.equal(prefetchBudget({ effectiveType: "slow-2g" }), "none");
  assert.equal(prefetchBudget({ effectiveType: "4g", saveData: true }), "none");
});
