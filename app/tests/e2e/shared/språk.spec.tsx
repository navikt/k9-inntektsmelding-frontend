import { expect, type Page, test } from "@playwright/test";

import {
  mockGrunnbeløp,
  mockInntektsmeldinger,
  mockOpplysninger,
} from "../../mocks/shared/utils.ts";

const velgSpråkIDekoratøren = (page: Page, locale: "nb" | "nn") =>
  page.evaluate((valgtSpråk) => {
    globalThis.postMessage(
      {
        source: "decorator",
        event: "languageSelect",
        payload: { locale: valgtSpråk, handleInApp: true },
      },
      globalThis.location.origin,
    );
  }, locale);

test.beforeEach(async ({ page }) => {
  await mockOpplysninger({ page });
  await mockGrunnbeløp({ page });
  await mockInntektsmeldinger({ page });
});

test("viser nynorsk når språket er valgt i dekoratøren fra før", async ({
  page,
  baseURL,
}) => {
  await page
    .context()
    .addCookies([{ name: "decorator-language", value: "nn", url: baseURL }]);

  await page.goto("/k9-im-dialog/1/dine-opplysninger");

  await expect(
    page.getByRole("heading", { name: "Opplysningane dine", level: 2 }),
  ).toBeVisible();
  await expect(page.getByLabel("Namn")).toHaveValue("Berømt Flyttelass");
  await expect
    .poll(() => page.evaluate(() => document.documentElement.lang))
    .toBe("nn");
});

test("bytter språk uten å nullstille det som er fylt ut", async ({ page }) => {
  await page.goto("/k9-im-dialog/1/dine-opplysninger");
  await expect(
    page.getByRole("heading", { name: "Dine opplysninger", level: 2 }),
  ).toBeVisible();
  await page.getByLabel("Telefon").fill("12345678");

  await velgSpråkIDekoratøren(page, "nn");

  await expect(
    page.getByRole("heading", { name: "Opplysningane dine", level: 2 }),
  ).toBeVisible();
  await expect(page.getByLabel("Telefon")).toHaveValue("12345678");
  await expect
    .poll(() => page.evaluate(() => document.documentElement.lang))
    .toBe("nn");
  await expect(page).toHaveTitle(/Opplysningane dine/);

  await velgSpråkIDekoratøren(page, "nb");

  await expect(
    page.getByRole("heading", { name: "Dine opplysninger", level: 2 }),
  ).toBeVisible();
  await expect(page.getByLabel("Telefon")).toHaveValue("12345678");
});
