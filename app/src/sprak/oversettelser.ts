import { kontrollerOversettelse, lesTekstmal } from "./mal.ts";

export type Katalogtekst = {
  nøkkel: string;
  område: string;
  kontekst: string;
  bokmål: string;
  nynorsk: string;
};

const kolonner = ["Tekstnøkkel", "Område", "Kontekst", "Bokmål", "Nynorsk"];
const trengerApostrof = (verdi: string): boolean =>
  /^['\t\r\n]|^\s*[=+\-@]/u.test(verdi);

const csvFelt = (verdi: string): string => {
  const sikret = trengerApostrof(verdi) ? `'${verdi}` : verdi;
  return `"${sikret.replaceAll('"', '""')}"`;
};

export const lagCsv = (tekster: Katalogtekst[]): string => {
  const rader = tekster.map((rad) => [
    rad.nøkkel,
    rad.område,
    rad.kontekst,
    rad.bokmål,
    rad.nynorsk,
  ]);
  return `\uFEFF${[kolonner, ...rader]
    .map((rad) => rad.map((felt) => csvFelt(felt)).join(";"))
    .join("\r\n")}\r\n`;
};

const lesCsv = (csv: string): string[][] => {
  const innhold = csv.replace(/^\uFEFF/u, "");
  const rader: string[][] = [];
  let rad: string[] = [];
  let felt = "";
  let sitert = false;
  let etterSitat = false;

  const avsluttFelt = () => {
    rad.push(
      felt.startsWith("'") && trengerApostrof(felt.slice(1))
        ? felt.slice(1)
        : felt,
    );
    felt = "";
    etterSitat = false;
  };
  const avsluttRad = () => {
    avsluttFelt();
    if (rad.length !== 1 || rad[0] !== "") rader.push(rad);
    rad = [];
  };

  for (let indeks = 0; indeks < innhold.length; indeks++) {
    const tegn = innhold[indeks];
    if (sitert) {
      if (tegn === '"') {
        if (innhold[indeks + 1] === '"') {
          felt += '"';
          indeks++;
        } else {
          sitert = false;
          etterSitat = true;
        }
      } else {
        felt += tegn;
      }
    } else if (tegn === ";") {
      avsluttFelt();
    } else if (tegn === "\n" || tegn === "\r") {
      avsluttRad();
      if (tegn === "\r" && innhold[indeks + 1] === "\n") indeks++;
    } else if (tegn === '"' && felt === "" && !etterSitat) {
      sitert = true;
    } else {
      if (tegn === '"' || etterSitat) {
        throw new Error("CSV-filen har ugyldige anførselstegn");
      }
      felt += tegn;
    }
  }
  if (sitert) throw new Error("CSV-filen har et uavsluttet sitert felt");
  if (felt || rad.length > 0 || etterSitat) avsluttRad();
  return rader;
};

export const lesOrdbok = (verdi: unknown): Record<string, string> => {
  if (typeof verdi !== "object" || verdi === null || Array.isArray(verdi)) {
    throw new TypeError(
      "En språkfil må være et objekt med tekstnøkler og tekster",
    );
  }
  const par: [string, string][] = [];
  for (const [nøkkel, tekst] of Object.entries(verdi)) {
    if (typeof tekst !== "string" || !tekst.trim()) {
      throw new TypeError(`${nøkkel}: Teksten må være en ikke-tom streng`);
    }
    par.push([nøkkel, tekst]);
  }
  return Object.fromEntries(par);
};

export const kontrollerOversettelser = (
  bokmål: Readonly<Record<string, string>>,
  nynorsk: Readonly<Record<string, string>>,
): void => {
  for (const [nøkkel, original] of Object.entries(bokmål)) {
    lesTekstmal(original, nøkkel);
  }
  for (const [nøkkel, oversettelse] of Object.entries(nynorsk)) {
    if (!Object.hasOwn(bokmål, nøkkel)) {
      throw new Error(`Ukjent tekstnøkkel i nynorskfilen: ${nøkkel}`);
    }
    kontrollerOversettelse(nøkkel, bokmål[nøkkel], oversettelse);
  }
};

export const importerOversettelser = (
  csv: string,
  bokmål: Readonly<Record<string, string>>,
  eksisterende: Readonly<Record<string, string>>,
): { oversettelser: Record<string, string>; antallEndret: number } => {
  kontrollerOversettelser(bokmål, eksisterende);
  const [overskrifter, ...rader] = lesCsv(csv);
  if (!overskrifter || overskrifter.join(";") !== kolonner.join(";")) {
    throw new Error(
      `CSV-filen må ha disse kolonnene i denne rekkefølgen: ${kolonner.join(";")}`,
    );
  }
  if (rader.length === 0) throw new Error("CSV-filen inneholder ingen tekster");

  const oversettelser = { ...eksisterende };
  const brukteNøkler = new Set<string>();
  let antallEndret = 0;
  for (const [indeks, rad] of rader.entries()) {
    if (rad.length !== kolonner.length) {
      throw new Error(`Rad ${indeks + 2}: Feil antall kolonner`);
    }
    const nøkkel = rad[0];
    const original = rad[3];
    const oversettelse = rad[4];
    if (!Object.hasOwn(bokmål, nøkkel)) {
      throw new Error(`Rad ${indeks + 2}: Ukjent tekstnøkkel «${nøkkel}»`);
    }
    if (brukteNøkler.has(nøkkel)) {
      throw new Error(`Tekstnøkkelen «${nøkkel}» forekommer flere ganger`);
    }
    brukteNøkler.add(nøkkel);
    if (
      original.replaceAll(/\r\n?/gu, "\n") !==
      bokmål[nøkkel].replaceAll(/\r\n?/gu, "\n")
    ) {
      throw new Error(
        `${nøkkel}: Bokmålsteksten er endret. Hent en ny eksport og vurder oversettelsen på nytt`,
      );
    }
    if (!oversettelse.trim()) continue;
    kontrollerOversettelse(nøkkel, original, oversettelse);
    if (oversettelser[nøkkel] !== oversettelse) {
      oversettelser[nøkkel] = oversettelse;
      antallEndret++;
    }
  }
  return { oversettelser, antallEndret };
};
