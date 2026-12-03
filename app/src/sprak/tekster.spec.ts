import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { settSpråk } from "./sprak";
import { rikTekst, tekst } from "./tekster";

vi.mock("./nn.json", () => ({
  default: { "validering.beløp.minimum": "Beløpet må vere {min} eller høgare" },
}));

afterEach(() => {
  settSpråk("nb");
});

describe("tekstformatering", () => {
  it("setter inn verdier uten å tolke dollartegn som erstatningsmønstre", () => {
    expect(tekst("validering.beløp.minimum", { min: "$&" })).toBe(
      "Beløpet må være $& eller høyere",
    );
  });

  it("varsler om manglende plassholdere i stedet for å vise en ødelagt tekst", () => {
    expect(() => tekst("validering.beløp.minimum")).toThrow(
      "Mangler verdi for plassholderen «min»",
    );
  });

  it("bevarer lenker og mellomrom når en hel setning hentes fra katalogen", () => {
    const resultat = rikTekst(
      "inngang.nyansatt.hvisDuManglerEnOppgaveOmInntektsmelding",
      { lenke: (barn) => createElement("a", { href: "/kontakt" }, barn) },
    );
    expect(renderToStaticMarkup(createElement(Fragment, null, resultat))).toBe(
      'Hvis du mangler en oppgave om inntektsmelding på Min side - arbeidsgiver, må du <a href="/kontakt">kontakte Nav på telefon</a>.',
    );
  });

  it("bevarer dynamiske verdier og skjermer dem mot HTML-tolkning", () => {
    const resultat = rikTekst("dineOpplysninger.hei", {
      fornavn: "<script>uønsket</script>",
    });
    expect(renderToStaticMarkup(createElement(Fragment, null, resultat))).toBe(
      "Hei &lt;script&gt;uønsket&lt;/script&gt;!",
    );
  });

  it("formaterer norske plassholdernavn", () => {
    expect(
      tekst("dineOpplysninger.fødselsnummer", { fødselsnummer: "TEST" }),
    ).toBe("F.nr. TEST");
  });

  it("krever at formateringsmarkører gjengis med en funksjon", () => {
    expect(() =>
      rikTekst("inngang.nyansatt.hvisDuManglerEnOppgaveOmInntektsmelding", {
        lenke: "feil",
      }),
    ).toThrow("mangler gjengivelse");
    expect(() =>
      tekst("inngang.nyansatt.hvisDuManglerEnOppgaveOmInntektsmelding"),
    ).toThrow("Bruk rikTekst");
  });

  it("avviser funksjoner der teksten forventer en verdi", () => {
    expect(() =>
      rikTekst("dineOpplysninger.hei", { fornavn: () => "feil" }),
    ).toThrow("er et tekstelement");
  });

  it("bruker nynorsk når brukeren har valgt det, og bokmål der oversettelsen mangler", () => {
    settSpråk("nn");
    expect(tekst("validering.beløp.minimum", { min: 1 })).toBe(
      "Beløpet må vere 1 eller høgare",
    );
    expect(tekst("validering.beløp.maksimum", { max: 2 })).toBe(
      "Beløpet må være 2 eller lavere",
    );

    settSpråk("nb");
    expect(tekst("validering.beløp.minimum", { min: 1 })).toBe(
      "Beløpet må være 1 eller høyere",
    );
  });
});
