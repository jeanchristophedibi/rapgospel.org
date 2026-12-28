"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/preferences";
import { Choix } from "./choix";
import { SUJETS, fautes, type Fautes } from "./contact-regles";
import { Bonhomme } from "./images";
import { traducteur } from "./texte";

const ATTENDS = "Un instant, puis réessaie.";

/** La page des contacts. `ouvert` : l'envoi est branché sur le serveur. Sinon le formulaire n'est pas montré : on ne fait pas croire qu'un message est parti. */
export function Contact({ ouvert, locale, sujet, apropos }: { ouvert: boolean; locale: Locale; sujet?: string; apropos?: string }) {
  const t = traducteur(locale);
  const [v, setV] = useState({ nom: "", mail: "", sujet: sujet && SUJETS.includes(sujet) ? sujet : SUJETS[0], message: apropos ? `${t("À propos de")} ${apropos} : ` : "", site: "" });
  const [f, setF] = useState<Fautes>({});
  const [etat, setEtat] = useState<"" | "envoi" | "fait">("");
  const debut = useRef(0), part = useRef(false), formulaire = useRef<HTMLFormElement>(null), fait = useRef<HTMLDivElement>(null), rate = useRef<HTMLParagraphElement>(null);
  useEffect(() => { debut.current = Date.now(); }, []);
  useEffect(() => { // la page raccourcit : sans cela, la confirmation reste au-dessus de l'écran
    if (etat !== "fait") return;
    fait.current?.focus({ preventScroll: true }); // le lecteur d'écran la lit
    fait.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [etat]);
  useEffect(() => { if (f.tout) rate.current?.scrollIntoView({ block: "nearest" }); }, [f.tout]);
  const champ = (k: "nom" | "mail" | "message") => ({
    value: v[k],
    onChange: (e: { target: { value: string } }) => {
      const suite = { ...v, [k]: e.target.value }, reste = fautes(suite.nom, suite.mail, suite.message)[k];
      setV((x) => ({ ...x, [k]: e.target.value }));
      setF((x) => (x[k] && x[k] !== reste ? { ...x, [k]: undefined } : x)); // une erreur corrigée part tout de suite ; une nouvelle attend la sortie du champ
    },
    onBlur: (e: { target: { value: string } }) => { const suite = { ...v, [k]: e.target.value }; setF((x) => ({ ...x, [k]: fautes(suite.nom, suite.mail, suite.message)[k] })); },
    "aria-invalid": f[k] ? true : undefined,
  });
  async function envoie(e: React.FormEvent) {
    e.preventDefault();
    if (part.current) return; // deux appuis très rapides arrivent avant que « etat » ait changé
    const g = fautes(v.nom, v.mail, v.message);
    setF(g);
    const premier = (["nom", "mail", "message"] as const).find((k) => g[k]);
    if (premier) return void formulaire.current?.querySelector<HTMLElement>(`[name=${premier}]`)?.focus();
    if (Date.now() - debut.current < 3000) return setF({ tout: ATTENDS });
    part.current = true;
    setEtat("envoi");
    try {
      const r = await fetch("/contact/envoyer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...v, attente: Date.now() - debut.current }) });
      if (r.ok) return setEtat("fait");
      setF({ tout: r.status === 429 ? "Tu as déjà envoyé trois messages. Réessaie plus tard." : r.status === 422 ? "Vérifie ce que tu as écrit, puis réessaie." : "Le message n'est pas parti. Réessaie dans un moment." });
    } catch {
      setF({ tout: "Le message n'est pas parti. Vérifie ta connexion, puis réessaie." });
    } finally {
      part.current = false;
    }
    setEtat("");
  }
  const mal = Boolean(f.nom || f.mail || f.message || f.tout);
  return (
    <section className={`band deux ct${etat === "fait" ? " envoye" : mal ? " erreur" : ""}`}>
      <div>
        {!ouvert ? (
          <div>
            <h2>{t("Le formulaire arrive")}</h2>
            <p style={{ margin: "16px 0 24px", fontSize: 18 }}>{t("En attendant, écris-nous par e-mail ou sur TikTok. On lit tous les messages.")}</p>
            <div className="liens"><a className="btn p" href="mailto:hello@rapgospel.org">{t("Nous écrire par e-mail")}</a><a className="btn" href="https://www.tiktok.com/@rapgospel.org">{t("Nous écrire sur TikTok")}</a></div>
          </div>
        ) : etat === "fait" ? (
          <div role="status" ref={fait} tabIndex={-1} style={{ outline: "none", scrollMarginTop: 100 }}>
            <h2>{t("Message envoyé")}</h2>
            <p style={{ margin: "16px 0 24px", fontSize: 18 }}>{t("Merci. On te répond à l'adresse que tu as donnée.")}</p>
            <button className="btn" type="button" onClick={() => { setV((x) => ({ ...x, message: "" })); setF({}); setEtat(""); debut.current = Date.now(); }}>{t("Nouveau message")}</button>
          </div>
        ) : (
          <form className="form" ref={formulaire} noValidate onSubmit={envoie}>
            <div className="f2">
              <div><label htmlFor="c-nom">{t("Nom complet")}</label><input id="c-nom" name="nom" required maxLength={80} autoComplete="name" placeholder="Jean Dupont" aria-describedby="e-nom" {...champ("nom")} /><p className="err" id="e-nom" role="alert">{f.nom ? t(f.nom) : ""}</p></div>
              <div><label htmlFor="c-mail">{t("Adresse e-mail")}</label><input id="c-mail" name="mail" required type="email" inputMode="email" maxLength={120} autoComplete="email" autoCapitalize="off" spellCheck={false} placeholder="toi@email.com" aria-describedby="e-mail" {...champ("mail")} /><p className="err" id="e-mail" role="alert">{f.mail ? t(f.mail) : ""}</p></div>
            </div>
            <div><label>{t("Sujet")}</label><Choix nom={t("Sujet")} options={SUJETS.map((s) => [s, t(s)])} valeur={v.sujet} change={(s) => setV((x) => ({ ...x, sujet: s }))} /></div>
            <div>
              <label htmlFor="c-msg">{t("Message")}</label>
              <textarea id="c-msg" name="message" required rows={6} maxLength={2000} placeholder={t("Ton message…")} aria-describedby="e-msg c-cpt" {...champ("message")} />
              <div className="sous"><p className="err" id="e-msg" role="alert">{f.message ? t(f.message) : ""}</p><span id="c-cpt" style={{ flexShrink: 0 }}>{v.message.length} / 2000</span></div>
            </div>
            <div className="pot" aria-hidden="true"><label htmlFor="c-site">{t("Ne remplis pas ce champ")}</label><input id="c-site" name="site" tabIndex={-1} autoComplete="off" value={v.site} onChange={(e) => setV((x) => ({ ...x, site: e.target.value }))} /></div>
            <p className="doux" style={{ fontSize: 15 }}>{t("Tes informations servent seulement à te répondre.")} <Link href="/privacy">{t("Confidentialité")}</Link></p>
            <div className="liens" style={{ alignItems: "center" }}><button className="btn p" type="submit" disabled={etat === "envoi"}>{t(etat === "envoi" ? "Envoi…" : "Envoyer")}</button><p className="err" role="alert" ref={rate} style={{ scrollMarginBlock: "100px 240px" /* la barre du haut, le bandeau des cookies en bas */ }}>{f.tout ? t(f.tout) : ""}{f.tout && f.tout !== ATTENDS && <> {t("Ou écris-nous à")} <a href="mailto:hello@rapgospel.org" style={{ textDecoration: "underline" }}>hello@rapgospel.org</a>.</>}</p></div>
          </form>
        )}
      </div>
      <div>
        <h2 style={{ fontSize: "clamp(22px,2.5vw,30px)", marginBottom: 18 }}>{t("Nous joindre")}</h2>
        <ul className="mails"><li><a href="mailto:hello@rapgospel.org"><span>{t("E-mail")}</span><b>hello@rapgospel.org</b></a></li><li><a href="https://www.tiktok.com/@rapgospel.org"><span>TikTok</span><b>@rapgospel.org</b></a></li></ul>
        <div className="cb" aria-hidden="true"><Bonhomme pose="montre" className="c1" /><Bonhomme pose="pouce" className="c2" /><Bonhomme pose="perdu" className="c3" /></div>
      </div>
    </section>
  );
}
