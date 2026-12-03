import { ArrowLeftIcon, PaperplaneIcon } from "@navikt/aksel-icons";
import { Alert, BodyLong, Button, Heading, Stack } from "@navikt/ds-react";
import { useMutation } from "@tanstack/react-query";
import { getRouteApi, Link, useNavigate } from "@tanstack/react-router";
import isEqual from "lodash/isEqual";

import { sendInntektsmeldingArbeidsgiverInitiertUnntattAaregister } from "~/features/arbeidsgiverinitiert/unntattAAregister/api/mutations";
import { InntektsmeldingSkjemaStateValid } from "~/features/inntektsmelding/frontendSchemas";
import { Skjemaoppsummering } from "~/features/inntektsmelding/visningskomponenter/Skjemaoppsummering";
import { useDocumentTitle } from "~/features/shared/hooks/useDocumentTitle";
import { useOpplysninger } from "~/features/shared/hooks/useOpplysninger";
import { useStartPåNyttSteg } from "~/features/shared/hooks/useStartPåNyttSteg";
import { Fremgangsindikator } from "~/features/shared/skjema-moduler/Fremgangsindikator";
import { lagSendInntektsmeldingRequest } from "~/features/shared/skjema-moduler/steg/InntektOgRefusjon/utils";
import { tekst } from "~/sprak/tekster";
import type { OpplysningerDto } from "~/types/api-schemas.ts";
import { finnSenesteInntektsmelding, formatYtelsesnavn } from "~/utils";

import { InntektsmeldingSkjemaStateValidAGIUnntattAaregister } from "../frontendSchemas";
import { useInntektsmeldingSkjemaAGIUnntattAaRegister } from "../SkjemaStateContext";

export const Steg3Oppsummering = () => {
  useStartPåNyttSteg();
  const opplysninger = useOpplysninger();
  useDocumentTitle(
    tekst("unntattAaRegister.oppsummering.oppsummeringInntektsmeldingFor", {
      ytelse: formatYtelsesnavn(opplysninger.ytelse),
    }),
  );
  const { id } = getRouteApi("/agi-unntatt-aaregister/$id").useParams();

  const { gyldigInntektsmeldingSkjemaState, inntektsmeldingSkjemaStateError } =
    useInntektsmeldingSkjemaAGIUnntattAaRegister();

  if (!gyldigInntektsmeldingSkjemaState) {
    // eslint-disable-next-line no-console
    console.error(
      "Ugyldig skjemaState på oppsummeringssiden",
      inntektsmeldingSkjemaStateError,
    );
    return (
      <Alert className="mt-4 mx-4 ax-md:mx-0" variant="error">
        <Stack gap="space-16">
          <BodyLong>
            {tekst(
              "unntattAaRegister.oppsummering.noeGikkGaltMedUtfyllingenAvInntektsmeldingen",
            )}
          </BodyLong>
          <Button
            data-color="neutral"
            as={Link}
            size="small"
            to={`/${id}`}
            variant="secondary"
          >
            {tekst("unntattAaRegister.oppsummering.startPaNytt")}
          </Button>
        </Stack>
      </Alert>
    );
  }

  return (
    <section>
      <div className="bg-ax-bg-default mt-4 px-5 py-6 rounded-md flex flex-col gap-6">
        <Heading level="2" size="large">
          {tekst("unntattAaRegister.oppsummering.oppsummering")}
        </Heading>
        <Fremgangsindikator aktivtSteg={3} />
        <Skjemaoppsummering
          opplysninger={opplysninger}
          skjemaState={gyldigInntektsmeldingSkjemaState}
        />
        <SendInnInntektsmelding opplysninger={opplysninger} />
      </div>
    </section>
  );
};

type SendInnInntektsmeldingProps = {
  opplysninger: OpplysningerDto;
};
function SendInnInntektsmelding({ opplysninger }: SendInnInntektsmeldingProps) {
  const navigate = useNavigate();
  const route = getRouteApi("/agi-unntatt-aaregister/$id");
  const { id } = route.useParams();
  const eksisterendeInntektsmeldinger =
    route.useLoaderData().eksisterendeInntektsmeldinger;
  const { gyldigInntektsmeldingSkjemaState, setInntektsmeldingSkjemaState } =
    useInntektsmeldingSkjemaAGIUnntattAaRegister();

  const { mutate, error, isPending } = useMutation({
    mutationFn: async (
      skjemaState:
        | InntektsmeldingSkjemaStateValid
        | InntektsmeldingSkjemaStateValidAGIUnntattAaregister,
    ) => {
      if (opplysninger.forespørselStatus === "UTGÅTT") {
        throw new Error(
          tekst("unntattAaRegister.oppsummering.duKanIkkeSendeInnEnNy"),
        );
      }
      const inntektsmeldingRequest = lagSendInntektsmeldingRequest(
        id,
        skjemaState,
        opplysninger,
      );
      const sisteInntektsmelding = finnSenesteInntektsmelding(
        eksisterendeInntektsmeldinger,
      );

      if (sisteInntektsmelding) {
        const eksisterendeInntektsmelding = lagSendInntektsmeldingRequest(
          id,
          sisteInntektsmelding,
          opplysninger,
        );
        if (isEqual(inntektsmeldingRequest, eksisterendeInntektsmelding)) {
          throw new Error(
            tekst(
              "unntattAaRegister.oppsummering.duHarIkkeGjortNoenEndringerFra",
            ),
          );
        }
      }

      return sendInntektsmeldingArbeidsgiverInitiertUnntattAaregister(
        inntektsmeldingRequest,
      );
    },
    onSuccess: (inntektsmeldingState) => {
      setInntektsmeldingSkjemaState(inntektsmeldingState);
      navigate({
        from: "/agi-unntatt-aaregister/$id/oppsummering",
        to: "/agi-unntatt-aaregister/$id/kvittering",
      });
    },
  });

  if (!gyldigInntektsmeldingSkjemaState) {
    return null;
  }

  return (
    <>
      {error ? (
        <Alert role="alert" variant="error">
          {error.message}
        </Alert>
      ) : undefined}
      <div className="flex gap-4 justify-center">
        <Button
          as={Link}
          icon={<ArrowLeftIcon aria-hidden />}
          to="../inntekt-og-refusjon"
          variant="secondary"
        >
          {tekst("unntattAaRegister.oppsummering.forrigeSteg")}
        </Button>
        <Button
          icon={<PaperplaneIcon aria-hidden />}
          iconPosition="right"
          loading={isPending}
          onClick={() => mutate(gyldigInntektsmeldingSkjemaState)}
          variant="primary"
        >
          {tekst("unntattAaRegister.oppsummering.sendInn")}
        </Button>
      </div>
    </>
  );
}
