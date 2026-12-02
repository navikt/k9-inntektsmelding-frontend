import { describe, expect, it } from "vitest";

import { kanViseTekstoversikt } from "./tilgang";

describe("tilgang til tekstoversikten", () => {
  it.each([
    "localhost",
    "127.0.0.1",
    "[::1]",
    "arbeidsgiver.intern.dev.nav.no",
    "arbeidsgiver.dev.nav.no",
  ])("tillater lokal- og testmiljøet %s", (hostname) => {
    expect(kanViseTekstoversikt(hostname)).toBe(true);
  });

  it.each([
    "arbeidsgiver.nav.no",
    "",
    "localhost.example.org",
    "arbeidsgiver.dev.nav.no.example.org",
    "falskdev.nav.no",
  ])("avviser produksjon og ukjente domener som %s", (hostname) => {
    expect(kanViseTekstoversikt(hostname)).toBe(false);
  });
});
