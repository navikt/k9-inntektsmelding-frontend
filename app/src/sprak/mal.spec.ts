import { describe, expect, it } from "vitest";

import { kontrollerOversettelse, lesTekstmal } from "./mal";

describe("tekstmaler", () => {
  it("leser norske navn og nestet formatering uten å tolke vanlig tekst", () => {
    expect(
      lesTekstmal("<lenke><uthevet>{beløp}</uthevet></lenke> < 10", "pris"),
    ).toEqual([
      { type: "start", navn: "lenke" },
      { type: "start", navn: "uthevet" },
      { type: "verdi", navn: "beløp" },
      { type: "slutt", navn: "uthevet" },
      { type: "slutt", navn: "lenke" },
      { type: "tekst", tekst: " < 10" },
    ]);
  });

  it("tillater at oversetteren flytter markører og plassholdere", () => {
    expect(() =>
      kontrollerOversettelse(
        "pris",
        "{beløp}: <lenke>Se pris for {år}</lenke>",
        "<lenke>Pris for {år}</lenke>: {beløp}",
      ),
    ).not.toThrow();
  });

  it.each([
    ["{år}–{år}", "{år}"],
    ["{år}", "{dato}"],
    ["{år}", "{år} {dato}"],
    ["<lenke>{år}</lenke>", "{år}"],
    ["<lenke>{år}</lenke>", "<uthevet>{år}</uthevet>"],
  ])("avviser endrede markører i %s", (original, oversettelse) => {
    expect(() =>
      kontrollerOversettelse("periode", original, oversettelse),
    ).toThrow("periode:");
  });

  it.each([
    "{navn",
    "{navn-med-bindestrek}",
    "navn}",
    "<lenke>",
    "</lenke>",
    "<lenke><uthevet>x</lenke></uthevet>",
    '<lenke href="/sti">x</lenke>',
    "<br/>",
    "<lenke",
  ])("avviser ugyldig mal %s", (mal) => {
    expect(() => lesTekstmal(mal, "test.melding")).toThrow("test.melding:");
  });
});
