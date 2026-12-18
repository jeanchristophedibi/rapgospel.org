import Image from "next/image";
import Link from "next/link";
import { Geist_Mono, Inter } from "next/font/google";
import { mockArtists, mockEvent, mockPlaylists, mockTracks } from "@/data/landing-mock";
import { Wave } from "./wave";
import "./landing.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export function LandingPage() {
  return (
    <div className={`lp ${inter.variable} ${geistMono.variable}`}>
      <header className="top">
        <div className="wrap">
          <Link className="brand" href="/" aria-label="Rap Gospel, accueil">
            <Image src="/brand/mark-light.png" alt="" width={40} height={40} />
            <span>Rap Gospel<small>by Dibi</small></span>
          </Link>
          <nav className="nav" aria-label="Navigation principale">
            <Link href="/tracks">Écouter</Link>
            <Link href="/artists">La scène</Link>
            <Link href="/events">Événements</Link>
            <Link href="/store">Merch</Link>
          </nav>
          <Link className="btn btn-accent" href="/dashboard">Espace artiste</Link>
        </div>
      </header>

      <main>
        <section className="hero">
          <Image className="big" src="/brand/mark-light.png" alt="" width={560} height={560} priority />
          <div className="wrap">
            <div className="rule" />
            <h1>Le rap qui porte la foi.</h1>
            <p className="lead">Des sons, des messages et des témoignages du rap gospel francophone. À écouter, à partager, à vivre en vrai.</p>
            <div className="cta">
              <Link className="btn btn-accent" href="/tracks">Écouter maintenant</Link>
              <Link className="btn btn-ghost" href="/artists">Découvrir la scène</Link>
            </div>
          </div>
          <div className="strip"><div className="wrap mono"><span><b>Écouter</b></span><span>Découvrir</span><span>Assister</span><span>Soutenir</span></div></div>
        </section>

        <section className="verse">
          <div className="wrap">
            <div className="rule" />
            <blockquote>« Faites éclater votre allégresse, et chantez ! »</blockquote>
            <cite className="mono">Psaumes 98:4</cite>
          </div>
        </section>

        <section className="listen" id="ecouter">
          <div className="wrap">
            <div className="head">
              <div><span className="mono">À l&apos;écoute</span><h2>Chaque son a un message.</h2></div>
              <Link className="more" href="/tracks">Tous les morceaux</Link>
            </div>
            <article className="track">
              <div className="player"><Wave /></div>
              <div className="story">
                <div><h4 className="mono">Pourquoi ce son</h4><p>Le message que l&apos;artiste veut faire passer, écrit par lui, à côté du morceau.</p></div>
                <div><h4 className="mono">Le témoignage derrière</h4><p>L&apos;histoire cachée dans les lignes : ce qui a été vécu, ce qui a changé.</p></div>
                <div className="tags"><span className="tag">Rap</span><span className="tag">Gospel</span><span className="tag">Français</span></div>
              </div>
            </article>
            <ul className="tl">
              {mockTracks.slice(1).map((tr) => (
                <li key={tr.slug}>
                  <Link href={`/tracks/${tr.slug}`}>
                    <span className="n">{tr.title}</span>
                    <span className="a">{tr.artist}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="who" id="scene">
          <div className="wrap">
            <div className="head"><div><span className="mono">La scène</span><h2>Une plateforme pour tous ceux qui la font vivre.</h2></div></div>
            <div className="bento">
              <div className="cell c1"><span className="mono">Rappeurs</span><div><h3>Ta musique, ton message, ta communauté.</h3><p style={{ marginTop: 12 }}>Publie tes sons, raconte l&apos;histoire derrière chaque titre et suis ceux qui t&apos;écoutent.</p></div></div>
              <div className="cell c2"><span className="mono">Beatmakers</span><div><h3>Le beatstore.</h3><p style={{ marginTop: 12 }}>Vends tes prods aux artistes de la scène.</p></div></div>
              <div className="cell c3"><span className="mono">Labels</span><div><h3>Ton catalogue.</h3><p style={{ marginTop: 12 }}>Rassemble tes artistes et leurs sorties.</p></div></div>
              <div className="cell c4"><span className="mono">Auditeurs</span><div><h3>Ta playlist.</h3><p style={{ marginTop: 12 }}>Sauvegarde, commente, partage les sons qui te touchent.</p></div></div>
              <div className="cell c5"><span className="mono">Églises et collectifs</span><div><h3>Tes événements.</h3><p style={{ marginTop: 12 }}>Publie un concert, vends des billets, accueille.</p></div></div>
            </div>
            <ul className="names" aria-label="Artistes">
              {mockArtists.map((a) => <li key={a}><Link href="/artists">{a}</Link></li>)}
            </ul>
          </div>
        </section>

        <section className="events" id="evenements">
          <div className="wrap">
            <div className="head">
              <div><span className="mono">Agenda</span><h2>On se retrouve en vrai.</h2></div>
              <Link className="more" href="/events">Voir l&apos;agenda</Link>
            </div>
            <article className="ticket">
              <div className="d"><span className="mono">{mockEvent.city}</span><b>RF6</b></div>
              <div className="m">
                <h3 style={{ fontSize: 26 }}>{mockEvent.title}</h3>
                <p>{mockEvent.description}</p>
                <p className="mono">{mockEvent.venue} · {mockEvent.highlights.join(" · ")} · {mockEvent.ticket}</p>
              </div>
              <div className="a"><Link className="btn btn-accent" href={`/events/${mockEvent.slug}`}>Réserver</Link></div>
            </article>
            <ul className="pl" aria-label="Playlists">
              {mockPlaylists.map((p) => <li key={p.title}><b>{p.title}</b><span>{p.description}</span></li>)}
            </ul>
          </div>
        </section>

        <section className="merch" id="merch">
          <div className="wrap">
            <div>
              <div className="rule" style={{ marginBottom: 24 }} />
              <span className="mono" style={{ color: "var(--muted)" }}>Merch by Dibi</span>
              <h2 style={{ marginTop: 12 }}>Faith over fear.</h2>
              <p>T-shirts oversize : le monogramme discret devant, le message dans le dos.</p>
              <Link className="btn btn-accent" href="/store">Voir la boutique</Link>
            </div>
            <div>
              <div className="shot"><Image src="/brand/merch.jpg" alt="Six t-shirts oversize blancs, noirs, gris et crème avec le monogramme Dibi et des messages comme Faith over fear" width={1280} height={853} /></div>
              <p className="mono cap">Maquettes de la collection</p>
            </div>
          </div>
        </section>

        <section className="pro">
          <div className="wrap">
            <div>
              <span className="mono" style={{ color: "var(--muted)" }}>Pour les artistes</span>
              <h2 style={{ marginTop: 12 }}>Ton espace, à part.</h2>
              <div className="cta">
                <Link className="btn btn-accent" href="/dashboard">Ouvrir mon espace</Link>
                <span className="mono">dashboard.rapgospel.org</span>
              </div>
            </div>
            <ul>
              <li><b>Mes morceaux</b><span>Ajoute un son, sa pochette, son message et son témoignage.</span></li>
              <li><b>Mes événements</b><span>Crée, publie, vends des billets, suis les inscrits.</span></li>
              <li><b>Ma boutique</b><span>Musique, merch et services depuis un seul endroit.</span></li>
              <li><b>Mes ventes</b><span>Suis ce qui se vend et ce qui t&apos;est dû.</span></li>
            </ul>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <Image src="/brand/mark-light.png" alt="Dibi" width={40} height={40} />
          <nav aria-label="Pied de page">
            <Link href="/about">À propos</Link><Link href="/contact">Contact</Link><Link href="/privacy">Confidentialité</Link><Link href="/cookies">Cookies</Link><Link href="/terms_and_conditions">Conditions</Link>
          </nav>
          <span className="mono">Rap Gospel · by Dibi</span>
        </div>
      </footer>
    </div>
  );
}
