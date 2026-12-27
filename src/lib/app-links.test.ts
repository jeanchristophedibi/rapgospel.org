// node --test src/lib/app-links.test.ts
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server.js";

registerHooks({ resolve: (name, context, next) => next(name === "./src/lib/image-hosts" ? `${name}.ts` : name, context) }); // next.config.ts leaves out the extension
const { default: nextConfig } = await import("../../next.config.ts");
const APP = "https://app.rapgospel.org";
const ask = (address: string) => unstable_getResponseFromNextConfig({ url: `https://rapgospel.org${address}`, nextConfig });

test("the former addresses of the signed-in space go straight to the app", async () => {
  for (const address of ["/dashboard", "/dashboard/followers", "/dashboard/projects/new", "/dashboard/settings?x=1", "/dashboard/purchases/12", "/tracks/new", "/tracks/consecration/edit", "/releases/mon-ep/edit", "/lynn/settings/profile",
    "/users/sign_in?next=https%3A%2F%2Frapgospel.org%2Ftracks", "/users/password/edit?token=a%2Bb&email=awa%40exemple.test", "/users/invitation/accept?token=x", "/conversations/12", "/account_connections/3/approve", "/sales/4", "/admin"]) {
    const answer = await ask(address);
    assert.equal(answer.status, 307, address); // never 308: a browser would keep it for good
    assert.equal(answer.headers.get("location"), APP + address);
  }
  assert.equal((await ask("/articles/new")).headers.get("location"), `${APP}/compte`);
});
test("the pages of the site stay on the site", async () => {
  for (const address of ["/", "/tracks", "/tracks/consecration", "/artists/lynn", "/articles/mon-article", "/releases", "/app", "/users/signed-in", "/lynn", "/api/backend/tracks"]) assert.equal((await ask(address)).headers.get("location"), null, address);
});
