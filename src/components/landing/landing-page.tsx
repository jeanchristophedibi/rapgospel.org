import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Archivo, Geist_Mono, Inter } from "next/font/google";
import { getLandingData } from "@/data/landing-data";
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
  const { tracks: allTracks, artists, event, playlists, counts } = await getLandingData();
  const tracks = allTracks.slice(1);
  return (
    <div className={`lp ${inter.variable} ${geistMono.variable} ${archivo.variable}`}>
      <header className="top">
        <div className="wrap">
          <Link className="brand" href="/" aria-label="Rap Gospel, accueil">
            <Image src="/brand/mark-light.png" alt="" width={40} height={40} />
            <span><b>Rap Gospel</b></span>
          </Link>
          <nav className="nav" aria-label="Navigation principale">
            <Link href="/tracks">Écouter</Link>
            <Link href="/artists">La scène</Link>
            <Link href="/events">Événements</Link>
            <Link href="/store">Merch</Link>
          </nav>
          <Link className="pill pill-lime" href="/dashboard">Espace artiste</Link>
        </div>
        <Motion />
      </header>

      <main>
        <section className="hero">
          <span className="echo" aria-hidden="true">Gospel</span>
          <span className="echo b" aria-hidden="true">2026</span>
          <div className="wrap">
            <div className="ticket-card sticker disp" aria-hidden="true"><div><span>Saison<br />2026</span><small className="mono">Rap Gospel</small></div></div>
            <span className="kick mono">Rap chrétien francophone</span>
            <h1 className="disp">{["Le", "rap", "qui", "porte", "la"].map((w, i) => <span key={w} className="w" style={{ "--i": i } as CSSProperties}>{w} </span>)}<span className="w lime" style={{ "--i": 5 } as CSSProperties}>foi.</span></h1>
            <p className="lead">Des sons, des messages et des témoignages. À écouter, à partager, à vivre en vrai.</p>
            <div className="cta">
              <Link className="pill pill-lime" href="/tracks">Écouter maintenant</Link>
              <Link className="pill pill-out" href="/artists">Découvrir la scène</Link>
            </div>
          </div>
        </section>

        <section className="sec stats">
          <div className="wrap">
            <h2 className="disp rise">Quelle <span className="lime">scène</span>.</h2>
            <div className="grid">
              <div className="ticket-card big rise">
                <div><div className="t disp">Des sons à écouter</div><p className="s">Au catalogue en ce moment</p></div>
                <div className="n" data-count={counts.tracks}>{counts.tracks}</div>
              </div>
              <div className="tiles">
                <div className="tile rise"><span>Artistes sur la scène</span><b data-count={counts.artists}>{counts.artists}</b></div>
                <div className="tile rise"><span>Playlists à suivre</span><b data-count={counts.playlists}>{counts.playlists}</b></div>
                <div className="tile rise"><span>Festival à venir</span><b>1</b></div>
                <div className="tile rise"><span>Designs de t-shirts</span><b data-count={6}>6</b></div>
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

        <section className="sec listen" id="ecouter">
          <span className="echo dark" aria-hidden="true">Message</span>
          <div className="wrap">
            <h2 className="disp rise">Chaque son a un message</h2>
            <p className="sub">Le pourquoi du son et le témoignage derrière, écrits par l&apos;artiste.</p>
            <article className="player rise"><Wave /></article>
            <div className="facts">
              <div className="fact rise"><i>?</i><div><b>Pourquoi ce son</b><span>Le message que l&apos;artiste veut faire passer.</span></div></div>
              <div className="fact rise"><i>✦</i><div><b>Le témoignage derrière</b><span>Ce qui a été vécu, ce qui a changé.</span></div></div>
            </div>
            <ul className="tl">
              {tracks.map((tr) => (
                <li key={tr.slug} className="rise">
                  <Link href={`/tracks/${tr.slug}`}><span className="n">{tr.title}</span><span className="a">{tr.artist}</span></Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="sec" id="scene">
          <div className="wrap">
            <h2 className="disp rise">Pour ceux qui la font <span className="lime">vivre</span></h2>
            <div className="roles">
              <div className="role hi rise"><span className="mono">Rappeurs</span><div><h3 className="disp">Ta musique, ton message</h3><p>Publie tes sons, raconte l&apos;histoire derrière chaque titre.</p></div></div>
              <div className="role rise"><span className="mono lime">Beatmakers</span><div><h3 className="disp">Le beatstore</h3><p>Vends tes prods aux artistes de la scène.</p></div></div>
              <div className="role rise"><span className="mono lime">Églises et collectifs</span><div><h3 className="disp">Tes événements</h3><p>Publie un concert, vends des billets, accueille.</p></div></div>
            </div>
            <ul className="names" aria-label="Artistes">
              {artists.map((a) => <li key={a.name}><Link href={a.username ? `/artists/${a.username}` : "/artists"}>{a.name}</Link></li>)}
            </ul>
          </div>
        </section>

        <section className="sec event" id="evenements">
          <div className="wrap">
            <article className="ticket-card tilt">
              <span className="echo dark" aria-hidden="true">{event.title.split(" ")[0]}</span>
              <div>
                <span className="mono">{[event.venue, event.city].filter(Boolean).join(" · ")}</span>
                <h2 className="disp rise" style={{ marginTop: 12 }}>{event.title}</h2>
                <p className="meta">{event.description.length > 220 ? `${event.description.slice(0, 220)}…` : event.description}</p>
                {event.highlights.length > 0 && <div className="chips">{event.highlights.map((h) => <span key={h}>{h}</span>)}</div>}
              </div>
              <div className="bubble">
                {event.ticket ? <><span className="mono" style={{ color: "var(--mute)" }}>{event.ticket.split(" · ")[0]}</span><b>{event.ticket.split(" · ")[1]}</b></> : <span className="mono" style={{ color: "var(--mute)" }}>Billets</span>}
                <Link className="pill pill-lime" href={`/events/${event.slug}`}>Réserver</Link>
              </div>
            </article>
            <ul className="pl" aria-label="Playlists">
              {playlists.map((p) => <li key={p.title} className="rise"><b>{p.title}</b><span>{p.description}</span></li>)}
            </ul>
          </div>
        </section>

        <section className="sec merch" id="merch">
          <div className="wrap">
            <div>
              <span className="mono" style={{ color: "var(--dim)" }}>Merch</span>
              <h2 className="disp rise" style={{ marginTop: 12 }}>Faith over fear</h2>
              <p>T-shirts oversize : le monogramme discret devant, le message dans le dos.</p>
              <Link className="pill pill-ink" href="/store">Voir la boutique</Link>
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
              <li className="rise"><b>Mes événements</b><span>Crée, publie, vends des billets.</span></li>
              <li className="rise"><b>Ma boutique</b><span>Musique, merch et services au même endroit.</span></li>
              <li className="rise"><b>Mes ventes</b><span>Ce qui se vend et ce qui t&apos;est dû.</span></li>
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
  );
}
