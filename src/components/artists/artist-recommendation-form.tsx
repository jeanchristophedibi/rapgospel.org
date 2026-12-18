"use client";

import { useState } from "react";
import Link from "next/link";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { listenerFetch } from "@/lib/api-base-url";

const DISCOVERY_CHANNELS = [
  "Spotify",
  "YouTube",
  "YouTube Music",
  "Deezer",
  "Instagram",
  "TikTok",
  "Concert / événement",
  "Ami / communauté",
  "Autre",
];

const ARTIST_STAGES = [
  "Émergent",
  "En developpement",
  "Confirme",
];

const SCENE_ROLES = [
  "Fan",
  "Artiste",
  "Media",
  "Label",
  "Programmateur",
  "Manager",
  "Beatmaker / producteur",
  "Autre",
];

type RecommendationFormState = {
  recommenderName: string;
  recommenderEmail: string;
  recommenderRole: string;
  artistName: string;
  artistLocation: string;
  artistCountry: string;
  artistInstagram: string;
  artistSpotify: string;
  artistYoutube: string;
  artistDeezer: string;
  standoutTrack: string;
  discoveryChannel: string;
  artistStage: string;
  recommendationReason: string;
  impactNotes: string;
  contactInfo: string;
  consent: boolean;
};

type RecommendationSuccess = {
  id: number;
  status: string;
  created_at: string;
};

const INITIAL_FORM: RecommendationFormState = {
  recommenderName: "",
  recommenderEmail: "",
  recommenderRole: SCENE_ROLES[0],
  artistName: "",
  artistLocation: "",
  artistCountry: "",
  artistInstagram: "",
  artistSpotify: "",
  artistYoutube: "",
  artistDeezer: "",
  standoutTrack: "",
  discoveryChannel: DISCOVERY_CHANNELS[0],
  artistStage: ARTIST_STAGES[0],
  recommendationReason: "",
  impactNotes: "",
  contactInfo: "",
  consent: false,
};

export function ArtistRecommendationForm() {
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<RecommendationFormState>(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof RecommendationFormState, string>>>({});
  const [successPayload, setSuccessPayload] = useState<RecommendationSuccess | null>(null);

  const copy = locale === "fr"
    ? {
        back: "Retour aux artistes",
        pill: "Curation communautaire",
        title: "Recommander un artiste rap gospel",
        subtitle: "Partage les artistes qui méritent d'entrer dans la conversation éditoriale RapGospel.",
        recommender: "Qui recommande",
        artist: "Artiste recommande",
        editorial: "Contexte éditorial",
        links: "Liens plateformes",
        success: "Recommandation enregistrée",
        successBody: "La recommandation a bien ete enregistrée et transmise au backoffice pour revue.",
        reset: "Envoyer une autre reco",
        browse: "Retour aux artistes",
        submit: "Envoyer la recommandation",
        submitLoading: "Envoi en cours...",
        consent: "Je confirme avoir le droit de partager ces informations et j'accepte qu'elles soient utilisées pour la curation.",
        name: "Ton nom",
        email: "Ton email",
        role: "Ton rôle dans la scène",
        artistName: "Nom de l'artiste",
        city: "Ville",
        country: "Pays",
        stage: "Niveau actuel",
        standoutTrack: "Morceau a écouter en premier",
        discovery: "Ou l'as-tu decouvert ?",
        reason: "Pourquoi cet artiste devrait être recommande ?",
        reasonPlaceholder: "Vision, qualite d'ecriture, impact local, coherence artistique...",
        impact: "Signaux complementaires",
        impactPlaceholder: "Audience locale, concerts, collaborations, engagement reel, progression recente...",
        contact: "Contact ou point d'entree utile",
        contactPlaceholder: "Manager, DM Instagram, email, formulaire presse...",
        spotify: "Lien Spotify",
        youtube: "Lien YouTube / YouTube Music",
        deezer: "Lien Deezer",
        instagram: "Lien Instagram",
        requiredHint: "Les champs essentiels sont obligatoires. Les liens plateforme restent optionnels mais fortement utiles.",
        genericError: "Impossible d'envoyer la recommandation pour le moment.",
        duplicateArtist: "Cet artiste existe déjà ou a déjà ete recommande.",
        successMeta: "Reference",
      }
    : {
        back: "Back to artists",
        pill: "Community curation",
        title: "Recommend a rap gospel artist",
        subtitle: "Share artists who deserve a place in RapGospel editorial discovery.",
        recommender: "Who is recommending",
        artist: "Recommended artist",
        editorial: "Editorial context",
        links: "Platform links",
        success: "Recommendation saved",
        successBody: "The recommendation was saved and sent to the backoffice for review.",
        reset: "Send another recommendation",
        browse: "Back to artists",
        submit: "Submit recommendation",
        submitLoading: "Submitting...",
        consent: "I confirm I have the right to share this information and agree it can be used for editorial curation.",
        name: "Your name",
        email: "Your email",
        role: "Your role in the scene",
        artistName: "Artist name",
        city: "City",
        country: "Country",
        stage: "Current stage",
        standoutTrack: "Track to hear first",
        discovery: "Where did you discover them?",
        reason: "Why should this artist be recommended?",
        reasonPlaceholder: "Vision, songwriting quality, local impact, artistic consistency...",
        impact: "Additional signals",
        impactPlaceholder: "Local audience, shows, collaborations, real engagement, recent momentum...",
        contact: "Useful contact or entry point",
        contactPlaceholder: "Manager, Instagram DM, email, press form...",
        spotify: "Spotify link",
        youtube: "YouTube / YouTube Music link",
        deezer: "Deezer link",
        instagram: "Instagram link",
        requiredHint: "Core fields are required. Platform links remain optional but strongly useful.",
        genericError: "Unable to submit the recommendation right now.",
        duplicateArtist: "This artist already exists or has already been recommended.",
        successMeta: "Reference",
      };

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";
  const inputClass = isDark
    ? "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-white/30"
    : "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-950 placeholder-stone-400 outline-none transition focus:border-stone-400";
  const labelClass = isDark
    ? "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400"
    : "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-stone-500";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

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
    setIsSubmitting(true);
    setSubmitError("");
    setFieldErrors({});

    const apiBaseUrl = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";
    if (!apiBaseUrl) {
      setSubmitError("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
      setIsSubmitting(false);
      return;
    }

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
          recommender_role: form.recommenderRole,
          artist_name: form.artistName,
          artist_city: form.artistLocation,
          artist_country: form.artistCountry,
          artist_instagram_url: form.artistInstagram,
          artist_spotify_url: form.artistSpotify,
          artist_youtube_url: form.artistYoutube,
          artist_deezer_url: form.artistDeezer,
          standout_track: form.standoutTrack,
          discovery_channel: form.discoveryChannel,
          artist_stage: form.artistStage,
          recommendation_reason: form.recommendationReason,
          impact_notes: form.impactNotes,
          contact_info: form.contactInfo,
          consent: form.consent,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            message?: string;
            recommendation?: RecommendationSuccess;
            errors?: Record<string, string[]>;
          }
        | null;

      if (!response.ok) {
        if (response.status === 422 && payload?.errors) {
          const nextErrors: Partial<Record<keyof RecommendationFormState, string>> = {};

          if (payload.errors.artist_name?.[0]) {
            nextErrors.artistName = payload.errors.artist_name[0];
          }
          if (payload.errors.recommender_name?.[0]) {
            nextErrors.recommenderName = payload.errors.recommender_name[0];
          }
          if (payload.errors.recommender_email?.[0]) {
            nextErrors.recommenderEmail = payload.errors.recommender_email[0];
          }
          if (payload.errors.recommender_role?.[0]) {
            nextErrors.recommenderRole = payload.errors.recommender_role[0];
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
          setSubmitError(payload.message || payload.errors.artist_name?.[0] || copy.genericError);
        } else {
          setSubmitError(payload?.message || copy.genericError);
        }

        return;
      }

      setSuccessPayload(payload?.recommendation ?? null);
      setSubmitted(true);
    } catch {
      setSubmitError(copy.genericError);
    } finally {
      setIsSubmitting(false);
    }
  }

  function renderLabel(label: string, required = false) {
    return (
      <span className={labelClass}>
        {required ? <span className="mr-1 text-red-500">*</span> : null}
        {label}
      </span>
    );
  }

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          <Link href="/artists" className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
            {copy.back}
          </Link>

          <div className={card}>
            <p className={`text-xs uppercase tracking-[0.22em] ${mutedSm}`}>{copy.pill}</p>
            <h1 className="mt-3 max-w-3xl text-2xl font-black tracking-tight sm:text-4xl md:text-5xl">{copy.title}</h1>
            <p className={`mt-4 max-w-3xl text-sm leading-7 ${muted}`}>{copy.subtitle}</p>
            <p className={`mt-4 text-xs ${mutedSm}`}>{copy.requiredHint}</p>
          </div>

          {submitted ? (
              <div className={`${card} text-center`}>
              <div className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border ${isDark ? "border-white/10 bg-white/5 text-zinc-300" : "border-stone-200 bg-stone-50 text-stone-600"}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-7 w-7">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-black tracking-tight">{copy.success}</h2>
              <p className={`mt-3 text-sm ${muted}`}>{copy.successBody}</p>
              {successPayload ? (
                <p className={`mt-3 text-xs ${mutedSm}`}>
                  {copy.successMeta} #{successPayload.id} · {successPayload.status} · {new Date(successPayload.created_at).toLocaleString(locale === "fr" ? "fr-FR" : "en-US")}
                </p>
              ) : null}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm(INITIAL_FORM);
                    setSuccessPayload(null);
                  }}
                  className={isDark ? "rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}
                >
                  {copy.reset}
                </button>
                <Link href="/artists" className={`rounded-xl border px-5 py-3 text-sm font-semibold transition ${isDark ? "border-white/15 text-zinc-300 hover:border-white/30" : "border-stone-300 text-stone-600 hover:border-stone-500"}`}>
                  {copy.browse}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {submitError ? (
                <div className={isDark ? "rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200" : "rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"}>
                  {submitError}
                </div>
              ) : null}
              <div className={card}>
                <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>{copy.recommender}</p>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label>{renderLabel(copy.name, true)}</label>
                    <input required type="text" value={form.recommenderName} onChange={(event) => updateField("recommenderName", event.target.value)} className={inputClass} />
                    {fieldErrors.recommenderName ? <p className="mt-2 text-sm text-red-500">{fieldErrors.recommenderName}</p> : null}
                  </div>
                  <div>
                    <label>{renderLabel(copy.email, true)}</label>
                    <input required type="email" value={form.recommenderEmail} onChange={(event) => updateField("recommenderEmail", event.target.value)} className={inputClass} />
                    {fieldErrors.recommenderEmail ? <p className="mt-2 text-sm text-red-500">{fieldErrors.recommenderEmail}</p> : null}
                  </div>
                  <div className="sm:col-span-2">
                    <label>{renderLabel(copy.role, true)}</label>
                    <select required value={form.recommenderRole} onChange={(event) => updateField("recommenderRole", event.target.value)} className={inputClass}>
                      {SCENE_ROLES.map((role) => <option key={role}>{role}</option>)}
                    </select>
                    {fieldErrors.recommenderRole ? <p className="mt-2 text-sm text-red-500">{fieldErrors.recommenderRole}</p> : null}
                  </div>
                </div>
              </div>

              <div className={card}>
                <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>{copy.artist}</p>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label>{renderLabel(copy.artistName, true)}</label>
                    <input required type="text" value={form.artistName} onChange={(event) => updateField("artistName", event.target.value)} className={inputClass} />
                    {fieldErrors.artistName ? <p className="mt-2 text-sm text-red-500">{fieldErrors.artistName}</p> : null}
                  </div>
                  <div>
                    <label>{renderLabel(copy.city)}</label>
                    <input type="text" value={form.artistLocation} onChange={(event) => updateField("artistLocation", event.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label>{renderLabel(copy.country)}</label>
                    <input type="text" value={form.artistCountry} onChange={(event) => updateField("artistCountry", event.target.value)} className={inputClass} />
                  </div>
                </div>
              </div>

              <div className={card}>
                <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>{copy.links}</p>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label>{renderLabel(copy.instagram)}</label>
                    <input type="url" value={form.artistInstagram} onChange={(event) => updateField("artistInstagram", event.target.value)} placeholder="https://instagram.com/..." className={inputClass} />
                  </div>
                  <div>
                    <label>{renderLabel(copy.spotify)}</label>
                    <input type="url" value={form.artistSpotify} onChange={(event) => updateField("artistSpotify", event.target.value)} placeholder="https://open.spotify.com/..." className={inputClass} />
                  </div>
                  <div>
                    <label>{renderLabel(copy.youtube)}</label>
                    <input type="url" value={form.artistYoutube} onChange={(event) => updateField("artistYoutube", event.target.value)} placeholder="https://youtube.com/..." className={inputClass} />
                  </div>
                  <div>
                    <label>{renderLabel(copy.deezer)}</label>
                    <input type="url" value={form.artistDeezer} onChange={(event) => updateField("artistDeezer", event.target.value)} placeholder="https://deezer.com/..." className={inputClass} />
                  </div>
                </div>
              </div>

              <div className={card}>
                <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>{copy.editorial}</p>
                <div className="mt-5 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-3">
                    <div>
                      <label>{renderLabel(copy.stage)}</label>
                      <select value={form.artistStage} onChange={(event) => updateField("artistStage", event.target.value)} className={inputClass}>
                        {ARTIST_STAGES.map((stage) => <option key={stage}>{stage}</option>)}
                      </select>
                    </div>
                    <div>
                      <label>{renderLabel(copy.discovery)}</label>
                      <select value={form.discoveryChannel} onChange={(event) => updateField("discoveryChannel", event.target.value)} className={inputClass}>
                        {DISCOVERY_CHANNELS.map((channel) => <option key={channel}>{channel}</option>)}
                      </select>
                    </div>
                    <div>
                      <label>{renderLabel(copy.standoutTrack, true)}</label>
                      <input required type="text" value={form.standoutTrack} onChange={(event) => updateField("standoutTrack", event.target.value)} className={inputClass} />
                      {fieldErrors.standoutTrack ? <p className="mt-2 text-sm text-red-500">{fieldErrors.standoutTrack}</p> : null}
                    </div>
                  </div>

                  <div>
                    <label>{renderLabel(copy.reason, true)}</label>
                    <textarea
                      required
                      rows={5}
                      value={form.recommendationReason}
                      onChange={(event) => updateField("recommendationReason", event.target.value)}
                      placeholder={copy.reasonPlaceholder}
                      className={`${inputClass} resize-none`}
                    />
                    {fieldErrors.recommendationReason ? <p className="mt-2 text-sm text-red-500">{fieldErrors.recommendationReason}</p> : null}
                  </div>

                  <div>
                    <label>{renderLabel(copy.impact)}</label>
                    <textarea
                      rows={4}
                      value={form.impactNotes}
                      onChange={(event) => updateField("impactNotes", event.target.value)}
                      placeholder={copy.impactPlaceholder}
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <div>
                    <label>{renderLabel(copy.contact)}</label>
                    <textarea
                      rows={3}
                      value={form.contactInfo}
                      onChange={(event) => updateField("contactInfo", event.target.value)}
                      placeholder={copy.contactPlaceholder}
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <label className={`flex items-start gap-3 rounded-2xl border p-4 ${isDark ? "border-white/10 bg-black/35" : "border-stone-200 bg-stone-50"}`}>
                    <input
                      required
                      type="checkbox"
                      checked={form.consent}
                      onChange={(event) => updateField("consent", event.target.checked)}
                      className="mt-1 h-4 w-4 shrink-0 rounded border-stone-300"
                    />
                    <span className={`text-sm leading-6 ${muted}`}>{copy.consent}</span>
                  </label>
                  {fieldErrors.consent ? <p className="mt-2 text-sm text-red-500">{fieldErrors.consent}</p> : null}
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || Boolean(fieldErrors.artistName)}
                className={isDark ? "w-full rounded-xl bg-white py-4 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95" : "w-full rounded-xl bg-stone-950 py-4 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95"}
              >
                {isSubmitting ? copy.submitLoading : copy.submit}
              </button>
            </form>
          )}
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
