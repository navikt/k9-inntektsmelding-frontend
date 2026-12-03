import { randomUUID } from "node:crypto";
import { open, readFile, rename, rm } from "node:fs/promises";
import process from "node:process";
import { URL } from "node:url";

import {
  importerOversettelser,
  kontrollerOversettelser,
  lesOrdbok,
} from "../src/sprak/oversettelser.ts";

const bokmålUrl = new URL("../src/sprak/nb.json", import.meta.url);
const nynorskUrl = new URL("../src/sprak/nn.json", import.meta.url);
const bokmål = lesOrdbok(JSON.parse(await readFile(bokmålUrl, "utf8")));
const nynorsk = lesOrdbok(JSON.parse(await readFile(nynorskUrl, "utf8")));
const argumenter = process.argv.slice(2);
kontrollerOversettelser(bokmål, nynorsk);

if (argumenter.length === 0) {
  process.stdout.write(
    "Språkfilene har gyldige tekster, plassholdere og formateringsmarkører.\n",
  );
} else {
  const [fil, valg] = argumenter;
  if (
    argumenter.length > 2 ||
    fil.startsWith("--") ||
    (valg && valg !== "--skriv")
  ) {
    throw new Error("Bruk: yarn oversettelser:import fil.csv [--skriv]");
  }
  const resultat = importerOversettelser(
    await readFile(fil, "utf8"),
    bokmål,
    nynorsk,
  );
  if (valg === "--skriv") {
    const midlertidig = new URL(`.nn-${randomUUID()}.json`, nynorskUrl);
    const midlertidigFil = await open(midlertidig, "wx");
    try {
      try {
        await midlertidigFil.writeFile(
          `${JSON.stringify(resultat.oversettelser, null, 2)}\n`,
        );
      } finally {
        await midlertidigFil.close();
      }
      await rename(midlertidig, nynorskUrl);
    } finally {
      await rm(midlertidig, { force: true });
    }
    process.stdout.write(
      `Oppdaterte ${resultat.antallEndret} tekster i nynorskfilen.\n`,
    );
  } else {
    process.stdout.write(
      `Kontrollen er bestått. ${resultat.antallEndret} tekster kan oppdateres. Kjør med --skriv for å lagre.\n`,
    );
  }
}
