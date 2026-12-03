import { BodyLong, Heading, VStack } from "@navikt/ds-react";

import { rikTekst, tekst } from "~/sprak/tekster";
import {
  capitalize,
  capitalizeSetning,
  formatDatoLang,
  formatYtelsesnavn,
  leggTilGenitiv,
} from "~/utils";

import { HjelpetekstReadMore } from "../Hjelpetekst";
import { useOpplysninger } from "../hooks/useOpplysninger";
import { Informasjonsseksjon } from "../Informasjonsseksjon";

export function Ytelsesperiode() {
  const opplysninger = useOpplysninger();
  const { person, ytelse, førsteUttaksdato } = opplysninger;

  const førsteDag = capitalize(formatDatoLang(new Date(førsteUttaksdato)));
  if (ytelse === "OMSORGSPENGER") {
    return null;
  }

  return (
    <VStack gap="space-16">
      <hr />
      <Heading level="3" size="medium">
        {rikTekst("ytelsesperiode.periodeMed", {
          ytelse: formatYtelsesnavn(ytelse),
        })}
      </Heading>
      <Informasjonsseksjon
        overskriftsnivå="4"
        kilde={
          opplysninger.forespørselType === "ARBEIDSGIVERINITIERT_UREGISTRERT"
            ? undefined
            : tekst("ytelsesperiode.fraSoknadenTil", {
                fornavn: person.fornavn,
              })
        }
        tittel={tekst("ytelsesperiode.forsteDagMed", {
          fornavn: capitalizeSetning(leggTilGenitiv(person.fornavn)),
          ytelse: formatYtelsesnavn(ytelse),
        })}
      >
        <BodyLong size="medium">{førsteDag}</BodyLong>
      </Informasjonsseksjon>
      <HjelpetekstReadMore header={tekst("ytelsesperiode.hvaBetyrDette")}>
        <>
          {rikTekst("ytelsesperiode.detteErDenForsteDagenDenAnsatte", {
            ytelse: formatYtelsesnavn(ytelse),
            linjeskift: <br />,
          })}
        </>
      </HjelpetekstReadMore>
    </VStack>
  );
}
