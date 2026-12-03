import { type Download, expect, test } from "@playwright/test";

const lesNedlasting = async (nedlasting: Download): Promise<string> => {
  const dekoder = new TextDecoder();
  const strøm = await nedlasting.createReadStream();
  let innhold = "";
  for await (const del of strøm) {
    innhold += dekoder.decode(del, { stream: true });
  }
  return innhold + dekoder.decode();
};

test("finner tekster og laster ned hele katalogen eller et filtrert utvalg", async ({
  page,
}, testInfo) => {
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "Tekster til oversettelse", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Område", exact: true }),
  ).toHaveCount(0);

  const alleNedlasting = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Last ned hele katalogen (CSV)" })
    .click();
  const alle = await alleNedlasting;
  expect(alle.suggestedFilename()).toBe("tekster-nb-nn.csv");
  const alleCsv = await lesNedlasting(alle);
  expect(alleCsv).toContain(
    '"Tekstnøkkel";"Område";"Kontekst";"Bokmål";"Nynorsk"\r\n',
  );
  expect(alleCsv).toContain("validering.beløp.minimum");
  expect(alleCsv).toContain("Hei {fornavn}!");

  await page.getByRole("searchbox").fill("Navn kan ikke være lenger enn");
  await expect(page.getByRole("status")).toHaveText(/Viser 1 av \d+ tekster\./);
  const tabell = page.getByRole("table");
  await expect(tabell.getByRole("row")).toHaveCount(2);
  await expect(
    tabell.getByRole("cell", {
      name: "Namnet kan ikkje vere lengre enn 100 teikn",
      exact: true,
    }),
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
  await page.goto("./");
  await page
    .getByRole("combobox", { name: "Flyt", exact: true })
    .selectOption("unntatt-aa-registeret");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= globalThis.innerWidth,
    ),
  ).toBe(true);
  await page
    .getByRole("combobox", { name: "Flyt", exact: true })
    .selectOption("omsorgspenger");
  await page.getByRole("checkbox").check();
  await page.getByRole("searchbox").fill("Navn kan ikke være lenger enn");
  const tabellområde = page.getByRole("region", {
    name: "Bokmålstekster og nynorskoversettelser – 2. Ansatt og arbeidsgiver",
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
    animations: "disabled",
    path: testInfo.outputPath("tekstoversikt-smal.png"),
    fullPage: true,
  });
});

test("viser fellestekster i riktig steg for hver flyt", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("searchbox").fill("kontaktperson.navn.påkrevd");
  for (const flyt of [
    "inntektsmelding",
    "nyansatt",
    "unntatt-aa-registeret",
    "omsorgspenger",
  ]) {
    await page
      .getByRole("combobox", { name: "Flyt", exact: true })
      .selectOption(flyt);
    await page.getByRole("checkbox").check();
    await expect(page.getByRole("status")).toHaveText(
      /Viser 1 av \d+ tekster\./,
    );
    await expect(
      page.getByRole("button", {
        name:
          flyt === "omsorgspenger"
            ? "2. Ansatt og arbeidsgiver"
            : "1. Dine opplysninger",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("rowheader", {
        name: "kontaktperson.navn.påkrevd",
        exact: true,
      }),
    ).toBeVisible();
  }
});

test("eksporterer valgt flyt med delte tekster, stegkontekst og uten andre flyter", async ({
  page,
}, testInfo) => {
  await page.goto("./");
  await page
    .getByRole("combobox", { name: "Flyt", exact: true })
    .selectOption("nyansatt");
  await page.getByRole("checkbox").check();
  await expect(
    page.getByRole("button", { name: "2. Refusjon", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "3. Oppsummering", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toHaveText(
    /^Viser (\d+) av \1 tekster\.$/u,
  );
  await expect(page.getByRole("table")).toHaveCount(0);
  await page.screenshot({
    path: testInfo.outputPath("tekstoversikt-steg-lukket.png"),
    fullPage: true,
  });
  const nedlasting = page.waitForEvent("download");
  await page.getByRole("button", { name: "Last ned utvalget (CSV)" }).click();
  const fil = await nedlasting;
  expect(fil.suggestedFilename()).toBe("tekster-nyansatt-nb-nn.csv");
  const csv = await lesNedlasting(fil);
  expect(csv).toContain("kontaktperson.navn.påkrevd");
  expect(csv).toContain("nyansatt.refusjon.");
  expect(csv).toContain("3. Oppsummering, Vis innsendt");
  expect(csv).not.toContain('"omsorgspenger.');
  expect(csv).not.toContain('"unntattAaRegister.');
  expect(csv).not.toContain("inntektsmelding.sammendrag.naturalytelser");
  await page.getByRole("searchbox").fill("kontaktperson.navn.påkrevd");
  await page.screenshot({
    animations: "disabled",
    path: testInfo.outputPath("tekstoversikt-flyt-desktop.png"),
    fullPage: true,
  });
  await page
    .getByRole("combobox", { name: "Flyt", exact: true })
    .selectOption("");
  await expect(
    page.getByRole("button", { name: "1. Dine opplysninger", exact: true }),
  ).toHaveCount(0);
  await expect(page.getByRole("table")).toHaveCount(1);
});

test("lar stegene åpnes og lukkes uavhengig og åpner søkeresultater", async ({
  page,
}) => {
  await page.goto("./");
  await page
    .getByRole("combobox", { name: "Flyt", exact: true })
    .selectOption("nyansatt");
  await page.getByRole("checkbox").check();
  const kontakt = page.getByRole("button", {
    name: "1. Dine opplysninger",
    exact: true,
  });
  const refusjon = page.getByRole("button", {
    name: "2. Refusjon",
    exact: true,
  });
  await expect(kontakt).toHaveAttribute("aria-expanded", "false");
  await expect(refusjon).toHaveAttribute("aria-expanded", "false");
  await kontakt.focus();
  await kontakt.press("Enter");
  await refusjon.click();
  await expect(kontakt).toHaveAttribute("aria-expanded", "true");
  await expect(refusjon).toHaveAttribute("aria-expanded", "true");
  await kontakt.press("Enter");
  await expect(kontakt).toHaveAttribute("aria-expanded", "false");
  await expect(refusjon).toHaveAttribute("aria-expanded", "true");

  await page.getByRole("searchbox").fill("kontaktperson.navn.påkrevd");
  await expect(kontakt).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("rowheader", {
      name: "kontaktperson.navn.påkrevd",
      exact: true,
    }),
  ).toBeVisible();
  await kontakt.click();
  await expect(kontakt).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("searchbox").fill("kontaktperson.telefon.label");
  await expect(kontakt).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("rowheader", {
      name: "kontaktperson.telefon.label",
      exact: true,
    }),
  ).toBeVisible();
});

test("viser stegspesifikke feilmeldinger sammen med feltene og ikke i restgruppen", async ({
  page,
}) => {
  await page.goto("./");
  await page
    .getByRole("combobox", { name: "Flyt", exact: true })
    .selectOption("omsorgspenger");
  await page.getByRole("checkbox").check();
  for (const [nøkkel, steg] of [
    ["omsorgspenger.validering.duMaSvarePaHvilketArDu", "1. Intro"],
    [
      "omsorgspenger.validering.duMaOppgiFodselsnummerEllerDNummer",
      "2. Ansatt og arbeidsgiver",
    ],
    [
      "omsorgspenger.validering.overlappendeFratrekksperioder",
      "3. Omsorgsdager",
    ],
    ["validering.beløp.minimum", "4. Refusjon"],
  ]) {
    await page.getByRole("searchbox").fill(nøkkel);
    await expect(
      page.getByRole("button", { name: steg, exact: true }),
    ).toHaveAttribute("aria-expanded", "true");
    await expect(
      page.getByRole("rowheader", { name: nøkkel, exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "På tvers av stegene", exact: true }),
    ).toHaveCount(0);
  }
  await page.getByRole("searchbox").fill("");
  await expect(
    page.getByRole("button", { name: "På tvers av stegene", exact: true }),
  ).toBeVisible();
});

test("lar fellestekster lastes ned én gang, separat fra flytene", async ({
  page,
}) => {
  await page.goto("./");
  const flytvalg = page.getByRole("combobox", { name: "Flyt", exact: true });
  await flytvalg.selectOption("nyansatt");
  const taMedFelles = page.getByRole("checkbox");
  await expect(taMedFelles).not.toBeChecked();
  await page.getByRole("searchbox").fill("kontaktperson.navn.påkrevd");
  await expect(page.getByRole("status")).toHaveText(/Viser 0 av \d+ tekster\./);
  await taMedFelles.check();
  await expect(
    page.getByRole("rowheader", {
      name: "kontaktperson.navn.påkrevd",
      exact: true,
    }),
  ).toBeVisible();
  await taMedFelles.uncheck();
  await expect(page.getByRole("status")).toHaveText(/Viser 0 av \d+ tekster\./);

  await page.getByRole("searchbox").fill("");
  const flytnedlasting = page.waitForEvent("download");
  await page.getByRole("button", { name: "Last ned utvalget (CSV)" }).click();
  const flytCsv = await lesNedlasting(await flytnedlasting);
  expect(flytCsv).toContain("nyansatt.refusjon.");
  expect(flytCsv).not.toContain("kontaktperson.navn.påkrevd");
  expect(flytCsv).not.toContain(
    "inntektsmelding.sammendrag.arbeidsgiverOgDenAnsatte",
  );

  await flytvalg.selectOption("felles");
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  const fellesnedlasting = page.waitForEvent("download");
  await page.getByRole("button", { name: "Last ned utvalget (CSV)" }).click();
  const fil = await fellesnedlasting;
  expect(fil.suggestedFilename()).toBe("tekster-felles-nb-nn.csv");
  const fellesCsv = await lesNedlasting(fil);
  expect(fellesCsv).toContain("kontaktperson.navn.påkrevd");
  expect(fellesCsv).toContain(
    "inntektsmelding.sammendrag.arbeidsgiverOgDenAnsatte",
  );
  expect(fellesCsv).not.toContain("nyansatt.refusjon.");
});
