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
import { hentEndringsårsaker } from "~/features/shared/skjema-moduler/Inntekt";
import { rikTekst, tekst } from "~/sprak/tekster";
import { formatDatoKort, formatKroner } from "~/utils";

import { ErrorMessage } from "./ErrorMessage";

export const OppsummeringMånedslønn = ({
  redigerbar,
}: {
  redigerbar: boolean;
}) => {
  const { getValues, formState } = useSkjemaState();

  return (
    <FormSummary>
      <FormSummaryHeader>
        <FormSummaryHeading level="3">
          {tekst("oppsummering.inntekt.beregnetManedslonnForRefusjon")}
        </FormSummaryHeading>
      </FormSummaryHeader>
      <FormSummaryAnswers>
        <FormSummaryAnswer>
          <FormSummaryLabel>
            {tekst("oppsummering.inntekt.beregnetManedslonn")}
          </FormSummaryLabel>
          <FormSummaryValue>
            {formatKroner(
              getValues("korrigertInntekt") || getValues("inntekt"),
            )}
            <ErrorMessage
              message={
                formState.errors.korrigertInntekt?.message ||
                formState.errors.inntekt?.message
              }
            />
          </FormSummaryValue>
        </FormSummaryAnswer>
        {!!getValues("endringAvInntektÅrsaker")?.length && (
          <FormSummaryAnswer>
            <FormSummaryLabel>
              {tekst("oppsummering.inntekt.arsakerTilEndringAvInntekt")}
            </FormSummaryLabel>
            <FormSummaryValue>
              {getValues("endringAvInntektÅrsaker")?.map((årsak) => (
                <div key={årsak.årsak}>
                  {årsak.fom && årsak.tom
                    ? rikTekst("oppsummering.inntekt.årsakMedPeriode", {
                        årsak: hentEndringsårsaker().find(
                          (a) => a.value === årsak.årsak,
                        )?.label,
                        fraDato: formatDatoKort(new Date(årsak.fom)),
                        tilDato: formatDatoKort(new Date(årsak.tom)),
                      })
                    : årsak.fom
                      ? rikTekst("oppsummering.inntekt.årsakMedStartdato", {
                          årsak: hentEndringsårsaker().find(
                            (a) => a.value === årsak.årsak,
                          )?.label,
                          fraDato: formatDatoKort(new Date(årsak.fom)),
                        })
                      : hentEndringsårsaker().find(
                          (a) => a.value === årsak.årsak,
                        )?.label}
                </div>
              ))}
              <ErrorMessage
                message={formState.errors.endringAvInntektÅrsaker?.message}
              />
            </FormSummaryValue>
          </FormSummaryAnswer>
        )}
      </FormSummaryAnswers>
      {redigerbar && (
        <FormSummaryFooter>
          <FormSummaryEditLink
            aria-label={tekst(
              "oppsummering.inntekt.endreSvarOmBeregnetManedslonn",
            )}
            as={Link}
            to="../4-refusjon"
          />
        </FormSummaryFooter>
      )}
    </FormSummary>
  );
};
