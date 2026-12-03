import {
  ArrowUndoIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
} from "@navikt/aksel-icons";
import {
  Alert,
  BodyLong,
  Button,
  Fieldset,
  Heading,
  HGrid,
  HStack,
  Label,
  Radio,
  RadioGroup,
  Stack,
  VStack,
} from "@navikt/ds-react";
import { useQuery } from "@tanstack/react-query";
import { isAfter } from "date-fns";
import { useEffect, useState } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";

import { hentGrunnbeløpOptions } from "~/api/queries.ts";
import { HjelpetekstReadMore } from "~/features/shared/Hjelpetekst";
import { useOpplysninger } from "~/features/shared/hooks/useOpplysninger";
import { DatePickerWrapped } from "~/features/shared/react-hook-form-wrappers/DatePickerWrapped";
import type { InntektOgRefusjonForm } from "~/features/shared/skjema-moduler/steg/InntektOgRefusjon/InntektOgRefusjon.tsx";
import { rikTekst, tekst } from "~/sprak/tekster";
import { formatKroner, formatStønadsnavn } from "~/utils.ts";

import { FormattertTallTextField } from "../react-hook-form-wrappers/FormattertTallTextField";

export const hentRefusjonRadioValg = () =>
  ({
    JA_LIK_REFUSJON: tekst("refusjon.jaLiktBelopIHelePerioden"),
    JA_VARIERENDE_REFUSJON: tekst("refusjon.jaMenKunDelerAvPeriodenEller"),
    NEI: tekst("felles.nei"),
  }) satisfies Record<InntektOgRefusjonForm["skalRefunderes"], string>;

export function UtbetalingOgRefusjon() {
  const opplysninger = useOpplysninger();
  const { register, formState, watch, setValue } =
    useFormContext<InntektOgRefusjonForm>();
  const { name, ...radioGroupProps } = register("skalRefunderes", {
    required: tekst("refusjon.duMaSvarePaDetteSporsmalet"),
  });
  const korrigertInntekt = watch("korrigertInntekt");
  const inntekt = watch("inntekt");
  useEffect(() => {
    // Hvis korrigertInntekt finnes, bruk den. Ellers bruk inntekt (relevant hvis A-inntekt er nede).
    const beløp = korrigertInntekt || inntekt;
    if (beløp) {
      setValue("refusjon.0.beløp", beløp);
    }
  }, [korrigertInntekt, inntekt, setValue]);

  const skalRefunderes = watch("skalRefunderes");

  return (
    <VStack gap="space-16">
      <hr />
      <Heading id="refusjon" level="3" size="medium">
        {tekst("refusjon.utbetalingOgRefusjon")}
      </Heading>
      <HjelpetekstReadMore header={tekst("refusjon.hvaVilDetSiAHaRefusjon")}>
        <Stack gap="space-8">
          <BodyLong>
            {rikTekst("refusjon.refusjonErNarArbeidsgiverUtbetalerLonnSom", {
              stønadsnavnUbestemt: formatStønadsnavn({
                ytelsesnavn: opplysninger.ytelse,
                form: "ubestemt",
              }),
              stønadsnavnBestemt: formatStønadsnavn({
                ytelsesnavn: opplysninger.ytelse,
                form: "bestemt",
              }),
            })}
          </BodyLong>
          <BodyLong>
            {tekst("refusjon.noenArbeidsgivereErForpliktetTilAForskuttere")}
          </BodyLong>
        </Stack>
      </HjelpetekstReadMore>
      <RadioGroup
        error={formState.errors.skalRefunderes?.message}
        legend={tekst("refusjon.betalerDereLonnUnderFravaeretOgKrever")}
        name={name}
      >
        <Radio value="JA_LIK_REFUSJON" {...radioGroupProps}>
          {hentRefusjonRadioValg()["JA_LIK_REFUSJON"]}
        </Radio>
        <Radio value="JA_VARIERENDE_REFUSJON" {...radioGroupProps}>
          {hentRefusjonRadioValg()["JA_VARIERENDE_REFUSJON"]}
        </Radio>
        <Radio value="NEI" {...radioGroupProps}>
          {hentRefusjonRadioValg()["NEI"]}
        </Radio>
      </RadioGroup>
      {skalRefunderes === "JA_LIK_REFUSJON" ? <LikRefusjon /> : undefined}
      {skalRefunderes === "JA_VARIERENDE_REFUSJON" ? (
        <VarierendeRefusjon />
      ) : undefined}
      {skalRefunderes === "NEI" &&
        opplysninger.forespørselType === "ARBEIDSGIVERINITIERT_NYANSATT" && (
          <Alert role="status" variant="warning">
            <Heading level="4" size="small">
              {tekst("refusjon.inntektsmeldingKanIkkeSendesInn")}
            </Heading>
            {tekst("refusjon.detErIkkeNodvendigASendeInn")}
          </Alert>
        )}
    </VStack>
  );
}

function Over6GAlert() {
  const { watch } = useFormContext<InntektOgRefusjonForm>();
  const GRUNNBELØP = useQuery(hentGrunnbeløpOptions()).data;

  const refusjonsbeløpPerMåned = watch("refusjon.0.beløp");
  const refusjonsbeløpPerMånedSomNummer = Number(refusjonsbeløpPerMåned);
  const erRefusjonOver6G =
    !Number.isNaN(refusjonsbeløpPerMånedSomNummer) &&
    refusjonsbeløpPerMånedSomNummer > 6 * GRUNNBELØP;

  if (erRefusjonOver6G) {
    return (
      <Alert role="status" variant="info">
        {tekst("refusjon.navUtbetalerOpptil6gAvArslonnenDu")}
      </Alert>
    );
  }
  return null;
}

function LikRefusjon() {
  const { watch, resetField, setValue } =
    useFormContext<InntektOgRefusjonForm>();
  const [skalEndreBeløp, setSkalEndreBeløp] = useState(false);

  const refusjonsbeløpPerMåned = watch(`refusjon.0.beløp`);
  const korrigertInntekt = watch("korrigertInntekt");

  return (
    <>
      <div>
        {skalEndreBeløp ? (
          <Stack gap="space-16">
            <HStack gap="space-16">
              <FormattertTallTextField
                autoFocus
                label={tekst("refusjon.refusjonsbelopPerManed")}
                min={0}
                name="refusjon.0.beløp"
                required
              />
              <Button
                aria-label={tekst("refusjon.tilbakestillRefusjonsbelop")}
                className="mt-8"
                icon={<ArrowUndoIcon aria-hidden />}
                onClick={() => {
                  // Hvis vi har korrigert inntekt så setter vi beløp tilbake til det. Hvis ikke sett til defaultValue
                  if (korrigertInntekt) {
                    setValue("refusjon.0.beløp", korrigertInntekt);
                  } else {
                    resetField("refusjon.0.beløp");
                  }
                  setSkalEndreBeløp(false);
                }}
                variant="tertiary"
              >
                {tekst("refusjon.tilbakestill")}
              </Button>
            </HStack>
            <Over6GAlert />
          </Stack>
        ) : (
          <>
            <Label as="p">{tekst("refusjon.refusjonsbelopPerManed")}</Label>
            <BodyLong className="mb-2" size="medium">
              {formatKroner(refusjonsbeløpPerMåned)}
            </BodyLong>
            <Button
              className="w-fit"
              icon={<PencilIcon aria-hidden />}
              iconPosition="left"
              onClick={() => {
                setSkalEndreBeløp(true);
              }}
              size="medium"
              variant="secondary"
            >
              {tekst("refusjon.endreRefusjonsbelop")}
            </Button>
          </>
        )}
      </div>
      <DelvisFraværHjelpetekst />
    </>
  );
}

function VarierendeRefusjon() {
  const opplysninger = useOpplysninger();
  const visInfoOmEndringAvFørsteFraværsdagMedRefusjon = [
    "ARBEIDSGIVERINITIERT_NYANSATT",
    "ARBEIDSGIVERINITIERT_UREGISTRERT",
  ].includes(opplysninger.forespørselType);
  return (
    <>
      <VStack data-testid="varierende-refusjon">
        <Heading className="mb-4" level="4" size="small">
          {tekst("refusjon.refusjonsbelopDereKreverPerPeriode")}
        </Heading>
        <Alert role="status" className="mb-4" variant="info">
          <Stack gap="space-8">
            {visInfoOmEndringAvFørsteFraværsdagMedRefusjon && (
              <BodyLong>
                {tekst("refusjon.skalDuEndreForsteFravaersdagMedRefusjon")}
              </BodyLong>
            )}
            <BodyLong>
              {tekst("refusjon.hvisDereSkalSlutteAForskuttereLonn")}
            </BodyLong>
          </Stack>
        </Alert>
        <Refusjonsperioder />
        <Over6GAlert />
      </VStack>
      <VStack gap="space-8">
        <DelvisFraværHjelpetekst />
        <HjelpetekstReadMore
          header={tekst("refusjon.hvilkeEndringerMaDuInformereNavOm")}
        >
          <Stack gap="space-8">
            <BodyLong>
              {tekst("refusjon.herSkalDuRegistrereEndringerSomPavirker")}
            </BodyLong>
            <BodyLong>
              {tekst("refusjon.veiledningAvslutteForskuttering")}
            </BodyLong>
            <BodyLong>
              {tekst("refusjon.duTrengerIkkeAInformereOmEndringer")}
            </BodyLong>
          </Stack>
        </HjelpetekstReadMore>
      </VStack>
    </>
  );
}

export const ENDRING_I_REFUSJON_TEMPLATE = {
  fom: "",
  beløp: 0,
};

function Refusjonsperioder() {
  const { control, watch } = useFormContext<InntektOgRefusjonForm>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "refusjon",
  });

  const tidligsteDato = watch(`refusjon.0.fom`) ?? "";

  return (
    <VStack className="py-4" gap={{ xs: "space-20", md: "space-12" }}>
      {fields.map((field, index) => (
        <Fieldset
          key={field.id}
          legend={tekst("refusjon.refusjonsperiode", { nummer: index + 1 })}
          hideLegend
        >
          <HGrid
            className="px-4 border-l-4 border-ax-bg-neutral-soft"
            columns={{ xs: "1fr", md: "min-content 1fr 1fr" }}
            gap="space-24"
          >
            <DatePickerWrapped
              label={tekst("refusjon.fraOgMed")}
              name={`refusjon.${index}.fom` as const}
              readOnly={index === 0}
              rules={{
                required: tekst("refusjon.duMaOppgiFraOgMedDato"),
                validate: (date: string) => {
                  if (index === 0) {
                    return true;
                  }
                  if (!tidligsteDato) {
                    return tekst("refusjon.fantIkkeStarttidspunkt");
                  }
                  return (
                    isAfter(date, tidligsteDato) ||
                    tekst("refusjon.kanIkkeVaereForStartdato")
                  );
                },
              }}
            />
            <div>
              <FormattertTallTextField
                inputMode="numeric"
                label={tekst("refusjon.refusjonsbelopPerManed")}
                min={0}
                name={`refusjon.${index}.beløp` as const}
                required
                size="medium"
              />
            </div>
            {index >= 2 && (
              <div className="flex items-end">
                <Button
                  aria-label={tekst("refusjon.slettRefusjonsperiode")}
                  icon={<TrashIcon aria-hidden />}
                  onClick={() => remove(index)}
                  type="button"
                  variant="tertiary"
                >
                  {tekst("refusjon.slett")}
                </Button>
              </div>
            )}
          </HGrid>
        </Fieldset>
      ))}
      <Button
        className="w-fit col-span-2"
        icon={<PlusIcon aria-hidden />}
        iconPosition="left"
        onClick={() => append(ENDRING_I_REFUSJON_TEMPLATE)}
        size="medium"
        type="button"
        variant="secondary"
      >
        {tekst("refusjon.leggTilNyPeriode")}
      </Button>
    </VStack>
  );
}

function DelvisFraværHjelpetekst() {
  const { ytelse } = useOpplysninger();
  return (
    <HjelpetekstReadMore
      header={tekst("refusjon.harDenAnsatteDelvisFravaerIPerioden")}
    >
      <BodyLong>
        {rikTekst("refusjon.hvisDenAnsatteSkalKombinereFraNav", {
          stønadsnavn: formatStønadsnavn({
            ytelsesnavn: ytelse,
            form: "ubestemt",
          }),
        })}
      </BodyLong>
    </HjelpetekstReadMore>
  );
}
