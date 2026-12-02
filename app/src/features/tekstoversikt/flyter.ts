import type kontekst from "~/sprak/kontekst.json";
import { tekst, type Tekstnøkkel } from "~/sprak/tekster";

import type { Katalograd } from "./katalog";

type Tekstvelger = keyof typeof kontekst | Tekstnøkkel;
type Flytsteg = {
  navn: Tekstnøkkel;
  tekster: readonly Tekstvelger[];
};
type Flyt = {
  id: string;
  navn: Tekstnøkkel;
  steg: readonly Flytsteg[];
};

export type Tekstgruppe = {
  navn: string;
  tekster: Katalograd[];
};

const felles: readonly Tekstvelger[] = [
  "feilside",
  "feilside.engelsk",
  "felles",
  "hjelpetekster",
  "ikkeFunnet",
  "påkrevd",
  "skjema",
  "ytelser",
];

const inntektsmeldingFelles: readonly Tekstvelger[] = [
  ...felles,
  "inntektsmelding.ramme",
  "inntektsmelding.steg",
];

const dineOpplysninger: Flytsteg = {
  navn: "tekstoversikt.steg.dineOpplysninger",
  tekster: ["dineOpplysninger", "kontaktperson", "validering.organisasjon"],
};

const datoValidering: readonly Tekstvelger[] = [
  "validering.datoenErIkkeGyldigSkrivDenSom",
];

const beløpValidering: readonly Tekstvelger[] = [
  "tallfelt",
  "validering.maVaereEtTall",
  "validering.belopetErForStort",
  "validering.beløp.minimum",
  "validering.beløp.maksimum",
];

const timerValidering: readonly Tekstvelger[] = [
  "validering.duMaOppgiAntallTimer",
  "validering.antallTimerMaVaereEtTall",
  "validering.antallTimerMaVaere0EllerHoyere",
  "validering.antallTimerKanIkkeVaereMerEnn",
];

const omsorgspengerIntroValidering: readonly Tekstvelger[] = [
  "omsorgspenger.validering.duMaSvarePaOmDereHar",
  "omsorgspenger.validering.duMaSvarePaHvilketArDu",
];

const omsorgspengerKontaktValidering: readonly Tekstvelger[] = [
  "validering.organisasjon",
  "omsorgspenger.validering.duMaOppgiNavnPaKontaktperson",
  "omsorgspenger.validering.duMaOppgiEtTelefonnummerForKontaktpersonen",
  "omsorgspenger.validering.telefonnummerMaVaere8SifferEller10",
  "omsorgspenger.validering.duMaOppgiFodselsnummerEllerDNummer",
  "omsorgspenger.validering.fodselsnummerEllerDNummerErIkkeGyldig",
  "omsorgspenger.validering.duMaOppgiEtOrganisasjonsnummer",
];

const omsorgspengerFraværValidering: readonly Tekstvelger[] = [
  "datoperiode",
  ...datoValidering,
  ...timerValidering,
  "omsorgspenger.validering.dekketTiDagerPåkrevd",
  "omsorgspenger.validering.duMaOppgiFravaerEntenSomHele",
  "omsorgspenger.validering.duMaOppgiEnFraOgMed",
  "omsorgspenger.validering.duMaOppgiEnTilOgMed",
  "omsorgspenger.validering.fraværInnenforInneværendeÅr",
  "omsorgspenger.validering.fraværInnenforValgtÅr",
  "omsorgspenger.validering.periodenOverlapperMedEnAnnenPeriodeI",
  "omsorgspenger.validering.duOppgirAHaDekket10Omsorgsdager",
  "omsorgspenger.validering.duMaOppgiEnDato",
  "omsorgspenger.validering.datoenErAlleredeOppgittIDelviseDager",
  "omsorgspenger.validering.fravaerDelerAvDagMaIkkeOverlappe",
  "omsorgspenger.validering.timerDesimaler",
  "omsorgspenger.validering.duMaOppgiAntallTimer",
  "omsorgspenger.validering.fraOgMedDatoMaVaereFor",
  "omsorgspenger.validering.overlappendeFratrekksperioder",
  "omsorgspenger.validering.dageneKanIkkeOverlappeMedFravaerHele",
  "omsorgspenger.validering.dageneKanIkkeOverlappeMedFravaerDeler",
];

const omsorgspengerInntektValidering: readonly Tekstvelger[] = [
  ...datoValidering,
  ...beløpValidering,
  "omsorgspenger.validering.manedsinntektenErSattTilKr0Dersom",
  "omsorgspenger.validering.duMaOppgiFraOgMedDato",
  "omsorgspenger.validering.fraOgMedDatoMaVaereFor",
  "omsorgspenger.validering.duMaOppgiTilOgMedDato",
  "omsorgspenger.validering.duMaOppgiEnEndringsarsak",
  "omsorgspenger.validering.duMaOppgiEndringsarsak",
];

const inntektOgRefusjon: readonly Tekstvelger[] = [
  "datoperiode",
  ...datoValidering,
  ...beløpValidering,
  ...timerValidering,
  "fravær.delvis",
  "fravær.heleDager",
  "fravær.omsorgspenger",
  "inntekt",
  "inntektOgRefusjon",
  "naturalytelser",
  "refusjon",
  "ytelsesperiode",
];

const kvittering: Flytsteg = {
  navn: "tekstoversikt.steg.kvittering",
  tekster: ["kvittering"],
};

const nyansattSammendrag: readonly Tekstvelger[] = [
  "inntektsmelding.sammendrag.arbeidsgiverOgDenAnsatte",
  "inntektsmelding.sammendrag.arbeidsgiver",
  "inntektsmelding.sammendrag.orgNr",
  "inntektsmelding.sammendrag.kontaktperson",
  "inntektsmelding.sammendrag.denAnsatte",
  "inntektsmelding.sammendrag.ansattMedFødselsnummer",
  "inntektsmelding.sammendrag.endreDineOpplysninger",
  "inntektsmelding.sammendrag.forsteDagMed",
  "inntektsmelding.sammendrag.fraOgMed",
  "inntektsmelding.sammendrag.endreForsteDagMedFravaer",
  "inntektsmelding.sammendrag.utbetalingOgRefusjon",
  "inntektsmelding.sammendrag.betalerDereLonnUnderFravaeretOgKrever",
  "inntektsmelding.sammendrag.refusjonsbelopPerManed",
  "inntektsmelding.sammendrag.endringerIRefusjon",
  "inntektsmelding.sammendrag.beløpFraDato",
  "inntektsmelding.sammendrag.endreUtbetalingOgRefusjon",
  "inntektsmelding.sammendrag.tlf",
];

export const flyter: readonly Flyt[] = [
  {
    id: "inntektsmelding",
    navn: "tekstoversikt.flyt.inntektsmelding",
    steg: [
      dineOpplysninger,
      {
        navn: "tekstoversikt.steg.inntektOgRefusjon",
        tekster: [...inntektOgRefusjon, "inntektsmelding.inntekt"],
      },
      {
        navn: "tekstoversikt.steg.oppsummering",
        tekster: [
          "inntektsmelding.oppsummering",
          "inntektsmelding.sammendrag",
          "feilmeldinger",
        ],
      },
      kvittering,
      {
        navn: "tekstoversikt.steg.innsendt",
        tekster: ["inntektsmelding.innsendt", "inntektsmelding.sammendrag"],
      },
      {
        navn: "tekstoversikt.steg.felles",
        tekster: [
          ...inntektsmeldingFelles,
          "inntektsmelding.lasting",
          "utgåttOppgave",
        ],
      },
    ],
  },
  {
    id: "nyansatt",
    navn: "tekstoversikt.flyt.nyansatt",
    steg: [
      {
        navn: "tekstoversikt.steg.opprett",
        tekster: [
          "inngang",
          "inngang.annenÅrsak",
          "inngang.feil",
          "inngang.nyansatt",
          "arbeidsforhold",
          "personoppslag.feil",
          ...datoValidering,
        ],
      },
      dineOpplysninger,
      {
        navn: "tekstoversikt.steg.refusjon",
        tekster: [
          "nyansatt.refusjon",
          "refusjon",
          "personoppslag.feil",
          ...datoValidering,
          ...beløpValidering,
        ],
      },
      {
        navn: "tekstoversikt.steg.oppsummering",
        tekster: [
          "nyansatt.oppsummering",
          ...nyansattSammendrag,
          "feilmeldinger",
        ],
      },
      kvittering,
      {
        navn: "tekstoversikt.steg.innsendt",
        tekster: ["nyansatt.innsendt", ...nyansattSammendrag],
      },
      {
        navn: "tekstoversikt.steg.felles",
        tekster: [...inntektsmeldingFelles, "nyansatt.lasting"],
      },
    ],
  },
  {
    id: "unntatt-aa-registeret",
    navn: "tekstoversikt.flyt.unntattAaRegister",
    steg: [
      {
        navn: "tekstoversikt.steg.opprett",
        tekster: [
          "inngang",
          "inngang.annenÅrsak",
          "inngang.feil",
          "inngang.unntattAaRegister",
          "personoppslag.feil",
          ...datoValidering,
        ],
      },
      dineOpplysninger,
      {
        navn: "tekstoversikt.steg.inntektOgRefusjon",
        tekster: [...inntektOgRefusjon, "unntattAaRegister.inntekt"],
      },
      {
        navn: "tekstoversikt.steg.oppsummering",
        tekster: [
          "unntattAaRegister.oppsummering",
          "inntektsmelding.sammendrag",
          "feilmeldinger",
        ],
      },
      kvittering,
      {
        navn: "tekstoversikt.steg.innsendt",
        tekster: ["unntattAaRegister.innsendt", "inntektsmelding.sammendrag"],
      },
      {
        navn: "tekstoversikt.steg.felles",
        tekster: [...inntektsmeldingFelles, "unntattAaRegister.lasting"],
      },
    ],
  },
  {
    id: "omsorgspenger",
    navn: "tekstoversikt.flyt.omsorgspenger",
    steg: [
      {
        navn: "tekstoversikt.steg.intro",
        tekster: ["omsorgspenger.intro", ...omsorgspengerIntroValidering],
      },
      {
        navn: "tekstoversikt.steg.ansattOgArbeidsgiver",
        tekster: [
          "omsorgspenger.kontakt",
          "omsorgspenger.arbeidsforhold",
          "omsorgspenger.unntattAaRegister",
          "omsorgspenger.personoppslag",
          "kontaktperson",
          ...omsorgspengerKontaktValidering,
        ],
      },
      {
        navn: "tekstoversikt.steg.omsorgsdager",
        tekster: [
          "omsorgspenger.fravær",
          "fravær.delvis",
          "fravær.heleDager",
          ...omsorgspengerFraværValidering,
        ],
      },
      {
        navn: "tekstoversikt.steg.refusjonOmsorgspenger",
        tekster: [
          "omsorgspenger.refusjon",
          "inntekt",
          ...omsorgspengerInntektValidering,
        ],
      },
      {
        navn: "tekstoversikt.steg.oppsummeringOmsorgspenger",
        tekster: [
          "omsorgspenger.oppsummering",
          "oppsummering.arbeidsgiver",
          "oppsummering.inntekt",
          "oppsummering.omsorgsdager",
          "oppsummering.refusjon",
          "feilmeldinger",
          ...omsorgspengerIntroValidering,
          ...omsorgspengerKontaktValidering,
          ...omsorgspengerFraværValidering,
          ...omsorgspengerInntektValidering,
        ],
      },
      {
        navn: "tekstoversikt.steg.kvitteringOmsorgspenger",
        tekster: ["omsorgspenger.kvittering"],
      },
      {
        navn: "tekstoversikt.steg.innsendt",
        tekster: [
          "omsorgspenger.innsendt",
          "oppsummering.arbeidsgiver",
          "oppsummering.inntekt",
          "oppsummering.omsorgsdager",
          "oppsummering.refusjon",
        ],
      },
      {
        navn: "tekstoversikt.steg.felles",
        tekster: [
          ...felles,
          "omsorgspenger",
          "omsorgspenger.steg",
          "omsorgspenger.lasting",
          "omsorgspenger.organisasjon",
          "omsorgspenger.søknadsår",
          "utgåttOppgave",
        ],
      },
    ],
  },
];

export const grupperFlyttekster = (
  tekster: Katalograd[],
  flyt: Flyt,
): Tekstgruppe[] => {
  const grupper: Tekstgruppe[] = flyt.steg.map((steg) => ({
    navn: tekst(steg.navn),
    tekster: [],
  }));
  for (const rad of tekster) {
    const stegindekser = flyt.steg.flatMap((steg, indeks) =>
      steg.tekster.some(
        (velger) => velger === rad.domene || velger === rad.nøkkel,
      )
        ? [indeks]
        : [],
    );
    const førsteSteg = stegindekser[0];
    if (førsteSteg === undefined) continue;
    const stegnavn = stegindekser
      .map((indeks) => grupper[indeks].navn)
      .join(", ");
    grupper[førsteSteg].tekster.push({
      ...rad,
      kontekst: `${tekst(flyt.navn)} / ${stegnavn} / ${rad.kontekst}`,
    });
  }
  return grupper.filter((gruppe) => gruppe.tekster.length > 0);
};

export const finnFellestekstnøkler = (
  tekster: Katalograd[],
): ReadonlySet<string> => {
  const nøklerPerFlyt = flyter.map(
    (flyt) =>
      new Set(
        grupperFlyttekster(tekster, flyt).flatMap((gruppe) =>
          gruppe.tekster.map((rad) => rad.nøkkel),
        ),
      ),
  );
  return new Set(
    tekster
      .filter(
        (rad) =>
          nøklerPerFlyt.filter((nøkler) => nøkler.has(rad.nøkkel)).length > 1,
      )
      .map((rad) => rad.nøkkel),
  );
};
