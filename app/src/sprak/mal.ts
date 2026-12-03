export type Tekstdel =
  | { type: "tekst"; tekst: string }
  | { type: "verdi" | "start" | "slutt"; navn: string };

export const lesTekstmal = (mal: string, nøkkel: string): Tekstdel[] => {
  const deler: Tekstdel[] = [];
  const åpneElementer: string[] = [];
  let posisjon = 0;

  const leggTilTekst = (tekst: string) => {
    if (/[{}]|<\/?[\p{L}_]/u.test(tekst)) {
      throw new Error(
        `${nøkkel}: Ugyldig plassholder eller formateringsmarkør`,
      );
    }
    if (tekst) deler.push({ type: "tekst", tekst });
  };

  for (const treff of mal.matchAll(/\{[^{}]*\}|<\/?[^<>]*>/gu)) {
    leggTilTekst(mal.slice(posisjon, treff.index));
    const plassholder = /^\{([\p{L}_][\p{L}\d_]*)\}$/u.exec(treff[0]);
    const element = /^<(\/?)([\p{L}_][\p{L}\d_]*)>$/u.exec(treff[0]);
    if (plassholder) {
      deler.push({ type: "verdi", navn: plassholder[1] });
    } else if (element) {
      const [, avslutning, navn] = element;
      if (avslutning) {
        if (åpneElementer.pop() !== navn) {
          throw new Error(`${nøkkel}: Ugyldig avslutning på «${navn}»`);
        }
        deler.push({ type: "slutt", navn });
      } else {
        åpneElementer.push(navn);
        deler.push({ type: "start", navn });
      }
    } else {
      throw new Error(`${nøkkel}: Ugyldig markør «${treff[0]}»`);
    }
    posisjon = treff.index + treff[0].length;
  }
  leggTilTekst(mal.slice(posisjon));
  if (åpneElementer.length > 0) {
    throw new Error(`${nøkkel}: «${åpneElementer.at(-1)}» er ikke avsluttet`);
  }
  return deler;
};

const finnMarkører = (mal: string, nøkkel: string): string[] =>
  lesTekstmal(mal, nøkkel)
    .filter((del) => del.type !== "tekst")
    .map((del) => `${del.type}:${del.navn}`)
    .toSorted();

export const kontrollerOversettelse = (
  nøkkel: string,
  original: string,
  oversettelse: string,
): void => {
  const forventet = finnMarkører(original, nøkkel);
  const mottatt = finnMarkører(oversettelse, nøkkel);
  if (forventet.join(",") !== mottatt.join(",")) {
    throw new Error(
      `${nøkkel}: Oversettelsen må beholde alle plassholdere og formateringsmarkører, med samme antall forekomster`,
    );
  }
};
