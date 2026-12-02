import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { rikTekst, tekst } from "./tekster";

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
});
