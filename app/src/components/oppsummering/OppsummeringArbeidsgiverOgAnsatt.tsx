import {
  FormSummary,
  FormSummaryAnswer,
  FormSummaryAnswers,
  FormSummaryEditLink,
  FormSummaryFooter,
  FormSummaryHeader,
  FormSummaryHeading,
  FormSummaryLabel,
  FormSummaryValue,
} from "@navikt/ds-react/FormSummary";
import { Link } from "@tanstack/react-router";

import { useSkjemaState } from "~/features/refusjon-omsorgspenger/SkjemaStateContext";
import { rikTekst, tekst } from "~/sprak/tekster";
import {
  formatFodselsnummer,
  formatTelefonnummer,
  lagFulltNavn,
} from "~/utils";

import { ErrorMessage } from "./ErrorMessage";

export const OppsummeringArbeidsgiverOgAnsatt = ({
  redigerbar,
}: {
  redigerbar: boolean;
}) => {
  const { getValues, formState } = useSkjemaState();
  const navn = lagFulltNavn({
    fornavn: getValues("ansattesFornavn") ?? "",
    etternavn: getValues("ansattesEtternavn") ?? "",
  });
  return (
    <FormSummary>
      <FormSummaryHeader>
        <FormSummaryHeading level="3">
          {tekst("oppsummering.arbeidsgiver.arbeidsgiverOgDenAnsatte")}
        </FormSummaryHeading>
      </FormSummaryHeader>
      <FormSummaryAnswers>
        <FormSummaryAnswer>
          <FormSummaryLabel>
            {tekst("oppsummering.arbeidsgiver.virksomhetsnavn")}
          </FormSummaryLabel>
          <FormSummaryValue>
            {getValues("meta.organisasjonsnavn")}
          </FormSummaryValue>
        </FormSummaryAnswer>
        <FormSummaryAnswer>
          <FormSummaryLabel>
            {tekst("oppsummering.arbeidsgiver.orgNrForUnderenhet")}
          </FormSummaryLabel>
          <FormSummaryValue>
            {getValues("organisasjonsnummer")}
            <ErrorMessage
              message={formState.errors?.organisasjonsnummer?.message}
            />
          </FormSummaryValue>
        </FormSummaryAnswer>
        <FormSummaryAnswer>
          <FormSummaryLabel>
            {tekst("oppsummering.arbeidsgiver.kontaktpersonOgInnsender")}
          </FormSummaryLabel>
          <FormSummaryValue>
            {rikTekst("oppsummering.arbeidsgiver.kontaktpersonMedTelefon", {
              navn: getValues("kontaktperson.navn"),
              telefonnummer: formatTelefonnummer(
                getValues("kontaktperson.telefonnummer"),
              ),
            })}
            <ErrorMessage
              message={
                formState.errors.kontaktperson?.message ||
                formState.errors.kontaktperson?.telefonnummer?.message
              }
            />
          </FormSummaryValue>
        </FormSummaryAnswer>
        <FormSummaryAnswer>
          <FormSummaryLabel>
            {tekst("oppsummering.arbeidsgiver.denAnsatte")}
          </FormSummaryLabel>
          <FormSummaryValue>
            {navn
              ? tekst("oppsummering.arbeidsgiver.ansattMedNavn", {
                  navn,
                  fødselsnummer: formatFodselsnummer(
                    getValues("ansattesFødselsnummer"),
                  ),
                })
              : tekst("oppsummering.arbeidsgiver.ansattUtenNavn", {
                  fødselsnummer: formatFodselsnummer(
                    getValues("ansattesFødselsnummer"),
                  ),
                })}
            <ErrorMessage
              message={formState.errors.ansattesFødselsnummer?.message}
            />
          </FormSummaryValue>
        </FormSummaryAnswer>
      </FormSummaryAnswers>
      {redigerbar && (
        <FormSummaryFooter>
          <FormSummaryEditLink
            aria-label={tekst(
              "oppsummering.arbeidsgiver.endreSvarOmArbeidsgiverOgDenAnsatte",
            )}
            as={Link}
            to="../2-ansatt-og-arbeidsgiver"
          />
        </FormSummaryFooter>
      )}
    </FormSummary>
  );
};
