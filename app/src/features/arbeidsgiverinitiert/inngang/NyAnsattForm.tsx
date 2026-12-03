import { ArrowRightIcon } from "@navikt/aksel-icons";
import {
  Alert,
  BodyLong,
  BodyShort,
  Button,
  HStack,
  Label,
  Link,
  TextField,
  VStack,
} from "@navikt/ds-react";
import { fnr } from "@navikt/fnrvalidator";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useFormContext } from "react-hook-form";

import { hentOpplysninger } from "~/features/arbeidsgiverinitiert/nyansatt/api/queries";
import { PersonOppslagError } from "~/features/shared/components/PersonOppslagFeil";
import { usePersonOppslag } from "~/features/shared/hooks/usePersonOppslag";
import { DatePickerWrapped } from "~/features/shared/react-hook-form-wrappers/DatePickerWrapped";
import { ARBEIDSGIVERINITERT_NYANSATT_ID } from "~/routes/opprett";
import { rikTekst, tekst } from "~/sprak/tekster";
import { OpplysningerRequest, Ytelsetype } from "~/types/api-schemas.ts";

import { HentOpplysningerError } from "./HentOpplysningerError";
import { FormType } from "./types";
import { VelgArbeidsgiver } from "./VelgArbeidsgiver";

export function NyAnsattForm({ ytelseType }: { ytelseType: Ytelsetype }) {
  const {
    register,
    handleSubmit: rhfHandleSubmit,
    formState,
    watch,
  } = useFormContext<FormType>();
  const navigate = useNavigate();
  const hentPersonMutation = usePersonOppslag();
  const [visRefusjonsvarsel, setVisRefusjonsvarsel] = useState(false);

  const opprettOpplysningerMutation = useMutation({
    mutationFn: async (opplysningerRequest: OpplysningerRequest) => {
      return hentOpplysninger(opplysningerRequest);
    },
    onSuccess: (opplysninger) => {
      if (opplysninger.forespørselUuid === undefined) {
        const opplysningerMedId = {
          ...opplysninger,
          forespørselUuid: ARBEIDSGIVERINITERT_NYANSATT_ID,
        };

        sessionStorage.setItem(
          ARBEIDSGIVERINITERT_NYANSATT_ID,
          JSON.stringify(opplysningerMedId),
        );
        sessionStorage.removeItem(
          `skjemadata-${ARBEIDSGIVERINITERT_NYANSATT_ID}`,
        );

        setVisRefusjonsvarsel(true);
        return;
      }

      setVisRefusjonsvarsel(false);
      return navigate({
        to: "/$id",
        params: { id: opplysninger.forespørselUuid },
      });
    },
  });

  const isPending =
    hentPersonMutation.isPending || opprettOpplysningerMutation.isPending;

  const handleSubmit = (values: FormType) => {
    hentPersonMutation.mutate(
      {
        fødselsnummer: values.fødselsnummer,
        ytelse: ytelseType,
        førsteFraværsdag: values.førsteFraværsdag,
      },
      {
        onSuccess: (data) => {
          if (data.arbeidsforhold.length === 1) {
            return opprettOpplysningerMutation.mutate({
              fødselsnummer: values.fødselsnummer,
              førsteFraværsdag: values.førsteFraværsdag,
              ytelseType,
              organisasjonsnummer: data.arbeidsforhold[0].organisasjonsnummer,
            });
          }
        },
      },
    );
  };

  const nullstillFeilmeldinger = () => {
    hentPersonMutation.reset();
    opprettOpplysningerMutation.reset();
    setVisRefusjonsvarsel(false);
  };

  const handleArbeidsgiverValgt = () => {
    if (visRefusjonsvarsel) {
      nullstillFeilmeldinger();
    }
  };

  const handleFortsettUtenForespørsel = () => {
    navigate({
      to: "/agi/$id/dine-opplysninger",
      params: {
        id: ARBEIDSGIVERINITERT_NYANSATT_ID,
      },
    });
  };

  return (
    <form onSubmit={rhfHandleSubmit(handleSubmit)}>
      <VStack gap="space-32">
        <HStack gap="space-40">
          <TextField
            {...register("fødselsnummer", {
              required: tekst(
                "inngang.nyansatt.duMaOppgiFodselsnummeretTilDenAnsatte",
              ),
              validate: (value) =>
                (value && fnr(value).status === "valid") ||
                tekst("inngang.nyansatt.duMaFylleUtEtGyldigFodselsnummer"),
              onChange: nullstillFeilmeldinger,
            })}
            error={formState.errors.fødselsnummer?.message}
            label={tekst("inngang.nyansatt.ansattesFodselsnummer")}
          />
          <VStack gap="space-16">
            <Label as="p">{tekst("inngang.nyansatt.navn")}</Label>
            {hentPersonMutation.data && (
              <BodyShort>
                {hentPersonMutation.data.fornavn}{" "}
                {hentPersonMutation.data.etternavn}
              </BodyShort>
            )}
          </VStack>
        </HStack>
        <DatePickerWrapped
          label={tekst("inngang.nyansatt.forsteFravaersdagMedRefusjon")}
          name="førsteFraværsdag"
          callback={nullstillFeilmeldinger}
          rules={{
            required: tekst(
              "inngang.nyansatt.duMaOppgiForsteFravaersdagMedRefusjon",
            ),
          }} // TODO: Forklare hvorfor det må oppgis
        />
        <Button
          className="w-fit"
          loading={isPending}
          type="submit"
          variant="secondary"
        >
          {tekst("inngang.nyansatt.hentOpplysninger")}
        </Button>
        {visRefusjonsvarsel && (
          <>
            <Alert role="status" variant="warning">
              <BodyLong>
                {tekst(
                  "inngang.nyansatt.ikkeBrukDetteRefusjonskravetTilAStanse",
                )}
              </BodyLong>
              <BodyLong>
                {rikTekst(
                  "inngang.nyansatt.hvisDuManglerEnOppgaveOmInntektsmelding",
                  {
                    lenke: (barn) => (
                      <Link href="https://www.nav.no/arbeidsgiver/kontaktoss">
                        {barn}
                      </Link>
                    ),
                  },
                )}
              </BodyLong>
            </Alert>
            <Button
              className="w-fit"
              onClick={handleFortsettUtenForespørsel}
              type="button"
            >
              {tekst("inngang.nyansatt.fortsettTilInntektsmeldingen")}
            </Button>
          </>
        )}
        <VelgArbeidsgiver
          data={hentPersonMutation.data}
          onOptionSelected={handleArbeidsgiverValgt}
        />
        <PersonOppslagError
          context="person_oppslag"
          error={hentPersonMutation.error}
          ytelse={ytelseType}
        />
        <HentOpplysningerError error={opprettOpplysningerMutation.error} />
        {(hentPersonMutation.data?.arbeidsforhold.length ?? 0) > 1 && (
          <Button
            className="w-fit"
            icon={<ArrowRightIcon aria-hidden />}
            iconPosition="right"
            loading={opprettOpplysningerMutation.isPending}
            onClick={() =>
              opprettOpplysningerMutation.mutate({
                fødselsnummer: watch("fødselsnummer"),
                førsteFraværsdag: watch("førsteFraværsdag"),
                organisasjonsnummer: watch("organisasjonsnummer"),
                ytelseType,
              })
            }
            type="button"
          >
            {tekst("inngang.nyansatt.opprettInntektsmelding")}
          </Button>
        )}
      </VStack>
    </form>
  );
}
