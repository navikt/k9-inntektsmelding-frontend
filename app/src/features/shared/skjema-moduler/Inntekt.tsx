import {
  ArrowUndoIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
} from "@navikt/aksel-icons";
import {
  Alert,
  BodyLong,
  BodyShort,
  Box,
  Button,
  Checkbox,
  Heading,
  HGrid,
  Label,
  Link,
  List,
  Select,
  Stack,
  VStack,
} from "@navikt/ds-react";
import { ListItem } from "@navikt/ds-react/List";
import clsx from "clsx";
import { isAfter } from "date-fns";
import { Fragment } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";

import {
  HjelpetekstAlert,
  HjelpetekstReadMore,
} from "~/features/shared/Hjelpetekst";
import { DatePickerWrapped } from "~/features/shared/react-hook-form-wrappers/DatePickerWrapped";
import type { InntektOgRefusjonForm } from "~/features/shared/skjema-moduler/steg/InntektOgRefusjon/InntektOgRefusjon.tsx";
import { rikTekst, tekst } from "~/sprak/tekster";
import {
  EndringAvInntektÅrsaker,
  EndringAvInntektÅrsakerSchema,
  MånedsinntektStatus,
  OpplysningerDto,
} from "~/types/api-schemas.ts";
import {
  capitalizeSetning,
  formatDatoKort,
  formatKroner,
  formatOppramsing,
  leggTilGenitiv,
} from "~/utils.ts";
import { navnPåMåned } from "~/utils/date-utils";

import { useDisclosure } from "../hooks/useDisclosure";
import { Informasjonsseksjon } from "../Informasjonsseksjon";
import { FormattertTallTextField } from "../react-hook-form-wrappers/FormattertTallTextField";

type InntektProps = {
  opplysninger: Pick<
    OpplysningerDto,
    "skjæringstidspunkt" | "inntektsopplysninger"
  > & {
    person?: Pick<OpplysningerDto["person"], "fornavn">;
  };
  children?: React.ReactNode;
};
export function Inntekt({ opplysninger, children }: InntektProps) {
  const { skjæringstidspunkt, person, inntektsopplysninger } = opplysninger;
  const { watch, setValue } = useFormContext<InntektOgRefusjonForm>();
  const { isOpen, onOpen, onClose } = useDisclosure(
    !!watch("korrigertInntekt"),
  );
  const erAInntektNede = inntektsopplysninger.månedsinntekter.some(
    (inntekt) => inntekt.status === MånedsinntektStatus.NEDETID_AINNTEKT,
  );
  const førsteDag = formatDatoKort(new Date(skjæringstidspunkt));

  const gjennomsnittAvMånederTekst = tekst("inntekt.gjennomsnittetAvLonnFra", {
    oppramsing: formatOppramsing(
      inntektsopplysninger.månedsinntekter
        .filter(
          (m) =>
            m.status !==
            MånedsinntektStatus.IKKE_RAPPORTERT_RAPPORTERINGSFRIST_IKKE_PASSERT,
        )
        .map((m) => navnPåMåned(m.fom).toLowerCase()),
    ),
  });

  return (
    <div className="flex flex-col gap-4">
      <Heading id="beregnet-manedslonn" level="3" size="medium">
        {tekst("inntekt.beregnetManedslonn")}
      </Heading>
      <Informasjonsseksjon
        overskriftsnivå="4"
        kilde={tekst("inntekt.fraAOrdningen")}
        tittel={
          person?.fornavn
            ? tekst("inntekt.lonnFor", {
                fornavn: capitalizeSetning(leggTilGenitiv(person.fornavn)),
                førsteDag: førsteDag,
              })
            : tekst("inntekt.lønnFørFørsteFraværsdag", {
                førsteDag: førsteDag,
              })
        }
      >
        <HGrid
          columns={{
            md: tekst("inntekt.maxContent1fr"),
          }}
          gap="space-16"
        >
          {inntektsopplysninger.månedsinntekter
            ?.toSorted((a, b) => a.fom.localeCompare(b.fom))
            .map((inntekt) => (
              <Fragment key={inntekt.fom}>
                <span>
                  {rikTekst("inntekt.månedEtikett", {
                    fom: navnPåMåned(inntekt.fom),
                  })}
                </span>
                <Label as="span">
                  <RapportertInntekt inntekt={inntekt} />
                </Label>
              </Fragment>
            ))}
          <AlertOmRapportertLønn
            månedsinntekter={inntektsopplysninger.månedsinntekter}
          />
        </HGrid>
      </Informasjonsseksjon>
      {!erAInntektNede && (
        <VStack data-testid="gjennomsnittinntekt-block" gap="space-4">
          <BodyShort>{tekst("inntekt.beregnetManedslonn")}</BodyShort>
          <strong
            className={clsx(
              "text-ax-heading-medium",
              isOpen && "text-ax-text-neutral-subtle line-through",
            )}
          >
            {formatKroner(inntektsopplysninger.gjennomsnittLønn)}
          </strong>
          <BodyShort>{gjennomsnittAvMånederTekst}</BodyShort>
        </VStack>
      )}
      {/* Hvis A-inntekt må feltet fylles ut, og det er ingen tilbakestillingsknapp. */}
      {erAInntektNede ? (
        <FormattertTallTextField
          description={gjennomsnittAvMånederTekst}
          htmlSize={20}
          inputMode="numeric"
          label={tekst("inntekt.beregnetManedslonn")}
          min={0}
          name="inntekt"
          required
        />
      ) : isOpen ? (
        <EndreMånedslønn
          gjennomsnittLønn={inntektsopplysninger.gjennomsnittLønn}
          onClose={() => {
            onClose();
            setValue("meta.skalKorrigereInntekt", false);
          }}
          skjæringstidspunkt={skjæringstidspunkt}
        />
      ) : (
        <Button
          className="w-max"
          icon={<PencilIcon aria-hidden />}
          onClick={() => {
            onOpen();
            setValue("meta.skalKorrigereInntekt", true);
          }}
          size="medium"
          type="button"
          variant="secondary"
        >
          {tekst("inntekt.endreManedslonn")}
        </Button>
      )}
      {children}
      <HjelpetekstAlert>
        <Heading level="4" size="xsmall">
          {tekst("inntekt.erManedslonnenRiktig")}
        </Heading>
        <BodyLong>
          {rikTekst("inntekt.harDenAnsatteILopetAvDe", {
            lenke: (barn) => (
              <Link
                href="https://lovdata.no/nav/folketrygdloven/kap8/%C2%A78-28"
                target="_blank"
              >
                {barn}
              </Link>
            ),
          })}
        </BodyLong>
      </HjelpetekstAlert>
      <div className="flex flex-col gap-2">
        <HjelpetekstReadMore
          header={tekst("inntekt.harDenAnsatteHattFerieEllerFravaer")}
        >
          <Stack gap="space-8">
            <BodyLong>
              {tekst("inntekt.hvisDenAnsatteHarHattFerietrekkI")}
            </BodyLong>
            <BodyLong>
              {rikTekst("inntekt.harDenAnsatteVaertBorteMerEnn", {
                uthevet: (barn) => <strong>{barn}</strong>,
                linjeskift: <br />,
              })}
            </BodyLong>
            <Box marginBlock="space-16" asChild>
              <List data-aksel-migrated-v8>
                <ListItem>
                  {tekst("inntekt.hvisDenAnsatteIkkeHarVaertTilbake")}
                </ListItem>
                <ListItem>
                  {tekst("inntekt.hvisDenAnsatteHarVaertTilbakeI")}
                  <Box marginBlock="space-16" asChild>
                    <List data-aksel-migrated-v8>
                      <ListItem>
                        {tekst("inntekt.hvisDenAnsatteHarFastManedslonnEr")}
                      </ListItem>
                      <ListItem>
                        {tekst("inntekt.hvisDenAnsatteHarHattLovligFravaer")}
                      </ListItem>
                      <ListItem>
                        {rikTekst("inntekt.hvisDenAnsatteHarVarierendeLonnOg", {
                          linjeskift: <br />,
                          utheving: (barn) => <em>{barn}</em>,
                        })}
                      </ListItem>
                    </List>
                  </Box>
                </ListItem>
              </List>
            </Box>
          </Stack>
        </HjelpetekstReadMore>
        <HjelpetekstReadMore
          header={tekst("inntekt.jobberDenAnsatteSkiftEllerHarTimelonn")}
        >
          <BodyLong>
            {tekst("inntekt.hvisDenAnsatteJobberSkiftEllerHar")}
          </BodyLong>
        </HjelpetekstReadMore>
      </div>
    </div>
  );
}

const RapportertInntekt = ({
  inntekt,
}: {
  inntekt: OpplysningerDto["inntektsopplysninger"]["månedsinntekter"][0];
}) => {
  if (
    inntekt.status ===
      MånedsinntektStatus.IKKE_RAPPORTERT_RAPPORTERINGSFRIST_IKKE_PASSERT ||
    inntekt.status === MånedsinntektStatus.IKKE_RAPPORTERT_NYANSATT
  ) {
    return tekst("inntekt.ikkeRapportert");
  }
  if (
    inntekt.status ===
    MånedsinntektStatus.IKKE_RAPPORTERT_MEN_BRUKT_I_GJENNOMSNITT
  ) {
    return tekst("inntekt.ikkeRapportert0kr");
  }
  if (inntekt.status === MånedsinntektStatus.NEDETID_AINNTEKT) {
    return "-";
  }

  return formatKroner(inntekt.beløp);
};

type AlertOmRapportertLønnProps = {
  månedsinntekter: OpplysningerDto["inntektsopplysninger"]["månedsinntekter"];
};
const AlertOmRapportertLønn = ({
  månedsinntekter,
}: AlertOmRapportertLønnProps) => {
  const AInntektErNede = månedsinntekter.some(
    (inntekt) => inntekt.status === MånedsinntektStatus.NEDETID_AINNTEKT,
  );

  const harIkkeRapportertOgFristErPassert = månedsinntekter.some(
    (inntekt) =>
      inntekt.status ===
      MånedsinntektStatus.IKKE_RAPPORTERT_MEN_BRUKT_I_GJENNOMSNITT,
  );

  const harIkkeRapportertMenFristIkkePassert = månedsinntekter.some(
    (inntekt) =>
      inntekt.status ===
      MånedsinntektStatus.IKKE_RAPPORTERT_RAPPORTERINGSFRIST_IKKE_PASSERT,
  );

  const harIkkeRapportertNyansatt = månedsinntekter.some(
    (inntekt) =>
      inntekt.status === MånedsinntektStatus.IKKE_RAPPORTERT_NYANSATT,
  );

  if (AInntektErNede) {
    return (
      <Alert
        className="col-span-2"
        data-testid="alert-a-inntekt-er-nede"
        variant="warning"
      >
        <BodyShort>
          {tekst("inntekt.viHarProblemerMedAHenteInntektsopplysninger")}
        </BodyShort>
      </Alert>
    );
  }

  if (
    harIkkeRapportertOgFristErPassert &&
    harIkkeRapportertMenFristIkkePassert
  ) {
    return (
      <Alert
        className="col-span-2"
        data-testid="alert-både-ikke-rapportert-og-brukt-i-snitt"
        variant="warning"
      >
        <BodyShort>{tekst("inntekt.detErIkkeRapportertLonnForAlle")}</BodyShort>
      </Alert>
    );
  }

  if (harIkkeRapportertOgFristErPassert) {
    return (
      <Alert
        className="col-span-2"
        data-testid="alert-ikke-rapportert-brukt-i-snitt"
        variant="warning"
      >
        <BodyShort>
          {tekst("inntekt.estimatMedNullmånederEtterFrist")}
        </BodyShort>
      </Alert>
    );
  }

  if (harIkkeRapportertMenFristIkkePassert) {
    return (
      <Alert
        className="col-span-2"
        data-testid="alert-ikke-rapportert-frist-ikke-passert"
        variant="warning"
      >
        <BodyShort>{tekst("inntekt.estimatFraRapporterteMåneder")}</BodyShort>
      </Alert>
    );
  }

  if (harIkkeRapportertNyansatt) {
    return (
      <Alert
        className="col-span-2"
        data-testid="alert-ikke-rapportert-nyansatt"
        variant="warning"
      >
        <BodyShort>
          {tekst("inntekt.arbeidstakerenErNyligInnmeldtINyttArbeidsforhold")}
        </BodyShort>
      </Alert>
    );
  }

  return null;
};

export const hentEndringsårsaker = () =>
  [
    {
      value: "FERIE",
      label: tekst("inntekt.ferie"),
    },
    {
      value: "VARIG_LØNNSENDRING",
      label: tekst("inntekt.varigLonnsendring"),
    },
    {
      value: "PERMISJON",
      label: tekst("inntekt.permisjon"),
    },
    {
      value: "PERMITTERING",
      label: tekst("inntekt.permittering"),
    },
    {
      value: "NY_STILLING",
      label: tekst("inntekt.nyStilling"),
    },
    {
      value: "NY_STILLINGSPROSENT",
      label: tekst("inntekt.nyStillingsprosent"),
    },
    {
      value: "BONUS",
      label: tekst("inntekt.bonus"),
    },
    {
      value: "NYANSATT",
      label: tekst("inntekt.nyansatt"),
    },
    {
      value: "SYKEFRAVÆR",
      label: tekst("inntekt.sykefravaer"),
    },
    {
      value: "TARIFFENDRING",
      label: tekst("inntekt.tariffendring"),
    },
    {
      value: "FERIETREKK_ELLER_UTBETALING_AV_FERIEPENGER",
      label: tekst("inntekt.ferietrekkUtbetalingAvFeriepenger"),
    },
    {
      value: "MANGELFULL_RAPPORTERING_AORDNING",
      label: tekst("inntekt.feilRapporteringTilAOrdningen"),
    },
    {
      value: "INNTEKT_IKKE_RAPPORTERT_ENDA_AORDNING",
      label: tekst("inntekt.inntektErIkkeRapportertTilAOrdningen"),
    },
  ] satisfies { value: EndringAvInntektÅrsaker; label: string }[];

type EndreMånedslønnProps = {
  onClose: () => void;
  gjennomsnittLønn?: number;
  skjæringstidspunkt: string;
};
const EndreMånedslønn = ({
  onClose,
  gjennomsnittLønn,
  skjæringstidspunkt,
}: EndreMånedslønnProps) => {
  const { unregister, setValue } = useFormContext<InntektOgRefusjonForm>();
  const tilbakestillOgLukk = () => {
    unregister("korrigertInntekt");
    if (gjennomsnittLønn) {
      setValue("inntekt", gjennomsnittLønn);
      setValue("refusjon.0.beløp", gjennomsnittLønn);
    }
    onClose();
  };

  return (
    <>
      <div className="flex flex-wrap items-start gap-4">
        <FormattertTallTextField
          inputMode="numeric"
          label={tekst("inntekt.endretManedsinntekt")}
          min={0}
          name="korrigertInntekt"
          required
        />
        <Button
          aria-label={tekst("inntekt.tilbakestillManedsinntekt")}
          className="mt-8"
          icon={<ArrowUndoIcon aria-hidden />}
          onClick={tilbakestillOgLukk}
          type="button"
          variant="tertiary"
        >
          {tekst("inntekt.tilbakestill")}
        </Button>
      </div>
      <Endringsårsaker skjæringstidspunkt={skjæringstidspunkt} />
    </>
  );
};

export const ENDRINGSÅRSAK_TEMPLATE = {
  fom: undefined,
  tom: undefined,
  bleKjentFom: undefined,
  ignorerTom: false,
  årsak: "" as const,
};

type EndringsårsakerProps = {
  skjæringstidspunkt: string;
};
function Endringsårsaker({ skjæringstidspunkt }: EndringsårsakerProps) {
  const { control, register, formState, setValue } =
    useFormContext<InntektOgRefusjonForm>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "endringAvInntektÅrsaker",
  });

  const muligeÅrsakerValg = hentEndringsårsaker();

  return (
    <VStack gap="space-16">
      {fields.map((field, index) => {
        return (
          <div
            className="pl-4 border-solid border-0 border-l-4 border-ax-bg-neutral-soft flex flex-col gap-4 relative"
            key={field.id}
          >
            <Select
              description={tekst("inntekt.detteHjelperOssAForstaAvviketFra")}
              error={
                formState.errors?.endringAvInntektÅrsaker?.[index]?.årsak
                  ?.message
              }
              label={tekst("inntekt.hvaErArsakenTilEndringen")}
              {...register(`endringAvInntektÅrsaker.${index}.årsak`, {
                required: tekst("inntekt.duMaVelgeArsakTilEndringen"),
              })}
              className="md:max-w-[60%]"
              onChange={(v) => {
                // vi nullstiller alle andre felter enn årsak, så vi ikke får noe som henger igjen når vi endrer årsak.
                // setValue per felt beholder raden, slik at fokus blir værende i nedtrekkslisten.
                const rad = `endringAvInntektÅrsaker.${index}` as const;
                setValue(`${rad}.fom`, ENDRINGSÅRSAK_TEMPLATE.fom);
                setValue(`${rad}.tom`, ENDRINGSÅRSAK_TEMPLATE.tom);
                setValue(
                  `${rad}.bleKjentFom`,
                  ENDRINGSÅRSAK_TEMPLATE.bleKjentFom,
                );
                setValue(
                  `${rad}.ignorerTom`,
                  ENDRINGSÅRSAK_TEMPLATE.ignorerTom,
                );
                const årsak = EndringAvInntektÅrsakerSchema.safeParse(
                  v.target.value,
                );
                setValue(`${rad}.årsak`, årsak.success ? årsak.data : "", {
                  shouldDirty: true,
                  shouldValidate: formState.isSubmitted,
                });
              }}
            >
              <option value="">{tekst("inntekt.velgEndringsarsak")}</option>
              {muligeÅrsakerValg.map((årsak) => (
                <option key={årsak.value} value={årsak.value}>
                  {årsak.label}
                </option>
              ))}
            </Select>
            <Årsaksperioder
              index={index}
              skjæringstidspunkt={skjæringstidspunkt}
            />
            {index > 0 ? (
              <Button
                aria-label={tekst("inntekt.slettEndringsarsak")}
                className="w-fit ax-md:absolute top-8 right-0"
                icon={<TrashIcon aria-hidden />}
                onClick={() => remove(index)}
                type="button"
                variant="tertiary"
              >
                {tekst("inntekt.slett")}
              </Button>
            ) : (
              <div />
            )}
          </div>
        );
      })}
      <Button
        className="w-fit"
        icon={<PlusIcon aria-hidden />}
        iconPosition="left"
        onClick={() => append(ENDRINGSÅRSAK_TEMPLATE)}
        size="medium"
        type="button"
        variant="secondary"
      >
        {tekst("inntekt.leggTilNyEndringsarsak")}
      </Button>
    </VStack>
  );
}

type ÅrsaksperioderProps = {
  index: number;
  skjæringstidspunkt: string;
};

function Årsaksperioder({ index, skjæringstidspunkt }: ÅrsaksperioderProps) {
  const { watch, register } = useFormContext<InntektOgRefusjonForm>();
  const årsak = watch(`endringAvInntektÅrsaker.${index}.årsak`);
  const ignorerTom = watch(`endringAvInntektÅrsaker.${index}.ignorerTom`);

  const endringsÅrsakTekst = hentEndringsårsaker().find(
    ({ value }) => value === årsak,
  )?.label;

  // Spesialhåndtering av tariffendring
  if (årsak === "TARIFFENDRING") {
    return (
      <div className="flex gap-4 flex-auto">
        <DatePickerWrapped
          label={tekst("inntekt.fraOgMed")}
          name={`endringAvInntektÅrsaker.${index}.fom`}
          rules={{
            required: tekst("inntekt.duMaOppgiFraOgMedDato"),
            validate: (date: string) => {
              return (
                isAfter(new Date(skjæringstidspunkt), new Date(date)) ||
                tekst("inntekt.fraOgMedDatoForTariffendringMa")
              );
            },
          }}
        />
        <DatePickerWrapped
          label={tekst("inntekt.bleKjentFra")}
          name={`endringAvInntektÅrsaker.${index}.bleKjentFom`}
          rules={{
            required: tekst("inntekt.duMaOppgiNarEndringenBleKjent"),
          }}
        />
      </div>
    );
  }

  const fomErPåkrevd = PÅKREVDE_ENDRINGSÅRSAK_FELTER[årsak].fom;
  const tomErPåkrevd = PÅKREVDE_ENDRINGSÅRSAK_FELTER[årsak].tom;
  const typePåkrevdeFelter = tekst(
    fomErPåkrevd && tomErPåkrevd ? "inntekt.periode" : "inntekt.dato",
  );

  return (
    <>
      {(fomErPåkrevd || tomErPåkrevd) && (
        <Label as="span">
          {rikTekst("inntekt.leggInnFor", {
            typePåkrevdeFelter: typePåkrevdeFelter,
            endringsÅrsakTekst: endringsÅrsakTekst?.toLowerCase(),
          })}
        </Label>
      )}
      <div className="flex gap-4 flex-auto flex-wrap" key={årsak}>
        {fomErPåkrevd ? (
          <DatePickerWrapped
            label={tekst("inntekt.fraOgMed")}
            name={`endringAvInntektÅrsaker.${index}.fom`}
            rules={{
              required: tekst("inntekt.duMaOppgiFraOgMedDato"),
              validate: (date: string) => {
                return (
                  isAfter(skjæringstidspunkt, date) ||
                  tekst("inntekt.lonnsendringMaVaereForForsteDagMed")
                );
              },
            }}
          />
        ) : (
          <div />
        )}
        {tomErPåkrevd ? (
          <DatePickerWrapped
            disabled={ignorerTom}
            label={tekst("inntekt.tilOgMed")}
            name={`endringAvInntektÅrsaker.${index}.tom`}
            rules={{
              required: ignorerTom
                ? false
                : tekst("inntekt.duMaOppgiTilOgMedDato"),
              validate: (date: string) => {
                if (ignorerTom) {
                  return true;
                }
                return (
                  isAfter(skjæringstidspunkt, date) ||
                  tekst("inntekt.lonnsendringMaVaereForForsteDagMed")
                );
              },
            }}
          />
        ) : (
          <div />
        )}
        {PÅKREVDE_ENDRINGSÅRSAK_FELTER[årsak].tomErValgfritt ? (
          <Checkbox
            className="md:mt-8"
            {...register(`endringAvInntektÅrsaker.${index}.ignorerTom`)}
          >
            {(() => {
              switch (årsak) {
                case "SYKEFRAVÆR": {
                  return tekst("inntekt.ansattHarFremdelesSykefravaer");
                }
                case "PERMISJON": {
                  return tekst("inntekt.ansattErFremdelesIPermisjon");
                }
                case "PERMITTERING": {
                  return tekst("inntekt.ansattErFremdelesPermittert");
                }
                default: {
                  return "";
                }
              }
            })()}
          </Checkbox>
        ) : (
          <div />
        )}
      </div>
    </>
  );
}

export const PÅKREVDE_ENDRINGSÅRSAK_FELTER = {
  // Før man har valgt
  "": { fom: false, tom: false, bleKjentFom: false, tomErValgfritt: false },

  // Har ingen ekstra felter
  BONUS: { fom: false, tom: false, bleKjentFom: false, tomErValgfritt: false },
  NYANSATT: {
    fom: false,
    tom: false,
    bleKjentFom: false,
    tomErValgfritt: false,
  },
  FERIETREKK_ELLER_UTBETALING_AV_FERIEPENGER: {
    fom: false,
    tom: false,
    bleKjentFom: false,
    tomErValgfritt: false,
  },
  MANGELFULL_RAPPORTERING_AORDNING: {
    fom: false,
    tom: false,
    bleKjentFom: false,
    tomErValgfritt: false,
  },
  INNTEKT_IKKE_RAPPORTERT_ENDA_AORDNING: {
    fom: false,
    tom: false,
    bleKjentFom: false,
    tomErValgfritt: false,
  },

  // Kun fom
  VARIG_LØNNSENDRING: {
    fom: true,
    tom: false,
    bleKjentFom: false,
    tomErValgfritt: false,
  },
  NY_STILLING: {
    fom: true,
    tom: false,
    bleKjentFom: false,
    tomErValgfritt: false,
  },
  NY_STILLINGSPROSENT: {
    fom: true,
    tom: false,
    bleKjentFom: false,
    tomErValgfritt: false,
  },

  // fom + tom
  FERIE: { fom: true, tom: true, bleKjentFom: false, tomErValgfritt: false },
  PERMISJON: { fom: true, tom: true, bleKjentFom: false, tomErValgfritt: true },
  PERMITTERING: {
    fom: true,
    tom: true,
    bleKjentFom: false,
    tomErValgfritt: true,
  },
  SYKEFRAVÆR: {
    fom: true,
    tom: true,
    bleKjentFom: false,
    tomErValgfritt: true,
  },

  // Tariffendring er noe for seg selv
  TARIFFENDRING: {
    fom: true,
    tom: false,
    bleKjentFom: true,
    tomErValgfritt: false,
  },
} satisfies Record<
  EndringAvInntektÅrsaker & "",
  { fom: boolean; tom: boolean; bleKjentFom: boolean; tomErValgfritt?: boolean }
>;
