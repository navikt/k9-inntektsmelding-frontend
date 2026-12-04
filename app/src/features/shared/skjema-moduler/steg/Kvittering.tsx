import {
  CheckmarkIcon,
  ClockIcon,
  DocPencilIcon,
  DownloadIcon,
  InformationIcon,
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
  VStack,
} from "@navikt/ds-react";
import { setBreadcrumbs } from "@navikt/nav-dekoratoren-moduler";
import { useEffect } from "react";

import { hentInntektsmeldingPdfUrl } from "~/api/queries";
import { useDocumentTitle } from "~/features/shared/hooks/useDocumentTitle";
import { rikTekst, tekst } from "~/sprak/tekster";
import type { OpplysningerDto } from "~/types/api-schemas";
import { formatYtelsesnavn, lagFulltNavn, slugify } from "~/utils";

type Steg4KvitteringBaseProps = {
  breadcrumbUrl: string;
  inntektsmeldingsId?: number;
  opplysninger: OpplysningerDto;
  skalRefunderes?: string;
};

export const Kvittering = ({
  breadcrumbUrl,
  inntektsmeldingsId,
  opplysninger,
  skalRefunderes,
}: Steg4KvitteringBaseProps) => {
  useDocumentTitle(
    tekst("kvittering.kvitteringInntektsmeldingFor", {
      ytelse: formatYtelsesnavn(opplysninger.ytelse),
    }),
  );
  const minSideTittel = tekst("kvittering.minSideArbeidsgiver");
  const kvitteringTittel = tekst("kvittering.kvitteringInntektsmelding");
  useEffect(() => {
    setBreadcrumbs([
      {
        title: minSideTittel,
        url: "/arbeidsgiver/min-side",
      },
      {
        title: kvitteringTittel,
        url: breadcrumbUrl,
      },
    ]);
  }, [breadcrumbUrl, minSideTittel, kvitteringTittel]);

  const erRefusjon = skalRefunderes !== "NEI";
  const ofteStilteSpørsmål = () => {
    if (erRefusjon && opplysninger.ytelse !== "OMSORGSPENGER") {
      return hentOfteStilteSpørsmålRefusjon();
    }
    return hentOfteStilteSpørsmålIkkeRefusjon();
  };

  return (
    <div className="mx-4 mt-12 ax-md:mx-0">
      <div className="p-6 bg-ax-bg-success-soft rounded-full mx-auto w-fit">
        <CheckmarkIcon aria-hidden fontSize="2.5em" />
      </div>
      <Heading className="mt-6 mb-12 text-center" level="2" size="medium">
        {rikTekst("kvittering.inntektsmeldingForErSendt", {
          person: lagFulltNavn(opplysninger.person),
        })}
      </Heading>
      <Alert className="mb-12" variant="success">
        <BodyLong>
          {tekst("kvittering.viHarMottattInntektsmeldingenSakenTilDen")}
        </BodyLong>
      </Alert>
      <VStack className="mb-12" gap="space-16">
        <Heading level="2" size="medium">
          {tekst("kvittering.ofteStilteSporsmal")}
        </Heading>
        {ofteStilteSpørsmål().map((spørsmål) => (
          <ExpansionCard
            aria-labelledby={slugify(spørsmål.spørsmål)}
            key={spørsmål.spørsmål}
            size="small"
          >
            <ExpansionCard.Header>
              <ExpansionCard.Title id={slugify(spørsmål.spørsmål)} size="small">
                <HStack align="center" as="span" gap="space-16">
                  <span
                    aria-hidden
                    className="p-2 bg-ax-bg-info-soft rounded-full w-fit"
                  >
                    {spørsmål.ikon}
                  </span>
                  <span className="flex-1">{spørsmål.spørsmål}</span>
                </HStack>
              </ExpansionCard.Title>
            </ExpansionCard.Header>
            <ExpansionCard.Content>{spørsmål.svar}</ExpansionCard.Content>
          </ExpansionCard>
        ))}
      </VStack>
      <HStack gap="space-8" justify="center" wrap={true}>
        <Button as="a" href="/min-side-arbeidsgiver" variant="primary">
          {tekst("kvittering.gaTilMinSideArbeidsgiver")}
        </Button>
        {inntektsmeldingsId && (
          <Button
            as="a"
            download={`inntektsmelding-${inntektsmeldingsId}.pdf`}
            href={hentInntektsmeldingPdfUrl(inntektsmeldingsId)}
            icon={<DownloadIcon aria-hidden />}
            iconPosition="left"
            variant="secondary"
          >
            {tekst("kvittering.lastNedInntektsmeldingen")}
          </Button>
        )}
      </HStack>
    </div>
  );
};

type OfteStilteSpørsmål = {
  spørsmål: string;
  ikon: React.ReactNode;
  svar: React.ReactNode;
};

const hentOfteStilteSpørsmålRefusjon = (): OfteStilteSpørsmål[] => [
  {
    spørsmål: tekst("kvittering.narFarDenAnsatteSvarPaSoknaden"),
    ikon: <ClockIcon />,
    svar: (
      <BodyLong>
        {rikTekst("kvittering.herFinnerDuOversiktOverSaksbehandlingstidenTil", {
          lenke: (barn) => (
            <Link href="https://www.nav.no/saksbehandlingstider">{barn}</Link>
          ),
          linjeskift: <br />,
        })}
      </BodyLong>
    ),
  },
  {
    spørsmål: tekst("kvittering.narBlirRefusjonUtbetalt"),
    ikon: <SackKronerIcon />,
    svar: (
      <BodyLong>
        {rikTekst("kvittering.refusjonUtbetalesVedHvertManedsskifteEtterAt", {
          linjeskift: <br />,
        })}
      </BodyLong>
    ),
  },
  {
    spørsmål: tekst("kvittering.hvordanSkalArbeidsgiverMeldeFraOmEndringer"),
    ikon: <DocPencilIcon />,
    svar: (
      <BodyLong>
        {rikTekst("kvittering.duKanSeTidligereInnsendteInntektsmeldingerI", {
          linjeskift: <br />,
        })}
      </BodyLong>
    ),
  },
  {
    spørsmål: tekst("kvittering.hvilkenInformasjonKanArbeidsgiverFa"),
    ikon: <InformationIcon />,
    svar: (
      <VStack gap="space-16">
        <BodyLong>
          {tekst("kvittering.navSenderVedtaketTilDenAnsatteOg")}
        </BodyLong>
        <BodyLong>
          {rikTekst("kvittering.hvisDuHarSporsmalOmUtbetalingAv", {
            lenke: (barn) => (
              <Link href="https://www.nav.no/arbeidsgiver/kontaktoss">
                {barn}
              </Link>
            ),
          })}
        </BodyLong>
      </VStack>
    ),
  },
];

const hentOfteStilteSpørsmålIkkeRefusjon = (): OfteStilteSpørsmål[] => [
  {
    spørsmål: tekst("kvittering.narFarDenAnsatteSvarPaSoknaden"),
    ikon: <ClockIcon />,
    svar: (
      <BodyLong>
        {rikTekst("kvittering.saksbehandlingMedVedtakTilAnsatt", {
          lenke: (barn) => (
            <Link href="https://www.nav.no/saksbehandlingstider">{barn}</Link>
          ),
          linjeskift: <br />,
        })}
      </BodyLong>
    ),
  },
  {
    spørsmål: tekst("kvittering.hvordanSkalArbeidsgiverMeldeFraOmEndringer"),
    ikon: <DocPencilIcon />,
    svar: (
      <BodyLong>
        {rikTekst("kvittering.duKanSeTidligereInnsendteInntektsmeldingerI", {
          linjeskift: <br />,
        })}
      </BodyLong>
    ),
  },
  {
    spørsmål: tekst("kvittering.hvilkenInformasjonKanArbeidsgiverFa"),
    ikon: <InformationIcon />,
    svar: (
      <VStack gap="space-16">
        <BodyLong>
          {tekst("kvittering.navSenderVedtaketTilDenAnsatteOg")}
        </BodyLong>
      </VStack>
    ),
  },
];
