import { Alert } from "@navikt/ds-react";

import { tekst } from "~/sprak/tekster";

export const HentOpplysningerError = ({ error }: { error: Error | null }) => {
  if (!error) {
    return null;
  }

  if (error.message === "FINNES_I_AAREG") {
    return (
      <Alert role="status" variant="warning">
        {tekst("inngang.feil.detSerUtTilAtDenAnsatte")}
      </Alert>
    );
  }

  const feilmeldinger: Record<string, string> = {
    FINNES_IKKE_I_AAREG: tekst(
      "inngang.feil.kunneIkkeHenteOpplysningerSjekkAtOpplysningene",
    ),
    INGEN_INNTEKT: tekst(
      "inngang.feil.kunneIkkeHenteOpplysningerSjekkAtOpplysningene",
    ),
    A_INNTEKT_NEDE: tekst("inngang.feil.viKanIkkeHenteInntektFraA"),
    INGEN_SAK_FUNNET: tekst(
      "inngang.feil.kunneIkkeHenteOpplysningerSjekkAtOpplysningene",
    ),
    SENDT_FOR_TIDLIG: tekst(
      "inngang.feil.kunneIkkeHenteOpplysningerSjekkAtOpplysningene",
    ),
    PERSON_IKKE_FUNNET: tekst(
      "inngang.feil.kunneIkkeHenteOpplysningerSjekkAtOpplysningene",
    ),
    MANGLER_TILGANG_FEIL: tekst("inngang.feil.duHarIkkeTilgangTilDenValgte"),
  };
  const feilmelding = feilmeldinger[error.message];

  const erFeil = !feilmelding || error.message === "A_INNTEKT_NEDE";
  return (
    <Alert
      role={erFeil ? "alert" : "status"}
      variant={erFeil ? "error" : "warning"}
    >
      {feilmelding ??
        tekst("inngang.feil.kunneIkkeHentePersonopplysningerProvIgjenSenere")}
    </Alert>
  );
};
