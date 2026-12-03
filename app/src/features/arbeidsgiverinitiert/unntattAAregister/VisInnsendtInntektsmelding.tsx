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

import { Skjemaoppsummering } from "../../inntektsmelding/visningskomponenter/Skjemaoppsummering.tsx";
import { useInntektsmeldingSkjemaAGIUnntattAaRegister } from "./SkjemaStateContext";

const route = getRouteApi("/agi-unntatt-aaregister/$id");

export const VisInnsendtInntektsmelding = () => {
  const { opplysninger, eksisterendeInntektsmeldinger } = route.useLoaderData();
  const { id } = route.useParams();
  const { setInntektsmeldingSkjemaState } =
    useInntektsmeldingSkjemaAGIUnntattAaRegister();
  useDocumentTitle(
    tekst("unntattAaRegister.innsendt.innsendtInntektsmeldingFor", {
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
      aria-label={tekst("unntattAaRegister.innsendt.endreInntektsmeldingen")}
      className="w-fit"
      disabled={opplysninger.forespørselStatus === "UTGÅTT"}
      icon={<PencilIcon aria-hidden />}
      to="../dine-opplysninger"
      variant="secondary"
    >
      {tekst("unntattAaRegister.innsendt.endre")}
    </Button>
  );

  return (
    <section className="mt-4">
      <VStack className="bg-ax-bg-default px-5 py-6 rounded-md" gap="space-24">
        <HStack gap="space-8" justify="space-between">
          <VStack>
            <Heading level="2" size="medium">
              {tekst("unntattAaRegister.innsendt.innsendtInntektsmelding")}
            </Heading>
            <Detail uppercase>
              {rikTekst("unntattAaRegister.innsendt.sendtInn", {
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
                "unntattAaRegister.innsendt.duKanIkkeEndreInntektsmeldingenNarOppgaven",
              )}
            </BodyShort>
          </Alert>
        )}
        <Skjemaoppsummering
          opplysninger={opplysninger}
          skjemaState={sisteInntektsmelding}
        />
        <HStack gap="space-16" justify="space-between">
          <HStack gap="space-16">
            {endreKnapp}
            <Button
              aria-label={tekst(
                "unntattAaRegister.innsendt.lukkOgGaTilMinSideArbeidsgiver",
              )}
              as="a"
              href="/min-side-arbeidsgiver"
              variant="tertiary"
            >
              {tekst("unntattAaRegister.innsendt.lukk")}
            </Button>
          </HStack>
          <Button
            as="a"
            download={`inntektsmelding-${id}.pdf`}
            href={hentInntektsmeldingPdfUrl(sisteInntektsmelding.id)}
            icon={<DownloadIcon aria-hidden />}
            variant="tertiary"
          >
            {tekst("unntattAaRegister.innsendt.lastNedInntektsmeldingen")}
          </Button>
        </HStack>
      </VStack>
    </section>
  );
};
