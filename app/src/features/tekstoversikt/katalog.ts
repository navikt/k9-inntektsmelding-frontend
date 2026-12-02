import kontekst from "~/sprak/kontekst.json";
import bokmål from "~/sprak/nb.json";
import nn from "~/sprak/nn.json";
import type { Katalogtekst } from "~/sprak/oversettelser";

const nynorsk: Readonly<Record<string, string | undefined>> = nn;

export type Katalograd = Katalogtekst & { domene: string };

const kontekster = Object.entries(kontekst).toSorted(
  ([a], [b]) => b.length - a.length,
);

export const tekstkatalog: Katalograd[] = Object.entries(bokmål).map(
  ([nøkkel, verdi]) => {
    const treff = kontekster.find(([prefiks]) =>
      nøkkel.startsWith(`${prefiks}.`),
    );
    if (!treff) {
      throw new Error(`Mangler oversetterkontekst for «${nøkkel}»`);
    }
    const [domene, beskrivelse] = treff;
    return {
      nøkkel,
      domene,
      område: beskrivelse.område,
      kontekst: beskrivelse.kontekst,
      bokmål: verdi,
      nynorsk: nynorsk[nøkkel] ?? "",
    };
  },
);

export const filtrerTekster = <T extends Katalogtekst>(
  tekster: T[],
  søk: string,
  område: string,
): T[] => {
  const søkeord = søk.toLocaleLowerCase("nb").trim().split(/\s+/u);
  return tekster.filter((rad) => {
    if (område && rad.område !== område) {
      return false;
    }
    const innhold = Object.values(rad).join(" ").toLocaleLowerCase("nb");
    return søkeord.every((ord) => innhold.includes(ord));
  });
};
