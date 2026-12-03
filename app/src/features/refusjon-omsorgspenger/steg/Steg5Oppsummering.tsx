import { ArrowLeftIcon, PaperplaneIcon } from "@navikt/aksel-icons";
import { Alert, Button, Heading, VStack } from "@navikt/ds-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { OppsummeringArbeidsgiverOgAnsatt } from "~/components/oppsummering/OppsummeringArbeidsgiverOgAnsatt.tsx";
import { OppsummeringMånedslønn } from "~/components/oppsummering/OppsummeringMånedslønn.tsx";
import { OppsummeringOmsorgsdager } from "~/components/oppsummering/OppsummeringOmsorgsdager.tsx";
import { OppsummeringRefusjon } from "~/components/oppsummering/OppsummeringRefusjon.tsx";
import { tekst } from "~/sprak/tekster";

import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle.tsx";
import { useStartPåNyttSteg } from "../../shared/hooks/useStartPåNyttSteg.tsx";
import {
  RefusjonOmsorgspengerResponseDto,
  sendInntektsmeldingOmsorgspengerRefusjonMutation,
} from "../api/mutations.ts";
import { useSkjemaState } from "../SkjemaStateContext";
import { mapSkjemaTilSendInntektsmeldingRequest } from "../utils.ts";
import { OmsorgspengerFremgangsindikator } from "../visningskomponenter/OmsorgspengerFremgangsindikator.tsx";
export const RefusjonOmsorgspengerArbeidsgiverSteg5 = () => {
  useStartPåNyttSteg();
  useDocumentTitle(
    tekst(
      "omsorgspenger.oppsummering.oppsummeringSoknadOmRefusjonAvOmsorgspengerFor",
    ),
  );

  const { handleSubmit, setValue, getValues } = useSkjemaState();
  const navigate = useNavigate();
  const navigateTilKvittering = () => {
    navigate({
      from: "/refusjon-omsorgspenger/$organisasjonsnummer/5-oppsummering",
      to: "../6-kvittering",
    });
  };

  useEffect(() => {
    setValue("meta.step", 5);
    if (getValues("meta.innsendtSøknadId")) {
      navigateTilKvittering();
    }
  }, []);

  const {
    mutate: sendInntektsmeldingOmsorgspengerRefusjon,
    isPending,
    isError,
  } = sendInntektsmeldingOmsorgspengerRefusjonMutation({
    onSuccess: (v: RefusjonOmsorgspengerResponseDto) => {
      setValue("meta.innsendtSøknadId", v.id);
      navigateTilKvittering();
    },
  });

  return (
    <div className="bg-ax-bg-default rounded-md flex flex-col gap-6">
      <Heading level="2" size="large">
        {tekst("omsorgspenger.oppsummering.oppsummering")}
      </Heading>
      <OmsorgspengerFremgangsindikator aktivtSteg={5} />
      <VStack gap="space-16">
        <OppsummeringRefusjon redigerbar={true} />
        <OppsummeringArbeidsgiverOgAnsatt redigerbar={true} />
        <OppsummeringOmsorgsdager
          dagerSomSkalTrekkes={getValues("dagerSomSkalTrekkes")}
          fraværDelerAvDagen={getValues("fraværDelerAvDagen")}
          fraværHeleDager={getValues("fraværHeleDager")}
          harDekket10FørsteOmsorgsdager={
            getValues("harDekket10FørsteOmsorgsdager") === "ja"
          }
          redigerbar={true}
        />
        <OppsummeringMånedslønn redigerbar={true} />
      </VStack>
      {isError && (
        <Alert role="alert" variant="error">
          {tekst(
            "omsorgspenger.oppsummering.noeGikkGaltVennligstProvIgjenSenere",
          )}
        </Alert>
      )}
      <div className="flex gap-4 mt-4">
        <Button
          as={Link}
          icon={<ArrowLeftIcon aria-hidden />}
          to={"../4-refusjon"}
          variant="secondary"
        >
          {tekst("omsorgspenger.oppsummering.forrigeSteg")}
        </Button>
        <Button
          icon={<PaperplaneIcon aria-hidden />}
          iconPosition="right"
          loading={isPending}
          onClick={handleSubmit((values) => {
            const request = mapSkjemaTilSendInntektsmeldingRequest(values);
            sendInntektsmeldingOmsorgspengerRefusjon(request);
          })}
          variant="primary"
        >
          {tekst("omsorgspenger.oppsummering.sendInn")}
        </Button>
      </div>
    </div>
  );
};
