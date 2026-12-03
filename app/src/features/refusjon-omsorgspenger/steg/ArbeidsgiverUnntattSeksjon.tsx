import { BodyShort, Label, Loader } from "@navikt/ds-react";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

import { hentArbeidsgiversOrganisasjonerOptions } from "~/api/queries.ts";
import { ComboboxWrapped } from "~/features/shared/react-hook-form-wrappers/ComboboxWrapped";
import { tekst } from "~/sprak/tekster";

import { useSkjemaState } from "../SkjemaStateContext";

export const ArbeidsgiverUnntattSeksjon = () => {
  const { register, setValue } = useSkjemaState();
  const { data, isLoading, error } = useQuery(
    hentArbeidsgiversOrganisasjonerOptions(),
  );

  const enkeltUnntatt =
    !isLoading && !error && data?.organisasjoner.length === 1
      ? data.organisasjoner[0]
      : null;

  useEffect(() => {
    if (enkeltUnntatt) {
      setValue("meta.organisasjonsnavn", enkeltUnntatt.organisasjonsnavn);
    }
  }, [enkeltUnntatt?.organisasjonsnavn]);

  if (isLoading)
    return (
      <div role="status">
        <Loader
          title={tekst("omsorgspenger.unntattAaRegister.henterVirksomheter")}
        />
      </div>
    );

  if (error || data?.organisasjoner.length === 0) {
    return (
      <BodyShort>
        {tekst(
          "omsorgspenger.unntattAaRegister.viFinnerIngenFinnerIngenOrganisasjonerKnyttet",
        )}
      </BodyShort>
    );
  }

  if (!data) return null;

  if (data.organisasjoner.length > 1) {
    const options = data.organisasjoner
      .toSorted((a, b) =>
        a.organisasjonsnavn.localeCompare(b.organisasjonsnavn, "nb"),
      )
      .map((org) => ({
        value: org.organisasjonsnummer,
        label: tekst("omsorgspenger.unntattAaRegister.orgNr", {
          organisasjonsnavn: org.organisasjonsnavn,
          organisasjonsnummer: org.organisasjonsnummer,
        }),
      }));

    return (
      <ComboboxWrapped
        label={tekst("omsorgspenger.unntattAaRegister.velgVirksomhet")}
        name="organisasjonsnummer"
        options={options}
        onOptionSelected={(valgt) => {
          const organisasjon = data.organisasjoner.find(
            (org) => org.organisasjonsnummer === valgt?.value,
          );
          setValue(
            "meta.organisasjonsnavn",
            organisasjon?.organisasjonsnavn ?? "",
          );
        }}
      />
    );
  }

  return (
    <div className="flex gap-4">
      <div className="flex-1">
        <Label as="p">
          {tekst("omsorgspenger.unntattAaRegister.virksomhetsnavn")}
        </Label>
        <BodyShort>{enkeltUnntatt!.organisasjonsnavn}</BodyShort>
      </div>
      <div className="flex-1">
        <Label as="p">
          {tekst("omsorgspenger.unntattAaRegister.orgNrForUnderenhet")}
        </Label>
        <input
          type="hidden"
          {...register("organisasjonsnummer")}
          value={enkeltUnntatt!.organisasjonsnummer}
        />
        <BodyShort>{enkeltUnntatt!.organisasjonsnummer}</BodyShort>
      </div>
    </div>
  );
};
