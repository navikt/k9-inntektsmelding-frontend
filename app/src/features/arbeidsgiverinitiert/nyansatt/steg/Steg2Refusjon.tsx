import { ArrowLeftIcon, ArrowRightIcon } from "@navikt/aksel-icons";
import { Alert, BodyLong, Button, Heading, Stack } from "@navikt/ds-react";
import { getRouteApi, Link, useNavigate } from "@tanstack/react-router";
import { isAfter } from "date-fns";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { AlleFeltMåFyllesUt } from "~/features/shared/components/AlleFeltMåFyllesUt";
import { useOpplysninger } from "~/features/shared/hooks/useOpplysninger.tsx";
import { Fremgangsindikator } from "~/features/shared/skjema-moduler/Fremgangsindikator.tsx";
import { ARBEIDSGIVERINITERT_NYANSATT_ID } from "~/routes/opprett";
import { rikTekst, tekst } from "~/sprak/tekster";
import { formatDatoKort, formatYtelsesnavn } from "~/utils";

import { PersonOppslagError } from "../../../shared/components/PersonOppslagFeil.tsx";
import { useDocumentTitle } from "../../../shared/hooks/useDocumentTitle.tsx";
import { usePersonOppslag } from "../../../shared/hooks/usePersonOppslag.tsx";
import { useStartPåNyttSteg } from "../../../shared/hooks/useStartPåNyttSteg.tsx";
import { DatePickerWrapped } from "../../../shared/react-hook-form-wrappers/DatePickerWrapped.tsx";
import { UtbetalingOgRefusjon } from "../../../shared/skjema-moduler/UtbetalingOgRefusjon.tsx";
import { InntektsmeldingSkjemaStateAGINyansatt } from "../frontendSchemas.tsx";
import { useInntektsmeldingSkjemaAGINyansatt } from "../SkjemaStateContext";

export type RefusjonForm = {
  meta: {
    skalKorrigereInntekt: boolean;
  };
  skalRefunderes: "JA_LIK_REFUSJON" | "JA_VARIERENDE_REFUSJON" | "NEI";
  førsteFraværsdag: string;
} & Pick<InntektsmeldingSkjemaStateAGINyansatt, "refusjon">;

const førsteFraværsdagFremoverItidFeilmeldingHeading = () =>
  tekst("nyansatt.refusjon.duKanIkkeEndreDenneDatoenFremover");

export function Steg2Refusjon() {
  useStartPåNyttSteg();
  const opplysninger = useOpplysninger();
  const { eksisterendeInntektsmeldinger } =
    getRouteApi("/agi/$id").useLoaderData();

  useDocumentTitle(
    tekst("nyansatt.refusjon.refusjonInntektsmeldingFor", {
      ytelse: formatYtelsesnavn(opplysninger.ytelse),
    }),
  );

  const { inntektsmeldingSkjemaState, setInntektsmeldingSkjemaState } =
    useInntektsmeldingSkjemaAGINyansatt();

  const defaultInntekt = opplysninger.inntektsopplysninger.gjennomsnittLønn;

  const formMethods = useForm<RefusjonForm>({
    defaultValues: {
      førsteFraværsdag:
        inntektsmeldingSkjemaState.førsteFraværsdag ||
        opplysninger.førsteUttaksdato,
      refusjon:
        inntektsmeldingSkjemaState.refusjon.length === 0
          ? [
              {
                fom:
                  inntektsmeldingSkjemaState.førsteFraværsdag ||
                  opplysninger.førsteUttaksdato,
                beløp: defaultInntekt,
              },
              { fom: undefined, beløp: 0 },
            ]
          : inntektsmeldingSkjemaState.refusjon.length === 1
            ? [
                ...inntektsmeldingSkjemaState.refusjon,
                { fom: undefined, beløp: 0 },
              ]
            : inntektsmeldingSkjemaState.refusjon,
      skalRefunderes: inntektsmeldingSkjemaState.skalRefunderes,
    },
  });

  const { handleSubmit, watch, setValue } = formMethods;

  // typeguard for sisteInntektsmelding
  const sisteInntektsmelding = eksisterendeInntektsmeldinger[0];
  const sisteInntektsmeldingFørsteFraværsdag =
    sisteInntektsmelding && "førsteFraværsdag" in sisteInntektsmelding
      ? sisteInntektsmelding.førsteFraværsdag
      : undefined;

  const prøverÅSetteFørsteFraværsdagLengerFremITidEnnSisteInntektsmelding =
    () => {
      const førsteFraværsdag = watch("førsteFraværsdag");
      const førsteFraværsdagTidligereInnsending =
        sisteInntektsmeldingFørsteFraværsdag;
      return førsteFraværsdagTidligereInnsending &&
        isAfter(førsteFraværsdag, førsteFraværsdagTidligereInnsending)
        ? førsteFraværsdagFremoverItidFeilmeldingHeading()
        : undefined;
    };

  // Legg til person oppslag mutation for dato validering for første fraværsdag
  const validerFørsteFraværsdagMutation = usePersonOppslag();

  const førsteFraværsdag = watch("førsteFraværsdag");

  useEffect(() => {
    if (førsteFraværsdag) {
      const refusjon = watch("refusjon");

      setValue("refusjon", [
        {
          fom: førsteFraværsdag,
          beløp: refusjon[0]?.beløp,
        },
        ...refusjon.slice(1),
      ]);
    }
  }, [førsteFraværsdag]);

  const skalRefunderes = watch("skalRefunderes");
  useEffect(() => {
    if (skalRefunderes && skalRefunderes === "JA_LIK_REFUSJON") {
      const refusjon = watch("refusjon");
      setValue("refusjon", [refusjon[0]]);
    }
  }, [skalRefunderes, førsteFraværsdag]);

  const navigate = useNavigate();
  const onSubmit = handleSubmit((skjemadata) => {
    const { refusjon, skalRefunderes, førsteFraværsdag } = skjemadata;

    validerFørsteFraværsdagMutation.mutate(
      {
        fødselsnummer: opplysninger.person.fødselsnummer,
        ytelse: opplysninger.ytelse,
        førsteFraværsdag,
      },
      {
        onSuccess: () => {
          // Hvis validering er vellykket, lagre og naviger
          setInntektsmeldingSkjemaState(
            (prev: InntektsmeldingSkjemaStateAGINyansatt) => ({
              ...prev,
              førsteFraværsdag,
              refusjon,
              skalRefunderes,
            }),
          );
          navigate({
            from: "/agi/$id/refusjon",
            params: {
              id:
                opplysninger.forespørselUuid || ARBEIDSGIVERINITERT_NYANSATT_ID,
            },
            to: "../oppsummering",
          });
        },
      },
    );
  });

  return (
    <FormProvider {...formMethods}>
      <section className="mt-2">
        <form
          className="bg-ax-bg-default px-5 py-6 rounded-md flex gap-6 flex-col"
          onSubmit={onSubmit}
        >
          <Heading level="2" size="large">
            {tekst("nyansatt.refusjon.refusjon")}
          </Heading>
          <Fremgangsindikator aktivtSteg={2} />
          <AlleFeltMåFyllesUt />
          <DatePickerWrapped
            label={tekst("nyansatt.refusjon.forsteFravaersdagMedRefusjon")}
            name="førsteFraværsdag"
            rules={{
              required: tekst(
                "nyansatt.refusjon.duMaOppgiForsteFravaersdagMedRefusjon",
              ),
              validate:
                prøverÅSetteFørsteFraværsdagLengerFremITidEnnSisteInntektsmelding,
            }}
          />
          {validerFørsteFraværsdagMutation.error && (
            <PersonOppslagError
              context="dato_validering"
              error={validerFørsteFraværsdagMutation.error}
              ytelse={opplysninger.ytelse}
            />
          )}
          {prøverÅSetteFørsteFraværsdagLengerFremITidEnnSisteInntektsmelding() &&
            sisteInntektsmeldingFørsteFraværsdag && (
              <Alert role="status" variant="warning">
                <Stack gap="space-8">
                  <Heading level="3" size="small" spacing>
                    {førsteFraværsdagFremoverItidFeilmeldingHeading()}
                  </Heading>
                  <BodyLong>
                    {rikTekst(
                      "nyansatt.refusjon.forsteFravaersdagIForrigeInnsendingVar",
                      {
                        markering: (barn) => (
                          <span className="font-ax-bold">{barn}</span>
                        ),
                        dato: formatDatoKort(
                          new Date(sisteInntektsmeldingFørsteFraværsdag),
                        ),
                      },
                    )}
                  </BodyLong>
                  <BodyLong>
                    {tekst(
                      "nyansatt.refusjon.skalDuEndreDatoenDereOnskerRefusjon",
                    )}
                  </BodyLong>
                </Stack>
              </Alert>
            )}
          <UtbetalingOgRefusjon />

          <div className="flex gap-4 justify-center">
            <Button
              as={Link}
              icon={<ArrowLeftIcon aria-hidden />}
              to="../dine-opplysninger"
              variant="secondary"
            >
              {tekst("nyansatt.refusjon.forrigeSteg")}
            </Button>
            <Button
              disabled={
                watch("skalRefunderes") === "NEI" ||
                validerFørsteFraværsdagMutation.isPending
              }
              icon={<ArrowRightIcon aria-hidden />}
              iconPosition="right"
              loading={validerFørsteFraværsdagMutation.isPending}
              type="submit"
              variant="primary"
            >
              {tekst("nyansatt.refusjon.nesteSteg")}
            </Button>
          </div>
        </form>
      </section>
    </FormProvider>
  );
}
