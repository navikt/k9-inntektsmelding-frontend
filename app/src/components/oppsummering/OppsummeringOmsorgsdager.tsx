import { Box, List } from "@navikt/ds-react";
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
import { ListItem } from "@navikt/ds-react/List";
import { Link } from "@tanstack/react-router";

import { useSkjemaState } from "~/features/refusjon-omsorgspenger/SkjemaStateContext";
import { rikTekst, tekst } from "~/sprak/tekster";
import { formatDatoKort } from "~/utils.ts";

import { ErrorMessage } from "./ErrorMessage";

export const OppsummeringOmsorgsdager = ({
  fraværHeleDager,
  fraværDelerAvDagen,
  dagerSomSkalTrekkes,
  harUtbetaltLønn,
  harDekket10FørsteOmsorgsdager,
  redigerbar,
  heading = tekst(
    "oppsummering.omsorgsdager.omsorgsdagerDereSokerUtbetalingFor",
  ),
  editPath = "../3-omsorgsdager",
}: {
  fraværHeleDager: { fom: string; tom: string }[];
  fraværDelerAvDagen: { dato: string; timer: string }[];
  dagerSomSkalTrekkes: { fom: string; tom: string }[];
  // brukes i inntektsmelding initiert av arbeidstaker
  harUtbetaltLønn?: boolean;
  harDekket10FørsteOmsorgsdager?: boolean;
  redigerbar: boolean;
  heading?: string;
  editPath?: string;
}) => {
  const context = useSkjemaState();
  const { formState } = context || {};

  const harFraværHeleDager = (fraværHeleDager?.length ?? 0) > 0;
  const harFraværDelerAvDagen = (fraværDelerAvDagen?.length ?? 0) > 0;
  const harDagerSomSkalTrekkes = (dagerSomSkalTrekkes?.length ?? 0) > 0;
  return (
    <FormSummary>
      <FormSummaryHeader>
        <FormSummaryHeading level="3">{heading}</FormSummaryHeading>
      </FormSummaryHeader>
      <FormSummaryAnswers>
        {harDekket10FørsteOmsorgsdager !== undefined && (
          <FormSummaryAnswer>
            <FormSummaryLabel>
              {tekst(
                "oppsummering.omsorgsdager.harDereDekketDe10ForsteOmsorgsdagene",
              )}
            </FormSummaryLabel>
            <FormSummaryValue>
              {tekst(
                harDekket10FørsteOmsorgsdager ? "felles.ja" : "felles.nei",
              )}
              <ErrorMessage
                message={
                  formState?.errors?.harDekket10FørsteOmsorgsdager?.message
                }
              />
            </FormSummaryValue>
          </FormSummaryAnswer>
        )}
        <FormSummaryAnswer>
          <FormSummaryLabel>
            {tekst("oppsummering.omsorgsdager.dagerMedFravaerHeleDagen")}
          </FormSummaryLabel>
          <FormSummaryValue>
            {harFraværHeleDager ? (
              <Box marginBlock="space-16" asChild>
                <List data-aksel-migrated-v8>
                  {fraværHeleDager?.map((periode, index) =>
                    periode.fom && periode.tom ? (
                      <ListItem key={index}>
                        {rikTekst("oppsummering.omsorgsdager.periode", {
                          fraDato: formatDatoKort(new Date(periode.fom)),
                          tilDato: formatDatoKort(new Date(periode.tom)),
                        })}
                      </ListItem>
                    ) : null,
                  )}
                </List>
              </Box>
            ) : (
              tekst("oppsummering.omsorgsdager.ingenDagerMedFravaerHeleDagen")
            )}
            <ErrorMessage
              message={formState?.errors?.fraværHeleDager?.message}
            />
          </FormSummaryValue>
        </FormSummaryAnswer>
        <FormSummaryAnswer>
          <FormSummaryLabel>
            {tekst("oppsummering.omsorgsdager.dagerMedFravaerBareDelerAvDagen")}
          </FormSummaryLabel>
          <FormSummaryValue>
            {harFraværDelerAvDagen ? (
              <Box marginBlock="space-16" asChild>
                <List data-aksel-migrated-v8>
                  {fraværDelerAvDagen
                    ?.filter((fravær) => Number(fravær.timer) > 0)
                    .map((fravær, index) => (
                      <ListItem key={index}>
                        {formatDatoKort(new Date(fravær.dato))}
                        {fravær.timer &&
                          ` (${fravær.timer} ${tekst(
                            Number(fravær.timer) === 1
                              ? "oppsummering.omsorgsdager.time"
                              : "oppsummering.omsorgsdager.timer",
                          )})`}
                      </ListItem>
                    ))}
                </List>
              </Box>
            ) : (
              tekst("oppsummering.omsorgsdager.ingenDagerMedFravaerBareDelerAv")
            )}
            <ErrorMessage
              message={formState?.errors?.fraværDelerAvDagen?.message}
            />
          </FormSummaryValue>
        </FormSummaryAnswer>
        {harDagerSomSkalTrekkes && (
          <FormSummaryAnswer>
            <FormSummaryLabel>
              {tekst("oppsummering.omsorgsdager.dagerSomSkalTrekkes")}
            </FormSummaryLabel>
            <FormSummaryValue>
              <Box marginBlock="space-16" asChild>
                <List data-aksel-migrated-v8>
                  {dagerSomSkalTrekkes?.map((dag, index) => (
                    <ListItem key={index}>
                      {rikTekst("oppsummering.omsorgsdager.periode", {
                        fraDato: formatDatoKort(new Date(dag.fom)),
                        tilDato: formatDatoKort(new Date(dag.tom)),
                      })}
                    </ListItem>
                  ))}
                </List>
              </Box>
            </FormSummaryValue>
          </FormSummaryAnswer>
        )}
        {harUtbetaltLønn !== undefined && (
          <FormSummaryAnswer>
            <FormSummaryLabel>
              {tekst(
                "oppsummering.omsorgsdager.harDereUtbetaltLonnForDetteFravaeret",
              )}
            </FormSummaryLabel>
            <FormSummaryValue>
              {tekst(harUtbetaltLønn ? "felles.ja" : "felles.nei")}
            </FormSummaryValue>
          </FormSummaryAnswer>
        )}
      </FormSummaryAnswers>
      {redigerbar && (
        <FormSummaryFooter>
          <FormSummaryEditLink
            aria-label={tekst(
              "oppsummering.omsorgsdager.endreSvarOmOmsorgsdager",
            )}
            as={Link}
            to={editPath}
          />
        </FormSummaryFooter>
      )}
    </FormSummary>
  );
};
