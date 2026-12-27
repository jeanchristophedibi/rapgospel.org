"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { correspond, motDe } from "@/lib/chercher-titre";
import type { Locale } from "@/lib/preferences";
import { Choix } from "./choix";
import type { Artiste, Titre } from "./donnees";
import { Photo } from "./images";
import { Ligne } from "./ligne";
import { Tete } from "./tete";
import { traducteur } from "./texte";

/** Les filtres de la page Titres (dans l'en-tête noir) et la liste, rangée par année. */
export function ListeTitres({ titres, artistes, locale }: { titres: Titre[]; artistes: Artiste[]; locale: Locale }) {
  const t = traducteur(locale);
  const params = useSearchParams(), [q, setQ] = useState(() => motDe(params)), [an, setAn] = useState(""), [ordre, setOrdre] = useState("d"), [qui, setQui] = useState("");
  const annees = useMemo(() => [...new Set(titres.map((x) => x.date.slice(0, 4)).filter(Boolean))].sort().reverse(), [titres]);
  const liste = useMemo(() => {
    return titres
      .filter((x) => correspond(x, q) && (!qui || x.artiste === qui || x.invites.some((i) => i.id === qui)) && (!an || x.date.startsWith(an)))
      .sort(ordre === "d" ? (a, b) => b.date.localeCompare(a.date) : ordre === "o" ? (a, b) => (a.date || "9").localeCompare(b.date || "9") : ordre === "t" ? (a, b) => a.titre.localeCompare(b.titre, "fr") : (a, b) => b.secondes - a.secondes);
  }, [titres, q, an, ordre, qui]);
  // Le mot reste dans l'adresse : après la page d'un titre, le retour arrière retrouve la même liste.
  const tape = useRef(q);
  const chercher = (mot: string) => {
    tape.current = mot;
    setQ(mot);
    const url = new URL(window.location.href);
    url.searchParams.delete("tag");
    if (mot.trim()) url.searchParams.set("q", mot); else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  };
  // L'adresse a changé sans la frappe, par « Titres » dans le menu par exemple : la liste repart de son mot, sans autre filtre.
  useEffect(() => {
    const mot = motDe(new URLSearchParams(window.location.search)); // `params` arrive un peu après la frappe
    if (mot.trim() === tape.current.trim()) return;
    tape.current = mot;
    setQ(mot); setAn(""); setQui("");
  }, [params]);
  const parAn = ordre === "d" || ordre === "o";
  const cle = (x: Titre) => (x.date ? x.date.slice(0, 4) : t("Sans date"));
  return (
    <>
      <Tete titre={t("Les titres")} echo={t("Titres")} phrase={t(`${titres.length} titres, du plus récent au plus ancien. Filtre par artiste, par année, ou cherche un mot.`)}>
        <div className="filtres">
          <input id="fq" type="search" placeholder={t("Chercher un titre ou un invité")} aria-label={t("Chercher un titre")} value={q} onChange={(e) => chercher(e.target.value)} />
          <Choix nom={t("Année")} valeur={an} change={setAn} options={[["", t("Toutes les années")], ...annees.map((a): [string, string] => [a, a])]} />
          <Choix nom={t("Ordre")} valeur={ordre} change={setOrdre} options={[["d", t("Plus récents")], ["o", t("Plus anciens")], ["t", t("De A à Z")], ["l", t("Plus longs")]]} />
        </div>
        <div className="puces" id="fa" role="group" aria-label={t("Artiste")}>
          <button type="button" aria-pressed={!qui} onClick={() => setQui("")} style={{ paddingLeft: 20 }}>{t("Tous")}</button>
          {artistes.map((a) => <button key={a.id} type="button" aria-pressed={qui === a.id} onClick={() => setQui(a.id)}><Photo src={a.photo} nom={a.nom} />{a.nom}</button>)}
        </div>
      </Tete>
      <section className="band">
        <p className="doux" role="status" style={{ marginBottom: 22, fontWeight: 600 }}>
          {liste.length ? t(`${liste.length} titre${liste.length > 1 ? "s" : ""}`) + (qui ? `, ${artistes.find((a) => a.id === qui)?.nom ?? ""}` : "") : t("Aucun titre ne correspond. Essaie un autre nom.")}
        </p>
        <div id="fl" key={`${an}|${ordre}|${qui}`}>
          {liste.map((x, i) => {
            const k = cle(x), tete = parAn && (i === 0 || k !== cle(liste[i - 1]));
            const n = tete ? liste.filter((y) => cle(y) === k).length : 0;
            return (
              <div key={x.slug} style={{ display: "contents" }}>
                {tete ? <h2 className="annee"><b>{k}</b><span className="doux">{t(`${n} titre${n > 1 ? "s" : ""}`)}</span></h2> : null}
                <Ligne x={x} t={t} locale={locale} />
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
