import { type ReactNode, ViewTransition } from "react";

/** Remounted at each navigation: the page left goes out, the new one comes in (styles in globals.css).
 *  The sections with inner pages re-export it, since this one only remounts when the first part of the address changes. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ "nav-back": "rg-page-back", default: "rg-page" }}
      exit={{ "nav-back": "rg-page-back", default: "rg-page" }}
      default="none"
    >
      {/* One box: a page made of several blocks would otherwise move its header as a block of its own. */}
      <div>{children}</div>
    </ViewTransition>
  );
}
