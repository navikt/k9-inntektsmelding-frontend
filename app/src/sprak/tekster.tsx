import { Fragment, type ReactNode } from "react";

import { lesTekstmal } from "./mal";
import bokmål from "./nb.json" with { type: "json" };
import nn from "./nn.json" with { type: "json" };
import { hentSpråk } from "./sprak";

export type Tekstnøkkel = keyof typeof bokmål;

const nynorsk: Partial<Record<Tekstnøkkel, string>> = nn;

const hentMal = (nøkkel: Tekstnøkkel): string =>
  (hentSpråk() === "nn" ? nynorsk[nøkkel] : undefined) ?? bokmål[nøkkel];
type Tekstverdier = Record<string, string | number | null | undefined>;
type RikeTekstverdier = Record<
  string,
  ReactNode | ((barn: ReactNode) => ReactNode)
>;

const hentVerdi = <T,>(verdier: Record<string, T>, navn: string): T => {
  if (!Object.hasOwn(verdier, navn)) {
    throw new Error(`Mangler verdi for plassholderen «${navn}»`);
  }
  return verdier[navn];
};

export const tekst = (
  nøkkel: Tekstnøkkel,
  verdier: Tekstverdier = {},
): string =>
  lesTekstmal(hentMal(nøkkel), nøkkel)
    .map((del) => {
      if (del.type === "tekst") return del.tekst;
      if (del.type === "verdi") return String(hentVerdi(verdier, del.navn));
      throw new Error(`${nøkkel}: Bruk rikTekst for tekster med formatering`);
    })
    .join("");

export const rikTekst = (
  nøkkel: Tekstnøkkel,
  verdier: RikeTekstverdier,
): ReactNode => {
  const rot: ReactNode[] = [];
  const stakk = [rot];
  const deler = lesTekstmal(hentMal(nøkkel), nøkkel);
  for (const [indeks, del] of deler.entries()) {
    const gjeldende = stakk.at(-1)!;
    if (del.type === "tekst") {
      gjeldende.push(del.tekst);
      continue;
    }
    if (del.type === "verdi") {
      const verdi = hentVerdi(verdier, del.navn);
      if (typeof verdi === "function") {
        throw new TypeError(`Plassholderen «${del.navn}» er et tekstelement`);
      }
      gjeldende.push(<Fragment key={indeks}>{verdi}</Fragment>);
      continue;
    }
    if (del.type === "start") {
      stakk.push([]);
      continue;
    }
    stakk.pop();
    const gjengi = hentVerdi(verdier, del.navn);
    if (typeof gjengi !== "function") {
      throw new TypeError(`Tekstelementet «${del.navn}» mangler gjengivelse`);
    }
    stakk.at(-1)!.push(<Fragment key={indeks}>{gjengi(gjeldende)}</Fragment>);
  }
  return rot;
};
