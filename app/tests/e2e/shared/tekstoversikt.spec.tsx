import { type Download, expect, test } from "@playwright/test";

import { mockGrunnbeløp } from "../../mocks/shared/utils";

const lesNedlasting = async (nedlasting: Download): Promise<string> => {
  const dekoder = new TextDecoder();
  const strøm = await nedlasting.createReadStream();
  let innhold = "";
  for await (const del of strøm) {
    innhold += dekoder.decode(del, { stream: true });
  }
  return innhold + dekoder.decode();
};

test.beforeEach(async ({ page }) => {
  await mockGrunnbeløp({ page });
});

test("finner tekster og laster ned hele katalogen eller et filtrert utvalg", async ({
  page,
}, testInfo) => {
  await page.goto("/k9-im-dialog/tekstoversikt");
  await expect(
    page.getByRole("heading", { name: "Tekster til oversettelse", level: 1 }),
  ).toBeVisible();

  const alleNedlasting = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Last ned alle tekster (CSV)" })
    .click();
  const alle = await alleNedlasting;
  expect(alle.suggestedFilename()).toBe("tekster-nb-nn.csv");
  const alleCsv = await lesNedlasting(alle);
  expect(alleCsv).toContain('"Bokmål";"Nynorsk"\r\n');
  expect(alleCsv).toContain("validering.beløp.minimum");
  expect(alleCsv).toContain("Hei {fornavn}!");

  await page.getByRole("searchbox").fill("Navn kan ikke være lenger enn");
  await page
    .getByRole("combobox", { name: "Område", exact: true })
    .selectOption({
      label: "Felles",
    });
  await expect(page.getByRole("status")).toHaveText(/Viser 1 av \d+ tekster\./);
  const tabell = page.getByRole("table");
  await expect(tabell.getByRole("row")).toHaveCount(2);
  await expect(
    tabell.getByRole("cell", { name: "Ikke oversatt", exact: true }),
  ).toBeVisible();

  const utvalgNedlasting = page.waitForEvent("download");
  await page.getByRole("button", { name: "Last ned utvalget (CSV)" }).click();
  const utvalg = await utvalgNedlasting;
  const utvalgCsv = await lesNedlasting(utvalg);
  expect(utvalgCsv).toContain("Navn kan ikke være lenger enn 100 tegn");
  expect(utvalgCsv).not.toContain("validering.beløp.minimum");
  await page.screenshot({
    path: testInfo.outputPath("tekstoversikt-desktop.png"),
    fullPage: true,
  });

  await page.getByRole("searchbox").fill("finnesikketekst123");
  await expect(page.getByRole("status")).toHaveText(/Viser 0 av \d+ tekster\./);
  await expect(page.getByText(/Ingen tekster passer med søket/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Last ned utvalget (CSV)" }),
  ).toHaveCount(0);
});

test("holder oversikten innenfor en smal skjerm og lar tabellen rulles separat", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/k9-im-dialog/tekstoversikt");
  await page.getByRole("searchbox").fill("Navn kan ikke være lenger enn");
  const tabellområde = page.getByRole("region", {
    name: "Bokmålstekster og nynorskoversettelser",
  });
  await expect(tabellområde).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= globalThis.innerWidth,
    ),
  ).toBe(true);
  expect(
    await tabellområde.evaluate(
      (element) => element.scrollWidth > element.clientWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: testInfo.outputPath("tekstoversikt-smal.png"),
    fullPage: true,
  });
});

test("avviser direkte tilgang og skjuler lenken på produksjonsdomenet", async ({
  page,
}) => {
  await page.route("https://arbeidsgiver.nav.no/**", async (route) => {
    const url = new URL(route.request().url());
    const response = await route.fetch({
      url: `http://localhost:5173${url.pathname}${url.search}`,
    });
    await route.fulfill({ response });
  });
  await page.goto("https://arbeidsgiver.nav.no/k9-im-dialog/tekstoversikt");
  await expect(
    page.getByRole("heading", { name: "Beklager, vi fant ikke siden" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Tekstoversikt og nedlasting" }),
  ).toHaveCount(0);
  await expect(page.getByRole("table")).toHaveCount(0);
  await page.unrouteAll({ behavior: "wait" });
});
