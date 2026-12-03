import type { AnyRouter } from "@tanstack/react-router";
import type { ComponentType } from "react";

import { useSpråk } from "./sprak";

type Forhåndslastbar = { preload?: () => Promise<void> };

const KOMPONENTVALG = [
  "component",
  "pendingComponent",
  "errorComponent",
  "notFoundComponent",
] as const;

export const medSpråk = <Props extends object>(
  Komponent: ComponentType<Props> & Forhåndslastbar,
) => {
  const SpråkbevisstKomponent = (props: Props) => {
    useSpråk();
    return <Komponent {...props} />;
  };
  return Object.assign(SpråkbevisstKomponent, { preload: Komponent.preload });
};

/**
 * Tanstack Router memoiserer hver rute, så endringer høyere opp i treet når ikke ned til rutekomponentene.
 * Hver rutekomponent abonnerer derfor på språket, slik at et språkbytte tegner siden på nytt uten å nullstille skjemaene.
 */
export const gjørRuteneSpråkbevisste = (ruter: AnyRouter): void => {
  for (const rute of Object.values(ruter.routesById)) {
    const innpakket: Partial<Record<(typeof KOMPONENTVALG)[number], unknown>> =
      {};
    for (const valg of KOMPONENTVALG) {
      const komponent = rute.options[valg] as
        (ComponentType<object> & Forhåndslastbar) | undefined;
      if (komponent) {
        innpakket[valg] = medSpråk(komponent);
      }
    }
    rute.update(innpakket);
  }
};
