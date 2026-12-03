import { zodResolver } from "@hookform/resolvers/zod";
import { DownloadIcon } from "@navikt/aksel-icons";
import { Alert, Button, Detail, Heading, VStack } from "@navikt/ds-react";
import { getRouteApi, Link, useParams } from "@tanstack/react-router";
import { FormProvider, useForm } from "react-hook-form";

import { hentInntektsmeldingPdfUrl } from "~/api/queries.ts";
import { OppsummeringArbeidsgiverOgAnsatt } from "~/components/oppsummering/OppsummeringArbeidsgiverOgAnsatt.tsx";
import { OppsummeringMånedslønn } from "~/components/oppsummering/OppsummeringMånedslønn.tsx";
import { OppsummeringOmsorgsdager } from "~/components/oppsummering/OppsummeringOmsorgsdager.tsx";
import { OppsummeringRefusjon } from "~/components/oppsummering/OppsummeringRefusjon.tsx";
import { rikTekst, tekst } from "~/sprak/tekster";
import { formatDatoTidKort } from "~/utils.ts";
import { navnPåMåned } from "~/utils/date-utils.ts";

import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle.tsx";
import {
  RefusjonOmsorgspengerFormData,
  RefusjonOmsorgspengerSchemaMedValidering,
} from "../frontendSchemas.tsx";
import { mapSendInntektsmeldingTilSkjema } from "../utils.ts";

export const VisInnsendtRefusjonskrav = () => {
  useDocumentTitle(
    tekst(
      "omsorgspenger.innsendt.innsendtRefusjonskravSoknadOmRefusjonAvOmsorgspenger",
    ),
  );

  const route = getRouteApi("/refusjon-omsorgspenger/$organisasjonsnummer/$id");
  const { eksisterendeInntektsmeldinger, opplysninger } = route.useLoaderData();
  const { id } = useParams({
    from: "/refusjon-omsorgspenger/$organisasjonsnummer/$id",
  });

  const inntektsmelding = eksisterendeInntektsmeldinger?.find(
    (inntektsmelding) => inntektsmelding.foresporselUuid === id,
  );

  if (!inntektsmelding) {
    return (
      <div>{tekst("omsorgspenger.innsendt.inntektsmeldingIkkeFunnet")}</div>
    );
  }

  const defaultValues = mapSendInntektsmeldingTilSkjema(
    opplysninger,
    inntektsmelding,
  );

  const form = useForm<RefusjonOmsorgspengerFormData>({
    resolver: zodResolver(RefusjonOmsorgspengerSchemaMedValidering),
    defaultValues,
    mode: "onSubmit",
    reValidateMode: "onBlur",
  });

  const måneder = [
    ...(inntektsmelding?.omsorgspenger.fraværHeleDager?.map((dag) =>
      navnPåMåned(dag.fom).toLowerCase(),
    ) ?? []),
    ...(inntektsmelding?.omsorgspenger.fraværDelerAvDagen?.map((dag) =>
      navnPåMåned(dag.dato).toLowerCase(),
    ) ?? []),
  ];

  const unikeMåneder = [...new Set(måneder)];

  const sisteMåned = unikeMåneder?.at(-1);

  const månedtekst =
    unikeMåneder.length === 1
      ? tekst("omsorgspenger.innsendt.forMaaned", {
          unikeMåned: unikeMåneder[0],
        })
      : tekst("omsorgspenger.innsendt.forOg", {
          oppramsing: unikeMåneder?.slice(0, -1).join(", "),
          sisteMåned: sisteMåned,
        });
  return (
    <FormProvider {...form}>
      <div className="bg-ax-bg-default rounded-md flex flex-col gap-6">
        <div>
          <Heading level="2" size="medium">
            {tekst("omsorgspenger.innsendt.innsendtRefusjonskrav", {
              månedtekst: månedtekst,
            })}
          </Heading>
          <Detail uppercase>
            {rikTekst("omsorgspenger.innsendt.sendtInn", {
              tidspunkt: formatDatoTidKort(
                new Date(inntektsmelding?.opprettetTidspunkt || ""),
              ),
            })}
          </Detail>
        </div>
        <Alert variant="info">
          {tekst("omsorgspenger.innsendt.forAKorrigereEllerMeldeFraOm")}
          <Button
            as={Link}
            className="mt-5"
            size="small"
            to="../1-intro"
            variant="secondary"
          >
            {tekst("omsorgspenger.innsendt.opprettNyttRefusjonskrav")}
          </Button>
        </Alert>
        <VStack gap="space-16">
          <OppsummeringRefusjon redigerbar={false} />
          <OppsummeringArbeidsgiverOgAnsatt redigerbar={false} />
          <OppsummeringOmsorgsdager
            dagerSomSkalTrekkes={form.getValues("dagerSomSkalTrekkes")}
            fraværDelerAvDagen={form.getValues("fraværDelerAvDagen")}
            fraværHeleDager={form.getValues("fraværHeleDager")}
            harDekket10FørsteOmsorgsdager={
              form.getValues("harDekket10FørsteOmsorgsdager") === "ja"
            }
            redigerbar={false}
          />
          <OppsummeringMånedslønn redigerbar={false} />
        </VStack>
        <div className="flex justify-around">
          <Button
            as="a"
            download={`refusjon-omsorgspenger-søknad-kvittering-${inntektsmelding?.id}.pdf`}
            href={hentInntektsmeldingPdfUrl(inntektsmelding?.id)}
            icon={<DownloadIcon aria-hidden />}
            iconPosition="left"
            variant="tertiary"
          >
            {tekst("omsorgspenger.innsendt.lastNedRefusjonskrav")}
          </Button>
        </div>
      </div>
    </FormProvider>
  );
};
