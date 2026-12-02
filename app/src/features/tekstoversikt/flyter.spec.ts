import { describe, expect, it } from "vitest";

import bokmål from "~/sprak/nb.json";
import nynorsk from "~/sprak/nn.json";
import { importerOversettelser, lagCsv } from "~/sprak/oversettelser";

import { finnFellestekstnøkler, flyter, grupperFlyttekster } from "./flyter";
import { filtrerTekster, tekstkatalog } from "./katalog";

describe("tekster per flyt", () => {
  it("regner alle nøkler brukt i flere flyter som felles, uavhengig av område", () => {
    const felles = finnFellestekstnøkler(tekstkatalog);
    expect(felles.has("kontaktperson.navn.påkrevd")).toBe(true);
    expect(
      felles.has("inntektsmelding.sammendrag.arbeidsgiverOgDenAnsatte"),
    ).toBe(true);
    expect(felles.has("nyansatt.refusjon.forsteFravaersdagMedRefusjon")).toBe(
      false,
    );
    expect(felles.has("omsorgspenger.validering.fraOgMedDatoMaVaereFor")).toBe(
      false,
    );
  });

  it("fordeler alle apptekster på felles- og flyteksporter uten overlapp eller tap", () => {
    const felles = finnFellestekstnøkler(tekstkatalog);
    const utvalg = [
      tekstkatalog.filter((rad) => felles.has(rad.nøkkel)),
      ...flyter.map((flyt) =>
        grupperFlyttekster(tekstkatalog, flyt)
          .flatMap((gruppe) => gruppe.tekster)
          .filter((rad) => !felles.has(rad.nøkkel)),
      ),
    ];
    const nøkler = utvalg.flatMap((tekster) =>
      tekster.map((rad) => rad.nøkkel),
    );
    expect(new Set(nøkler).size).toBe(nøkler.length);
    expect(nøkler.toSorted()).toEqual(
      tekstkatalog
        .filter((rad) => !rad.nøkkel.startsWith("tekstoversikt."))
        .map((rad) => rad.nøkkel)
        .toSorted(),
    );
    for (const tekster of utvalg) {
      expect(
        importerOversettelser(lagCsv(tekster), bokmål, nynorsk).antallEndret,
      ).toBe(0);
    }
  });

  it.each([
    ["inntektsmelding", "validering.beløp.minimum", "2. Inntekt og refusjon"],
    ["nyansatt", "validering.beløp.minimum", "2. Refusjon"],
    [
      "unntatt-aa-registeret",
      "validering.beløp.minimum",
      "2. Inntekt og refusjon",
    ],
    [
      "nyansatt",
      "validering.datoenErIkkeGyldigSkrivDenSom",
      "Opprett inntektsmelding",
    ],
    [
      "omsorgspenger",
      "omsorgspenger.validering.duMaSvarePaHvilketArDu",
      "1. Intro",
    ],
    [
      "omsorgspenger",
      "omsorgspenger.validering.duMaOppgiFodselsnummerEllerDNummer",
      "2. Ansatt og arbeidsgiver",
    ],
    [
      "omsorgspenger",
      "omsorgspenger.validering.overlappendeFratrekksperioder",
      "3. Omsorgsdager",
    ],
    [
      "omsorgspenger",
      "omsorgspenger.validering.manedsinntektenErSattTilKr0Dersom",
      "4. Refusjon",
    ],
  ])("plasserer %s / %s ved feltets steg", (id, nøkkel, stegnavn) => {
    const flyt = flyter.find((valg) => valg.id === id)!;
    const grupper = grupperFlyttekster(tekstkatalog, flyt);
    expect(
      grupper.find((gruppe) =>
        gruppe.tekster.some((rad) => rad.nøkkel === nøkkel),
      )?.navn,
    ).toBe(stegnavn);
  });

  it.each(flyter)(
    "legger bare generelle tekster i restgruppen for $id",
    (flyt) => {
      const grupper = grupperFlyttekster(tekstkatalog, flyt);
      const påTvers = grupper.at(-1)!;
      expect(påTvers.navn).toBe("På tvers av stegene");
      expect(påTvers.tekster.some((rad) => rad.domene === "feilside")).toBe(
        true,
      );
      expect(
        påTvers.tekster.filter((rad) =>
          [
            "validering",
            "validering.organisasjon",
            "datoperiode",
            "tallfelt",
            "omsorgspenger.validering",
          ].includes(rad.domene),
        ),
      ).toEqual([]);
    },
  );

  it("viser en delt valideringsfeil én gang med alle relevante brukssteg", () => {
    const flyt = flyter.find((valg) => valg.id === "omsorgspenger")!;
    const tekster = grupperFlyttekster(tekstkatalog, flyt).flatMap(
      (gruppe) => gruppe.tekster,
    );
    const forekomster = tekster.filter(
      (rad) => rad.nøkkel === "omsorgspenger.validering.fraOgMedDatoMaVaereFor",
    );
    expect(forekomster).toHaveLength(1);
    expect(forekomster[0].kontekst).toContain(
      "3. Omsorgsdager, 4. Refusjon, 5. Oppsummering",
    );
    expect(
      importerOversettelser(lagCsv(tekster), bokmål, nynorsk).antallEndret,
    ).toBe(0);
  });

  it.each(flyter)("tar med relevante fellestekster i $id", (flyt) => {
    const tekster = grupperFlyttekster(tekstkatalog, flyt).flatMap(
      (gruppe) => gruppe.tekster,
    );
    expect(
      tekster.some((rad) => rad.nøkkel === "kontaktperson.navn.påkrevd"),
    ).toBe(true);
    expect(
      tekster.some((rad) => rad.nøkkel === "validering.beløp.minimum"),
    ).toBe(true);
    expect(tekster.some((rad) => rad.nøkkel.startsWith("tekstoversikt."))).toBe(
      false,
    );
  });

  it("tar bare med oppsummeringsdelene nyansattflyten faktisk bruker", () => {
    const flyt = flyter.find((valg) => valg.id === "nyansatt")!;
    const nøkler = grupperFlyttekster(tekstkatalog, flyt).flatMap((gruppe) =>
      gruppe.tekster.map((rad) => rad.nøkkel),
    );
    expect(nøkler).toContain(
      "inntektsmelding.sammendrag.arbeidsgiverOgDenAnsatte",
    );
    expect(nøkler).toContain(
      "inntektsmelding.sammendrag.refusjonsbelopPerManed",
    );
    expect(nøkler).not.toContain("inntektsmelding.sammendrag.naturalytelser");
    expect(nøkler).not.toContain("inntektsmelding.sammendrag.manedslonn");
    expect(nøkler.some((nøkkel) => nøkkel.startsWith("omsorgspenger."))).toBe(
      false,
    );
    expect(
      nøkler.some((nøkkel) => nøkkel.startsWith("unntattAaRegister.")),
    ).toBe(false);
  });

  it("grupperer i stegrekkefølge og viser en delt tekst én gang med alle brukssteg", () => {
    const grupper = grupperFlyttekster(tekstkatalog, flyter[0]);
    const kontakt = grupper.findIndex((gruppe) =>
      gruppe.tekster.some((rad) => rad.nøkkel === "kontaktperson.navn.påkrevd"),
    );
    const sammendrag = grupper.findIndex((gruppe) =>
      gruppe.tekster.some(
        (rad) =>
          rad.nøkkel === "inntektsmelding.sammendrag.arbeidsgiverOgDenAnsatte",
      ),
    );
    expect(kontakt).toBeLessThan(sammendrag);
    const forekomster = grupper
      .flatMap((gruppe) => gruppe.tekster)
      .filter(
        (rad) =>
          rad.nøkkel === "inntektsmelding.sammendrag.arbeidsgiverOgDenAnsatte",
      );
    expect(forekomster).toHaveLength(1);
    expect(forekomster[0].kontekst).toContain("3. Oppsummering, Vis innsendt");
    expect(
      tekstkatalog.find((rad) => rad.nøkkel === forekomster[0].nøkkel)
        ?.kontekst,
    ).not.toContain("Vis innsendt");
  });

  it("dekker alle apptekster og varsler om nye domener uten flyttilhørighet", () => {
    const dekkede = new Set(
      flyter.flatMap((flyt) =>
        grupperFlyttekster(tekstkatalog, flyt).flatMap((gruppe) =>
          gruppe.tekster.map((rad) => rad.nøkkel),
        ),
      ),
    );
    expect(
      tekstkatalog
        .filter(
          (rad) =>
            !rad.nøkkel.startsWith("tekstoversikt.") &&
            !dekkede.has(rad.nøkkel),
        )
        .map((rad) => rad.nøkkel),
    ).toEqual([]);
    for (const flyt of flyter) {
      for (const steg of flyt.steg) {
        for (const velger of steg.tekster) {
          expect(
            tekstkatalog.some(
              (rad) => rad.domene === velger || rad.nøkkel === velger,
            ),
            `${flyt.id}: ${velger}`,
          ).toBe(true);
        }
      }
    }
  });

  it.each(flyter)(
    "eksporterer $id uten duplikater og med gyldig importformat",
    (flyt) => {
      const tekster = grupperFlyttekster(tekstkatalog, flyt).flatMap(
        (gruppe) => gruppe.tekster,
      );
      expect(new Set(tekster.map((rad) => rad.nøkkel)).size).toBe(
        tekster.length,
      );
      expect(importerOversettelser(lagCsv(tekster), bokmål, nynorsk)).toEqual({
        oversettelser: nynorsk,
        antallEndret: 0,
      });
      const utvalg = filtrerTekster(tekster, "kontaktperson.navn.påkrevd");
      expect(utvalg).toHaveLength(1);
      expect(
        importerOversettelser(lagCsv(utvalg), bokmål, nynorsk).antallEndret,
      ).toBe(0);
    },
  );
});
