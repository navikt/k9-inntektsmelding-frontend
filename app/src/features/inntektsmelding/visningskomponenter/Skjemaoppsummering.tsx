import { Box, FormSummary, List, VStack } from "@navikt/ds-react";
import {
  FormSummaryAnswer,
  FormSummaryAnswers,
  FormSummaryEditLink,
  FormSummaryFooter,
  FormSummaryHeader,
  FormSummaryHeading,
  FormSummaryLabel,
  FormSummaryValue,
} from "@navikt/ds-react/FormSummary";
import { ListItem } from "@navikt/ds-react/List";
import { Link } from "@tanstack/react-router";

import { InntektsmeldingSkjemaStateValidAGINyansatt } from "~/features/arbeidsgiverinitiert/nyansatt/frontendSchemas.tsx";
import { InntektsmeldingSkjemaStateValidAGIUnntattAaregister } from "~/features/arbeidsgiverinitiert/unntattAAregister/frontendSchemas.tsx";
import { InntektsmeldingSkjemaStateValid } from "~/features/inntektsmelding/frontendSchemas.tsx";
import { hentEndringsårsaker } from "~/features/shared/skjema-moduler/Inntekt.tsx";
import { hentRefusjonRadioValg } from "~/features/shared/skjema-moduler/UtbetalingOgRefusjon.tsx";
import { rikTekst, tekst } from "~/sprak/tekster";
import type { OpplysningerDto } from "~/types/api-schemas.ts";
import { EndringAvInntektÅrsakerSchema } from "~/types/api-schemas.ts";
import {
  capitalize,
  formatDatoKort,
  formatDatoLang,
  formatFødselsnummer,
  formatKroner,
  formatNavn,
  formatTelefonnummer,
  formatYtelsesnavn,
  lagFulltNavn,
} from "~/utils";

type SkjemaoppsummeringProps = {
  opplysninger: OpplysningerDto;
  skjemaState:
    | InntektsmeldingSkjemaStateValid
    | InntektsmeldingSkjemaStateValidAGIUnntattAaregister;
};

export const Skjemaoppsummering = ({
  opplysninger,
  skjemaState,
}: SkjemaoppsummeringProps) => {
  const kanEndres = opplysninger.forespørselStatus !== "UTGÅTT";

  if (opplysninger.ytelse === "OMSORGSPENGER") {
    const erUregistrert =
      opplysninger.forespørselType === "ARBEIDSGIVERINITIERT_UREGISTRERT";
    const fravær = erUregistrert
      ? skjemaState.fraværHeleDager
      : opplysninger.etterspurtePerioder;
    const fraværDelerAvDagen = erUregistrert
      ? skjemaState.fraværDelerAvDagen
      : undefined;
    const harUtbetaltLønn = skjemaState.skalRefunderes === "JA_LIK_REFUSJON";
    return (
      <VStack gap="space-16">
        <ArbeidsgiverOgAnsattOppsummering
          kanEndres={kanEndres}
          opplysninger={opplysninger}
          skjemaState={skjemaState}
        />
        <FormSummary>
          <FormSummaryHeader>
            <FormSummaryHeading level="3">
              {tekst("inntektsmelding.sammendrag.omFravaeret")}
            </FormSummaryHeading>
          </FormSummaryHeader>
          <FormSummaryAnswers>
            <FormSummaryAnswer>
              <FormSummaryLabel>
                {tekst("inntektsmelding.sammendrag.dagerMedOppgittFravaer")}
              </FormSummaryLabel>
              <FormSummaryValue>
                {fravær ? (
                  <Box marginBlock="space-16" asChild>
                    <List data-aksel-migrated-v8>
                      {fravær?.map((periode, index) =>
                        periode.fom && periode.tom ? (
                          <ListItem key={index}>
                            {rikTekst("inntektsmelding.sammendrag.periode", {
                              fraDato: formatDatoKort(new Date(periode.fom)),
                              tilDato: formatDatoKort(new Date(periode.tom)),
                            })}
                          </ListItem>
                        ) : null,
                      )}
                    </List>
                  </Box>
                ) : (
                  tekst(
                    "inntektsmelding.sammendrag.ingenDagerMedOppgittFravaer",
                  )
                )}
              </FormSummaryValue>
            </FormSummaryAnswer>

            {fraværDelerAvDagen && fraværDelerAvDagen.length > 0 && (
              <FormSummaryAnswer>
                <FormSummaryLabel>
                  {tekst("inntektsmelding.sammendrag.delviseDager")}
                </FormSummaryLabel>
                <FormSummaryValue>
                  <Box marginBlock="space-16" asChild>
                    <List data-aksel-migrated-v8>
                      {fraværDelerAvDagen.map((dag, index) => (
                        <ListItem key={index}>
                          {rikTekst("inntektsmelding.sammendrag.timer", {
                            dato: formatDatoKort(new Date(dag.dato)),
                            timer: dag.timer,
                          })}
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                </FormSummaryValue>
              </FormSummaryAnswer>
            )}

            {harUtbetaltLønn !== undefined && (
              <FormSummaryAnswer>
                <FormSummaryLabel>
                  {tekst(
                    "inntektsmelding.sammendrag.harDereUtbetaltLonnForDetteFravaeret",
                  )}
                </FormSummaryLabel>
                <FormSummaryValue>
                  {tekst(harUtbetaltLønn ? "felles.ja" : "felles.nei")}
                </FormSummaryValue>
              </FormSummaryAnswer>
            )}
          </FormSummaryAnswers>
          <FormSummaryFooter>
            <FormSummaryEditLink as={Link} to={"../inntekt-og-refusjon"} />
          </FormSummaryFooter>
        </FormSummary>
        <InntektOppsummering
          kanEndres={kanEndres}
          opplysninger={opplysninger}
          skjemaState={skjemaState}
        />
      </VStack>
    );
  }
  return (
    <VStack gap="space-16">
      <ArbeidsgiverOgAnsattOppsummering
        kanEndres={kanEndres}
        opplysninger={opplysninger}
        skjemaState={skjemaState}
      />
      <RefusjonOppsummering
        kanEndres={false}
        opplysninger={opplysninger}
        startdato={opplysninger.førsteUttaksdato}
      />
      <InntektOppsummering
        kanEndres={kanEndres}
        opplysninger={opplysninger}
        skjemaState={skjemaState}
      />
      <UtbetalingOgRefusjonOppsummering
        kanEndres={kanEndres}
        skjemaState={skjemaState}
      />
      <NaturalytelserOppsummering
        kanEndres={kanEndres}
        skjemaState={skjemaState}
      />
    </VStack>
  );
};

function InntektOppsummering({
  kanEndres,
  opplysninger,
  skjemaState,
}: SkjemaoppsummeringProps & { kanEndres: boolean }) {
  const harEndretInntekt = skjemaState.endringAvInntektÅrsaker.length > 0;
  const estimertInntekt = opplysninger.inntektsopplysninger.gjennomsnittLønn;
  const gjeldendeInntekt = skjemaState.korrigertInntekt ?? skjemaState.inntekt;
  const årsakerUtenTariffendring = skjemaState.endringAvInntektÅrsaker.filter(
    (årsak) => årsak.årsak !== EndringAvInntektÅrsakerSchema.enum.TARIFFENDRING,
  );
  const årsakerMedTariffendring = skjemaState.endringAvInntektÅrsaker.filter(
    (årsak) => årsak.årsak === EndringAvInntektÅrsakerSchema.enum.TARIFFENDRING,
  );

  return (
    <FormSummary>
      <FormSummary.Header>
        <FormSummary.Heading level="3">
          {tekst("inntektsmelding.sammendrag.manedslonn")}
        </FormSummary.Heading>
      </FormSummary.Header>
      <FormSummary.Answers>
        <FormSummary.Answer>
          <FormSummary.Label>
            {tekst("inntektsmelding.sammendrag.beregnetManedslonn")}
          </FormSummary.Label>
          <FormSummary.Value>
            {harEndretInntekt ? (
              <Box marginBlock="space-16" asChild>
                <List data-aksel-migrated-v8>
                  <List.Item>
                    {rikTekst("inntektsmelding.sammendrag.estimert", {
                      markering: (barn) => (
                        <span className="line-through">{barn}</span>
                      ),
                      estimertInntekt: formatKroner(estimertInntekt),
                    })}
                  </List.Item>
                  <List.Item>
                    {rikTekst("inntektsmelding.sammendrag.endretTil", {
                      gjeldendeInntekt: formatKroner(gjeldendeInntekt),
                    })}
                  </List.Item>
                </List>
              </Box>
            ) : (
              formatKroner(gjeldendeInntekt)
            )}
          </FormSummary.Value>
        </FormSummary.Answer>
        {harEndretInntekt && (
          <>
            <FormSummary.Answer>
              <FormSummary.Label>
                {tekst("inntektsmelding.sammendrag.arsaker")}
              </FormSummary.Label>
              <FormSummary.Value>
                <FormSummary.Answers>
                  {årsakerUtenTariffendring.map(
                    ({ årsak, fom, tom, bleKjentFom, ignorerTom }) => {
                      const periodeStreng = formaterPeriodeStreng({
                        fom,
                        tom: ignorerTom ? undefined : bleKjentFom || tom,
                      });
                      return (
                        <FormSummary.Answer key={[årsak, fom, tom].join("-")}>
                          <FormSummary.Label>
                            {
                              hentEndringsårsaker().find(
                                (a) => a.value === årsak,
                              )?.label
                            }
                          </FormSummary.Label>
                          <FormSummary.Value>
                            {capitalize(periodeStreng)}
                          </FormSummary.Value>
                        </FormSummary.Answer>
                      );
                    },
                  )}
                  {årsakerMedTariffendring.map((årsak) => (
                    <FormSummary.Answer key={årsak.fom}>
                      <FormSummary.Label>
                        {tekst("inntektsmelding.sammendrag.tariffendring")}
                      </FormSummary.Label>
                      <FormSummary.Value>
                        {årsak.bleKjentFom
                          ? tekst(
                              "inntektsmelding.sammendrag.periodeOgKjentDato",
                              {
                                periode: formaterPeriodeStreng({
                                  fom: årsak.fom,
                                }),
                                kjentDato: formatDatoKort(
                                  new Date(årsak.bleKjentFom),
                                ),
                              },
                            )
                          : formaterPeriodeStreng({ fom: årsak.fom })}
                      </FormSummary.Value>
                    </FormSummary.Answer>
                  ))}
                </FormSummary.Answers>
              </FormSummary.Value>
            </FormSummary.Answer>
          </>
        )}
      </FormSummary.Answers>
      {kanEndres && (
        <FormSummary.Footer>
          <FormSummary.EditLink
            as={Link}
            to="../inntekt-og-refusjon#beregnet-manedslonn"
          >
            {tekst("inntektsmelding.sammendrag.endreInntekt")}
          </FormSummary.EditLink>
        </FormSummary.Footer>
      )}
    </FormSummary>
  );
}

export const ArbeidsgiverOgAnsattOppsummering = ({
  kanEndres,
  opplysninger,
  skjemaState,
  editPath = "../dine-opplysninger",
}: {
  kanEndres: boolean;
  opplysninger: OpplysningerDto;
  skjemaState:
    | InntektsmeldingSkjemaStateValid
    | InntektsmeldingSkjemaStateValidAGIUnntattAaregister
    | InntektsmeldingSkjemaStateValidAGINyansatt;
  editPath?: string;
}) => (
  <FormSummary>
    <FormSummary.Header>
      <FormSummary.Heading level="3">
        {tekst("inntektsmelding.sammendrag.arbeidsgiverOgDenAnsatte")}
      </FormSummary.Heading>
    </FormSummary.Header>
    <FormSummary.Answers>
      <FormSummary.Answer>
        <FormSummary.Label>
          {tekst("inntektsmelding.sammendrag.arbeidsgiver")}
        </FormSummary.Label>
        <FormSummary.Value>
          {rikTekst("inntektsmelding.sammendrag.orgNr", {
            organisasjonNavn: opplysninger.arbeidsgiver.organisasjonNavn,
            organisasjonNummer: opplysninger.arbeidsgiver.organisasjonNummer,
          })}
        </FormSummary.Value>
      </FormSummary.Answer>
      <FormSummary.Answer>
        <FormSummary.Label>
          {tekst("inntektsmelding.sammendrag.kontaktperson")}
        </FormSummary.Label>
        <FormSummary.Value>
          {formatterKontaktperson(skjemaState.kontaktperson)}
        </FormSummary.Value>
      </FormSummary.Answer>
      <FormSummary.Answer>
        <FormSummary.Label>
          {tekst("inntektsmelding.sammendrag.denAnsatte")}
        </FormSummary.Label>
        <FormSummary.Value>
          {rikTekst("inntektsmelding.sammendrag.ansattMedFødselsnummer", {
            navn: lagFulltNavn(opplysninger.person),
            fødselsnummer: formatFødselsnummer(
              opplysninger.person.fødselsnummer,
            ),
          })}
        </FormSummary.Value>
      </FormSummary.Answer>
    </FormSummary.Answers>
    {kanEndres && (
      <FormSummary.Footer>
        <FormSummary.EditLink as={Link} to={editPath}>
          {tekst("inntektsmelding.sammendrag.endreDineOpplysninger")}
        </FormSummary.EditLink>
      </FormSummary.Footer>
    )}
  </FormSummary>
);

export const RefusjonOppsummering = ({
  startdato,
  opplysninger,
  kanEndres = false,
  editPath = "",
}: {
  startdato: string;
  opplysninger: OpplysningerDto;
  kanEndres: boolean;
  editPath?: string;
}) => (
  <FormSummary>
    <FormSummary.Header>
      <FormSummary.Heading level="3">
        {rikTekst("inntektsmelding.sammendrag.forsteDagMed", {
          ytelse: formatYtelsesnavn(opplysninger.ytelse),
        })}
      </FormSummary.Heading>
    </FormSummary.Header>
    <FormSummary.Answers>
      <FormSummary.Answer>
        <FormSummary.Label>
          {tekst("inntektsmelding.sammendrag.fraOgMed")}
        </FormSummary.Label>
        <FormSummary.Value>
          {formatDatoLang(new Date(startdato))}
        </FormSummary.Value>
      </FormSummary.Answer>
    </FormSummary.Answers>
    {kanEndres && (
      <FormSummary.Footer>
        <FormSummary.EditLink as={Link} to={editPath}>
          {tekst("inntektsmelding.sammendrag.endreForsteDagMedFravaer")}
        </FormSummary.EditLink>
      </FormSummary.Footer>
    )}
  </FormSummary>
);

export const UtbetalingOgRefusjonOppsummering = ({
  kanEndres,
  skjemaState,
  editPath = "../inntekt-og-refusjon#refusjon",
}: {
  kanEndres: boolean;
  skjemaState:
    | InntektsmeldingSkjemaStateValid
    | InntektsmeldingSkjemaStateValidAGIUnntattAaregister
    | InntektsmeldingSkjemaStateValidAGINyansatt;
  editPath?: string;
}) => (
  <FormSummary>
    <FormSummary.Header>
      <FormSummary.Heading level="3">
        {tekst("inntektsmelding.sammendrag.utbetalingOgRefusjon")}
      </FormSummary.Heading>
    </FormSummary.Header>
    <FormSummary.Answers>
      <FormSummary.Answer>
        <FormSummary.Label>
          {tekst(
            "inntektsmelding.sammendrag.betalerDereLonnUnderFravaeretOgKrever",
          )}
        </FormSummary.Label>
        <FormSummary.Value>
          {hentRefusjonRadioValg()[skjemaState.skalRefunderes]}
        </FormSummary.Value>
      </FormSummary.Answer>
      {skjemaState.skalRefunderes === "JA_LIK_REFUSJON" && (
        <FormSummary.Answer>
          <FormSummary.Label>
            {tekst("inntektsmelding.sammendrag.refusjonsbelopPerManed")}
          </FormSummary.Label>
          <FormSummary.Value>
            {formatKroner(skjemaState.refusjon[0].beløp)}
          </FormSummary.Value>
        </FormSummary.Answer>
      )}
      {skjemaState.skalRefunderes === "JA_VARIERENDE_REFUSJON" && (
        <FormSummary.Answer>
          <FormSummary.Label>
            {tekst("inntektsmelding.sammendrag.endringerIRefusjon")}
          </FormSummary.Label>
          <FormSummary.Value>
            <FormSummary.Answers>
              {skjemaState.refusjon.map((endring) => (
                <FormSummary.Answer
                  key={endring.fom!.toString() + endring?.beløp}
                >
                  <FormSummary.Label>
                    {tekst("inntektsmelding.sammendrag.refusjonsbelopPerManed")}
                  </FormSummary.Label>
                  <FormSummary.Value>
                    {rikTekst("inntektsmelding.sammendrag.beløpFraDato", {
                      beløp: formatKroner(endring.beløp),
                      fraDato: formatDatoLang(new Date(endring.fom!)),
                    })}
                  </FormSummary.Value>
                </FormSummary.Answer>
              ))}
            </FormSummary.Answers>
          </FormSummary.Value>
        </FormSummary.Answer>
      )}
    </FormSummary.Answers>
    {kanEndres && (
      <FormSummary.Footer>
        <FormSummary.EditLink as={Link} to={editPath}>
          {tekst("inntektsmelding.sammendrag.endreUtbetalingOgRefusjon")}
        </FormSummary.EditLink>
      </FormSummary.Footer>
    )}
  </FormSummary>
);

const NaturalytelserOppsummering = ({
  kanEndres,
  skjemaState,
}: {
  kanEndres: boolean;
  skjemaState:
    | InntektsmeldingSkjemaStateValid
    | InntektsmeldingSkjemaStateValidAGIUnntattAaregister;
}) => (
  <FormSummary>
    <FormSummary.Header>
      <FormSummary.Heading level="3">
        {tekst("inntektsmelding.sammendrag.naturalytelser")}
      </FormSummary.Heading>
    </FormSummary.Header>
    <FormSummary.Answers>
      <FormSummary.Answer>
        <FormSummary.Label>
          {tekst(
            "inntektsmelding.sammendrag.harDenAnsatteNaturalytelserSomFallerBort",
          )}
        </FormSummary.Label>
        <FormSummary.Value>
          {tekst(skjemaState.misterNaturalytelser ? "felles.ja" : "felles.nei")}
        </FormSummary.Value>
      </FormSummary.Answer>
      {skjemaState.misterNaturalytelser && (
        <FormSummary.Answer>
          <FormSummary.Label>
            {tekst("inntektsmelding.sammendrag.naturalytelserSomFallerBort")}
          </FormSummary.Label>
          <FormSummary.Value>
            <FormSummary.Answers>
              {skjemaState.bortfaltNaturalytelsePerioder.map(
                (naturalytelse) => {
                  return (
                    <FormSummary.Answer
                      key={`${naturalytelse.navn}-${naturalytelse.fom}`}
                    >
                      <FormSummary.Label>
                        {formatYtelsesnavn(naturalytelse.navn, true)}
                      </FormSummary.Label>
                      <FormSummary.Value>
                        {tekst("inntektsmelding.sammendrag.verdi", {
                          beløp: formatKroner(naturalytelse.beløp),
                          naturalytelse: formaterPeriodeStreng(naturalytelse),
                        })}
                      </FormSummary.Value>
                    </FormSummary.Answer>
                  );
                },
              )}
            </FormSummary.Answers>
          </FormSummary.Value>
        </FormSummary.Answer>
      )}
    </FormSummary.Answers>
    {kanEndres && (
      <FormSummary.Footer>
        <FormSummary.EditLink
          as={Link}
          to="../inntekt-og-refusjon#naturalytelser"
        >
          {tekst("inntektsmelding.sammendrag.endreNaturalytelser")}
        </FormSummary.EditLink>
      </FormSummary.Footer>
    )}
  </FormSummary>
);

/**
 * Gir en streng på formatet "fra og med DATO, til og med DATO" hvis begge datoene er satt. Ellers kun den ene.
 */
function formaterPeriodeStreng({
  fom,
  tom,
}: {
  fom?: Date | string;
  tom?: Date | string;
}) {
  const fomStreng = fom
    ? tekst("inntektsmelding.sammendrag.startdato", {
        dato: formatDatoKort(new Date(fom)),
      })
    : "";
  const tomStreng = tom
    ? tekst("inntektsmelding.sammendrag.tilOgMed", {
        dato: formatDatoKort(new Date(tom)),
      })
    : "";

  return [fomStreng, tomStreng].filter(Boolean).join(", ");
}

const formatterKontaktperson = (
  kontaktperson:
    | InntektsmeldingSkjemaStateValid["kontaktperson"]
    | InntektsmeldingSkjemaStateValidAGIUnntattAaregister["kontaktperson"],
) => {
  if (!kontaktperson) {
    return "";
  }
  return tekst("inntektsmelding.sammendrag.tlf", {
    navn: formatNavn(kontaktperson.navn),
    telefonnummer: formatTelefonnummer(kontaktperson.telefonnummer),
  });
};
