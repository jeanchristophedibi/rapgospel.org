// node --test src/lib/playlist-links.test.ts
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server.js";

registerHooks({ resolve: (name, context, next) => next(name === "./src/lib/image-hosts" ? `${name}.ts` : name, context) }); // next.config.ts leaves out the extension
const { default: nextConfig } = await import("../../next.config.ts");

test("a playlist's address, the one the app shares, opens that playlist in the app", async () => {
  for (const [from, to] of Object.entries({
    "/playlists/king-space-bbffae": "/sorties/king-space-bbffae",
    "/playlists/king-space-bbffae?utm_source=whatsapp&utm_medium=social": "/sorties/king-space-bbffae?utm_source=whatsapp&utm_medium=social",
    "/playlists/%C3%A9t%C3%A9": "/sorties/%C3%A9t%C3%A9",
    "/playlists": "/playlists",
    "/playlists/new": "/compte/playlists/nouvelle",
    "/playlists/king-space-bbffae/edit": "/compte/playlists/king-space-bbffae/modifier",
  })) {
    const answer = await unstable_getResponseFromNextConfig({ url: `https://rapgospel.org${from}`, nextConfig });
    assert.equal(answer.status, 307, from); // never 308: a browser would keep it for good
    assert.equal(answer.headers.get("location"), `https://app.rapgospel.org${to}`, from);
  }
});
