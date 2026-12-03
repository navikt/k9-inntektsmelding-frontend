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

Tekstoversikten er et eget statisk nettsted på
[GitHub Pages](https://navikt.github.io/k9-inntektsmelding-frontend/).
Adressen virker etter første vellykkede publisering. Nettstedet er offentlig
og inneholder bare katalogtekster, ikke skjemadata eller API-integrasjoner.
Det har ikke appens innlogging.

Start oversikten lokalt med `yarn dev:tekstoversikt` og åpne
`http://localhost:5174/`.

[Pages-workflowen](../.github/workflows/tekstoversikt.yml) bygger og publiserer
nettstedet separat ved endringer på `master`, eller ved manuell kjøring.
GitHub Pages må bruke «GitHub Actions» som kilde i repository-innstillingene.
`yarn build:tekstoversikt` skriver til `dist-tekstoversikt/`, uten å endre
appens `dist/`. `TEKSTOVERSIKT_BASE` angir nettstedets URL-prefiks ved bygging.
Workflowen henter prefikset fra Pages-oppsettet.
Tekstoversikten har egen TypeScript-konfigurasjon. Endringer som bare gjelder
tekstverktøyets egne filer, utløser ikke appens bygg og deployment.
Endringer i delte språkfiler bygger fortsatt begge nettstedene.

Hovedappen har ingen rute eller lenke til tekstoversikten.
Tekstverktøyet importerer ikke appens ruter, API-lag eller sporing.
Appen bruker de samme språkfilene til å vise bokmål og nynorsk.

Kjør nettlesertestene med `yarn test:tekstoversikt`. De bygger og tester det
statiske nettstedet under et URL-prefiks, slik GitHub Pages gjør.

Oversikten henter tekstene fra [bokmålskatalogen](src/sprak/nb.json).
Tekstnøklene skal beholdes når ordlyden eller filplasseringen endres.
Bruk navn som beskriver formålet, for eksempel `kontaktperson.navn.påkrevd`.
[Kontekstbeskrivelsene](src/sprak/kontekst.json) forklarer hvor tekstene
brukes. Den mest spesifikke beskrivelsen gjelder.
[Nynorskkatalogen](src/sprak/nn.json) inneholder et maskinoversatt utkast.
En som kan nynorsk, må kvalitetssikre tekstene.

Velg flyt for å se flytens egne tekster gruppert etter steg.
Nøkler som brukes i flere flyter, ligger under «Fellestekster».
Last ned fellestekstene én gang og deretter hver flyt separat for å
unngå å oversette samme nøkkel flere ganger. Avkryssingen
«Ta med fellestekster i visningen og CSV-filen» gir hele flyten ved behov.
Valget er av som standard og nullstilles ved bytte av flyt.
Inndelingen beregnes fra nøklene som brukes i flytene, ikke områdenavnet.
Arbeidsgiverinitiert
inntektsmelding har egne valg for nyansatte og unntak fra Aa-registeret.
Hver tekst vises én gang. Konteksten viser alle stegene teksten brukes i.
Stegspesifikke feilmeldinger følger steget der feltet fylles ut.
Generelle tekster, som navigasjon og tekniske feilsider, ligger til slutt
under «På tvers av stegene».
Stegene kan åpnes og lukkes hver for seg og er lukket i utgangspunktet.
Søk åpner automatisk gruppene med treff.
Åpne og lukkede steg påvirker ikke hvilke tekster som eksporteres.
Valget «Hele tekstkatalogen» viser også tekstene til selve tekstoversikten.

Bruk søk for å avgrense tekstene ytterligere. Last ned hele katalogen eller
utvalget som CSV. Filen bruker UTF-8 med BOM og semikolon som skilletegn,
slik at den kan åpnes i Excel. Fyll inn kolonnen «Nynorsk», og lever filen
til en utvikler. Utvalgseksporten følger valgt flyt, søk og avkryssingen
for fellestekster. Flyteksport inneholder flyt og steg i kontekstkolonnen.
Tekstnøklene forekommer bare
én gang, slik at samme fil kan importeres. Siden støtter ikke opplasting
eller lagring.

Behold plassholdere som `{fornavn}` og markører som `<lenke>...</lenke>`.
Plassholdere erstatter dynamiske verdier. Markørene bevarer formatering
og lenker. De kan flyttes i setningen, men navn og antall må beholdes.
Eksporten inneholder ikke faktiske personopplysninger.
CSV-felt som kan tolkes som regnearkformler, får en innledende apostrof
som importen fjerner igjen.

Aksel-komponentene følger valgt språk. Tekster fra dekoratøren og backend
må håndteres separat.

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
Bygget kontrollerer språkfilene automatisk.

### Språkvalg i appen

Brukeren velger bokmål eller nynorsk i språkvelgeren i dekoratøren.
Dekoratøren lagrer valget i cookien `decorator-language`, og appen leser
den ved oppstart. Tekster som mangler på nynorsk, vises på bokmål.
Et språkbytte tegner siden på nytt uten å nullstille skjemaet. Feilmeldinger
som allerede vises, får nytt språk ved neste validering.

Hent tekster når komponenten tegnes. Ikke kall `tekst` eller `rikTekst` på
modulnivå, for da låses teksten til språket ved oppstart. Bruk en funksjon
for lister og oppslag, som `hentEndringsårsaker()`.
[Språktilstanden](src/sprak/sprak.ts), [språkroten](src/sprak/Sprakrot.tsx)
og [ruteoppsettet](src/sprak/ruter.tsx) kobler dekoratøren, Aksel og rutene
sammen.

[Flytdefinisjonene](src/features/tekstoversikt/flyter.ts) knytter
tekstdomenene fra kontekstfilen til flyter og steg. Enkelttekster kan
velges når en flyt bare bruker deler av et domene, som oppsummeringen
for nyansatte. Oppdater tilhørigheten når komponenter eller tekster
flyttes mellom flyter. Testene kontrollerer at alle apptekster har
flyttilhørighet, og at flyteksporten kan importeres uten duplikater.
