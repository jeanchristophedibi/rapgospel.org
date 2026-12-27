import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Archivo, Geist_Mono, Inter } from "next/font/google";
import { getLandingData } from "@/data/landing-data";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { serverLocale } from "@/lib/server-locale";
import { WEB_APP } from "@/lib/site";
import { homeCopy } from "./copy";
import { LpFooter } from "./lp-footer";
import { Motion } from "./motion";
import { Reveal } from "./reveal";
import { Wave } from "./wave";
import "./landing.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], style: ["normal", "italic"], axes: ["wdth"] });

function Orbit() {
  return (
    <svg viewBox="0 0 560 560" fill="none" aria-hidden="true">
      <ellipse cx="280" cy="280" rx="250" ry="195" transform="rotate(-24 280 280)" stroke="rgba(255,255,255,.4)" />
      <ellipse cx="280" cy="280" rx="235" ry="160" transform="rotate(32 280 280)" stroke="rgba(255,255,255,.4)" />
      <circle cx="120" cy="120" r="7" fill="#A4EE22" />
      <path d="M452 452c0-14 8-22 22-22-14 0-22-8-22-22 0 14-8 22-22 22 14 0 22 8 22 22z" fill="#A4EE22" />
    </svg>
  );
}

export async function LandingPage() {
  const [{ tracks: allTracks, featured, artists, playlists, counts }, locale] = await Promise.all([getLandingData(), serverLocale()]);
  const c = homeCopy(locale);
  const tracks = allTracks.slice(1);
  const first = allTracks[0];
  const tiles = [
    { label: c.artistsTile, n: counts.tracks > 0 ? counts.artists : 0 }, // without tracks the artists are the big number
    { label: c.releasesTile, n: counts.releases },
    { label: c.playlistsTile, n: counts.playlists },
  ].filter((tile) => tile.n > 0);
  return (
    <>
    <NavbarSection />
    <div className={`lp ${inter.variable} ${geistMono.variable} ${archivo.variable}`}>
      <Motion />

      <main>
        <section className="hero">
          <span className="echo" aria-hidden="true">Gospel</span>
          <span className="echo b" aria-hidden="true">2026</span>
          <div className="wrap">
            <div className="ticket-card sticker disp" aria-hidden="true"><div><span>{c.season}{" "}<br />2026</span><small className="mono">Rap Gospel</small></div></div>
            <h1 className="disp">{c.title.map((w, i) => <span key={w} className="w" style={{ "--i": i } as CSSProperties}>{w} </span>)}<span className="w lime" style={{ "--i": c.title.length } as CSSProperties}>{c.titleEnd}</span></h1>
            <p className="lead">{c.lead}</p>
            <div className="cta">
              <Link className="pill pill-lime" href="/tracks" data-app="/titres">{c.listenNow}</Link>
              <Link className="pill pill-out" href="/artists" data-app="/artistes">{c.discover}</Link>
            </div>
            {first && (
              <Link className="now" href={`/tracks/${first.slug}`} data-app="/titres">
                <span className="cv" aria-hidden="true">{first.cover ? <ImageWithFallback src={first.cover} alt="" width={64} height={64} /> : first.title.charAt(0)}</span>
                <span className="tx"><span className="mono">{c.nowPlaying}</span><b>{first.title}</b><span>{first.artist}</span></span>
                <span className="go" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg></span>
              </Link>
            )}
          </div>
        </section>

        <section className="sec stats">
          <div className="wrap">
            <h2 className="disp rise">{c.statsTitle[0]} <span className="lime">{c.statsTitle[1]}</span>{c.statsTitle[2]}</h2>
            <div className="grid">
              <div className="ticket-card big rise">
                {counts.tracks > 0
                  ? <div><div className="t disp">{c.tracksBig}</div><p className="s">{c.tracksSmall}</p></div>
                  : <div><div className="t disp">{c.artistsBig}</div><p className="s">{c.artistsSmall}</p></div>}
                <div className="n" data-count={counts.tracks > 0 ? counts.tracks : counts.artists}>{counts.tracks > 0 ? counts.tracks : counts.artists}</div>
              </div>
              <div className="tiles">
                {/* Only real numbers; with an odd count the last tile takes the full width. */}
                {tiles.map((tile, i) => (
                  <div key={tile.label} className={tiles.length % 2 && i === tiles.length - 1 ? "tile rise wide" : "tile rise"}><span>{tile.label}</span><b data-count={tile.n}>{tile.n}</b></div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="sec reveal">
          <div className="wrap">
            <h2 className="disp rise">{c.verseTitle[0]} <br /><span className="lime">{c.verseTitle[1]}</span> {c.verseTitle[2]}</h2>
            <Reveal orbit={<Orbit />} verse={c.verse} verseRef={c.verseRef} ready={c.ready} reveal={c.reveal} />
          </div>
        </section>

        <section className="sec listen" id="écouter">
          <span className="echo dark" aria-hidden="true">{c.messageEcho}</span>
          <div className="wrap">
            <h2 className="disp rise">{c.messageTitle}</h2>
            <p className="sub">{c.messageSub}</p>
            {featured && <article className="player rise"><Wave track={featured} /></article>}
            <div className="facts">
              <div className="fact rise"><i>?</i><div><b>{c.whyTitle}</b><span>{c.whyText}</span></div></div>
              <div className="fact rise"><i>✦</i><div><b>{c.storyTitle}</b><span>{c.storyText}</span></div></div>
            </div>
            {tracks.length > 0 && <ul className="tl">
              {tracks.map((tr) => (
                <li key={tr.slug} className="rise">
                  <Link href={`/tracks/${tr.slug}`}><span className="n">{tr.title}</span><span className="a">{tr.artist}</span></Link>
                </li>
              ))}
            </ul>}
          </div>
        </section>

        <section className="sec" id="scene">
          <div className="wrap">
            <h2 className="disp rise">{c.sceneTitle[0]} <span className="lime">{c.sceneTitle[1]}</span></h2>
            <div className="roles">
              <div className="role hi rise"><span className="mono">{c.rappers}</span><div><h3 className="disp">{c.rappersTitle}</h3><p>{c.rappersText}</p><a className="role-link" href={`${WEB_APP}/espace`} target="_blank" rel="noopener">{c.rappersLink}</a></div></div>
              <div className="role rise"><span className="mono lime">{c.listeners}</span><div><h3 className="disp">{c.listenersTitle}</h3><p>{c.listenersText}</p><a className="role-link" href={`${WEB_APP}/inscription`} target="_blank" rel="noopener">{c.listenersLink}</a></div></div>
              <div className="role rise"><span className="mono lime">{c.labels}</span><div><h3 className="disp">{c.labelsTitle}</h3><p>{c.labelsText}</p><Link className="role-link" href="/contact">{c.labelsLink}</Link></div></div>
            </div>
            <ul className="names" aria-label={c.artists}>
              {artists.map((a) => <li key={a.name}><Link href={a.username ? `/artists/${a.username}` : "/artists"}>{a.name}</Link></li>)}
            </ul>
          </div>
        </section>

        {playlists.length > 0 && <section className="sec" id="playlists">
          <div className="wrap">
            <h2 className="disp rise">{c.playlistsTitle[0]} <span className="lime">{c.playlistsTitle[1]}</span></h2>
            <ul className="pl" aria-label="Playlists">
              {playlists.map((p) => <li key={p.title} className="rise"><b>{p.title}</b><span>{p.description}</span></li>)}
            </ul>
          </div>
        </section>}

        <section className="sec merch" id="merch">
          <div className="wrap">
            <div>
              <span className="mono" style={{ color: "var(--dim)" }}>Merch</span>
              <h2 className="disp rise" style={{ marginTop: 12 }}>Faith over fear</h2>
              <p>{c.merchText}</p>
            </div>
            <div>
              <div className="shot zoom"><Image src="/brand/merch.jpg" alt={c.merchAlt} width={1280} height={853} /></div>
              <p className="mono cap">{c.merchCaption}</p>
            </div>
          </div>
        </section>

        <section className="sec event" id="app">
          <div className="wrap">
            <div className="ticket-card rise">
              <div>
                <h2 className="disp">{c.appTitle}</h2>
                <p className="meta">{c.appText}</p>
              </div>
              <div className="bubble">
                <span className="mono lime">{c.appPhones}</span>
                <Link className="pill pill-lime" href="/app">{c.appLink}</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="sec end">
          <span className="echo" aria-hidden="true">{c.endEcho}</span>
          <div className="wrap">
            <h2 className="disp rise">{c.endTitle[0]} <span className="lime">{c.endTitle[1]}</span></h2>
            <p className="url mono">app.rapgospel.org</p>
            <div className="cta">
              <a className="pill pill-lime" href={`${WEB_APP}/espace`} target="_blank" rel="noopener">{c.artistSpace}</a>
              <a className="pill pill-out" href={`${WEB_APP}/inscription`} target="_blank" rel="noopener">{c.listenerAccount}</a>
            </div>
            <ul className="feat">
              {c.features.map(([title, text]) => <li key={title} className="rise"><b>{title}</b><span>{text}</span></li>)}
            </ul>
          </div>
        </section>
      </main>

      <LpFooter />
    </div>
    </>
  );
}
