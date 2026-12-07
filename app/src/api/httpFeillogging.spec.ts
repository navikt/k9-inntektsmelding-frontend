import { captureException } from "@nais/apm";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { SERVER_URL } from "./config";
import { aktiverHttpFeillogging } from "./httpFeillogging";

vi.mock("@nais/apm", () => ({ captureException: vi.fn() }));

beforeEach(() => {
  vi.mocked(captureException).mockReset();
  vi.stubGlobal("location", { href: "https://example.com/" });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

type Faro = Parameters<typeof aktiverHttpFeillogging>[0];

const lagFaro = (otel?: unknown) =>
  ({ api: { getOTEL: () => otel } }) as unknown as Faro;

const aktiverMedRespons = (
  respons: () => Promise<Response>,
  faro: Faro = lagFaro(),
) => {
  vi.stubGlobal("fetch", vi.fn().mockImplementation(respons));
  aktiverHttpFeillogging(faro);
};

test("rapporterer feilstatus med full url i konteksten, men grupperer uten query-streng", async () => {
  aktiverMedRespons(() =>
    Promise.resolve(new Response(undefined, { status: 500 })),
  );

  const respons = await fetch(
    `${SERVER_URL}/imdialog/opplysninger?foresporselUuid=abc-123`,
  );

  expect(respons.status).toBe(500);
  expect(captureException).toHaveBeenCalledOnce();
  const [feil, valg] = vi.mocked(captureException).mock.calls[0];
  expect((feil as Error).message).toBe("HTTP 500 GET /imdialog/opplysninger");
  expect(valg).toEqual({
    context: {
      type: "http",
      metode: "GET",
      sti: "/imdialog/opplysninger",
      url: "/imdialog/opplysninger?foresporselUuid=abc-123",
      status: 500,
    },
    fingerprint: "http-500-GET-/imdialog/opplysninger",
  });
});

test("rapporterer nettverksfeil og kaster feilen videre", async () => {
  const nettverksfeil = new TypeError("Failed to fetch");
  aktiverMedRespons(() => Promise.reject(nettverksfeil));

  await expect(
    fetch(`${SERVER_URL}/imdialog/send-inntektsmelding`, { method: "post" }),
  ).rejects.toBe(nettverksfeil);

  expect(vi.mocked(captureException).mock.calls[0][0]).toEqual(
    new Error("Nettverksfeil POST /imdialog/send-inntektsmelding"),
  );
});

test("rapporterer ikke vellykkede kall eller kall til andre tjenester", async () => {
  aktiverMedRespons(() =>
    Promise.resolve(new Response(undefined, { status: 503 })),
  );
  await fetch("https://g.nav.no/api/v1/grunnbel%C3%B8p");
  await fetch(`https://g.nav.no${SERVER_URL}/imdialog/opplysninger`);
  await fetch(`https://g.nav.no/?next=${SERVER_URL}/imdialog/opplysninger`);

  aktiverMedRespons(() => Promise.resolve(new Response("{}")));
  await fetch(`${SERVER_URL}/imdialog/opplysninger`);

  expect(captureException).not.toHaveBeenCalled();
});

test("rapporterer feilen i trace-konteksten som var aktiv da kallet startet", async () => {
  let aktivKontekst = "fetch-span";
  const konteksterVedRapportering: string[] = [];
  const otel = {
    context: {
      active: () => aktivKontekst,
      with: (kontekst: string, funksjon: () => void) => {
        const forrige = aktivKontekst;
        aktivKontekst = kontekst;
        funksjon();
        aktivKontekst = forrige;
      },
    },
  };
  vi.mocked(captureException).mockImplementation(() => {
    konteksterVedRapportering.push(aktivKontekst);
  });
  aktiverMedRespons(() => {
    aktivKontekst = "rot";
    return Promise.resolve(new Response(undefined, { status: 500 }));
  }, lagFaro(otel));

  await fetch(`${SERVER_URL}/imdialog/opplysninger`);

  expect(konteksterVedRapportering).toEqual(["fetch-span"]);
});
