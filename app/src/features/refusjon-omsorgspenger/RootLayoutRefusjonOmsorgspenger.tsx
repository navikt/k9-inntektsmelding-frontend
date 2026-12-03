import { setBreadcrumbs } from "@navikt/nav-dekoratoren-moduler";
import { Outlet, useLocation, useMatches } from "@tanstack/react-router";
import { useEffect } from "react";

import { tekst } from "~/sprak/tekster";

import { RotLayout } from "../shared/rot-layout/RotLayout";
import { RefusjonOmsorgspengerArbeidsgiverForm } from "./SkjemaStateContext";

export const RefusjonOmsorgspengerArbeidsgiverRotLayout = () => {
  const location = useLocation();
  const matches = useMatches();

  const minSideTittel = tekst("omsorgspenger.minSideArbeidsgiver");
  const søknadTittel = tekst("omsorgspenger.soknadOmRefusjonForOmsorgspenger");
  useEffect(() => {
    setBreadcrumbs([
      {
        title: minSideTittel,
        url: "/min-side-arbeidsgiver",
      },
      {
        title: søknadTittel,
        url: location.pathname,
      },
    ]);
  }, [location.pathname, minSideTittel, søknadTittel]);

  const erPåKvitteringssiden = matches.some(
    (match) =>
      match.routeId ===
      "/refusjon-omsorgspenger/$organisasjonsnummer/6-kvittering",
  );
  const viserInnsendentRefusjonskrav = matches.some(
    (match) =>
      match.routeId === "/refusjon-omsorgspenger/$organisasjonsnummer/$id",
  );

  return (
    <div>
      <RefusjonOmsorgspengerArbeidsgiverForm>
        <RotLayout
          background={erPåKvitteringssiden ? "bg-default" : "bg-subtle"}
          medAvbrytKnapp={
            !erPåKvitteringssiden && !viserInnsendentRefusjonskrav
          }
          medHjelpetekstToggle={
            !erPåKvitteringssiden && !viserInnsendentRefusjonskrav
          }
          medHvitBoks={!erPåKvitteringssiden}
          tittel={tekst("omsorgspenger.soknadOmRefusjonForOmsorgspenger")}
        >
          <Outlet />
        </RotLayout>
      </RefusjonOmsorgspengerArbeidsgiverForm>
    </div>
  );
};
