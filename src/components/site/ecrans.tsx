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
      {photo ? <img src={photo} alt="" style={{ width: 84, height: 84, borderRadius: "50%", objectFit: "cover" }} /> : null}
      <b>{nom}</b>
      {["Spotify", "YouTube", "Apple Music"].map((x) => <span key={x} style={{ width: "100%", maxWidth: 230, border: "1.5px solid #5b6050", borderRadius: 22, padding: 7, fontWeight: 600 }}>{x}</span>)}
    </div>
  );
}
