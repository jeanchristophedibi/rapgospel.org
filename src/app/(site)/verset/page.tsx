import type { Metadata } from "next";
import { APP } from "@/components/site/entete";
import { langue } from "@/components/site/langue";
import { jour } from "@/components/site/texte";
import { Verset } from "@/components/site/verset";
import { getPublicJson } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Verset du jour",
  description: "Un verset à révéler chaque jour, à partager dans l’app Rap Gospel.",
  alternates: { canonical: "/verset" },
};
export const revalidate = 300;

type Lu = { data?: { reference?: string; text?: string; themes?: { label?: string }[] }; meta?: { date?: string } };

export default async function Page() {
  const [{ t, locale }, lu] = await Promise.all([langue(), getPublicJson("/verses")]);
  const v = (lu.data ?? {}) as Lu;
  const texte = v.data?.text?.trim(), reference = v.data?.reference?.trim() ?? "";
  const date = v.meta?.date ?? new Date().toISOString().slice(0, 10);
  return (
    <>
      <section className="band nuit" style={{ paddingBlock: "clamp(40px,6vw,80px)" }}>
        <h1 style={{ fontSize: "clamp(20px,2.4vw,28px)", color: "var(--doux)", textAlign: "center" }}>{t("Verset du jour")}, {jour(locale, date)}</h1>
        {texte ? (
          <Verset texte={texte.replace(/^[«"“\s]+|[»"”\s]+$/g, "")} reference={reference} numero={reference.match(/\d+\s*[:.,]\s*\d+/)?.[0].replace(/\s/g, "") ?? reference.match(/\d+/)?.[0] ?? ""} theme={v.data?.themes?.[0]?.label} pret={t("Prêt ?")} reveler={t("Toucher pour révéler")} />
        ) : (
          <p style={{ textAlign: "center", margin: "60px auto", maxWidth: "40ch" }}>{t("Le verset du jour n'a pas pu être lu. Reviens dans un moment, ou ouvre-le dans l'app.")}</p>
        )}
      </section>
      <section className="band deux">
        <div><h2>{t("Un verset chaque jour")}</h2></div>
        <div><p style={{ fontSize: 18, marginBottom: 24 }}>{t("Il change chaque jour. Dans l'app, tu peux aussi le partager sur une image.")}</p><a className="btn p" href={`${APP}/verset`}>{t("Le partager dans l'app")}</a></div>
      </section>
    </>
  );
}
