import { describe, expect, it } from "vitest";

import bokmål from "~/sprak/nb.json";
import nynorsk from "~/sprak/nn.json";
import {
  importerOversettelser,
  type Katalogtekst,
  lagCsv,
} from "~/sprak/oversettelser";

import { filtrerTekster, tekstkatalog } from "./katalog";

const tekster: Katalogtekst[] = [
  {
    nøkkel: "kontaktperson.navn.påkrevd",
    område: "Felles",
    kontekst: "Dine opplysninger",
    bokmål: "Du må oppgi navn",
    nynorsk: "",
  },
  {
    nøkkel: "refusjon.navn",
    område: "Refusjon",
    kontekst: "Den ansatte",
    bokmål: "Navn",
    nynorsk: "Namn",
  },
];

describe("filtrerTekster", () => {
  it("bruker eksplisitt og mest spesifikk kontekst fra hele katalogen", () => {
    expect(
      tekstkatalog.find((rad) => rad.nøkkel === "feilside.engelsk.tittel")
        ?.kontekst,
    ).toContain("ikke oversettes til nynorsk");
    expect(
      tekstkatalog.find((rad) => rad.nøkkel === "kontaktperson.navn.påkrevd")
        ?.kontekst,
    ).toContain("Kontaktperson");
    expect(tekstkatalog.every((rad) => rad.område && rad.kontekst)).toBe(true);
  });

  it("søker på tvers av tekst, nøkkel, kontekst og nynorsk, innenfor valgt område", () => {
    expect(filtrerTekster(tekster, " OPPLYSNINGER navn ", "Felles")).toEqual([
      tekster[0],
    ]);
    expect(filtrerTekster(tekster, "refusjon namn", "")).toEqual([tekster[1]]);
    expect(filtrerTekster(tekster, "navn", "Ukjent")).toEqual([]);
    expect(filtrerTekster(tekster, "mangler", "")).toEqual([]);
    expect(filtrerTekster(tekster, " ", "")).toEqual(tekster);
  });
});

describe("lagCsv", () => {
  it("lar hele den faktiske katalogen eksporteres og importeres uten tap", () => {
    expect(
      importerOversettelser(lagCsv(tekstkatalog), bokmål, nynorsk),
    ).toEqual({
      oversettelser: nynorsk,
      antallEndret: 0,
    });
  });

  it("bevarer norske tegn, plassholdere, anførselstegn og linjeskift med Excel-format", () => {
    const csv = lagCsv([
      { ...tekster[0], bokmål: 'Hei {navn}; "æøå"\nNy linje' },
    ]);
    expect(csv).toBe(
      '\uFEFF"Tekstnøkkel";"Område";"Kontekst";"Bokmål";"Nynorsk"\r\n' +
        '"kontaktperson.navn.påkrevd";"Felles";"Dine opplysninger";"Hei {navn}; ""æøå""\nNy linje";""\r\n',
    );
    expect(csv).not.toContain("refusjon.navn");
  });

  it.each(["=1+1", "+1", "-1", "@SUM(A1)", " \t=1", "\tverdi", "\nverdi"])(
    "hindrer at cellen %j tolkes som en regnearkformel",
    (verdi) => {
      const csv = lagCsv([{ ...tekster[0], nynorsk: verdi }]);
      expect(csv).toContain(`;"'${verdi}"\r\n`);
    },
  );
});
