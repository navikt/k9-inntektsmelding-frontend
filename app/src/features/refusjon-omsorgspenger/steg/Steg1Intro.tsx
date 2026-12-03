import { ArrowRightIcon } from "@navikt/aksel-icons";
import {
  Alert,
  BodyLong,
  BodyShort,
  Button,
  GuidePanel,
  Heading,
  Radio,
  RadioGroup,
  VStack,
} from "@navikt/ds-react";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { AlleFeltMåFyllesUt } from "~/features/shared/components/AlleFeltMåFyllesUt";
import { rikTekst, tekst } from "~/sprak/tekster";
import { capitalizeSetning } from "~/utils.ts";

import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle.tsx";
import { useStartPåNyttSteg } from "../../shared/hooks/useStartPåNyttSteg.tsx";
import { useSkjemaState } from "../SkjemaStateContext.tsx";
import { useInnloggetBruker } from "../useInnloggetBruker.tsx";
import {
  ÅrForRefusjon,
  iÅr,
  iFjor,
  kanVelgeFjoråret,
} from "../visningskomponenter/ÅrForRefusjon.tsx";
import { OmsorgspengerFremgangsindikator } from "../visningskomponenter/OmsorgspengerFremgangsindikator.tsx";

export const RefusjonOmsorgspengerArbeidsgiverSteg1 = () => {
  useStartPåNyttSteg();
  useDocumentTitle(
    tekst("omsorgspenger.intro.soknadOmRefusjonAvOmsorgspengerForArbeidsgiver"),
  );

  const innloggetBruker = useInnloggetBruker();

  const navigate = useNavigate();

  const { register, formState, watch, handleSubmit, setValue } =
    useSkjemaState();
  const harUtbetaltLønn = watch("harUtbetaltLønn");
  const onSubmit = handleSubmit(() => {
    navigate({
      from: "/refusjon-omsorgspenger/$organisasjonsnummer/1-intro",
      to: "../2-ansatt-og-arbeidsgiver",
    });
  });

  useEffect(() => {
    setValue("meta.step", 1);
  }, []);

  const { name: harUtbetaltLønnName, ...harUtbetaltLønnRadioGroupProps } =
    register("harUtbetaltLønn");

  const infoOmToSeparateSøknader = kanVelgeFjoråret
    ? tekst("omsorgspenger.intro.duKanKunSokeOmRefusjonInnenfor", {
        iFjor: iFjor,
        iÅr: iÅr,
      })
    : "";
  return (
    <div className="bg-ax-bg-default rounded-md flex flex-col gap-6">
      <Heading level="2" size="large">
        {tekst("omsorgspenger.intro.omRefusjon")}
      </Heading>
      <OmsorgspengerFremgangsindikator aktivtSteg={1} />
      <GuidePanel className="mb-4">
        <VStack gap="space-16">
          <BodyShort size="large" weight="semibold">
            {rikTekst("omsorgspenger.intro.hei", {
              fornavn: capitalizeSetning(innloggetBruker.fornavn),
            })}
          </BodyShort>
          <BodyLong>
            {tekst("omsorgspenger.intro.herKanDuSokeOmRefusjonFor")}
          </BodyLong>
          <BodyLong>
            {tekst("omsorgspenger.intro.duKanSokeForPerioderInntilTre", {
              infoOmToSeparateSøknader: infoOmToSeparateSøknader,
            })}
          </BodyLong>
          <BodyLong>
            {tekst("omsorgspenger.intro.duMaOgsaSendeInnSomSeparate")}
          </BodyLong>
        </VStack>
      </GuidePanel>
      <form onSubmit={onSubmit}>
        <VStack gap="space-16">
          <AlleFeltMåFyllesUt />
          <RadioGroup
            error={formState.errors.harUtbetaltLønn?.message}
            legend={tekst(
              "omsorgspenger.intro.harDereUtbetaltLonnUnderFravaeretOg",
            )}
            name={harUtbetaltLønnName}
          >
            <Radio value="ja" {...harUtbetaltLønnRadioGroupProps}>
              {tekst("felles.ja")}
            </Radio>
            <Radio value="nei" {...harUtbetaltLønnRadioGroupProps}>
              {tekst("felles.nei")}
            </Radio>
          </RadioGroup>
          {harUtbetaltLønn === "nei" && (
            <Alert role="status" variant="warning">
              <Heading level="3" size="small" spacing>
                {tekst(
                  "omsorgspenger.intro.arbeidsgiversPliktTilAUtbetaleOmsorgsdager",
                )}
              </Heading>
              <BodyLong spacing>
                {tekst(
                  "omsorgspenger.intro.hvisArbeidsforholdetHosDereHarVartI",
                )}
              </BodyLong>
              <BodyLong>
                {tekst("omsorgspenger.intro.hvisDereIkkeHarUtbetaltLonnUnder")}
              </BodyLong>
            </Alert>
          )}
          <ÅrForRefusjon />
          <div>
            <Button
              disabled={harUtbetaltLønn === "nei"}
              icon={<ArrowRightIcon aria-hidden />}
              iconPosition="right"
              type="submit"
              variant="primary"
            >
              {tekst("omsorgspenger.intro.nesteSteg")}
            </Button>
          </div>
        </VStack>
      </form>
    </div>
  );
};
