// Range le CSS de la maquette (docs/maquette/index.html) sous .rg, pour qu'il ne touche pas les pages d'avant.
// À relancer quand la maquette change : node scripts/maquette-vers-css.mjs
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const dossier = readdirSync("node_modules/.pnpm").filter((d) => d.startsWith("postcss@")).sort().pop();
const postcss = (await import(`../node_modules/.pnpm/${dossier}/node_modules/postcss/lib/postcss.mjs`)).default;
const html = readFileSync("docs/maquette/index.html", "utf8");
const css = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
const racine = postcss.parse(css);
const range = (s) => {
  s = s.trim();
  if (s.startsWith("::view-transition")) return s;
  if (/^html\.vt-d::view-transition/.test(s)) return s;
  if (s === ":root" || s === "body" || s === "html") return ".rg";
  if (s === "*" || s.startsWith("*,") ) return ".rg " + s;
  let m;
  if ((m = s.match(/^html\.nuit(.*)$/))) return "html.dark .rg" + m[1];
  if ((m = s.match(/^html\.(mv|vt-d|th-doux)(.*)$/))) return `html.${m[1]} .rg${m[2]}`;
  if ((m = s.match(/^\.nuit(?![\w-])(.*)$/))) return `.rg .nuit${m[1]}, html.dark .rg${m[1] || ""}`;
  if (s.startsWith("[hidden]")) return ".rg " + s;
  return ".rg " + s;
};
racine.walkRules((r) => {
  if (r.parent?.type === "atrule" && /keyframes$/.test(r.parent.name)) return;
  r.selectors = r.selectors.flatMap((s) => range(s).split(/,\s*(?=html|\.rg)/));
});
// Les polices viennent de next/font (variables posées sur <body>).
let sortie = racine.toString().replace(/@font-face\{[^}]*\}/g, "").replace(/Archivo,/g, "var(--font-archivo),").replace(/font-family:var(--font-inter),/g, "font-family:var(--font-inter),").replace(/(\d+px\/[\d.]+ )Inter,/g, "$1var(--font-inter),").replace(/font-family:Inter\b/g, "font-family:var(--font-inter)");
writeFileSync("src/components/site/site.css", "/* Fabriqué par scripts/maquette-vers-css.mjs à partir de docs/maquette/index.html. Ne pas modifier à la main : corriger la maquette ou site-plus.css. */\n" + sortie);
console.log("site.css", sortie.length, "caractères");
