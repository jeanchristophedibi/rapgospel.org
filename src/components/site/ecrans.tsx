import { lightPhoto } from "@/lib/image-hosts";
import { Disque } from "./images";
import type { Titre } from "./donnees";
import type { T } from "./texte";

/** Petits écrans de l'app, dessinés : ils montrent une fonction sans capture d'écran. */
export function EcranSuite({ titres }: { titres: Titre[] }) {
  return (
    <div className="ec" aria-hidden="true">
      {titres.slice(0, 4).map((x, i) => (
        <div key={x.slug} className={i ? "r" : "r on"}>
          <Disque src={x.photo} nom={x.nom} />
          <span><b>{x.titre}</b><small>{x.nom}</small></span>
          {i ? <i /> : <small>1:24</small>}
        </div>
      ))}
    </div>
  );
}

export function EcranCaler({ t }: { t: T }) {
  const lignes: [string, string][] = [["0:12", "Première ligne"], ["0:15", "Deuxième ligne"], ["0:19", "Celle qu'on entend"], ["", "La suivante"]];
  return (
    <div className="ec" aria-hidden="true">
      {lignes.map(([h, l], i) => (
        <div key={l} className={i === 2 ? "r on" : "r"}><small>{h || "–"}</small><b>{t(l)}</b><small>{t(i < 3 ? "Calée" : "Toucher")}</small></div>
      ))}
    </div>
  );
}

export function EcranLien({ photo, nom }: { photo?: string; nom: string }) {
  return (
    <div className="ec" aria-hidden="true" style={{ alignItems: "center", textAlign: "center", gap: 10 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {photo ? <img {...lightPhoto(photo)} alt="" style={{ width: 84, height: 84, borderRadius: "50%", objectFit: "cover" }} /> : null}
      <b>{nom}</b>
      {["Spotify", "YouTube", "Apple Music"].map((x) => <span key={x} style={{ width: "100%", maxWidth: 230, border: "1.5px solid #5b6050", borderRadius: 22, padding: 7, fontWeight: 600 }}>{x}</span>)}
    </div>
  );
}

export function EcranCarte({ t }: { t: T }) {
  return <div className="ec" aria-hidden="true"><div className="carte g">{t("Tes lignes préférées, sur une image.")}<span>{t("Titre et artiste")}<br />Rap Gospel</span></div></div>;
}

export function EcranReseau({ t }: { t: T }) {
  return (
    <div className="ec" aria-hidden="true" style={{ justifyContent: "space-between" }}>
      <div className="bande"><b>{t("Pas de réseau")}</b><small>{t("Le son reprendra dès qu'il revient.")}</small></div>
      <svg viewBox="0 0 300 60" fill="none" strokeWidth="4" strokeLinecap="round"><path d="M4 40C24 0 40 0 60 30S96 58 116 30 152 4 172 30 208 56 228 30 262 8 296 26" stroke="#5b6050" /><path d="M4 40C24 0 40 0 60 30S96 58 116 30" stroke="#a6f01e" /><circle cx="116" cy="30" r="7" fill="#a6f01e" /></svg>
      <div style={{ display: "flex", justifyContent: "space-between" }}><small>1:24</small><small>2:51</small></div>
    </div>
  );
}

export function EcranStats({ t }: { t: T }) {
  const pays: [string, number][] = [["Côte d'Ivoire", 92], ["France", 54], ["Cameroun", 31], ["Bénin", 18]];
  return (
    <div className="ec" aria-hidden="true" style={{ gap: 12 }}>
      <b>{t("Écoutes par pays")}</b>
      {pays.map(([p, w], i) => <div key={p}><small>{t(p)}</small><i style={{ display: "block", height: 12, marginTop: 4, borderRadius: 3, width: `${w}%`, background: i ? "#ecebdd" : "#a6f01e" }} /></div>)}
      <small>{t("Chiffres d'exemple")}</small>
    </div>
  );
}
