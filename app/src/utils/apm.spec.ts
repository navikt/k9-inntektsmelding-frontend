import { describe, expect, it } from "vitest";

import { maskerOrganisasjonsnummerITelemetri } from "./apm";

describe("maskerOrganisasjonsnummerITelemetri", () => {
  it("maskerer organisasjonsnummer i sidemetadata og beholder resten av URL-en", () => {
    const url =
      "https://example.test/k9-im-dialog/refusjon-omsorgspenger/123456789/5-oppsummering?sprak=nb#refusjon";
    const telemetri = { meta: { page: { url } } };

    expect(maskerOrganisasjonsnummerITelemetri(telemetri).meta.page.url).toBe(
      "https://example.test/k9-im-dialog/refusjon-omsorgspenger/[redacted]/5-oppsummering?sprak=nb#refusjon",
    );
    expect(telemetri.meta.page.url).toBe(url);
  });

  it("maskerer organisasjonsnummer i URL-parametere i nøstede spor", () => {
    const attributt = {
      key: "url.full",
      value: {
        stringValue:
          "/refusjon-omsorgspenger-redirect?orgnr=123456789&organisasjonsnummer=987654321#intro",
      },
    };
    const telemetri = { payload: { spans: [{ attributes: [attributt] }] } };

    expect(maskerOrganisasjonsnummerITelemetri(telemetri).payload).toEqual({
      spans: [
        {
          attributes: [
            {
              key: "url.full",
              value: {
                stringValue:
                  "/refusjon-omsorgspenger-redirect?orgnr=[redacted]&organisasjonsnummer=[redacted]#intro",
              },
            },
          ],
        },
      ],
    });
  });

  it("maskerer refusjonsruter i feilmeldinger uten å endre andre identifikatorer", () => {
    const telemetri = {
      payload: {
        value:
          'GET "/refusjon-omsorgspenger/123456789" feilet; tilbake til /agi/123456789',
      },
    };

    expect(maskerOrganisasjonsnummerITelemetri(telemetri).payload.value).toBe(
      'GET "/refusjon-omsorgspenger/[redacted]" feilet; tilbake til /agi/123456789',
    );
  });
});
