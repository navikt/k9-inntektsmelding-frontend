import { Alert, BodyShort, Heading } from "@navikt/ds-react";

import { rikTekst, tekst } from "~/sprak/tekster";

export function AnnenÅrsak() {
  return (
    <Alert variant="warning">
      <Heading level="3" size="small" spacing>
        {tekst("inngang.annenÅrsak.detErIkkeMuligAOppretteInntektsmelding")}
      </Heading>
      <BodyShort>
        {rikTekst("inngang.annenÅrsak.denAnsatteMaSokeOmYtelseFor", {
          lenke: (barn) => <a href="tel:55553336">{barn}</a>,
        })}
      </BodyShort>
    </Alert>
  );
}
