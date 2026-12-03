import { ArrowLeftIcon, ArrowRightIcon } from "@navikt/aksel-icons";
import {
  BodyLong,
  Box,
  Button,
  Checkbox,
  Heading,
  Label,
  TextField,
  VStack,
} from "@navikt/ds-react";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Controller } from "react-hook-form";

import { AlleFeltMåFyllesUt } from "~/features/shared/components/AlleFeltMåFyllesUt";
import { Informasjonsseksjon } from "~/features/shared/Informasjonsseksjon.tsx";
import { tekst } from "~/sprak/tekster";
import { formatFodselsnummer } from "~/utils.ts";

import { HjelpetekstAlert } from "../../shared/Hjelpetekst.tsx";
import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle.tsx";
import { useStartPåNyttSteg } from "../../shared/hooks/useStartPåNyttSteg.tsx";
import { hentArbeidstakerOptions } from "../api/queries.ts";
import { useSkjemaState } from "../SkjemaStateContext";
import { OmsorgspengerFremgangsindikator } from "../visningskomponenter/OmsorgspengerFremgangsindikator.tsx";
import { ArbeidsgiverSeksjon } from "./ArbeidsgiverSeksjon.tsx";
import { ArbeidsgiverUnntattSeksjon } from "./ArbeidsgiverUnntattSeksjon.tsx";
import { NavnVisning } from "./NavnVisning.tsx";

export const RefusjonOmsorgspengerArbeidsgiverSteg2 = () => {
  useStartPåNyttSteg();
  useDocumentTitle(
    tekst("omsorgspenger.kontakt.ansattOgArbeidsgiverSoknadOmRefusjonAv"),
  );

  const navigate = useNavigate();
  const { organisasjonsnummer } = getRouteApi(
    "/refusjon-omsorgspenger/$organisasjonsnummer",
  ).useParams();
  const {
    register,
    formState,
    watch,
    handleSubmit,
    setValue,
    getValues,
    control,
  } = useSkjemaState();

  const fødselsnummer = watch("ansattesFødselsnummer");
  const erUnntattAaregisteret = watch("erUnntattAaregisteret");
  const år = getValues("årForRefusjon");

  const { data, error } = useQuery(
    hentArbeidstakerOptions(
      getValues("ansattesFødselsnummer") ?? "",
      år,
      organisasjonsnummer,
    ),
  );

  const fantIngenPersoner =
    error && "feilkode" in error && error.feilkode === "fant ingen personer";
  const visUnntattLøype = erUnntattAaregisteret ?? false;

  useEffect(() => {
    if (!år) {
      navigate({
        from: "/refusjon-omsorgspenger/$organisasjonsnummer/2-ansatt-og-arbeidsgiver",
        to: "../1-intro",
      });
    }
  }, []);
  useEffect(() => {
    setValue("meta.step", 2);
    if (getValues("meta.innsendtSøknadId")) {
      navigate({
        from: "/refusjon-omsorgspenger/$organisasjonsnummer/2-ansatt-og-arbeidsgiver",
        to: "../6-kvittering",
      });
    }
  }, []);

  const onSubmit = handleSubmit(() => {
    navigate({
      from: "/refusjon-omsorgspenger/$organisasjonsnummer/2-ansatt-og-arbeidsgiver",
      to: "../3-omsorgsdager",
    });
  });

  return (
    <div className="bg-ax-bg-default rounded-md flex flex-col gap-6">
      <Heading level="2" size="large">
        {tekst("omsorgspenger.kontakt.denAnsatteOgArbeidsgiver")}
      </Heading>
      <OmsorgspengerFremgangsindikator aktivtSteg={2} />
      <form className="space-y-4" onSubmit={onSubmit}>
        <AlleFeltMåFyllesUt />
        <Informasjonsseksjon tittel={tekst("omsorgspenger.kontakt.denAnsatte")}>
          <div className="flex gap-4 flex-col ax-md:flex-row">
            <Controller
              control={control}
              name="ansattesFødselsnummer"
              render={({ field }) => (
                <TextField
                  className="flex-1"
                  error={formState.errors.ansattesFødselsnummer?.message}
                  label={tekst(
                    "omsorgspenger.kontakt.ansattesFodselsnummer11Siffer",
                  )}
                  name={field.name}
                  onBlur={field.onBlur}
                  onChange={(e) => {
                    const nyVerdi = e.target.value.replaceAll(/\s/g, "");
                    if (nyVerdi !== field.value) {
                      setValue("erUnntattAaregisteret", false);
                      setValue("organisasjonsnummer", undefined);
                      setValue("meta.organisasjonsnavn", undefined);
                      setValue("ansattesFornavn", undefined);
                      setValue("ansattesEtternavn", undefined);
                      setValue("ansattesAktørId", undefined);
                    }
                    field.onChange(nyVerdi);
                  }}
                  ref={field.ref}
                  value={formatFodselsnummer(field.value || "")}
                />
              )}
            />
            {!visUnntattLøype && (
              <div className="flex-1 flex flex-col">
                <Label as="p">{tekst("omsorgspenger.kontakt.navn")}</Label>
                <NavnVisning />
              </div>
            )}
          </div>
          {fantIngenPersoner && (
            <Box
              background="warning-soft"
              borderColor="warning"
              borderWidth="1"
              borderRadius="8"
              padding="space-16"
            >
              <VStack gap="space-16">
                <BodyLong>
                  {tekst(
                    "omsorgspenger.kontakt.viFantIngenRegistrerteArbeidsforholdIDine",
                  )}
                </BodyLong>
              </VStack>
              <Controller
                control={control}
                name="erUnntattAaregisteret"
                render={({ field }) => (
                  <Checkbox
                    checked={field.value ?? false}
                    name={field.name}
                    onBlur={field.onBlur}
                    onChange={(e) => field.onChange(e.target.checked)}
                    ref={field.ref}
                  >
                    {tekst(
                      "omsorgspenger.kontakt.arbeidstakerenErUnntattAaRegisteret",
                    )}
                  </Checkbox>
                )}
              />
            </Box>
          )}
        </Informasjonsseksjon>
        {data && data.arbeidsforhold.length > 0 && (
          <Informasjonsseksjon
            kilde={tekst("omsorgspenger.kontakt.fraAltinn")}
            tittel={tekst("omsorgspenger.kontakt.arbeidsgiver")}
          >
            <ArbeidsgiverSeksjon fødselsnummer={fødselsnummer} />
          </Informasjonsseksjon>
        )}
        {visUnntattLøype && (
          <Informasjonsseksjon
            kilde={tekst("omsorgspenger.kontakt.fraAltinn")}
            tittel={tekst("omsorgspenger.kontakt.arbeidsgiver")}
          >
            <ArbeidsgiverUnntattSeksjon />
          </Informasjonsseksjon>
        )}
        <Informasjonsseksjon
          kilde={tekst("omsorgspenger.kontakt.fraAltinnOgFolkeregisteret")}
          tittel={tekst("omsorgspenger.kontakt.kontaktinformasjon")}
        >
          <div className="flex gap-4 flex-col ax-md:flex-row">
            <div className="flex-1">
              <TextField
                autoComplete="name"
                label={tekst("omsorgspenger.kontakt.navn")}
                {...register("kontaktperson.navn")}
                error={formState.errors.kontaktperson?.navn?.message}
              />
            </div>
            <div className="flex-1">
              <TextField
                autoComplete="tel"
                label={tekst("omsorgspenger.kontakt.telefonnummer")}
                type="tel"
                {...register("kontaktperson.telefonnummer")}
                error={formState.errors.kontaktperson?.telefonnummer?.message}
              />
            </div>
          </div>
          <HjelpetekstAlert>
            <Heading level="4" size="xsmall" spacing>
              {tekst("omsorgspenger.kontakt.erKontaktinformasjonenRiktig")}
            </Heading>
            <BodyLong>
              {tekst(
                "omsorgspenger.kontakt.hvisViHarSporsmalOmRefusjonskravetEr",
              )}
            </BodyLong>
          </HjelpetekstAlert>
        </Informasjonsseksjon>

        <div className="flex gap-4">
          <Button
            as={Link}
            icon={<ArrowLeftIcon aria-hidden />}
            to={"../1-intro"}
            variant="secondary"
          >
            {tekst("omsorgspenger.kontakt.forrigeSteg")}
          </Button>
          <Button
            icon={<ArrowRightIcon aria-hidden />}
            iconPosition="right"
            type="submit"
            variant="primary"
          >
            {tekst("omsorgspenger.kontakt.nesteSteg")}
          </Button>
        </div>
      </form>
    </div>
  );
};
