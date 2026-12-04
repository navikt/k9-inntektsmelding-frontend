import { ArrowRightIcon } from "@navikt/aksel-icons";
import {
  Alert,
  BodyLong,
  BodyShort,
  Button,
  CopyButton,
  GuidePanel,
  Heading,
  HGrid,
  TextField,
} from "@navikt/ds-react";
import { useForm } from "react-hook-form";

import { InntektsmeldingSkjemaStateValidAGINyansatt } from "~/features/arbeidsgiverinitiert/nyansatt/frontendSchemas";
import { InntektsmeldingSkjemaStateValidAGIUnntattAaregister } from "~/features/arbeidsgiverinitiert/unntattAAregister/frontendSchemas";
import { InntektsmeldingSkjemaStateValid } from "~/features/inntektsmelding/frontendSchemas";
import { AlleFeltMåFyllesUt } from "~/features/shared/components/AlleFeltMåFyllesUt";
import { useHjelpetekst } from "~/features/shared/Hjelpetekst";
import { useOpplysninger } from "~/features/shared/hooks/useOpplysninger";
import { rikTekst, tekst } from "~/sprak/tekster";
import type { OpplysningerDto } from "~/types/api-schemas.ts";
import {
  capitalizeSetning,
  formatFødselsnummer,
  formatYtelsesnavn,
  lagFulltNavn,
} from "~/utils";

import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { Informasjonsseksjon } from "../../Informasjonsseksjon";
import { Fremgangsindikator } from "../Fremgangsindikator";

type PersonOgSelskapsInformasjonForm = {
  navn: string;
  telefonnummer: string;
};

// Minimal type that works with both InntektsmeldingSkjemaState and InntektsmeldingSkjemaStateAGI
type MinimalSkjemaState = {
  kontaktperson?: {
    navn: string;
    telefonnummer: string;
  };
};

export const DineOpplysninger = <T extends MinimalSkjemaState>({
  inntektsmeldingSkjemaState,
  eksisterendeInntektsmeldinger,
  onSubmit,
}: {
  inntektsmeldingSkjemaState: T;
  eksisterendeInntektsmeldinger:
    | InntektsmeldingSkjemaStateValid[]
    | InntektsmeldingSkjemaStateValidAGINyansatt[]
    | InntektsmeldingSkjemaStateValidAGIUnntattAaregister[];
  onSubmit: (kontaktperson: T["kontaktperson"]) => void;
}) => {
  const opplysninger = useOpplysninger();
  useDocumentTitle(
    tekst("dineOpplysninger.dineOpplysningerInntektsmeldingFor", {
      ytelse: formatYtelsesnavn(opplysninger.ytelse),
    }),
  );

  const innsenderNavn = lagFulltNavn(opplysninger.innsender);

  const { register, handleSubmit, formState } =
    useForm<PersonOgSelskapsInformasjonForm>({
      defaultValues: {
        ...(inntektsmeldingSkjemaState.kontaktperson ?? {
          navn: innsenderNavn,
          telefonnummer: opplysninger.innsender.telefon,
        }),
      },
    });
  const { vis } = useHjelpetekst().visHjelpetekster;

  // Hvis en oppgave er FERDIG, men vi ikke finner noen tidligere IMer kan vi anta den er sendt fra Altinn eller LPS
  const erTidligereSendInnFraAltinn =
    opplysninger.forespørselStatus === "FERDIG" &&
    eksisterendeInntektsmeldinger.length === 0;

  return (
    <section className="mt-2">
      {erTidligereSendInnFraAltinn && (
        <Alert className="mb-4" variant="warning">
          <Heading level="2" size="xsmall" spacing>
            {tekst("dineOpplysninger.inntektsmeldingErSendtInnViaAltinnEller")}
          </Heading>
          <BodyLong>
            {tekst(
              "dineOpplysninger.dereHarTidligereSendtInnInntektsmeldingFor",
            )}
          </BodyLong>
        </Alert>
      )}
      <form
        onSubmit={handleSubmit((kontaktperson) => {
          onSubmit(kontaktperson);
        })}
      >
        <div className="bg-ax-bg-default px-5 py-6 rounded-md flex flex-col gap-6">
          <Heading level="2" size="large">
            {tekst("dineOpplysninger.dineOpplysninger")}
          </Heading>
          <Fremgangsindikator aktivtSteg={1} />
          <AlleFeltMåFyllesUt />

          <Intro opplysninger={opplysninger} />
          <Personinformasjon opplysninger={opplysninger} />
          <Informasjonsseksjon
            className="col-span-2"
            kilde={tekst("dineOpplysninger.fraAltinnOgFolkeregisteret")}
            tittel={tekst("dineOpplysninger.kontaktinformasjonForArbeidsgiver")}
          >
            <HGrid align="start" columns={{ sm: 1, md: 2 }} gap="space-20">
              <TextField
                className="w-full"
                {...register("navn", {
                  required: tekst("kontaktperson.navn.påkrevd"),
                  maxLength: {
                    value: 100,
                    message: tekst("kontaktperson.navn.forLangt"),
                  },
                })}
                autoComplete="name"
                error={formState.errors.navn?.message}
                label={tekst("kontaktperson.navn.label")}
                size="medium"
              />
              <TextField
                className="w-full"
                {...register("telefonnummer", {
                  required: tekst("kontaktperson.telefon.påkrevd"),
                  // Sjekke 8 siffer, eller landskode og vilkårlig antall siffer
                  validate: (data) =>
                    /^(\d{8}|\+\d+)$/.test(data) ||
                    tekst("kontaktperson.telefon.ugyldig"),
                })}
                autoComplete="tel"
                error={formState.errors.telefonnummer?.message}
                label={tekst("kontaktperson.telefon.label")}
                size="medium"
                type="tel"
              />
            </HGrid>
            {vis && (
              <Alert variant="info">
                <Heading level="4" size="xsmall" spacing>
                  {tekst("dineOpplysninger.erKontaktinformasjonenRiktig")}
                </Heading>
                <BodyLong>
                  {tekst(
                    "dineOpplysninger.hvisViHarSporsmalOmInntektsmeldingenEr",
                  )}
                </BodyLong>
              </Alert>
            )}
          </Informasjonsseksjon>

          <Button
            className="w-fit self-center"
            icon={<ArrowRightIcon aria-hidden />}
            iconPosition="right"
            type="submit"
            variant="primary"
          >
            {tekst("dineOpplysninger.bekreftOgGaVidere")}
          </Button>
        </div>
      </form>
    </section>
  );
};

type IntroProps = {
  opplysninger: OpplysningerDto;
};
const Intro = ({ opplysninger }: IntroProps) => {
  const { person, arbeidsgiver } = opplysninger;
  const fulltNavnSøker = lagFulltNavn(person);
  const fornavnSøker = person.fornavn;

  const { vis } = useHjelpetekst().visHjelpetekster;

  if (!vis) {
    return null;
  }

  const beskrivelseAvYtelse = () => {
    if (opplysninger.ytelse === "OMSORGSPENGER") {
      return tekst(
        "dineOpplysninger.utbetalingAvOmsorgspengerHjemmeMedSyktBarn",
      );
    }
    return formatYtelsesnavn(opplysninger.ytelse);
  };

  return (
    <GuidePanel className="mb-4 col-span-2">
      <div className="flex flex-col gap-4">
        <BodyShort size="large" weight="semibold">
          {rikTekst("dineOpplysninger.hei", {
            fornavn: capitalizeSetning(opplysninger.innsender.fornavn),
          })}
        </BodyShort>
        <BodyLong>
          {rikTekst("dineOpplysninger.harSoktOmForABehandleSoknaden", {
            uthevet: (barn) => <strong>{barn}</strong>,
            fulltNavnSøker: fulltNavnSøker,
            fødselsnummer: formatFødselsnummer(person.fødselsnummer),
            ytelse: beskrivelseAvYtelse(),
            fornavnSøker: fornavnSøker,
            uthevet2: (barn) => <strong>{barn}</strong>,
            organisasjonNavn: arbeidsgiver.organisasjonNavn,
          })}
        </BodyLong>
        <BodyLong>
          {rikTekst(
            "dineOpplysninger.viHarForhandsutfyltSkjemaMedOpplysningerFra",
            { fornavnSøker: fornavnSøker },
          )}
        </BodyLong>
        <BodyLong>{tekst("dineOpplysninger.denAnsatteHarRettTilASe")}</BodyLong>
      </div>
    </GuidePanel>
  );
};

type PersoninformasjonProps = {
  opplysninger: OpplysningerDto;
};

const Personinformasjon = ({ opplysninger }: PersoninformasjonProps) => {
  const { person } = opplysninger;
  const fulltNavn = lagFulltNavn(person);

  return (
    <Informasjonsseksjon
      kilde={tekst("dineOpplysninger.fraSoknadenTil", {
        fornavn: person.fornavn,
      })}
      tittel={tekst("dineOpplysninger.denAnsatte")}
    >
      <div>
        <span>{fulltNavn}</span>
        <div className="flex items-center gap-2">
          {tekst("dineOpplysninger.fødselsnummer", {
            fødselsnummer: formatFødselsnummer(person.fødselsnummer),
          })}{" "}
          <CopyButton copyText={person.fødselsnummer} size="small" />
        </div>
      </div>
    </Informasjonsseksjon>
  );
};
