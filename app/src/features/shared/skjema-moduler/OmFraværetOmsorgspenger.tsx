import { ArrowRightIcon } from "@navikt/aksel-icons";
import {
  Alert,
  BodyLong,
  BodyShort,
  Box,
  Button,
  Detail,
  Heading,
  Label,
  Link,
  List,
  Radio,
  RadioGroup,
  ReadMore,
} from "@navikt/ds-react";
import { createLink, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { useFormContext } from "react-hook-form";

import { Valideringsfeil } from "~/features/shared/components/Valideringsfeil";
import type { InntektOgRefusjonForm } from "~/features/shared/skjema-moduler/steg/InntektOgRefusjon/InntektOgRefusjon.tsx";
import { rikTekst, tekst } from "~/sprak/tekster";
import { formatDatoKort, lagFulltNavn } from "~/utils";

import { useHjelpetekst } from "../../shared/Hjelpetekst";
import { useOpplysninger } from "../../shared/hooks/useOpplysninger";
import { FraværDelerAvDagenListeInput } from "./FraværDelerAvDagenListeInput.tsx";
import { FraværHeleDagerListeInput } from "./FraværHeleDagerListeInput.tsx";

const OmFraværetOmsorgspenger = () => {
  const { register, formState, watch, clearErrors } =
    useFormContext<InntektOgRefusjonForm>();
  const opplysninger = useOpplysninger();
  const { vis } = useHjelpetekst().visHjelpetekster;
  const location = useLocation();
  const erAGIUnntattAaregister = location.pathname.startsWith(
    "/agi-unntatt-aaregister",
  );

  const fraværHeleDager = watch("fraværHeleDager");
  const fraværDelerAvDagen = watch("fraværDelerAvDagen");

  useEffect(() => {
    if (
      erAGIUnntattAaregister &&
      (fraværHeleDager?.length > 0 || fraværDelerAvDagen?.length > 0)
    ) {
      clearErrors("fraværHeleDager");
    }
  }, [fraværHeleDager, fraværDelerAvDagen, erAGIUnntattAaregister]);

  const { name, ...radioGroupProps } = register("skalRefunderes", {
    required: tekst("fravær.omsorgspenger.duMaSvarePaDetteSporsmalet"),
    validate: (value) => {
      if (value === "JA_LIK_REFUSJON") {
        return tekst("fravær.omsorgspenger.hvisDereIkkeErPliktigTilA");
      }
      return true;
    },
  });

  const ButtonLink = createLink(Button);
  return (
    <div className="flex gap-4 flex-col">
      <Heading id="om-fraværet-omsorgspenger" level="3" size="medium">
        {tekst("fravær.omsorgspenger.omFravaeret")}
      </Heading>
      {erAGIUnntattAaregister ? (
        <div className="flex flex-col gap-6">
          <FraværHeleDagerListeInput
            overskrift={tekst("fravær.omsorgspenger.dagerMedFravaer")}
            overskriftsnivå="4"
          />
          <FraværDelerAvDagenListeInput
            overskrift={tekst("fravær.omsorgspenger.delviseDager")}
            overskriftsnivå="4"
          />
          <Valideringsfeil
            melding={formState.errors.fraværHeleDager?.message}
          />
        </div>
      ) : (
        <Fraværsdager navn={lagFulltNavn(opplysninger.person)} />
      )}
      <RadioGroup
        className="mt-5"
        error={formState.errors.skalRefunderes?.message}
        legend={tekst(
          "fravær.omsorgspenger.harDereUtbetaltLonnForDetteFravaeret",
        )}
        name={name}
      >
        <Radio value="JA_LIK_REFUSJON" {...radioGroupProps}>
          {tekst("felles.ja")}
        </Radio>
        <Radio value="NEI" {...radioGroupProps}>
          {tekst("felles.nei")}
        </Radio>
      </RadioGroup>
      {watch("skalRefunderes") === "JA_LIK_REFUSJON" && vis && (
        <Alert role="status" variant="info">
          <div className="flex flex-col gap-4">
            <BodyLong>
              {tekst(
                "fravær.omsorgspenger.harDereUtbetaltFullLonnForFravaeret",
              )}
            </BodyLong>
          </div>
          <ButtonLink
            className="mt-4"
            icon={<ArrowRightIcon aria-hidden />}
            iconPosition="right"
            params={{
              organisasjonsnummer: opplysninger.arbeidsgiver.organisasjonNummer,
            }}
            size="small"
            to="/refusjon-omsorgspenger/$organisasjonsnummer/1-intro"
          >
            {tekst("fravær.omsorgspenger.gaTilRefusjonskrav")}
          </ButtonLink>
        </Alert>
      )}
      {watch("skalRefunderes") === "NEI" && vis && (
        <Alert role="status" variant="info">
          <div className="flex flex-col gap-4">
            <BodyLong>
              {tekst("fravær.omsorgspenger.hvisDereIkkeHarUtbetaltLonnPa")}
            </BodyLong>
            <ReadMore
              header={tekst("fravær.omsorgspenger.slikSenderDuDokumentasjon")}
            >
              <BodyShort>
                {tekst("fravær.omsorgspenger.dokumentasjonKanSendesTilOssPaTo")}
                <Box marginBlock="space-16" asChild>
                  <List data-aksel-migrated-v8>
                    <List.Item>
                      {tekst(
                        "fravær.omsorgspenger.giDokumentasjonenTilDenAnsatteSomSelv",
                      )}
                    </List.Item>
                    <List.Item>
                      {rikTekst(
                        "fravær.omsorgspenger.gaTilSidenForEttersendelseOgVelg",
                        {
                          lenke: (barn) => (
                            <Link
                              href="https://www.nav.no/start/ettersend-soknad-utbetaling-omsorgspenger-arbeidsgiver-ikke-utbetaler"
                              target="_blank"
                            >
                              {barn}
                            </Link>
                          ),
                        },
                      )}
                    </List.Item>
                  </List>
                </Box>
              </BodyShort>
            </ReadMore>
          </div>
        </Alert>
      )}
    </div>
  );
};

const Fraværsdager = ({ navn }: { navn?: string }) => {
  const opplysninger = useOpplysninger();

  return (
    <Box className="bg-ax-bg-neutral-soft p-4">
      <div className="flex justify-between">
        <Label as="p" size="small">
          {navn
            ? tekst("fravær.omsorgspenger.harOppgittFravaer", { navn })
            : tekst("fravær.omsorgspenger.medOppgittFravaer")}
        </Label>
        <BodyShort size="small">
          {tekst("fravær.omsorgspenger.fraSKnad")}
        </BodyShort>
      </div>
      <div className="bg-ax-bg-neutral-soft mt-4 flex flex-col text-ax-text-neutral gap-4">
        {opplysninger.etterspurtePerioder &&
        opplysninger.etterspurtePerioder?.length > 0 ? (
          <div>
            <div className="flex flex-col gap-2 mt-1">
              <Box marginBlock="space-16" asChild>
                <List data-aksel-migrated-v8>
                  {opplysninger.etterspurtePerioder?.map((periode) => (
                    <List.Item key={periode.fom}>
                      {rikTekst("fravær.omsorgspenger.periode", {
                        fraDato: formatDatoKort(new Date(periode.fom)),
                        tilDato: formatDatoKort(new Date(periode.tom)),
                      })}
                    </List.Item>
                  ))}
                </List>
              </Box>
            </div>
          </div>
        ) : (
          <BodyLong>
            {tekst("fravær.omsorgspenger.ingenDagerMedOppgittFravaer")}
          </BodyLong>
        )}
      </div>
      <Detail className="mt-4">
        {tekst("fravær.omsorgspenger.detteErDagerDenAnsatteHarSokt")}
      </Detail>
    </Box>
  );
};

export default OmFraværetOmsorgspenger;
