import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  PlusIcon,
  TrashIcon,
} from "@navikt/aksel-icons";
import {
  Accordion,
  Alert,
  BodyLong,
  BodyShort,
  Box,
  Button,
  Detail,
  Dropdown,
  Fieldset,
  GuidePanel,
  Heading,
  HelpText,
  HStack,
  Label,
  List,
  Radio,
  RadioGroup,
  VStack,
} from "@navikt/ds-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useFieldArray } from "react-hook-form";

import { AlleFeltMåFyllesUt } from "~/features/shared/components/AlleFeltMåFyllesUt";
import { Valideringsfeil } from "~/features/shared/components/Valideringsfeil";
import { rikTekst, tekst } from "~/sprak/tekster";
import { formatDatoKort } from "~/utils.ts";

import { HjelpetekstAlert } from "../../shared/Hjelpetekst.tsx";
import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle.tsx";
import { useStartPåNyttSteg } from "../../shared/hooks/useStartPåNyttSteg.tsx";
import { DateRangePickerWrapped } from "../../shared/react-hook-form-wrappers/DateRangePickerWrapped.tsx";
import { FraværDelerAvDagenListeInput } from "../../shared/skjema-moduler/FraværDelerAvDagenListeInput.tsx";
import { FraværHeleDagerListeInput } from "../../shared/skjema-moduler/FraværHeleDagerListeInput.tsx";
import { RefusjonOmsorgspengerResponseDto } from "../api/mutations.ts";
import { useHentInntektsmeldingForÅr } from "../api/queries.ts";
import { useSkjemaState } from "../SkjemaStateContext";
import { utledDefaultMonthDatepicker } from "../utils.ts";
import { OmsorgspengerFremgangsindikator } from "../visningskomponenter/OmsorgspengerFremgangsindikator.tsx";

export const RefusjonOmsorgspengerArbeidsgiverSteg3 = () => {
  useStartPåNyttSteg();
  useDocumentTitle(
    tekst(
      "omsorgspenger.fravær.omsorgsdagerSoknadOmRefusjonAvOmsorgspengerFor",
    ),
  );

  const {
    register,
    formState,
    watch,
    handleSubmit,
    getValues,
    setValue,
    clearErrors,
  } = useSkjemaState();

  const årForRefusjon = watch("årForRefusjon");
  const harUtbetaltLønn = watch("harUtbetaltLønn");
  const fraværHeleDager = watch("fraværHeleDager");
  const fraværDelerAvDagen = watch("fraværDelerAvDagen");
  const dagerSomSkalTrekkes = watch("dagerSomSkalTrekkes");
  const navigate = useNavigate();

  const {
    data: inntektsmeldingerForÅr,
    isError: historikkFeilet,
    refetch: hentHistorikkPåNytt,
  } = useHentInntektsmeldingForÅr({
    fødselsnummer: watch("ansattesFødselsnummer") ?? "",
    arbeidsgiverIdent: watch("organisasjonsnummer") ?? "",
    år: Number(årForRefusjon),
  });

  useEffect(() => {
    setValue("meta.step", 3);
    if (getValues("meta.innsendtSøknadId")) {
      navigate({
        from: "/refusjon-omsorgspenger/$organisasjonsnummer/3-omsorgsdager",
        to: "../6-kvittering",
      });
    }
  }, []);

  useEffect(() => {
    if (!årForRefusjon || !harUtbetaltLønn) {
      navigate({
        from: "/refusjon-omsorgspenger/$organisasjonsnummer/3-omsorgsdager",
        to: "../1-intro",
      });
    }
  }, [årForRefusjon, harUtbetaltLønn]);

  useEffect(() => {
    if (formState.errors.manglerFraværEllerTrekk) {
      const harFravær =
        fraværHeleDager.length > 0 ||
        fraværDelerAvDagen.length > 0 ||
        dagerSomSkalTrekkes.length > 0;
      if (harFravær) {
        clearErrors("manglerFraværEllerTrekk");
      }
    }
  }, [fraværHeleDager, fraværDelerAvDagen, dagerSomSkalTrekkes]);

  const onSubmit = handleSubmit(() => {
    navigate({
      from: "/refusjon-omsorgspenger/$organisasjonsnummer/3-omsorgsdager",
      to: "../4-refusjon",
    });
  });

  const { name, ...harDekket10FørsteOmsorgsdagerRadioGroupProps } = register(
    "harDekket10FørsteOmsorgsdager",
    {
      required: tekst("omsorgspenger.fravær.duMaSvarePaOmDereHar"),
    },
  );

  return (
    <div className="bg-ax-bg-default rounded-md flex flex-col gap-6">
      <Heading level="2" size="large">
        {tekst("omsorgspenger.fravær.omsorgsdagerDereSokerRefusjonFor")}
      </Heading>
      <OmsorgspengerFremgangsindikator aktivtSteg={3} />
      <GuidePanel className="mb-4">
        <BodyLong>
          {tekst("omsorgspenger.fravær.herOppgirDuHvilkeDagerDereHar")}
        </BodyLong>
        <BodyLong>
          {tekst("omsorgspenger.fravær.hvisDereKunHarBetaltLonnFor")}
        </BodyLong>
      </GuidePanel>
      <form onSubmit={onSubmit}>
        <VStack gap="space-16">
          <AlleFeltMåFyllesUt />
          <RadioGroup
            error={formState.errors.harDekket10FørsteOmsorgsdager?.message}
            legend={tekst(
              "omsorgspenger.fravær.harDereDekketDe10ForsteOmsorgsdagene",
              { årForRefusjon: årForRefusjon },
            )}
            name={name}
          >
            <Radio value="ja" {...harDekket10FørsteOmsorgsdagerRadioGroupProps}>
              {tekst("felles.ja")}
            </Radio>
            <Radio
              value="nei"
              {...harDekket10FørsteOmsorgsdagerRadioGroupProps}
            >
              {tekst("felles.nei")}
            </Radio>
          </RadioGroup>
          <TiFørsteOmsorgsdagerInfo />
          <VStack gap="space-32">
            {historikkFeilet && (
              <Alert role="status" variant="error">
                <BodyLong>
                  {tekst(
                    "omsorgspenger.fravær.kunneIkkeHenteRefusjonskravDereHarSendt",
                    { årForRefusjon: årForRefusjon },
                  )}
                </BodyLong>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => hentHistorikkPåNytt()}
                >
                  {tekst("omsorgspenger.fravær.provIgjen")}
                </Button>
              </Alert>
            )}
            <TidligereInnsendinger
              inntektsmeldinger={inntektsmeldingerForÅr}
              årForRefusjon={årForRefusjon}
            />
            <FraværHeleDagerListeInput
              overskrift={tekst(
                "omsorgspenger.fravær.heleDagerDereSokerRefusjonFor",
              )}
              år={Number(årForRefusjon)}
            />
            <FraværDelerAvDagenListeInput
              overskrift={tekst(
                "omsorgspenger.fravær.delviseDagerDereSokerRefusjonFor",
              )}
              år={Number(årForRefusjon)}
            />
            <DagerSomSkalTrekkes />
            <Valideringsfeil
              melding={formState.errors.manglerFraværEllerTrekk?.message}
            />
          </VStack>

          <div className="flex gap-4 mt-8">
            <Button
              as={Link}
              icon={<ArrowLeftIcon aria-hidden />}
              to={"../2-ansatt-og-arbeidsgiver"}
              variant="secondary"
            >
              {tekst("omsorgspenger.fravær.forrigeSteg")}
            </Button>
            <Button
              icon={<ArrowRightIcon aria-hidden />}
              iconPosition="right"
              type="submit"
              variant="primary"
            >
              {tekst("omsorgspenger.fravær.nesteSteg")}
            </Button>
          </div>
        </VStack>
      </form>
    </div>
  );
};

const DagerSomSkalTrekkes = () => {
  const { control, watch } = useSkjemaState();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "dagerSomSkalTrekkes",
  });
  const årForRefusjon = Number(watch("årForRefusjon"));
  return (
    <VStack gap="space-16">
      <Heading level="3" size="small">
        {tekst("omsorgspenger.fravær.dagerDereOnskerATrekke")}
      </Heading>
      {fields.map((periode, index) => (
        <Fieldset
          key={periode.id}
          legend={tekst("omsorgspenger.fravær.trekkperiode", {
            nummer: index + 1,
          })}
          hideLegend
        >
          <HStack
            className="border-solid border-0 border-l-4 border-ax-bg-neutral-soft pl-4 py-2 relative"
            gap="space-16"
          >
            <DateRangePickerWrapped
              datepickerProps={{
                defaultMonth: utledDefaultMonthDatepicker(årForRefusjon),
              }}
              name={`dagerSomSkalTrekkes.${index}`}
            />
            <Button
              aria-label={tekst("omsorgspenger.fravær.slettPeriode")}
              className="w-fit ax-md:absolute top-9 right-20"
              icon={<TrashIcon aria-hidden />}
              onClick={() => {
                remove(index);
              }}
              size="small"
              type="button"
              variant="tertiary"
            >
              {tekst("omsorgspenger.fravær.slett")}
            </Button>
          </HStack>
        </Fieldset>
      ))}
      {fields.length > 0 && (
        <>
          <BodyLong className="text-ax-text-neutral-subtle" size="small">
            {tekst("omsorgspenger.fravær.dagerEllerPerioderDuLeggerInnHer")}
          </BodyLong>
        </>
      )}
      <div>
        <Button
          icon={<PlusIcon aria-hidden />}
          onClick={() => {
            append({ fom: "", tom: "" }, { shouldFocus: false });
          }}
          size="small"
          type="button"
          variant="secondary"
        >
          {tekst("omsorgspenger.fravær.leggTilPeriode")}
        </Button>
      </div>
    </VStack>
  );
};

const TiFørsteOmsorgsdagerInfo = () => {
  const { watch } = useSkjemaState();
  const harDekket10FørsteOmsorgsdager = watch("harDekket10FørsteOmsorgsdager");
  if (harDekket10FørsteOmsorgsdager === "ja") {
    return (
      <HjelpetekstAlert role="status">
        {tekst("omsorgspenger.fravær.duKanSokeOmRefusjonFraNav")}
      </HjelpetekstAlert>
    );
  }

  if (harDekket10FørsteOmsorgsdager === "nei") {
    return (
      <HjelpetekstAlert role="status">
        <VStack gap="space-16">
          <BodyLong>
            {tekst("omsorgspenger.fravær.dereMaDekkeDeForste10Omsorgsdagene")}
          </BodyLong>
          <BodyShort>
            {tekst("omsorgspenger.fravær.vedKroniskSyktBarnOver12Ar")}
          </BodyShort>
          <BodyLong>
            {tekst("omsorgspenger.fravær.hvisDenAnsatteIkkeHarJobbetFire")}
          </BodyLong>
        </VStack>
      </HjelpetekstAlert>
    );
  }
};

const TidligereInnsendinger = ({
  årForRefusjon,
  inntektsmeldinger,
}: {
  årForRefusjon: string;
  inntektsmeldinger: RefusjonOmsorgspengerResponseDto[] | undefined;
}) => {
  if (!inntektsmeldinger || inntektsmeldinger.length === 0) {
    return null;
  }

  const tidligereInnsendinger =
    inntektsmeldinger?.map((inntektsmelding) => {
      return {
        id: inntektsmelding.id,
        opprettetDato: new Date(inntektsmelding.opprettetTidspunkt),
        heleDager: inntektsmelding.omsorgspenger.fraværHeleDager,
        delviseDager: inntektsmelding.omsorgspenger.fraværDelerAvDagen?.filter(
          (dag) => Number(dag.timer) > 0,
        ),
        dagerSomSkalTrekkes:
          inntektsmelding.omsorgspenger.fraværDelerAvDagen?.filter(
            (dag) => Number(dag.timer) === 0,
          ),
        erRefusjon: inntektsmelding.refusjon?.length ?? 0 > 0,
      };
    }) || [];

  const [antallInnsendingerSomSkalVises, setAntallInnsendingerSomSkalVises] =
    useState(5);

  const visFlereInnsendinger = () => {
    setAntallInnsendingerSomSkalVises(antallInnsendingerSomSkalVises + 5);
  };

  const innsendingerSomSkalVises = tidligereInnsendinger?.slice(
    0,
    antallInnsendingerSomSkalVises,
  );

  const harFlereInnsendingerEnnAntallSomVises =
    tidligereInnsendinger.length > antallInnsendingerSomSkalVises;

  return (
    <Box className="bg-ax-bg-neutral-soft p-4">
      <div className="flex justify-between">
        <Label as="p" size="small">
          {tekst("omsorgspenger.fravær.tidligereInnsendingerFor", {
            årForRefusjon: årForRefusjon,
          })}
        </Label>
        <BodyShort size="small">
          {tekst("omsorgspenger.fravær.fraNav")}
        </BodyShort>
      </div>
      {tidligereInnsendinger.length > 5 && (
        <Detail>
          {tekst("omsorgspenger.fravær.viserAvInnsendinger", {
            antallInnsendingerSomSkalVises: Math.min(
              antallInnsendingerSomSkalVises,
              tidligereInnsendinger.length,
            ),
            antall: tidligereInnsendinger.length,
          })}
        </Detail>
      )}
      <Accordion className="bg-ax-bg-neutral-soft mt-4" indent>
        <div className="flex flex-col text-ax-text-neutral">
          {innsendingerSomSkalVises?.map((innsending) => (
            <Accordion.Item key={innsending.id}>
              <Accordion.Header className="text-ax-text-accent-subtle">
                {tekst(
                  innsending.erRefusjon
                    ? "omsorgspenger.fravær.refusjonskravSendtInn"
                    : "omsorgspenger.fravær.inntektsmeldingSendtInn",
                )}{" "}
                {formatDatoKort(innsending.opprettetDato)}
              </Accordion.Header>
              <Accordion.Content className="pl-5 mt-4 border-l-2! border-solid! border-ax-bg-neutral-soft! border-y-0! border-r-0!">
                <div className="flex flex-col gap-4">
                  {innsending.heleDager && innsending.heleDager?.length > 0 && (
                    <div>
                      <div className="flex gap-2 items-center">
                        <Label as="p">
                          {tekst(
                            innsending.erRefusjon
                              ? "omsorgspenger.fravær.heleDagerDereSokteRefusjonFor"
                              : "omsorgspenger.fravær.dagerMedOppgittFravaer",
                          )}
                        </Label>
                        {!innsending.erRefusjon && (
                          <div className="bg-ax-bg-neutral-soft">
                            <HelpText
                              title={tekst(
                                "omsorgspenger.fravær.dagerMedOppgittFravaer",
                              )}
                            >
                              {tekst(
                                "omsorgspenger.fravær.hvisDenAnsatteHarHattOppgittFravaer",
                              )}
                            </HelpText>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col gap-2 mt-1">
                        <Box marginBlock="space-16" asChild>
                          <List data-aksel-migrated-v8>
                            {innsending.heleDager?.map((dag) => (
                              <List.Item key={dag.fom}>
                                {rikTekst("omsorgspenger.fravær.periode", {
                                  fraDato: formatDatoKort(new Date(dag.fom)),
                                  tilDato: formatDatoKort(new Date(dag.tom)),
                                })}
                              </List.Item>
                            ))}
                          </List>
                        </Box>
                      </div>
                    </div>
                  )}
                  {innsending.delviseDager &&
                    innsending.delviseDager?.length > 0 && (
                      <div>
                        <Dropdown.Menu.Divider />
                        <div className="mt-4">
                          <Label as="p">
                            {tekst(
                              "omsorgspenger.fravær.delviseDagerDereSokteRefusjonFor",
                            )}
                          </Label>
                          <div className="flex flex-col gap-2 mt-1">
                            <Box marginBlock="space-16" asChild>
                              <List data-aksel-migrated-v8>
                                {innsending.delviseDager?.map((dag) => (
                                  <List.Item key={dag.dato}>
                                    {rikTekst("omsorgspenger.fravær.timer", {
                                      dato: formatDatoKort(new Date(dag.dato)),
                                      timer: dag.timer,
                                    })}
                                  </List.Item>
                                ))}
                              </List>
                            </Box>
                          </div>
                        </div>
                      </div>
                    )}
                  {innsending.dagerSomSkalTrekkes &&
                    innsending.dagerSomSkalTrekkes?.length > 0 && (
                      <div>
                        <Dropdown.Menu.Divider />
                        <div className="mt-4">
                          <Label as="p">
                            {tekst(
                              "omsorgspenger.fravær.dagerDereOnskerATrekke",
                            )}
                          </Label>
                          <div className="flex flex-col gap-2 mt-1">
                            <Box marginBlock="space-16" asChild>
                              <List data-aksel-migrated-v8>
                                {innsending.dagerSomSkalTrekkes?.map((dag) => (
                                  <List.Item key={dag.dato}>
                                    {formatDatoKort(new Date(dag.dato))}
                                  </List.Item>
                                ))}
                              </List>
                            </Box>
                          </div>
                        </div>
                      </div>
                    )}
                </div>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </div>
      </Accordion>
      {harFlereInnsendingerEnnAntallSomVises && (
        <Button
          className="mt-2"
          icon={<ArrowDownIcon aria-hidden />}
          onClick={visFlereInnsendinger}
          size="small"
          type="button"
          variant="tertiary"
        >
          {tekst("omsorgspenger.fravær.visFlere")}
        </Button>
      )}
      <Detail className="mt-4">
        {tekst("omsorgspenger.fravær.harDereBruktLonnsOgPersonalsystemEller")}
      </Detail>
    </Box>
  );
};
