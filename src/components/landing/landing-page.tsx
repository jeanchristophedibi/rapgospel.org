import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Archivo, Geist_Mono, Inter } from "next/font/google";
import { getLandingData } from "@/data/landing-data";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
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
  const { tracks: allTracks, artists, playlists, counts } = await getLandingData();
  const tracks = allTracks.slice(1);
  const first = allTracks[0];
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
            <div className="ticket-card sticker disp" aria-hidden="true"><div><span>Saison{" "}<br />2026</span><small className="mono">Rap Gospel</small></div></div>
            <h1 className="disp">{["Le", "rap", "qui", "porte", "la"].map((w, i) => <span key={w} className="w" style={{ "--i": i } as CSSProperties}>{w} </span>)}<span className="w lime" style={{ "--i": 5 } as CSSProperties}>foi.</span></h1>
            <p className="lead">Des sons, des messages et des témoignages. À écouter, à partager, à vivre en vrai.</p>
            <div className="cta">
              <Link className="pill pill-lime" href="/tracks">Écouter maintenant</Link>
              <Link className="pill pill-out" href="/artists">Découvrir la scène</Link>
            </div>
            {first && (
              <Link className="now" href={`/tracks/${first.slug}`}>
                <span className="cv" aria-hidden="true">{first.cover ? <ImageWithFallback src={first.cover} alt="" width={64} height={64} /> : first.title.charAt(0)}</span>
                <span className="tx"><span className="mono">À l&apos;écoute</span><b>{first.title}</b><span>{first.artist}</span></span>
                <span className="go" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg></span>
              </Link>
            )}
          </div>
        </section>

        <section className="sec stats">
          <div className="wrap">
            <h2 className="disp rise">Quelle <span className="lime">scène</span>.</h2>
            <div className="grid">
              <div className="ticket-card big rise">
                {counts.tracks > 0
                  ? <div><div className="t disp">Des sons à écouter</div><p className="s">Au catalogue en ce moment</p></div>
                  : <div><div className="t disp">Des artistes à découvrir</div><p className="s">Sur la scène en ce moment</p></div>}
                <div className="n" data-count={counts.tracks > 0 ? counts.tracks : counts.artists}>{counts.tracks > 0 ? counts.tracks : counts.artists}</div>
              </div>
              <div className="tiles">
                {counts.tracks > 0 && <div className="tile rise"><span>Artistes sur la scène</span><b data-count={counts.artists}>{counts.artists}</b></div>}
                {counts.playlists > 0 && <div className="tile rise"><span>Playlists à suivre</span><b data-count={counts.playlists}>{counts.playlists}</b></div>}
                <div className={(Number(counts.tracks > 0) + Number(counts.playlists > 0)) % 2 === 0 ? "tile rise wide" : "tile rise"}><span>Designs de t-shirts</span><b data-count={6}>6</b></div>
              </div>
            </div>
          </div>
        </section>

        <section className="sec reveal">
          <div className="wrap">
            <h2 className="disp rise">Ton verset <br /><span className="lime">du jour</span> est</h2>
            <div className="orbit">
              <Orbit />
              <div className="num disp">98:4</div>
            </div>
            <Reveal />
          </div>
        </section>

        <section className="sec listen" id="écouter">
          <span className="echo dark" aria-hidden="true">Message</span>
          <div className="wrap">
            <h2 className="disp rise">Chaque son a un message</h2>
            <p className="sub">Le pourquoi du son et le témoignage derrière, écrits par l&apos;artiste.</p>
            <article className="player rise"><Wave /></article>
            <div className="facts">
              <div className="fact rise"><i>?</i><div><b>Pourquoi ce son</b><span>Le message que l&apos;artiste veut faire passer.</span></div></div>
              <div className="fact rise"><i>✦</i><div><b>Le témoignage derrière</b><span>Ce qui a été vécu, ce qui a changé.</span></div></div>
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
            <h2 className="disp rise">Pour ceux qui la font <span className="lime">vivre</span></h2>
            <div className="roles">
              <div className="role hi rise"><span className="mono">Rappeurs</span><div><h3 className="disp">Ta musique, ton message</h3><p>Publie tes sons, raconte l&apos;histoire derrière chaque titre.</p></div></div>
              <div className="role rise"><span className="mono lime">Auditeurs</span><div><h3 className="disp">Ta playlist</h3><p>Sauvegarde et partage les sons qui te touchent.</p></div></div>
              <div className="role rise"><span className="mono lime">Labels</span><div><h3 className="disp">Ton catalogue</h3><p>Rassemble tes artistes et leurs sorties.</p></div></div>
            </div>
            <ul className="names" aria-label="Artistes">
              {artists.map((a) => <li key={a.name}><Link href={a.username ? `/artists/${a.username}` : "/artists"}>{a.name}</Link></li>)}
            </ul>
          </div>
        </section>

        {playlists.length > 0 && <section className="sec" id="playlists">
          <div className="wrap">
            <h2 className="disp rise">Les <span className="lime">playlists</span></h2>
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
              <p>T-shirts oversize : le monogramme discret devant, le message dans le dos.</p>
            </div>
            <div>
              <div className="shot zoom"><Image src="/brand/merch.jpg" alt="Six t-shirts oversize blancs, noirs, gris et crème avec des messages comme Faith over fear" width={1280} height={853} /></div>
              <p className="mono cap">Maquettes de la collection</p>
            </div>
          </div>
        </section>

        <section className="sec end">
          <span className="echo" aria-hidden="true">Jouer</span>
          <div className="wrap">
            <h2 className="disp rise">À toi de <span className="lime">jouer</span></h2>
            <p className="url mono">dashboard.rapgospel.org</p>
            <div className="cta"><Link className="pill pill-lime" href="/dashboard">Ouvrir mon espace artiste</Link></div>
            <ul className="feat">
              <li className="rise"><b>Mes morceaux</b><span>Un son, sa pochette, son message et son témoignage.</span></li>
              <li className="rise"><b>Mes playlists</b><span>Crée et partage tes sélections.</span></li>
              <li className="rise"><b>Mon profil</b><span>Photo, bio, liens et réseaux au même endroit.</span></li>
              <li className="rise"><b>Mes sorties</b><span>Albums, EP et singles, avec leurs pochettes.</span></li>
            </ul>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <Image src="/brand/mark-light.png" alt="Rap Gospel" width={40} height={40} />
          <nav aria-label="Pied de page">
            <Link href="/about">À propos</Link><Link href="/contact">Contact</Link><Link href="/privacy">Confidentialité</Link><Link href="/cookies">Cookies</Link><Link href="/terms_and_conditions">Conditions</Link>
          </nav>
          <span className="mono">Rap Gospel</span>
        </div>
      </footer>
    </div>
    </>
  );
}
