// Fabrique src/components/site/en.ts à partir de docs/maquette/en.js (le dictionnaire français → anglais de la maquette).
import { readFileSync, writeFileSync } from "node:fs";
const source = readFileSync("docs/maquette/en.js", "utf8");
const { EN } = new Function(source + ";return{EN,RX}")();
const debut = source.indexOf("const RX");
const rx = source.slice(source.indexOf("[", debut), source.lastIndexOf("]") + 1);
writeFileSync("src/components/site/en.ts", `/* Fabriqué par scripts/maquette-vers-en.mjs à partir de docs/maquette/en.js. Ajouter les nouveaux textes dans en-plus.ts. */
export const EN: Record<string, string> = ${JSON.stringify(EN, null, 1)};
export const RX: [RegExp, string | ((...p: string[]) => string)][] = ${rx};
`);
console.log(Object.keys(EN).length, "textes");
