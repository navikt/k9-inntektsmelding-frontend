import {
  ArrowCirclepathIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
} from "@navikt/aksel-icons";
import {
  Alert,
  BodyLong,
  Button,
  GuidePanel,
  Heading,
  Loader,
  VStack,
} from "@navikt/ds-react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useFormContext } from "react-hook-form";

import { hentGrunnbeløpOptions } from "~/api/queries.ts";
import { AlleFeltMåFyllesUt } from "~/features/shared/components/AlleFeltMåFyllesUt";
import { Valideringsfeil } from "~/features/shared/components/Valideringsfeil";
import { tekst } from "~/sprak/tekster";

import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle.tsx";
import { useStartPåNyttSteg } from "../../shared/hooks/useStartPåNyttSteg.tsx";
import { Inntekt } from "../../shared/skjema-moduler/Inntekt";
import { hentInntektsopplysningerOptions } from "../api/queries.ts";
import { RefusjonOmsorgspengerFormData } from "../frontendSchemas.tsx";
import { useSkjemaState } from "../SkjemaStateContext";
import { OmsorgspengerFremgangsindikator } from "../visningskomponenter/OmsorgspengerFremgangsindikator.tsx";

export const RefusjonOmsorgspengerArbeidsgiverSteg4 = () => {
  useStartPåNyttSteg();
  useDocumentTitle(
    tekst("omsorgspenger.refusjon.refusjonSoknadOmRefusjonAvOmsorgspengerFor"),
  );

  const { handleSubmit, getValues, setValue } = useSkjemaState();
  const navigate = useNavigate();

  useEffect(() => {
    setValue("meta.step", 4);
    if (getValues("meta.innsendtSøknadId")) {
      navigate({
        from: "/refusjon-omsorgspenger/$organisasjonsnummer/4-refusjon",
        to: "../6-kvittering",
      });
    }
  }, []);

  const onSubmit = handleSubmit((skjemadata) => {
    const { korrigertInntekt, endringAvInntektÅrsaker } = skjemadata;

    setValue(
      "endringAvInntektÅrsaker",
      korrigertInntekt ? endringAvInntektÅrsaker : [],
    );
    navigate({
      from: "/refusjon-omsorgspenger/$organisasjonsnummer/4-refusjon",
      to: "../5-oppsummering",
    });
  });

  const fraværHeleDager = getValues("fraværHeleDager");
  const fraværDelerAvDagen = getValues("fraværDelerAvDagen");
  const dagerSomSkalTrekkes = getValues("dagerSomSkalTrekkes");

  const førsteFraværsdato = [
    ...(fraværHeleDager?.map((dag) => dag.fom) ?? []),
    ...(fraværDelerAvDagen?.map((dag) => dag.dato) ?? []),
    ...(dagerSomSkalTrekkes?.map((dag) => dag.fom) ?? []),
  ].toSorted()[0];

  const {
    data: inntektsopplysninger,
    isLoading,
    isError,
    refetch,
  } = useQuery(
    hentInntektsopplysningerOptions({
      skjæringstidspunkt: førsteFraværsdato!,
      fødselsnummer: getValues("ansattesFødselsnummer")!,
      organisasjonsnummer: getValues("organisasjonsnummer")!,
    }),
  );

  useEffect(() => {
    if (inntektsopplysninger?.gjennomsnittLønn) {
      setValue("inntekt", inntektsopplysninger.gjennomsnittLønn);
    }
  }, [inntektsopplysninger]);

  if (!førsteFraværsdato) {
    throw new Error("Ingen fraværsdato funnet");
  }

  return (
    <div className="bg-ax-bg-default rounded-md flex flex-col gap-6">
      <Heading level="2" size="large">
        {tekst("omsorgspenger.refusjon.beregnetManedslonnForRefusjon")}
      </Heading>
      <OmsorgspengerFremgangsindikator aktivtSteg={4} />
      <GuidePanel className="mb-4">
        <BodyLong>
          {tekst(
            "omsorgspenger.refusjon.viHarForhandsutfyltBeregnetManedsbelopUtFra",
          )}
        </BodyLong>
      </GuidePanel>
      <form onSubmit={onSubmit}>
        <VStack gap="space-16">
          <AlleFeltMåFyllesUt />
          {inntektsopplysninger ? (
            <Inntekt
              opplysninger={{
                person: {
                  fornavn: getValues("ansattesFornavn") ?? "",
                },
                inntektsopplysninger,
                skjæringstidspunkt: førsteFraværsdato,
              }}
            >
              <Over6GAlert />
            </Inntekt>
          ) : isLoading ? (
            <div className="my-4 flex justify-center" role="status">
              <Loader title={tekst("omsorgspenger.refusjon.henterInntekt")} />
            </div>
          ) : isError ? (
            <>
              <Alert role="alert" variant="error">
                {tekst(
                  "omsorgspenger.refusjon.inntektsopplysningerKunneIkkeHentes",
                )}
              </Alert>
              <div>
                <Button
                  icon={<ArrowCirclepathIcon aria-hidden />}
                  onClick={() => refetch()}
                  variant="secondary"
                >
                  {tekst(
                    "omsorgspenger.refusjon.forsokAHenteInntektsopplysningerPaNytt",
                  )}
                </Button>
              </div>
            </>
          ) : null}
          <InntektAlert />
          <div className="flex gap-4">
            <Button
              as={Link}
              icon={<ArrowLeftIcon aria-hidden />}
              to="../3-omsorgsdager"
              variant="secondary"
            >
              {tekst("omsorgspenger.refusjon.forrigeSteg")}
            </Button>
            <Button
              disabled={!inntektsopplysninger}
              icon={<ArrowRightIcon aria-hidden />}
              iconPosition="right"
              type="submit"
              variant="primary"
            >
              {tekst("omsorgspenger.refusjon.nesteSteg")}
            </Button>
          </div>
        </VStack>
      </form>
    </div>
  );
};

function Over6GAlert() {
  const { watch } = useFormContext<RefusjonOmsorgspengerFormData>();
  const GRUNNBELØP = useQuery(hentGrunnbeløpOptions()).data;

  const inntekt = watch("inntekt");
  const korrigertInntekt = watch("korrigertInntekt");
  const valgtInntekt = Number(korrigertInntekt) || Number(inntekt);
  const inntektErOver0Kr = valgtInntekt > 0;
  const erInntektOver6G =
    !Number.isNaN(valgtInntekt) &&
    inntektErOver0Kr &&
    valgtInntekt * 12 > 6 * GRUNNBELØP;

  if (erInntektOver6G) {
    return (
      <Alert role="status" variant="info">
        {tekst("omsorgspenger.refusjon.navUtbetalerOpptil6gAvArslonnenDu")}
      </Alert>
    );
  }
  return null;
}

function InntektAlert() {
  const { formState } = useFormContext<RefusjonOmsorgspengerFormData>();
  return <Valideringsfeil melding={formState.errors.inntekt?.message} />;
}
