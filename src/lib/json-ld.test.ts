// node --test src/lib/json-ld.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { albumJsonLd, articleJsonLd, artistJsonLd, jsonLdText, trackJsonLd } from "./json-ld.ts";

const site = "https://rapgospel.org";
const cover = (large: string) => ({ small: large, medium: large, large, cropped_image: large });
const user = { username: "lynn", full_name: "Lynn", name: "Lynn", avatar_url: cover("/images/default-sq1.jpg") };
const track = { slug: "ma foi", title: "Ma foi", user, duration: 215, cover_url: cover("/media/a.jpg") };
const plain = (data: object) => JSON.parse(jsonLdText(data));

test("a title cannot close the script tag, and reads the same once parsed", () => {
  const title = "</script><script>alert(1)</script><!--";
  const text = jsonLdText(trackJsonLd(site, { ...track, title }, null));
  assert.ok(!text.includes("<"));
  assert.equal(JSON.parse(text).name, title);
});

test("track: only what is known", () => {
  assert.deepEqual(plain(trackJsonLd(site, track, "2026-05-01T00:00:00Z")), {
    "@context": "https://schema.org", "@type": "MusicRecording", name: "Ma foi", genre: "Rap gospel", url: "https://rapgospel.org/tracks/ma%20foi", image: "https://rapgospel.org/media/a.jpg",
    duration: "PT215S", datePublished: "2026-05-01", byArtist: { "@type": "MusicGroup", name: "Lynn", url: "https://rapgospel.org/artists/lynn" },
  });
  const bare = plain(trackJsonLd(site, { ...track, duration: null, cover_url: cover("https://x.test/images/default/default-sq1.jpg") }, "bientôt"));
  assert.deepEqual(Object.keys(bare), ["@context", "@type", "name", "genre", "url", "byArtist"]);
});

test("no e-mail address, even used as a name or a link", () => {
  assert.equal(plain(trackJsonLd(site, { ...track, user: { ...user, full_name: "moi@exemple.com" } }, null)).byArtist, undefined);
  assert.deepEqual(plain(artistJsonLd(site, { ...user, bio: "", platform_links: [{ url: "mailto:moi@exemple.com" }, { url: "https://x.test/lynn" }] })).sameAs, ["https://x.test/lynn"]);
});

test("artist: the bio, 200 characters at most, and none when it holds an e-mail address", () => {
  const artist = (bio: string) => plain(artistJsonLd(site, { ...user, bio, platform_links: [] }));
  assert.equal(artist("Rappeuse.").description, "Rappeuse.");
  assert.equal(artist("a".repeat(300)).description.length, 200);
  assert.equal(artist(`${"a".repeat(250)} moi@exemple.com`).description, undefined);
  assert.equal(artist("").description, undefined);
  assert.equal(artist("").genre, "Rap gospel");
});

test("album: one address whatever the page, and its tracks", () => {
  const album = plain(albumJsonLd(site, { ...track, slug: "ep-1", kind: "ep", release_date: "2026-05-01T00:00:00+00:00", tracks: [track] }));
  assert.equal(album.url, "https://rapgospel.org/releases/ep-1");
  assert.equal(album.albumReleaseType, "https://schema.org/EPRelease");
  assert.deepEqual([album.numTracks, album.track[0].name], [1, "Ma foi"]);
});

test("article: only what is known, and its title cannot close the script tag", () => {
  const article = { slug: "portrait", title: "</script>Portrait", excerpt: "", created_at: "2026-12-01T23:30:00+00:00", category: null, cover_url: cover("/images/default-sq1.jpg") };
  assert.ok(!jsonLdText(articleJsonLd(site, article)).includes("<"));
  assert.deepEqual(plain(articleJsonLd(site, article)), {
    "@context": "https://schema.org", "@type": "Article", headline: "</script>Portrait", url: "https://rapgospel.org/articles/portrait", datePublished: "2026-12-01",
  });
});
