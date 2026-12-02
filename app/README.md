# Brukergrensesnitt for k9-inntektsmelding-frontend

For å bruke Yarn trenger du ha `node` installert.
Vi anbefaler at du bruker [asdf](https://asdf-vm.com/) slik at du automatisk kjører nødvendige pakker på støttet versjon.
`asdf` vil sette riktige versjoner for diverse pakker som trengs i dette repoet. Se `.tool-versions` i rot-folderen.

Etter at Node er installert kjører du følgende kommandoer for å starte:

```bash
yarn install
yarn dev
```

## Logge inn med idporten i dev

Les [README på rotnivå](../README.MD)

## Tekstoversikt for oversettelse

Åpne `/k9-im-dialog/tekstoversikt` lokalt eller i testmiljøet på et
`.dev.nav.no`-domene. Lenken «Tekstoversikt og nedlasting» vises også nederst
i appen i disse miljøene. På andre domener viser ruten en ikke funnet-side.
Miljøsperren er ikke en egen autentiseringsløsning. Appens eksisterende
tilgangsstyring gjelder fortsatt.

Oversikten henter tekstene fra [bokmålskatalogen](src/sprak/nb.json).
Tekstnøklene skal beholdes når ordlyden eller filplasseringen endres.
Bruk navn som beskriver formålet, for eksempel `kontaktperson.navn.påkrevd`.
[Kontekstbeskrivelsene](src/sprak/kontekst.json) forklarer hvor tekstene
brukes. Den mest spesifikke beskrivelsen gjelder.
[Nynorskkatalogen](src/sprak/nn.json) er tom til en person har oversatt
tekstene. Appen viser fortsatt bokmål.

Velg flyt for å se tekstene gruppert etter steg, inkludert relevante
fellestekster, feilmeldinger og betingede tekster. Arbeidsgiverinitiert
inntektsmelding har egne valg for nyansatte og unntak fra Aa-registeret.
Hver tekst vises én gang. Konteksten viser alle stegene teksten brukes i.
Stegspesifikke feilmeldinger følger steget der feltet fylles ut.
Generelle tekster, som navigasjon og tekniske feilsider, ligger til slutt
under «På tvers av stegene».
Stegene kan åpnes og lukkes hver for seg og er lukket i utgangspunktet.
Søk og områdefilter åpner automatisk gruppene med treff.
Åpne og lukkede steg påvirker ikke hvilke tekster som eksporteres.
Valget «Hele tekstkatalogen» viser også tekstene til selve tekstoversikten.

Søk og velg område for å avgrense tekstene ytterligere. Last ned hele katalogen eller
utvalget som CSV. Filen bruker UTF-8 med BOM og semikolon som skilletegn,
slik at den kan åpnes i Excel. Fyll inn kolonnen «Nynorsk», og lever filen
til en utvikler. Utvalgseksporten følger valgt flyt, søk og område og
inneholder flyt og steg i kontekstkolonnen. Tekstnøklene forekommer bare
én gang, slik at samme fil kan importeres. Siden støtter ikke opplasting
eller lagring.

Behold plassholdere som `{fornavn}` og markører som `<lenke>...</lenke>`.
Plassholdere erstatter dynamiske verdier. Markørene bevarer formatering
og lenker. De kan flyttes i setningen, men navn og antall må beholdes.
Eksporten inneholder ikke faktiske personopplysninger.
CSV-felt som kan tolkes som regnearkformler, får en innledende apostrof
som importen fjerner igjen.

Tekster fra Aksel, dekoratøren og backend må håndteres separat.

### Kontroll og import for utviklere

Kjør fra `app/`. Første kommando kontrollerer filen uten å lagre.

```bash
yarn oversettelser:import /sti/til/tekster-nb-nn.csv
yarn oversettelser:import /sti/til/tekster-nb-nn.csv --skriv
yarn check:tekster
```

Importen avviser ukjente eller gjentatte tekstnøkler, endret bokmålstekst,
ugyldig CSV og endrede plassholdere eller formateringsmarkører.
Hele filen må være gyldig før nynorskfilen erstattes.
Tomme nynorskfelt og tekster utenfor utvalget beholder eksisterende
oversettelser. Kontroller de faglige oversettelsene i vanlig kodegjennomgang.

Samle hele setninger i katalogen, også når de inneholder lenker eller
dynamiske verdier. Gi plassholderne beskrivende navn. Bruk `tekst` for
strenger og `rikTekst` for React-innhold. Ikke legg inn HTML i tekstene.
Bygget kontrollerer språkfilene automatisk. Importen aktiverer ikke nynorsk
i appen; språkvalg må legges til når oversettelsene er klare.

[Flytdefinisjonene](src/features/tekstoversikt/flyter.ts) knytter
tekstdomenene fra kontekstfilen til flyter og steg. Enkelttekster kan
velges når en flyt bare bruker deler av et domene, som oppsummeringen
for nyansatte. Oppdater tilhørigheten når komponenter eller tekster
flyttes mellom flyter. Testene kontrollerer at alle apptekster har
flyttilhørighet, og at flyteksporten kan importeres uten duplikater.
