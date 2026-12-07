import { captureException, init } from "@nais/apm";

import { SERVER_URL } from "./config";

type Faro = ReturnType<typeof init>;

type HttpFeilKontekst = {
  metode: string;
  url: string;
  status?: number;
};

const hentMetode = (input: RequestInfo | URL, init?: RequestInit) =>
  (
    init?.method ?? (input instanceof Request ? input.method : "GET")
  ).toUpperCase();

const hentUrl = (input: RequestInfo | URL) => {
  if (input instanceof Request) {
    return input.url;
  }
  return input.toString();
};

const hentUrlTilEgetApi = (url: string) => {
  let urlObjekt: URL;
  let apiUrl: URL;
  try {
    urlObjekt = new URL(url, globalThis.location.href);
    apiUrl = new URL(SERVER_URL, globalThis.location.href);
  } catch {
    return;
  }

  if (
    urlObjekt.origin !== apiUrl.origin ||
    (urlObjekt.pathname !== apiUrl.pathname &&
      !urlObjekt.pathname.startsWith(`${apiUrl.pathname}/`))
  ) {
    return;
  }

  return `${urlObjekt.pathname.slice(apiUrl.pathname.length)}${urlObjekt.search}${urlObjekt.hash}`;
};

// Query-strengen holdes utenfor tittel og fingerprint slik at like feil grupperes sammen
const fjernQueryString = (url: string) => url.split(/[?#]/)[0];

const rapporterHttpFeil = (
  årsak: string,
  { metode, url, status }: HttpFeilKontekst,
) => {
  const sti = fjernQueryString(url);
  captureException(new Error(`${årsak} ${metode} ${sti}`), {
    context: { type: "http", metode, sti, url, status },
    fingerprint: `http-${status ?? "nettverksfeil"}-${metode}-${sti}`,
  });
};

export const aktiverHttpFeillogging = (faro: Faro) => {
  const opprinneligFetch = globalThis.fetch;

  // Bevisst global wrapper slik at alle kall mot eget API logges, også fremtidige
  // eslint-disable-next-line unicorn/no-global-object-property-assignment
  globalThis.fetch = async (input, init) => {
    const url = hentUrlTilEgetApi(hentUrl(input));
    if (url === undefined) {
      return opprinneligFetch(input, init);
    }

    const metode = hentMetode(input, init);

    // Fetch-spanen er bare aktiv synkront, så konteksten må hentes før await
    // for at feilen skal kobles til tracen.
    const otel = faro.api.getOTEL();
    const traceKontekst = otel?.context.active();
    const rapporterITrace = (årsak: string, status?: number) => {
      const kontekst = { metode, url, status };
      if (!otel || !traceKontekst) {
        rapporterHttpFeil(årsak, kontekst);
        return;
      }
      otel.context.with(traceKontekst, () =>
        rapporterHttpFeil(årsak, kontekst),
      );
    };

    try {
      const response = await opprinneligFetch(input, init);
      if (!response.ok) {
        rapporterITrace(`HTTP ${response.status}`, response.status);
      }
      return response;
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        rapporterITrace("Nettverksfeil");
      }
      throw error;
    }
  };
};
