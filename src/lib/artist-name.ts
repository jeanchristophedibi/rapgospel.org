/** « de Lynn », « d'Othaka »: a name after « de », in French. */
export const de = (name: string) => (/^[aeiouœæø]/i.test(name.normalize("NFD")) ? `d'${name}` : `de ${name}`);

const WIDTHS: [RegExp, number][] = [[/[mw]/i, 1.2], [/[ijl'’.I]/, 0.4], [/[frt]/, 0.55], [/\p{Lu}/u, 0.95]];
/** How wide the longest word of a name is, in em, in the title font (Archivo, 125 % wide): a narrow card makes its letters smaller rather than cutting a word. */
export const longestWord = (name: string) =>
  Math.round(10 * Math.max(...name.split(/[\s-]+/).map((word) => [...word].reduce((sum, c) => sum + (WIDTHS.find(([kind]) => kind.test(c))?.[1] ?? 0.8), 0)))) / 10;
