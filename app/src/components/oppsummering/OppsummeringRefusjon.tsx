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
import { tekst } from "~/sprak/tekster";

import { ErrorMessage } from "./ErrorMessage";

export const OppsummeringRefusjon = ({
  redigerbar = false,
}: {
  redigerbar: boolean;
}) => {
  const { getValues, formState } = useSkjemaState();
  return (
    <FormSummary>
      <FormSummaryHeader>
        <FormSummaryHeading level="3">
          {tekst("oppsummering.refusjon.omRefusjon")}
        </FormSummaryHeading>
      </FormSummaryHeader>
      <FormSummaryAnswers>
        <FormSummaryAnswer>
          <FormSummaryLabel>
            {tekst(
              "oppsummering.refusjon.utbetalerDereLonnUnderFravaeretOgKrever",
            )}
          </FormSummaryLabel>
          <FormSummaryValue>
            {tekst(getValues("harUtbetaltLønn") ? "felles.ja" : "felles.nei")}
          </FormSummaryValue>
          <ErrorMessage message={formState.errors.harUtbetaltLønn?.message} />
        </FormSummaryAnswer>
        <FormSummaryAnswer>
          <FormSummaryLabel>
            {tekst("oppsummering.refusjon.hvilketArSokerDereRefusjonFor")}
          </FormSummaryLabel>
          <FormSummaryValue>
            {getValues("årForRefusjon")}
            <ErrorMessage message={formState.errors.årForRefusjon?.message} />
          </FormSummaryValue>
        </FormSummaryAnswer>
      </FormSummaryAnswers>
      {redigerbar && (
        <FormSummaryFooter>
          <FormSummaryEditLink
            aria-label={tekst("oppsummering.refusjon.endreSvarOmRefusjon")}
            as={Link}
            to="../1-intro"
          />
        </FormSummaryFooter>
      )}
    </FormSummary>
  );
};
