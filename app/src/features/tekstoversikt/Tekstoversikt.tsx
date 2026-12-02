import {
  BodyLong,
  Button,
  Heading,
  ReadMore,
  Search,
  Select,
  Table,
} from "@navikt/ds-react";
import { useState } from "react";

import { useDocumentTitle } from "~/features/shared/hooks/useDocumentTitle";
import { type Katalogtekst, lagCsv } from "~/sprak/oversettelser";
import { tekst } from "~/sprak/tekster";

import { filtrerTekster, tekstkatalog } from "./katalog";

const områder = [...new Set(tekstkatalog.map((rad) => rad.område))].toSorted(
  (a, b) => a.localeCompare(b, "nb"),
);

const handleLastNed = (rader: Katalogtekst[]) => {
  const url = URL.createObjectURL(
    new Blob([lagCsv(rader)], { type: "text/csv;charset=utf-8" }),
  );
  const lenke = document.createElement("a");
  lenke.href = url;
  lenke.download = "tekster-nb-nn.csv";
  lenke.click();
  globalThis.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const Tekstoversikt = () => {
  useDocumentTitle(tekst("tekstoversikt.tittel"));
  const [søk, setSøk] = useState("");
  const [område, setOmråde] = useState("");
  const visteTekster = filtrerTekster(tekstkatalog, søk, område);

  return (
    <main className="mx-auto max-w-7xl p-4 ax-md:p-8" id="maincontent">
      <div className="mb-6 flex max-w-3xl flex-col gap-4">
        <Heading level="1" size="large">
          {tekst("tekstoversikt.tittel")}
        </Heading>
        <BodyLong>{tekst("tekstoversikt.introduksjon")}</BodyLong>
      </div>
      <div className="mb-6 flex flex-col gap-4 ax-md:flex-row ax-md:items-end">
        <Search
          className="grow"
          hideLabel={false}
          label={tekst("tekstoversikt.sok")}
          onChange={setSøk}
          value={søk}
          variant="simple"
        />
        <Select
          label={tekst("tekstoversikt.omrade")}
          onChange={(event) => setOmråde(event.target.value)}
          value={område}
        >
          <option value="">{tekst("tekstoversikt.alleOmrader")}</option>
          {områder.map((valg) => (
            <option key={valg} value={valg}>
              {valg}
            </option>
          ))}
        </Select>
      </div>
      <div className="mb-4 flex flex-wrap gap-4">
        <Button onClick={() => handleLastNed(tekstkatalog)} type="button">
          {tekst("tekstoversikt.alleCsv")}
        </Button>
        {visteTekster.length > 0 && (
          <Button
            onClick={() => handleLastNed(visteTekster)}
            type="button"
            variant="secondary"
          >
            {tekst("tekstoversikt.utvalgCsv")}
          </Button>
        )}
      </div>
      <ReadMore
        className="mb-4"
        header={tekst("tekstoversikt.veiledningstittel")}
      >
        <BodyLong spacing>{tekst("tekstoversikt.veiledning")}</BodyLong>
        <BodyLong>{tekst("tekstoversikt.avgrensning")}</BodyLong>
      </ReadMore>
      <p aria-live="polite" className="mb-4" role="status">
        {tekst("tekstoversikt.antall", {
          antallViste: visteTekster.length,
          antallTotalt: tekstkatalog.length,
        })}
      </p>
      {visteTekster.length === 0 ? (
        <BodyLong>{tekst("tekstoversikt.ingenTreff")}</BodyLong>
      ) : (
        <div
          aria-label={tekst("tekstoversikt.tabell")}
          className="overflow-x-auto"
          role="region"
          tabIndex={0}
        >
          <Table className="min-w-[48rem] table-fixed">
            <caption className="sr-only">
              {tekst("tekstoversikt.tabell")}
            </caption>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell scope="col">
                  {tekst("tekstoversikt.bokmal")}
                </Table.HeaderCell>
                <Table.HeaderCell scope="col">
                  {tekst("tekstoversikt.nynorsk")}
                </Table.HeaderCell>
                <Table.HeaderCell scope="col">
                  {tekst("tekstoversikt.kontekst")}
                </Table.HeaderCell>
                <Table.HeaderCell scope="col">
                  {tekst("tekstoversikt.nokkel")}
                </Table.HeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {visteTekster.map((rad) => (
                <Table.Row key={rad.nøkkel}>
                  <Table.DataCell className="whitespace-pre-wrap break-words">
                    {rad.bokmål}
                  </Table.DataCell>
                  <Table.DataCell
                    className="whitespace-pre-wrap break-words"
                    lang={rad.nynorsk ? "nn" : "nb"}
                  >
                    {rad.nynorsk || tekst("tekstoversikt.mangler")}
                  </Table.DataCell>
                  <Table.DataCell className="break-words">
                    {rad.område} / {rad.kontekst}
                  </Table.DataCell>
                  <Table.HeaderCell className="break-all" scope="row">
                    <code className="text-sm">{rad.nøkkel}</code>
                  </Table.HeaderCell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>
      )}
    </main>
  );
};
