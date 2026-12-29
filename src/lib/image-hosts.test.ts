import assert from "node:assert/strict";
import { test } from "node:test";
import { lightPhoto } from "./image-hosts.ts";

test("our photos are served lighter, those from elsewhere as they are", () => {
  const ours = "https://rapgospel.org/media/avatars/a b.jpg", copy = "/_next/image?url=https%3A%2F%2Frapgospel.org%2Fmedia%2Favatars%2Fa%20b.jpg";
  assert.deepEqual(lightPhoto(ours), { src: `${copy}&w=256&q=75` });
  assert.deepEqual(lightPhoto(ours, "50vw"), { sizes: "50vw", srcSet: `${copy}&w=384&q=75 384w, ${copy}&w=640&q=75 640w, ${copy}&w=1080&q=75 1080w`, src: `${copy}&w=640&q=75` });
  for (const src of ["https://i.scdn.co/image/x", "https://i.ytimg.com/vi/x/hq.jpg", "https://rapgospel.org.exemple.com/media/x.jpg", "/images/default-sq1.jpg"]) assert.deepEqual(lightPhoto(src, "50vw"), { src });
});
