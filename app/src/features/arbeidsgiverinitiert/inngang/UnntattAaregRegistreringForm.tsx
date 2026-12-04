import { Alert, Button, TextField, VStack } from "@navikt/ds-react";
import { fnr } from "@navikt/fnrvalidator";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useFormContext } from "react-hook-form";

import {
  hentArbeidsgiversOrganisasjonerOptions,
  hentOpplysningerUnntattAaregister,
} from "~/api/queries.ts";
import { ComboboxWrapped } from "~/features/shared/react-hook-form-wrappers/ComboboxWrapped";
import { DatePickerWrapped } from "~/features/shared/react-hook-form-wrappers/DatePickerWrapped";
import { ARBEIDSGIVERINITIERT_UNNTATT_AAREGISTER_ID } from "~/routes/opprett";
import { tekst } from "~/sprak/tekster";
import { OpplysningerRequest, Ytelsetype } from "~/types/api-schemas.ts";

import { HentOpplysningerError } from "./HentOpplysningerError";
import { FormType } from "./types";

export function UnntattAaregRegistreringForm({
  ytelseType,
}: {
  ytelseType: Ytelsetype;
}) {
  const {
    register,
    handleSubmit: rhfHandleSubmit,
    formState,
    getValues,
    setValue,
  } = useFormContext<FormType>();
  const navigate = useNavigate();
  const [erOppslagetUtdatert, setErOppslagetUtdatert] = useState(false);
  const organisasjonerQuery = useQuery(
    hentArbeidsgiversOrganisasjonerOptions(),
  );
  const organisasjoner = organisasjonerQuery.data?.organisasjoner;

  const opprettOpplysningerMutation = useMutation({
    mutationFn: async (opplysningerRequest: OpplysningerRequest) => {
      return hentOpplysningerUnntattAaregister(opplysningerRequest);
    },
    onSuccess: (opplysninger, forespørsel) => {
      const verdier = getValues();
      // Et svar som kommer etter at brukeren har forlatt flyten, skal ikke åpne skjemaet igjen.
      if (verdier.årsak !== "unntatt_aaregister") {
        return;
      }
      if (
        verdier.fødselsnummer !== forespørsel.fødselsnummer ||
        verdier.førsteFraværsdag !== forespørsel.førsteFraværsdag ||
        verdier.organisasjonsnummer !== forespørsel.organisasjonsnummer
      ) {
        setErOppslagetUtdatert(true);
        return;
      }
      if (opplysninger.forespørselUuid === undefined) {
        const opplysningerMedId = {
          ...opplysninger,
          forespørselUuid: ARBEIDSGIVERINITIERT_UNNTATT_AAREGISTER_ID,
        };

        sessionStorage.setItem(
          ARBEIDSGIVERINITIERT_UNNTATT_AAREGISTER_ID,
          JSON.stringify(opplysningerMedId),
        );
        sessionStorage.removeItem(
          `skjemadata-${ARBEIDSGIVERINITIERT_UNNTATT_AAREGISTER_ID}`,
        );

        return navigate({
          to: "/agi-unntatt-aaregister/$id/dine-opplysninger",
          params: {
            id: ARBEIDSGIVERINITIERT_UNNTATT_AAREGISTER_ID,
          },
        });
      }

      return navigate({
        to: "/$id",
        params: { id: opplysninger.forespørselUuid },
      });
    },
  });

  const opprettOpplysninger = (verdier: FormType) => {
    opprettOpplysningerMutation.mutate({
      fødselsnummer: verdier.fødselsnummer,
      førsteFraværsdag: verdier.førsteFraværsdag,
      organisasjonsnummer: verdier.organisasjonsnummer,
      ytelseType,
    });
  };

  const isPending =
    organisasjonerQuery.isPending || opprettOpplysningerMutation.isPending;

  const handleSubmit = (verdier: FormType) => {
    setErOppslagetUtdatert(false);
    if (!organisasjoner?.length || organisasjonerQuery.isError) {
      return;
    }
    const organisasjonsnummer =
      organisasjoner.length === 1
        ? organisasjoner[0].organisasjonsnummer
        : verdier.organisasjonsnummer;
    setValue("organisasjonsnummer", organisasjonsnummer);
    opprettOpplysninger({
      ...verdier,
      organisasjonsnummer,
    });
  };

  const nullstillFeilmeldinger = () => {
    setErOppslagetUtdatert(false);
    opprettOpplysningerMutation.reset();
  };
  return (
    <form onSubmit={rhfHandleSubmit(handleSubmit)}>
      <VStack gap="space-32">
        <TextField
          {...register("fødselsnummer", {
            required: tekst(
              "inngang.unntattAaRegister.duMaOppgiFodselsnummeretTilDenAnsatte",
            ),
            validate: (value: string) =>
              (value && fnr(value).status === "valid") ||
              tekst(
                "inngang.unntattAaRegister.duMaFylleUtEtGyldigFodselsnummer",
              ),
            onChange: nullstillFeilmeldinger,
          })}
          error={formState.errors.fødselsnummer?.message}
          label={tekst("inngang.unntattAaRegister.ansattesFodselsnummer")}
          className="max-w-xs"
        />
        <DatePickerWrapped
          label={tekst("inngang.unntattAaRegister.forsteFravaersdag")}
          name="førsteFraværsdag"
          callback={nullstillFeilmeldinger}
          rules={{
            required: tekst(
              "inngang.unntattAaRegister.duMaOppgiForsteFravaersdag",
            ),
          }}
        />
        {organisasjoner && organisasjoner.length > 1 && (
          <ComboboxWrapped
            data-testid="steg-0-combobox-arbeidsgiver"
            description={tekst(
              "inngang.unntattAaRegister.velgHvilkenUnderenhetInntektsmeldingenGjelderFor",
            )}
            label={tekst("inngang.unntattAaRegister.arbeidsgiver")}
            name="organisasjonsnummer"
            shouldUnregister
            onOptionSelected={nullstillFeilmeldinger}
            options={organisasjoner
              .toSorted((a, b) =>
                a.organisasjonsnavn.localeCompare(b.organisasjonsnavn, "nb"),
              )
              .map((organisasjon) => ({
                value: organisasjon.organisasjonsnummer,
                label: `${organisasjon.organisasjonsnavn} (${organisasjon.organisasjonsnummer})`,
              }))}
            rules={{
              required: tekst(
                "inngang.unntattAaRegister.duMaVelgeArbeidsgiver",
              ),
            }}
          />
        )}
        <Button
          className="w-fit"
          disabled={!organisasjoner?.length || organisasjonerQuery.isError}
          loading={isPending}
          type="submit"
          variant="secondary"
        >
          {tekst(
            organisasjoner && organisasjoner.length > 1
              ? "inngang.unntattAaRegister.opprettInntektsmelding"
              : "inngang.unntattAaRegister.hentOpplysninger",
          )}
        </Button>
        {organisasjonerQuery.isError && (
          <Alert role="alert" variant="error">
            {tekst(
              "inngang.unntattAaRegister.kunneIkkeHenteVirksomheteneDineProvIgjen",
            )}
            <Button
              className="mt-4"
              type="button"
              variant="secondary"
              loading={organisasjonerQuery.isFetching}
              onClick={() => organisasjonerQuery.refetch()}
            >
              {tekst("inngang.unntattAaRegister.provIgjen")}
            </Button>
          </Alert>
        )}
        {organisasjoner?.length === 0 && (
          <Alert role="status" variant="warning">
            {tekst(
              "inngang.unntattAaRegister.viFinnerIngenVirksomheterDuHarTilgang",
            )}
          </Alert>
        )}
        {erOppslagetUtdatert && (
          <Alert variant="warning" role="alert">
            {tekst(
              "inngang.unntattAaRegister.opplysningeneBleEndretUnderHentingProvIgjen",
            )}
          </Alert>
        )}
        <HentOpplysningerError error={opprettOpplysningerMutation.error} />
      </VStack>
    </form>
  );
}
