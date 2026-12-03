import { DownloadIcon, PencilIcon } from "@navikt/aksel-icons";
import {
  Alert,
  BodyShort,
  Button,
  Detail,
  Heading,
  HStack,
  VStack,
} from "@navikt/ds-react";
import { getRouteApi, Link } from "@tanstack/react-router";
import { useEffect } from "react";

import { hentInntektsmeldingPdfUrl } from "~/api/queries";
import { useDocumentTitle } from "~/features/shared/hooks/useDocumentTitle";
import { rikTekst, tekst } from "~/sprak/tekster";
import {
  finnSenesteInntektsmelding,
  formatDatoTidKort,
  formatYtelsesnavn,
} from "~/utils.ts";

import { Skjemaoppsummering } from "./Skjemaoppsummering";
import { useInntektsmeldingSkjemaAGINyansatt } from "./SkjemaStateContext";

const route = getRouteApi("/agi/$id");

export const VisInntektsmelding = () => {
  const { opplysninger, eksisterendeInntektsmeldinger } = route.useLoaderData();
  const { id } = route.useParams();
  const { setInntektsmeldingSkjemaState } =
    useInntektsmeldingSkjemaAGINyansatt();
  useDocumentTitle(
    tekst("nyansatt.innsendt.innsendtInntektsmeldingFor", {
      ytelse: formatYtelsesnavn(opplysninger.ytelse),
    }),
  );

  const sisteInntektsmelding = finnSenesteInntektsmelding(
    eksisterendeInntektsmeldinger,
  );

  // Sett IM i skjemaStaten hvis den finnes
  useEffect(() => {
    if (sisteInntektsmelding) {
      setInntektsmeldingSkjemaState(sisteInntektsmelding);
    }
  }, [sisteInntektsmelding]);

  if (!sisteInntektsmelding) {
    return null;
  }

  const endreKnapp = (
    <Button
      as={Link}
      aria-label={tekst("nyansatt.innsendt.endreInntektsmeldingen")}
      className="w-fit"
      disabled={opplysninger.forespørselStatus === "UTGÅTT"}
      icon={<PencilIcon aria-hidden />}
      to="../dine-opplysninger"
      variant="secondary"
    >
      {tekst("nyansatt.innsendt.endre")}
    </Button>
  );

  return (
    <section className="mt-4">
      <VStack className="bg-ax-bg-default px-5 py-6 rounded-md" gap="space-24">
        <HStack gap="space-8" justify="space-between">
          <VStack>
            <Heading level="2" size="medium">
              {tekst("nyansatt.innsendt.innsendtInntektsmelding")}
            </Heading>
            <Detail uppercase>
              {rikTekst("nyansatt.innsendt.sendtInn", {
                tidspunkt: formatDatoTidKort(
                  new Date(sisteInntektsmelding.opprettetTidspunkt),
                ),
              })}
            </Detail>
          </VStack>
          {endreKnapp}
        </HStack>
        {opplysninger.forespørselStatus === "UTGÅTT" && (
          <Alert className="my-4" variant="warning">
            <BodyShort>
              {tekst(
                "nyansatt.innsendt.duKanIkkeEndreInntektsmeldingenNarOppgaven",
              )}
            </BodyShort>
          </Alert>
        )}
        <Skjemaoppsummering
          gyldigInntektsmeldingSkjemaState={sisteInntektsmelding}
          opplysninger={opplysninger}
        />
        <HStack gap="space-16" justify="space-between">
          <HStack gap="space-16">
            {endreKnapp}
            <Button
              aria-label={tekst(
                "nyansatt.innsendt.lukkOgGaTilMinSideArbeidsgiver",
              )}
              as="a"
              href="/min-side-arbeidsgiver"
              variant="tertiary"
            >
              {tekst("nyansatt.innsendt.lukk")}
            </Button>
          </HStack>
          <Button
            as="a"
            download={`inntektsmelding-${id}.pdf`}
            href={hentInntektsmeldingPdfUrl(sisteInntektsmelding.id)}
            icon={<DownloadIcon aria-hidden />}
            variant="tertiary"
          >
            {tekst("nyansatt.innsendt.lastNedInntektsmeldingen")}
          </Button>
        </HStack>
      </VStack>
    </section>
  );
};
