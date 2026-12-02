import kontekst from "~/sprak/kontekst.json";
import bokmål from "~/sprak/nb.json";
import nn from "~/sprak/nn.json";
import type { Katalogtekst } from "~/sprak/oversettelser";

const nynorsk: Readonly<Record<string, string | undefined>> = nn;

const kontekster = Object.entries(kontekst).toSorted(
  ([a], [b]) => b.length - a.length,
);

export const tekstkatalog: Katalogtekst[] = Object.entries(bokmål).map(
  ([nøkkel, verdi]) => {
    const beskrivelse = kontekster.find(([prefiks]) =>
      nøkkel.startsWith(`${prefiks}.`),
    )?.[1];
    if (!beskrivelse) {
      throw new Error(`Mangler oversetterkontekst for «${nøkkel}»`);
    }
    return {
      nøkkel,
      område: beskrivelse.område,
      kontekst: beskrivelse.kontekst,
      bokmål: verdi,
      nynorsk: nynorsk[nøkkel] ?? "",
    };
  },
);

export const filtrerTekster = (
  tekster: Katalogtekst[],
  søk: string,
  område: string,
): Katalogtekst[] => {
  const søkeord = søk.toLocaleLowerCase("nb").trim().split(/\s+/u);
  return tekster.filter((rad) => {
    if (område && rad.område !== område) {
      return false;
    }
    const innhold = Object.values(rad).join(" ").toLocaleLowerCase("nb");
    return søkeord.every((ord) => innhold.includes(ord));
  });
};
