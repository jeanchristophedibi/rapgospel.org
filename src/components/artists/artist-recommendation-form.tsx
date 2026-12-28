"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LpFooter } from "@/components/landing/lp-footer";
import { NavbarSection } from "@/components/sections/navbar-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { listenerFetch } from "@/lib/api-base-url";
import "@/components/landing/landing.css";

type RecommendationFormState = {
  recommenderName: string;
  recommenderEmail: string;
  artistName: string;
  artistCity: string;
  artistLink: string;
  standoutTrack: string;
  recommendationReason: string;
  consent: boolean;
  /** Hidden from people: only a robot fills it, and the API then keeps nothing. */
  site: string;
};

const INITIAL_FORM: RecommendationFormState = {
  recommenderName: "",
  recommenderEmail: "",
  artistName: "",
  artistCity: "",
  artistLink: "",
  standoutTrack: "",
  recommendationReason: "",
  consent: false,
  site: "",
};

/** Where each error goes, in the order of the form. */
const FIELD_IDS: [keyof RecommendationFormState, string][] = [["recommenderName", "r-name"], ["recommenderEmail", "r-email"], ["artistName", "a-name"], ["artistLink", "a-link"], ["standoutTrack", "e-track"], ["recommendationReason", "e-reason"], ["consent", "e-consent"]];

const PLATFORMS: [RegExp, string][] = [[/(^|\.)spotify\.com$/, "spotify"], [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"], [/(^|\.)instagram\.com$/, "instagram"], [/(^|\.)deezer\.com$/, "deezer"]];
/** One link is asked; the API keeps one field per platform, so the link goes where its site says. */
function platformFields(link: string): Record<string, string> {
  const url = link.trim();
  if (!url) return {};
  const host = URL.canParse(url) ? new URL(url).hostname : "";
  const [, platform] = PLATFORMS.find(([rule]) => rule.test(host)) ?? [];
  if (platform) return { [`artist_${platform}_url`]: url };
  return { impact_notes: `Lien : ${url}` };
}

export function ArtistRecommendationForm() {
  const { locale } = usePreferences();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<RecommendationFormState>(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof RecommendationFormState, string>>>({});
  const sending = useRef(false), done = useRef<HTMLDivElement>(null), failed = useRef<HTMLDivElement>(null);

  useEffect(() => { if (submitError) failed.current?.scrollIntoView({ block: "nearest" }); }, [submitError]);

  useEffect(() => { // the page gets shorter: without this, the confirmation stays above the screen
    if (!submitted) return;
    done.current?.focus({ preventScroll: true }); // read by screen readers
    done.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [submitted]);

  const copy = locale === "fr"
    ? {
        back: "Retour aux artistes",
        pill: "Recommandation",
        title: "Recommander un artiste rap gospel",
        subtitle: "Un artiste mérite d'être découvert ? Dis-nous qui, en quelques lignes.",
        you: "Toi",
        artist: "L'artiste",
        name: "Ton nom",
        email: "Ton e-mail",
        artistName: "Nom de l'artiste",
        city: "Ville",
        link: "Un lien pour le retrouver",
        linkHint: "Spotify, YouTube, Instagram…",
        standoutTrack: "Un morceau à écouter en premier",
        reason: "Pourquoi ?",
        reasonPlaceholder: "Ce qui te touche : l'écriture, le message, l'énergie…",
        consent: "Je confirme avoir le droit de partager ces informations et j'accepte qu'elles soient utilisées pour la curation.",
        requiredHint: "Les champs marqués d'une étoile sont obligatoires.",
        submit: "Envoyer la recommandation",
        submitLoading: "Envoi en cours…",
        success: "Merci, c'est envoyé",
        successBody: "L'équipe lit chaque recommandation. Si l'artiste correspond, on le contacte.",
        reset: "Recommander un autre artiste",
        browse: "Retour aux artistes",
        genericError: "Impossible d'envoyer la recommandation pour le moment.",
        trap: "Ne remplis pas ce champ",
        here: "Cet artiste est déjà sur Rap Gospel.",
        already: "Quelqu’un a déjà proposé cet artiste. L’équipe a la proposition, il n’y a rien à refaire.",
        wrongLink: "Colle une adresse complète, par exemple https://open.spotify.com/…",
      }
    : {
        back: "Back to artists",
        pill: "Recommendation",
        title: "Recommend a rap gospel artist",
        subtitle: "Know an artist who deserves to be discovered? Tell us who, in a few lines.",
        you: "You",
        artist: "The artist",
        name: "Your name",
        email: "Your email",
        artistName: "Artist name",
        city: "City",
        link: "A link to find them",
        linkHint: "Spotify, YouTube, Instagram…",
        standoutTrack: "A track to hear first",
        reason: "Why?",
        reasonPlaceholder: "What moves you: the writing, the message, the energy…",
        consent: "I confirm I have the right to share this information and agree it can be used for editorial curation.",
        requiredHint: "Fields marked with a star are required.",
        submit: "Send recommendation",
        submitLoading: "Sending…",
        success: "Thank you, it's sent",
        successBody: "The team reads every recommendation. If the artist is a fit, we reach out.",
        reset: "Recommend another artist",
        browse: "Back to artists",
        genericError: "Unable to send the recommendation right now.",
        trap: "Leave this field empty",
        here: "This artist is already on Rap Gospel.",
        already: "Someone already suggested this artist. The team has the suggestion, there is nothing more to do.",
        wrongLink: "Paste a full address, for example https://open.spotify.com/…",
      };

  function updateField<Key extends keyof RecommendationFormState>(key: Key, value: RecommendationFormState[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
    setSubmitError("");
    setFieldErrors((current) => {
      if (!current[key]) {
        return current;
      }

      return {
        ...current,
        [key]: undefined,
      };
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (sending.current) return; // two very quick taps come before the button is disabled
    setIsSubmitting(true);
    setSubmitError("");
    setFieldErrors({});

    const apiBaseUrl = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";
    if (!apiBaseUrl) {
      setSubmitError("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
      setIsSubmitting(false);
      return;
    }

    sending.current = true;
    try {
      const response = await listenerFetch(`${apiBaseUrl}/api/v1/artist-recommendations`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recommender_name: form.recommenderName,
          recommender_email: form.recommenderEmail,
          recommender_role: "Fan",
          artist_name: form.artistName,
          artist_city: form.artistCity,
          standout_track: form.standoutTrack,
          recommendation_reason: form.recommendationReason,
          consent: form.consent,
          site: form.site,
          ...platformFields(form.artistLink),
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            message?: string;
            errors?: Record<string, string[]>;
          }
        | null;

      if (!response.ok) {
        if (response.status === 422 && payload?.errors) {
          const nextErrors: Partial<Record<keyof RecommendationFormState, string>> = {};

          if (payload.errors.artist_name?.[0]) {
            const said = payload.errors.artist_name[0]; // the API writes these two in English only
            nextErrors.artistName = /already exists/.test(said) ? copy.here : /already been recommended/.test(said) ? copy.already : said;
          }
          if (payload.errors.recommender_name?.[0]) {
            nextErrors.recommenderName = payload.errors.recommender_name[0];
          }
          if (payload.errors.recommender_email?.[0]) {
            nextErrors.recommenderEmail = payload.errors.recommender_email[0];
          }
          if (Object.keys(payload.errors).some((key) => key.endsWith("_url") || key === "impact_notes")) {
            nextErrors.artistLink = copy.wrongLink;
          }
          if (payload.errors.standout_track?.[0]) {
            nextErrors.standoutTrack = payload.errors.standout_track[0];
          }
          if (payload.errors.recommendation_reason?.[0]) {
            nextErrors.recommendationReason = payload.errors.recommendation_reason[0];
          }
          if (payload.errors.consent?.[0]) {
            nextErrors.consent = payload.errors.consent[0];
          }

          setFieldErrors(nextErrors);
          const wrong = document.getElementById(FIELD_IDS.find(([key]) => nextErrors[key])?.[1] ?? "");
          wrong?.focus({ preventScroll: true });
          wrong?.scrollIntoView({ block: "start" });
          if (!wrong) setSubmitError(payload.message || copy.genericError);
        } else {
          setSubmitError(payload?.message || copy.genericError);
        }

        return;
      }

      setSubmitted(true);
    } catch {
      setSubmitError(copy.genericError);
    } finally {
      sending.current = false;
      setIsSubmitting(false);
    }
  }

  function field(id: string, label: string, control: React.ReactNode, required = false, error?: string) {
    return (
      <div>
        <label className="mono" htmlFor={id}>{label}{required ? <span aria-hidden="true"> *</span> : null}</label>
        {control}
        {error ? <p className="err" role="alert">{error}</p> : null}
      </div>
    );
  }

  return (
    <>
      <NavbarSection />
      <div className="lp">
        <main>
          <section className="sub">
            <span className="echo" aria-hidden="true">Reco</span>
            <div className="wrap">
              <Link href="/artists" className="mono back">&larr; {copy.back}</Link>
              <span className="kick mono">{copy.pill}</span>
              <h1 className="disp">{copy.title}</h1>
              <p className="lead">{copy.subtitle}</p>
            </div>
          </section>

          <section className="sec">
            <div className="wrap stack">
              {submitted ? (
                <div className="card done" role="status" ref={done} tabIndex={-1} style={{ outline: "none", scrollMarginTop: 100 }}>
                  <h2 className="disp" style={{ fontSize: "clamp(32px, 5vw, 56px)" }}>{copy.success}</h2>
                  <p style={{ marginTop: 16, color: "var(--mute)" }}>{copy.successBody}</p>
                  <div className="cta">
                    <button type="button" className="pill pill-lime" onClick={() => { setSubmitted(false); setForm(INITIAL_FORM); }}>{copy.reset}</button>
                    <Link href="/artists" className="pill pill-out">{copy.browse}</Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="stack">
                  <p className="mono" style={{ color: "var(--dim)" }}>{copy.requiredHint}</p>
                  <div aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, overflow: "hidden" }}><label htmlFor="r-site">{copy.trap}</label><input id="r-site" name="site" tabIndex={-1} autoComplete="off" value={form.site} onChange={(e) => updateField("site", e.target.value)} /></div>

                  <div className="card">
                    <p className="mono lime">{copy.you}</p>
                    <div className="form">
                      <div className="row">
                        {field("r-name", copy.name, <input id="r-name" required maxLength={255} autoComplete="name" value={form.recommenderName} onChange={(e) => updateField("recommenderName", e.target.value)} />, true, fieldErrors.recommenderName)}
                        {field("r-email", copy.email, <input id="r-email" required maxLength={255} type="email" autoComplete="email" value={form.recommenderEmail} onChange={(e) => updateField("recommenderEmail", e.target.value)} />, true, fieldErrors.recommenderEmail)}
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <p className="mono lime">{copy.artist}</p>
                    <div className="form">
                      <div className="row">
                        {field("a-name", copy.artistName, <input id="a-name" required maxLength={255} value={form.artistName} onChange={(e) => updateField("artistName", e.target.value)} />, true, fieldErrors.artistName)}
                        {field("a-city", copy.city, <input id="a-city" maxLength={255} value={form.artistCity} onChange={(e) => updateField("artistCity", e.target.value)} />)}
                      </div>
                      {field("a-link", copy.link, <input id="a-link" type="url" maxLength={2048} inputMode="url" value={form.artistLink} onChange={(e) => updateField("artistLink", e.target.value)} placeholder={copy.linkHint} />, false, fieldErrors.artistLink)}
                      {field("e-track", copy.standoutTrack, <input id="e-track" required maxLength={255} value={form.standoutTrack} onChange={(e) => updateField("standoutTrack", e.target.value)} />, true, fieldErrors.standoutTrack)}
                      {field("e-reason", copy.reason, <textarea id="e-reason" required maxLength={3000} rows={4} value={form.recommendationReason} onChange={(e) => updateField("recommendationReason", e.target.value)} placeholder={copy.reasonPlaceholder} />, true, fieldErrors.recommendationReason)}
                      <label className="check">
                        <input id="e-consent" required type="checkbox" checked={form.consent} onChange={(e) => updateField("consent", e.target.checked)} />
                        <span>{copy.consent}</span>
                      </label>
                      {fieldErrors.consent ? <p className="err" role="alert">{fieldErrors.consent}</p> : null}
                    </div>
                  </div>

                  {submitError ? <div className="card alert" role="alert" ref={failed} style={{ scrollMarginBlock: "100px 240px" /* the bar on top, the cookie banner below */ }}>{submitError}</div> : null}
                  <button type="submit" className="pill pill-lime" disabled={isSubmitting} style={{ width: "100%" }}>{isSubmitting ? copy.submitLoading : copy.submit}</button>
                </form>
              )}
            </div>
          </section>
        </main>
        <LpFooter />
      </div>
    </>
  );
}
