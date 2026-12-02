import {
  CheckmarkIcon,
  ClockIcon,
  DocPencilIcon,
  DownloadIcon,
  SackKronerIcon,
} from "@navikt/aksel-icons";
import {
  Alert,
  BodyLong,
  Button,
  ExpansionCard,
  Heading,
  HStack,
  Link,
  useId,
  VStack,
} from "@navikt/ds-react";
import {
  ExpansionCardContent,
  ExpansionCardHeader,
  ExpansionCardTitle,
} from "@navikt/ds-react/ExpansionCard";
import { id } from "date-fns/locale";
import { ReactNode } from "react";

import { hentInntektsmeldingPdfUrl } from "~/api/queries";
import { rikTekst, tekst } from "~/sprak/tekster";

import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle";
import { useStartPåNyttSteg } from "../../shared/hooks/useStartPåNyttSteg";
import { useSkjemaState } from "../SkjemaStateContext";
export const Steg6Kvittering = () => {
  useStartPåNyttSteg();
  useDocumentTitle(
    tekst(
      "omsorgspenger.kvittering.kvitteringSoknadOmRefusjonAvOmsorgspengerFor",
    ),
  );

  const { getValues } = useSkjemaState();
  return (
    <div>
      <div className="mx-4">
        <div className="mt-12 p-6 bg-ax-bg-success-soft rounded-full mx-auto w-fit">
          <CheckmarkIcon aria-hidden fontSize="2.5em" />
        </div>
        <Heading className="mt-6 mb-12 text-center" level="2" size="small">
          {tekst(
            "omsorgspenger.kvittering.refusjonskravOmOmsorgspengerErSendt",
          )}
        </Heading>
        <Alert className="mb-12" variant="success">
          <Heading className="mb-2" level="3" size="medium">
            {tekst("omsorgspenger.kvittering.viHarMottattRefusjonskravet")}
          </Heading>
          <BodyLong>
            {tekst(
              "omsorgspenger.kvittering.viHarMottattRefusjonskravForOmsorgspengerSaken",
            )}
          </BodyLong>
        </Alert>

        <Heading className="mb-4" level="2" size="small">
          {tekst("omsorgspenger.kvittering.ofteStilteSporsmal")}
        </Heading>
        <VStack className="mb-12" gap="space-8">
          <FaqItem
            icon={<ClockIcon aria-hidden />}
            question={tekst(
              "omsorgspenger.kvittering.hvorLangErSaksbehandlingstiden",
            )}
          >
            <BodyLong>
              {rikTekst(
                "omsorgspenger.kvittering.herFinnerDuOversiktOverSaksbehandlingstidenTil",
                {
                  lenke: (barn) => (
                    <Link href="https://www.nav.no/arbeidsgiver/saksbehandlingstider#omsorgspenger-hjemme-med-sykt-barn-dager">
                      {barn}
                    </Link>
                  ),
                },
              )}
            </BodyLong>
          </FaqItem>
          <FaqItem
            icon={<SackKronerIcon aria-hidden />}
            question={tekst("omsorgspenger.kvittering.narBlirRefusjonUtbetalt")}
          >
            <BodyLong>
              {tekst(
                "omsorgspenger.kvittering.refusjonUtbetalesVedHvertManedsskifteEtterAt",
              )}
            </BodyLong>
            <BodyLong>
              {tekst("omsorgspenger.kvittering.duFarIkkeBeskjedNarSoknadenEr")}
            </BodyLong>
          </FaqItem>
          <FaqItem
            icon={<DocPencilIcon aria-hidden />}
            question={tekst(
              "omsorgspenger.kvittering.hvordanKorrigereHvisNoeErFeil",
            )}
          >
            <BodyLong>
              {rikTekst(
                "omsorgspenger.kvittering.duFinnerInnsendteRefusjonskravPaSaksoversiktenPa",
                {
                  lenke: (barn) => (
                    <Link href="/min-side-arbeidsgiver/saksoversikt">
                      {barn}
                    </Link>
                  ),
                },
              )}
            </BodyLong>
            <BodyLong>
              <Link
                className="mt-4"
                href="https://www.nav.no/arbeidsgiver/omsorgspenger#inntektsmelding"
              >
                {tekst(
                  "omsorgspenger.kvittering.herFinnerDuInformasjonOmHvordanDu",
                )}
              </Link>
            </BodyLong>
          </FaqItem>
        </VStack>

        <HStack gap="space-8" justify="center" wrap={true}>
          <Button as="a" href="/min-side-arbeidsgiver" variant="primary">
            {tekst("omsorgspenger.kvittering.gaTilMinSideArbeidsgiver")}
          </Button>
          <Button
            as="a"
            download={`refusjon-omsorgspenger-søknad-kvittering-${id}.pdf`}
            href={hentInntektsmeldingPdfUrl(
              getValues("meta.innsendtSøknadId") as number,
            )}
            icon={<DownloadIcon aria-hidden />}
            iconPosition="left"
            variant="secondary"
          >
            {tekst("omsorgspenger.kvittering.lastNedRefusjonskrav")}
          </Button>
        </HStack>
      </div>
    </div>
  );
};

type FaqItemProps = {
  question: string;
  children: ReactNode;
  icon: ReactNode;
};

const FaqItem = ({ question, children, icon }: FaqItemProps) => {
  const id = useId();
  return (
    <ExpansionCard aria-labelledby={`faq-${id}`} size="small">
      <ExpansionCardHeader>
        <ExpansionCardTitle id={`faq-${id}`}>
          <HStack align="center" as="span" gap="space-16">
            {icon}
            {question}
          </HStack>
        </ExpansionCardTitle>
      </ExpansionCardHeader>
      <ExpansionCardContent>{children}</ExpansionCardContent>
    </ExpansionCard>
  );
};
