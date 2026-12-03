import { PlusIcon, TrashIcon } from "@navikt/aksel-icons";
import {
  BodyLong,
  Button,
  Fieldset,
  Heading,
  Radio,
  RadioGroup,
  Select,
  Stack,
  VStack,
} from "@navikt/ds-react";
import { isBefore } from "date-fns";
import { useFieldArray, useFormContext } from "react-hook-form";

import { Valideringsfeil } from "~/features/shared/components/Valideringsfeil";
import { HjelpetekstReadMore } from "~/features/shared/Hjelpetekst";
import { DatePickerWrapped } from "~/features/shared/react-hook-form-wrappers/DatePickerWrapped";
import type { InntektOgRefusjonForm } from "~/features/shared/skjema-moduler/steg/InntektOgRefusjon/InntektOgRefusjon.tsx";
import { tekst } from "~/sprak/tekster";
import {
  Naturalytelsetype,
  NaturalytelseTypeSchema,
  OpplysningerDto,
} from "~/types/api-schemas.ts";

import { FormattertTallTextField } from "../react-hook-form-wrappers/FormattertTallTextField";

export const NATURALYTELSE_SOM_MISTES_TEMPLATE = {
  fom: undefined,
  tom: undefined,
  beløp: 0,
  navn: "" as const,
  inkluderTom: undefined,
};

type NaturalytelserProps = {
  opplysninger: OpplysningerDto;
};

export function Naturalytelser({ opplysninger }: NaturalytelserProps) {
  const { register, formState, watch } =
    useFormContext<InntektOgRefusjonForm>();
  const { name, ...radioGroupProps } = register("misterNaturalytelser", {
    required: tekst("naturalytelser.duMaSvarePaDetteSporsmalet"),
  });

  const misterNaturalytelser = watch("misterNaturalytelser");
  return (
    <VStack data-testid="naturalytelser-blokk" gap="space-16">
      <hr />
      <Heading id="naturalytelser" level="3" size="medium">
        {tekst("naturalytelser.naturalytelser")}
      </Heading>
      <HjelpetekstReadMore header={tekst("naturalytelser.hvaErNaturalytelser")}>
        <Stack gap="space-8">
          <BodyLong>
            {tekst("naturalytelser.naturalytelserErGoderSomDenAnsatteFar")}
          </BodyLong>
          <BodyLong>
            {tekst("naturalytelser.naturalytelserSkalBeregnesTilSammeVerdiSom")}
          </BodyLong>
        </Stack>
      </HjelpetekstReadMore>
      <RadioGroup
        error={formState.errors.misterNaturalytelser?.message}
        legend={tekst(
          "naturalytelser.harDenAnsatteNaturalytelserSomFallerBort",
        )}
        name={name}
      >
        <Radio value="ja" {...radioGroupProps}>
          {tekst("felles.ja")}
        </Radio>
        <Radio value="nei" {...radioGroupProps}>
          {tekst("felles.nei")}
        </Radio>
      </RadioGroup>
      {misterNaturalytelser === "ja" ? (
        <MisterNaturalytelser opplysninger={opplysninger} />
      ) : undefined}
    </VStack>
  );
}

const hentNaturalytelser = (): Record<Naturalytelsetype, string> => ({
  ELEKTRONISK_KOMMUNIKASJON: tekst("naturalytelser.elektroniskKommunikasjon"),
  AKSJER_GRUNNFONDSBEVIS_TIL_UNDERKURS: tekst(
    "naturalytelser.aksjerGrunnfondsbevisTilUnderkurs",
  ),
  LOSJI: tekst("naturalytelser.losji"),
  KOST_DOEGN: tekst("naturalytelser.kostDogn"),
  BESØKSREISER_HJEMMET_ANNET: tekst("naturalytelser.besoksreiserIHjemmetAnnet"),
  KOSTBESPARELSE_I_HJEMMET: tekst("naturalytelser.kostbesparelseIHjemmet"),
  RENTEFORDEL_LÅN: tekst("naturalytelser.rentefordelLan"),
  BIL: tekst("naturalytelser.bil"),
  KOST_DAGER: tekst("naturalytelser.kostDager"),
  BOLIG: tekst("naturalytelser.bolig"),
  SKATTEPLIKTIG_DEL_FORSIKRINGER: tekst(
    "naturalytelser.skattepliktigDelAvVisseForsikringer",
  ),
  FRI_TRANSPORT: tekst("naturalytelser.friTransport"),
  OPSJONER: tekst("naturalytelser.opsjoner"),
  TILSKUDD_BARNEHAGEPLASS: tekst("naturalytelser.tilskuddBarnehageplass"),
  BEDRIFTSBARNEHAGEPLASS: tekst("naturalytelser.bedriftsbarnehageplass"),
  YRKEBIL_TJENESTLIGBEHOV_KILOMETER: tekst(
    "naturalytelser.yrkesbilTjenestebehovKilometer",
  ),
  YRKEBIL_TJENESTLIGBEHOV_LISTEPRIS: tekst(
    "naturalytelser.yrkesbilTjenestebehovListepris",
  ),
  INNBETALING_TIL_UTENLANDSK_PENSJONSORDNING: tekst(
    "naturalytelser.innbetalingUtenlandskPensjonsordning",
  ),
  ANNET: tekst("naturalytelser.annet"),
});

function MisterNaturalytelser({ opplysninger }: NaturalytelserProps) {
  const { control, register, formState, watch } =
    useFormContext<InntektOgRefusjonForm>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "bortfaltNaturalytelsePerioder",
    rules: {
      validate: (values) => {
        const errors = NaturalytelseTypeSchema.options.flatMap((type) => {
          const naturalytelseForType = values.filter((n) => n.navn === type);
          return naturalytelseForType.flatMap((naturalytelse, index) => {
            const nesteNaturalytelse = naturalytelseForType[index + 1];

            // Hvis nåværende naturalytelse løper evig, så kan det ikke eksistere et senere innslag. Da vil de overlappe.
            if (
              naturalytelse.tom === undefined &&
              nesteNaturalytelse !== undefined
            ) {
              return [type];
            }

            // Hvis neste periode sin fom er før nåværende har vi overlappende perioder.
            if (
              nesteNaturalytelse?.fom &&
              naturalytelse.tom &&
              nesteNaturalytelse.fom < naturalytelse.tom
            ) {
              return [type];
            }

            return [];
          });
        });
        return (
          errors.length === 0 ||
          tekst("naturalytelser.naturalytelseHarOverlappendePerioder", {
            naturalytels: hentNaturalytelser()[errors[0]],
          })
        );
      },
    },
  });

  const overlappendePerioderError =
    formState.errors.bortfaltNaturalytelsePerioder?.root;

  return (
    <div className="flex flex-col gap-4">
      {fields.map((field, index) => {
        const { name, ...radioGroupProps } = register(
          `bortfaltNaturalytelsePerioder.${index}.inkluderTom`,
          {
            required: tekst("naturalytelser.duMaSvarePaDetteSporsmalet"),
          },
        );

        const skalInkludereTom =
          watch(`bortfaltNaturalytelsePerioder.${index}.inkluderTom`) === "ja";

        const fom = watch(`bortfaltNaturalytelsePerioder.${index}.fom`);

        return (
          <Fieldset
            key={field.id}
            legend={tekst("naturalytelser.naturalytelse", {
              nummer: index + 1,
            })}
            hideLegend
          >
            <div className="border-solid border-0 border-l-4 border-ax-bg-neutral-soft p-4">
              <div className="flex gap-4 flex-col items-start relative">
                <Select
                  label={tekst("naturalytelser.naturalytelseSomFallerBort")}
                  {...register(
                    `bortfaltNaturalytelsePerioder.${index}.navn` as const,
                    {
                      required: tekst(
                        "naturalytelser.duMaVelgeNaturalytelseSomFallerBort",
                      ),
                    },
                  )}
                  className="max-w-[60%]"
                  error={
                    formState.errors?.bortfaltNaturalytelsePerioder?.[index]
                      ?.navn?.message
                  }
                >
                  <option value="">
                    {tekst("naturalytelser.velgNaturalytelse")}
                  </option>
                  {Object.entries(hentNaturalytelser()).map(
                    ([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ),
                  )}
                </Select>
                <DatePickerWrapped
                  label={tekst("naturalytelser.fraOgMed")}
                  name={`bortfaltNaturalytelsePerioder.${index}.fom` as const}
                  rules={{
                    required: tekst("naturalytelser.duMaOppgiFraOgMedDato"),
                    validate: (date: string) => {
                      return (
                        !isBefore(date, opplysninger.førsteUttaksdato) ||
                        tekst("naturalytelser.maVaereEtterForsteUttaksdag")
                      );
                    },
                  }}
                />

                <FormattertTallTextField
                  inputMode="numeric"
                  label={tekst("naturalytelser.verdiPrManed")}
                  min={1}
                  name={`bortfaltNaturalytelsePerioder.${index}.beløp` as const}
                  size="medium"
                />
                {index > 0 && (
                  <Button
                    aria-label={tekst("naturalytelser.slettNaturalytelse")}
                    className="absolute top-8 right-1"
                    icon={<TrashIcon aria-hidden />}
                    onClick={() => remove(index)}
                    type="button"
                    variant="tertiary"
                  >
                    {tekst("naturalytelser.slett")}
                  </Button>
                )}
                <RadioGroup
                  className="md:col-span-4"
                  error={
                    formState.errors.bortfaltNaturalytelsePerioder?.[index]
                      ?.inkluderTom?.message
                  }
                  legend={tekst(
                    "naturalytelser.vilNaturalytelsenKommeTilbakeILopetAv",
                  )}
                  name={name}
                >
                  <Radio value="ja" {...radioGroupProps}>
                    {tekst("felles.ja")}
                  </Radio>
                  <Radio value="nei" {...radioGroupProps}>
                    {tekst("felles.nei")}
                  </Radio>
                </RadioGroup>
                <div className="col-span-4">
                  {skalInkludereTom && (
                    <DatePickerWrapped
                      label={tekst("naturalytelser.tilOgMed")}
                      name={
                        `bortfaltNaturalytelsePerioder.${index}.tom` as const
                      }
                      rules={{
                        validate: (tom: Date | undefined) => {
                          if (!fom) {
                            return true;
                          }
                          if (!tom) {
                            return tekst(
                              "naturalytelser.duMaOppgiTilOgMedDato",
                            );
                          }

                          return (
                            new Date(tom) >= new Date(fom) ||
                            tekst("naturalytelser.kanIkkeVaereForFraDato")
                          );
                        },
                      }}
                      shouldUnregister
                    />
                  )}
                </div>
              </div>
            </div>
          </Fieldset>
        );
      })}
      <Button
        className="w-fit"
        icon={<PlusIcon aria-hidden />}
        iconPosition="left"
        onClick={() => append(NATURALYTELSE_SOM_MISTES_TEMPLATE)}
        size="medium"
        type="button"
        variant="secondary"
      >
        {tekst("naturalytelser.leggTilNaturalytelse")}
      </Button>
      <Valideringsfeil melding={overlappendePerioderError?.message} />
    </div>
  );
}
