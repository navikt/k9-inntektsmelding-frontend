import { useSyncExternalStore } from "react";

export type Språk = "nb" | "nn";

export const STØTTEDE_SPRÅK = ["nb", "nn"] as const satisfies Språk[];

// Dekoratøren lagrer brukerens språkvalg i denne cookien.
const SPRÅKCOOKIE = "decorator-language";

export const erStøttetSpråk = (verdi: unknown): verdi is Språk =>
  STØTTEDE_SPRÅK.includes(verdi as Språk);

const lesSpråkFraCookie = (): Språk => {
  if (typeof document === "undefined") {
    return "nb";
  }
  const verdi = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${SPRÅKCOOKIE}=`))
    ?.slice(SPRÅKCOOKIE.length + 1);
  return erStøttetSpråk(verdi) ? verdi : "nb";
};

const tilstand: { språk: Språk } = { språk: lesSpråkFraCookie() };
const lyttere = new Set<() => void>();

export const hentSpråk = (): Språk => tilstand.språk;

export const settSpråk = (språk: Språk): void => {
  if (språk === tilstand.språk) {
    return;
  }
  tilstand.språk = språk;
  for (const lytter of lyttere) {
    lytter();
  }
};

const abonnerPåSpråk = (lytter: () => void) => {
  lyttere.add(lytter);
  return () => {
    lyttere.delete(lytter);
  };
};

export const useSpråk = (): Språk =>
  useSyncExternalStore(abonnerPåSpråk, hentSpråk, () => "nb");

export const hentIntlSpråk = (): string =>
  tilstand.språk === "nn" ? "nn-NO" : "nb-NO";
