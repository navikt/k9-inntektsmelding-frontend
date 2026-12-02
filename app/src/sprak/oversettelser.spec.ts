import { describe, expect, it } from "vitest";

import bokmål from "./nb.json";
import nynorsk from "./nn.json";
import {
  importerOversettelser,
  type Katalogtekst,
  kontrollerOversettelser,
  lagCsv,
  lesOrdbok,
} from "./oversettelser";

const lagRad = (
  nøkkel: string,
  original: string,
  oversettelse: string,
): Katalogtekst => ({
  nøkkel,
  område: "Test",
  kontekst: "Testdata, ikke en faglig oversettelse",
  bokmål: original,
  nynorsk: oversettelse,
});

describe("oversettelsesimport", () => {
  it("kontrollerer malene i de faktiske språkfilene", () => {
    expect(() =>
      kontrollerOversettelser(lesOrdbok(bokmål), lesOrdbok(nynorsk)),
    ).not.toThrow();
  });

  it.each([
    'Æ, ø og å; "sitert"\nNy linje\r\nSiste linje',
    "=SUM(A1)",
    " +1",
    "-1",
    "@navn",
    "'apostrof",
    "'=formel",
    "\tinnrykk",
    "\ninnledning",
  ])(
    "bevarer tegn og fjerner bare eksportens formelbeskyttelse i %j",
    (verdi) => {
      const csv = lagCsv([lagRad("test.tekst", verdi, verdi)]);
      expect(importerOversettelser(csv, { "test.tekst": verdi }, {})).toEqual({
        oversettelser: { "test.tekst": verdi },
        antallEndret: 1,
      });
    },
  );

  it("importerer et utvalg og bevarer tomme felt og tekster utenfor utvalget", () => {
    const original = { a: "{navn}!", b: "B", c: "C" };
    const eksisterende = { a: "Hei {navn}!", b: "BEHOLD B", c: "BEHOLD C" };
    const csv = lagCsv([
      lagRad("a", original.a, "{navn}, test!"),
      lagRad("b", original.b, " "),
    ]);
    expect(importerOversettelser(csv, original, eksisterende)).toEqual({
      oversettelser: { ...eksisterende, a: "{navn}, test!" },
      antallEndret: 1,
    });
    expect(eksisterende.a).toBe("Hei {navn}!");
  });

  it("godtar CSV uten BOM, med LF og uten siste linjeskift", () => {
    const csv = lagCsv([lagRad("a", "A", "TEST")])
      .replace(/^\uFEFF/u, "")
      .replaceAll("\r\n", "\n")
      .trimEnd();
    expect(
      importerOversettelser(csv, { a: "A" }, { a: "TEST" }).antallEndret,
    ).toBe(0);
  });

  it("godtar at regnearket har normalisert linjeskift i bokmålsteksten", () => {
    const csv = lagCsv([lagRad("a", "A\r\nB", "TEST")]);
    expect(importerOversettelser(csv, { a: "A\nB" }, {}).oversettelser).toEqual(
      { a: "TEST" },
    );
  });

  it.each([
    [lagCsv([lagRad("ukjent", "A", "TEST")]), "Ukjent tekstnøkkel"],
    [lagCsv([lagRad("__proto__", "A", "TEST")]), "Ukjent tekstnøkkel"],
    [
      lagCsv([lagRad("a", "A", "TEST"), lagRad("a", "A", "TEST")]),
      "flere ganger",
    ],
    [lagCsv([lagRad("a", "ENDRET", "TEST")]), "Bokmålsteksten er endret"],
    [lagCsv([]), "ingen tekster"],
    ["Bokmål;Nynorsk\nA;TEST", "disse kolonnene"],
    [
      lagCsv([lagRad("a", "A", "TEST")]).replace('"TEST"', '"TEST";"ekstra"'),
      "antall kolonner",
    ],
    [
      lagCsv([lagRad("a", "A", "TEST")]).replace('"TEST"', '"TEST"feil'),
      "anførselstegn",
    ],
    [
      lagCsv([lagRad("a", "A", "TEST")]).replace('"TEST"', '"TEST'),
      "uavsluttet",
    ],
  ])(
    "avviser ugyldig fil uten å endre eksisterende tekster",
    (csv, feilmelding) => {
      const eksisterende = { a: "BEHOLD" };
      expect(() =>
        importerOversettelser(csv, { a: "A" }, eksisterende),
      ).toThrow(feilmelding);
      expect(eksisterende).toEqual({ a: "BEHOLD" });
    },
  );

  it("avviser hele importen hvis en senere rad har ugyldige markører", () => {
    const eksisterende = { a: "BEHOLD" };
    const csv = lagCsv([
      lagRad("a", "A", "ENDRET"),
      lagRad("b", "<lenke>{beløp}</lenke>", "<lenke>{belop}</lenke>"),
    ]);
    expect(() =>
      importerOversettelser(
        csv,
        { a: "A", b: "<lenke>{beløp}</lenke>" },
        eksisterende,
      ),
    ).toThrow("b:");
    expect(eksisterende).toEqual({ a: "BEHOLD" });
  });

  it("avviser ugyldige eksisterende oversettelser", () => {
    expect(() =>
      kontrollerOversettelser({ a: "{navn}" }, { a: "TEST" }),
    ).toThrow("a:");
    expect(() =>
      kontrollerOversettelser({ a: "A" }, { ukjent: "TEST" }),
    ).toThrow("Ukjent tekstnøkkel");
  });

  it.each([null, [], "tekst", { a: 42 }, { a: "" }, { a: " " }])(
    "avviser språkfiler uten tekstverdier: %j",
    (verdi) => {
      expect(() => lesOrdbok(verdi)).toThrow(TypeError);
    },
  );
});
