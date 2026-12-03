import {
  Accordion,
  BodyLong,
  Button,
  Checkbox,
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

import { finnFellestekstnøkler, flyter, grupperFlyttekster } from "./flyter";
import { filtrerTekster, tekstkatalog } from "./katalog";

const fellestekstnøkler = finnFellestekstnøkler(tekstkatalog);

const handleLastNed = (
  rader: Katalogtekst[],
  filnavn = "tekster-nb-nn.csv",
) => {
  const url = URL.createObjectURL(
    new Blob([lagCsv(rader)], { type: "text/csv;charset=utf-8" }),
  );
  const lenke = document.createElement("a");
  lenke.href = url;
  lenke.download = filnavn;
  lenke.click();
  globalThis.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const Tekstoversikt = () => {
  useDocumentTitle(tekst("tekstoversikt.tittel"));
  const [søk, setSøk] = useState("");
  const [flytId, setFlytId] = useState("");
  const [taMedFellestekster, setTaMedFellestekster] = useState(false);
  const [åpneSteg, setÅpneSteg] = useState<Record<string, boolean>>({});
  const valgtFlyt = flyter.find((flyt) => flyt.id === flytId);
  const viserFellestekster = flytId === "felles";
  if (flytId && !valgtFlyt && !viserFellestekster) {
    throw new Error(`Ukjent flyt i tekstoversikten: ${flytId}`);
  }
  const grupper = valgtFlyt
    ? grupperFlyttekster(tekstkatalog, valgtFlyt)
    : [{ navn: "", tekster: tekstkatalog }];
  const alleGrupper = grupper
    .map((gruppe) => ({
      ...gruppe,
      tekster: gruppe.tekster.filter((rad) => {
        const erFellestekst = fellestekstnøkler.has(rad.nøkkel);
        if (viserFellestekster) return erFellestekst;
        return !valgtFlyt || taMedFellestekster || !erFellestekst;
      }),
    }))
    .filter((gruppe) => gruppe.tekster.length > 0);
  const visteGrupper = alleGrupper
    .map((gruppe) => ({
      ...gruppe,
      tekster: filtrerTekster(gruppe.tekster, søk),
    }))
    .filter((gruppe) => gruppe.tekster.length > 0);
  const visteTekster = visteGrupper.flatMap((gruppe) => gruppe.tekster);

  return (
    <main className="mx-auto max-w-7xl p-4 ax-md:p-8" id="maincontent">
      <div className="mb-6 flex max-w-3xl flex-col gap-4">
        <Heading level="1" size="large">
          {tekst("tekstoversikt.tittel")}
        </Heading>
        <BodyLong>{tekst("tekstoversikt.introduksjon")}</BodyLong>
      </div>
      <Select
        className="mb-6 max-w-xl"
        label={tekst("tekstoversikt.flyt")}
        onChange={(event) => {
          setFlytId(event.target.value);
          setTaMedFellestekster(false);
          setÅpneSteg({});
        }}
        value={flytId}
      >
        <option value="">{tekst("tekstoversikt.alleFlyter")}</option>
        <option value="felles">{tekst("tekstoversikt.fellestekster")}</option>
        {flyter.map((flyt) => (
          <option key={flyt.id} value={flyt.id}>
            {tekst(flyt.navn)}
          </option>
        ))}
      </Select>
      {valgtFlyt && (
        <div className="mb-6">
          <Checkbox
            checked={taMedFellestekster}
            description={tekst("tekstoversikt.fellesbeskrivelse")}
            onChange={(event) => {
              setTaMedFellestekster(event.target.checked);
              setÅpneSteg({});
            }}
          >
            {tekst("tekstoversikt.taMedFellestekster")}
          </Checkbox>
        </div>
      )}
      {viserFellestekster && (
        <BodyLong className="mb-6">
          {tekst("tekstoversikt.fellesbeskrivelse")}
        </BodyLong>
      )}
      <div className="mb-6">
        <Search
          hideLabel={false}
          label={tekst("tekstoversikt.sok")}
          onChange={(verdi) => {
            setSøk(verdi);
            setÅpneSteg({});
          }}
          value={søk}
          variant="simple"
        />
      </div>
      <div className="mb-4 flex flex-wrap gap-4">
        <Button
          onClick={() => handleLastNed(tekstkatalog)}
          type="button"
          variant={flytId ? "secondary" : "primary"}
        >
          {tekst("tekstoversikt.alleCsv")}
        </Button>
        {visteTekster.length > 0 && (
          <Button
            onClick={() =>
              handleLastNed(
                visteTekster,
                flytId ? `tekster-${flytId}-nb-nn.csv` : undefined,
              )
            }
            type="button"
            variant={flytId ? "primary" : "secondary"}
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
        {valgtFlyt && (
          <BodyLong spacing>{tekst("tekstoversikt.flytbeskrivelse")}</BodyLong>
        )}
        <BodyLong>{tekst("tekstoversikt.avgrensning")}</BodyLong>
      </ReadMore>
      <p aria-live="polite" className="mb-4" role="status">
        {tekst("tekstoversikt.antall", {
          antallViste: visteTekster.length,
          antallTotalt: alleGrupper.reduce(
            (antall, gruppe) => antall + gruppe.tekster.length,
            0,
          ),
        })}
      </p>
      {visteTekster.length === 0 ? (
        <BodyLong>{tekst("tekstoversikt.ingenTreff")}</BodyLong>
      ) : valgtFlyt ? (
        <Accordion>
          {visteGrupper.map((gruppe) => (
            <Accordion.Item
              key={gruppe.navn}
              onOpenChange={(åpen) =>
                setÅpneSteg((gjeldende) => ({
                  ...gjeldende,
                  [gruppe.navn]: åpen,
                }))
              }
              open={åpneSteg[gruppe.navn] ?? Boolean(søk.trim())}
            >
              <Accordion.Header>{gruppe.navn}</Accordion.Header>
              <Accordion.Content className="grid-cols-1">
                <Teksttabell tekster={gruppe.tekster} steg={gruppe.navn} />
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion>
      ) : (
        <Teksttabell tekster={visteTekster} />
      )}
    </main>
  );
};

const Teksttabell = ({
  tekster,
  steg,
}: {
  tekster: Katalogtekst[];
  steg?: string;
}) => {
  const tabelltittel = steg
    ? tekst("tekstoversikt.tabellForSteg", { steg })
    : tekst("tekstoversikt.tabell");
  return (
    <div
      aria-label={tabelltittel}
      className="overflow-x-auto"
      role="region"
      tabIndex={0}
    >
      <Table className="min-w-[48rem] table-fixed">
        <caption className="sr-only">{tabelltittel}</caption>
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
          {tekster.map((rad) => (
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
  );
};
