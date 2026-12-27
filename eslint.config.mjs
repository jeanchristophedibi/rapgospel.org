import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Règle du compilateur React (eslint-config-next 16) : elle signale tout setState dans un effet.
      // Ici ce sont des lectures de l'URL ou du stockage local au montage (hors rendu serveur, sinon
      // l'hydratation diverge) et des chargements avec anti-rebond : des motifs voulus. Reste un
      // avertissement, visible, pour ne pas en ajouter sans y penser.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // La maquette du nouveau site : une référence, pas du code du site.
    "docs/maquette/**",
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
