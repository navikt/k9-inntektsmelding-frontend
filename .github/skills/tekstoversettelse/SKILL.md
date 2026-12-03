---
name: tekstoversettelse
description: Gjør apptekster tilgjengelige for menneskelig oversettelse. Bruk når tekster skal flyttes til språkfiler, tekstoversikten skal vedlikeholdes, tekster skal grupperes per flyt og steg, eller oversettelser skal eksporteres og importeres som CSV.
---

# Tekstkatalog og menneskelig oversettelse

Vedlikehold én tekstkatalog som appen og oversetteren bruker. En person oversetter fra bokmål til nynorsk. Ikke lag nynorskoversettelser eller aktiver nynorsk i appen uten at brukeren ber om det.

## Finn riktig sted

Les berørte komponenter og valideringsskjemaer før du endrer katalogen. Bruk eksisterende løsninger:

| Oppgave | Kilde |
| --- | --- |
| Bokmål, nynorsk og oversetterkontekst | [Språkfiler](../../../app/src/sprak/) |
| Tekst og innhold med React-elementer | [Teksthjelpere](../../../app/src/sprak/tekster.tsx) og [malparser](../../../app/src/sprak/mal.ts) |
| Språkvalg i appen | [Språktilstand](../../../app/src/sprak/sprak.ts), [språkrot](../../../app/src/sprak/Sprakrot.tsx) og [ruteoppsett](../../../app/src/sprak/ruter.tsx) |
| CSV-format og importvalidering | [Oversettelser](../../../app/src/sprak/oversettelser.ts) |
| Oversikt, filtrering og nedlasting | [Tekstoversikt](../../../app/src/features/tekstoversikt/Tekstoversikt.tsx) og [katalog](../../../app/src/features/tekstoversikt/katalog.ts) |
| Flyter, stegrekkefølge og tekstutvalg | [Flytdefinisjoner](../../../app/src/features/tekstoversikt/flyter.ts) |
| Separat statisk nettsted | [Egen inngang](../../../app/tekstoversikt/main.tsx) og [Vite-oppsett](../../../app/vite.tekstoversikt.config.ts) |
| Publisering på GitHub Pages | [Pages-workflow](../../workflows/tekstoversikt.yml) |
| Kommandoer og arbeidsflyt for oversetteren | [Appens README](../../../app/README.md) |

Ikke innfør et i18n-bibliotek for katalog og eksport alene. Avklar språkvalg, flertallsformer og andre behov før du foreslår en større løsning.

## Flytt og vedlikehold tekster

1. Kartlegg synlige tekster, hjelpetekster, feilmeldinger, validering, oppsummering og kvittering. Ta med tilgjengelige navn og meldinger fra API-laget som faktisk vises i UI-et. Skill dem fra tekniske logger.
2. Søk etter eksisterende tekstnøkler før du legger til nye. Gjenbruk bare når betydning og bruksområde er det samme.
3. Bruk stabile, semantiske nøkler. Unngå filstier, linjenumre og løpenumre. Behold nøkkelen når bare ordlyden endres.
4. Flytt hele setninger. Ikke sett sammen oversettelser av setningsfragmenter. Bruk beskrivende plassholdere, for eksempel `{fødselsnummer}`.
5. Bruk de typede teksthjelperne når komponenten tegnes, ikke på modulnivå. Ellers følger ikke teksten språkvalget. Behold lenker og annen formatering som React-elementer gjennom den eksisterende løsningen, ikke HTML-strenger eller `dangerouslySetInnerHTML`.
6. Gi oversetteren kontekst om feltet, situasjonen og plassholderne i [kontekstfilen](../../../app/src/sprak/kontekst.json). Ikke utled kontekst fra filnavn alene.
7. Bevar appens ordlyd og oppførsel ved ren uttrekking. Språkvask og nye tekster krever et eget, avklart omfang.

Ikke fyll manglende nynorskfelt med bokmål eller maskinoversettelser for å få katalogen til å se komplett ut.

## Grupper etter brukerens flyt

- Ta utgangspunkt i rutene, komponentene og valideringsskjemaene som flyten faktisk bruker. Ikke anta at en hel mappe eller et navneprefiks hører til alle stegene.
- Bruk de eksisterende typede domenene eller eksakte tekstnøkler i flytdefinisjonene. Katalogen velger det mest spesifikke kontekstprefikset som domene.
- Klassifiser nøkler brukt i flere flyter som fellestekster, uavhengig av område. Last dem ned én gang i et eget utvalg. Flytene viser og eksporterer som standard bare egne nøkler, slik at separate CSV-er ikke overlapper.
- La avkryssingen for fellestekster gi en komplett flyt ved behov. Den skal styre både visningen og CSV-utvalget. Unngå tekster som bare en annen flyt bruker.
- Plasser feltspesifikke feilmeldinger ved steget der personen fyller ut feltet. Les også validering på oppsummeringssteget.
- Vis en delt tekst én gang, ved første relevante steg. Oppgi alle brukssteg i konteksten og eksporter nøkkelen bare én gang.
- Legg generell navigasjon og tekniske feilsider sist under «På tvers av stegene». Ikke bruk denne gruppen som oppsamling for ukartlagt validering.
- Tilby flytvalg, steg og søk. Behold område som metadata, ikke som et eget filter.
- Behold uavhengig åpning og lukking av steg. Søk skal åpne relevante treff. Åpne eller lukkede paneler skal ikke endre eksportutvalget.

Når du legger til en tekst eller endrer en flyt, oppdater medlemskap og kontekst samtidig. Et område som heter «Felles» er ikke det samme som gruppen «På tvers av stegene».

## Eksporter og importer uten å miste data

Gjenbruk CSV-implementasjonen. Behold disse kolonnene og rekkefølgen:

```text
Tekstnøkkel;Område;Kontekst;Bokmål;Nynorsk
```

- Behold UTF-8 med BOM, semikolon, støtte for linjeskift og korrekt escaping. Bevar den reversible beskyttelsen mot regnearkformler.
- La oversetteren laste ned hele katalogen eller det filtrerte utvalget. Behold stegkontekst i flyteksporten. Fellesutvalget og flytene uten fellestekster skal til sammen dekke apptekstene uten overlapp.
- Oversetteren endrer nynorskkolonnen. Importen skal avvise ukjente eller dupliserte nøkler, foreldet bokmål, ugyldig CSV og endrede plassholdere eller formateringsmarkører.
- Blanke oversettelser og rader som mangler i en filtrert import, skal bevare eksisterende oversettelser.
- Valider hele importen før skriving. Bruk CLI-ens atomiske lagring. Ikke lag en egen importvei i nettleseren.

Kjør først uten skriving, fra appmappen:

```bash
yarn oversettelser:import /sti/til/oversettelser.csv
```

Kontroller resultatet før du kjører samme kommando med `--skriv`. Ikke skriv til språkfilen hvis valideringen feiler.

## Hold tekstverktøyet utenfor hovedappen

Tekstoversikten har egen inngang, byggkommando og Pages-workflow. Gjenbruk språkfiler og oversiktskomponenter uten å kopiere dem. Ikke legg tilbake en rute, lenke eller domenesjekk i hovedappen.

Behold separate byggmapper. Ikke importer appens oppstart, router, API-lag eller sporing i tekstnettstedet. Bruk vanlige bygg og funksjonstester fremfor egne kontrollskript uten et konkret behov. Appens bokmålstekster trengs fortsatt i hovedappen.

GitHub Pages er offentlig. Eksporter og publiser bare katalogtekster og oversetterkontekst. Ikke ta med utfylte skjemaer, fødselsnumre, tokens eller andre personopplysninger.

## Verifiser det du endrer

Bruk [enhetstestene for flyter](../../../app/src/features/tekstoversikt/flyter.spec.ts) og [nettlesertestene for tekstoversikten](../../../app/tests/tekstoversikt/tekstoversikt.spec.tsx). Test nye feiltilfeller i de eksisterende testfilene.

Kontroller særlig:

- Tekstdekning for berørte flyter, riktig stegplassering og delte tekster uten duplikater.
- CSV tur-retur, filtrert import, bevaring av eksisterende oversettelser og avvisning av ugyldige markører.
- Nedlastingens faktiske innhold, ikke bare at knappen virker.
- Filtrering, sammenleggbare steg og rulling av tabellen på smal skjerm ved UI-endringer.
- At hovedappen og tekstnettstedet ikke inkluderer hverandres verktøy og API-integrasjoner.

Start med minste relevante test. Aktuelle kommandoer fra appmappen:

```bash
yarn check:tekster
yarn check:types
yarn vitest run src/sprak src/features/tekstoversikt
yarn test:tekstoversikt --workers=2
yarn lint
yarn build
yarn build:tekstoversikt
```

Oppsummer hva du endret, hvilke kontroller som besto, og hva som fortsatt krever avklaring. Ikke presenter teknisk validering som godkjenning av selve oversettelsen.
