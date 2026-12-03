import { Alert, BodyShort, Heading } from "@navikt/ds-react";

import { rikTekst, tekst } from "~/sprak/tekster";
import { Ytelsetype } from "~/types/api-schemas.ts";
import { formatYtelsesnavn } from "~/utils";

interface PersonOppslagErrorProps {
  error: Error | null;
  ytelse: Ytelsetype;
  context: "person_oppslag" | "dato_validering";
}

export function PersonOppslagError({
  error,
  ytelse,
  context,
}: PersonOppslagErrorProps) {
  if (!error) {
    return null;
  }

  if (
    error.message === "INGEN_ARBEIDSFORHOLD" ||
    error.message === "PERSON_IKKE_FUNNET"
  ) {
    return (
      <Alert role="alert" variant="error">
        <Heading level="3" size="small">
          {tekst("personoppslag.feil.viFinnerIngenAnsattRegistrertHosDere")}
        </Heading>
        <BodyShort>
          {tekst("personoppslag.feil.sjekkOmFodselsnummeretErRiktigOgAt")}
        </BodyShort>
      </Alert>
    );
  }

  if (error.message === "SENDT_FOR_TIDLIG") {
    return (
      <Alert role="status" variant="warning">
        <BodyShort>
          {rikTekst("personoppslag.feil.duKanIkkeSendeInnInntektsmeldingMer", {
            ytelse: formatYtelsesnavn(ytelse),
          })}
        </BodyShort>
      </Alert>
    );
  }

  if (error.message === "INGEN_SAK_FUNNET") {
    if (context === "dato_validering") {
      return (
        <Alert role="status" variant="warning">
          <BodyShort>
            {rikTekst(
              "personoppslag.feil.duKanIkkeSendeInnInntektsmeldingFor",
              { ytelse: formatYtelsesnavn(ytelse) },
            )}
          </BodyShort>
        </Alert>
      );
    }

    return (
      <Alert role="status" variant="warning">
        <Heading level="3" size="small">
          {tekst("personoppslag.feil.kanIkkeOppretteInntektsmelding")}
        </Heading>
        <BodyShort>
          {rikTekst("personoppslag.feil.duKanIkkeSendeInnInntektsmeldingPa", {
            ytelse: formatYtelsesnavn(ytelse),
          })}
        </BodyShort>
      </Alert>
    );
  }

  const errorMessage = tekst(
    context === "dato_validering"
      ? "personoppslag.feil.kunneIkkeValidereForsteFravaersdag"
      : "personoppslag.feil.kunneIkkeHentePersonopplysninger",
  );

  const errorDescription = tekst(
    context === "dato_validering"
      ? "personoppslag.feil.detOppstoEnFeilVedValideringAv"
      : "personoppslag.feil.detOppstoEnFeilVedHentingAv",
  );

  return (
    <Alert role="alert" variant="error">
      <Heading level="3" size="small">
        {errorMessage}
      </Heading>
      <BodyShort>{errorDescription}</BodyShort>
    </Alert>
  );
}
