import { BodyShort, Detail, Label, VStack } from "@navikt/ds-react";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import dayjs from "dayjs";
import { useEffect } from "react";

import { ComboboxWrapped } from "~/features/shared/react-hook-form-wrappers/ComboboxWrapped";
import { tekst } from "~/sprak/tekster";

import { hentArbeidstakerOptions } from "../api/queries.ts";
import { useSkjemaState } from "../SkjemaStateContext";

type ArbeidsgiverSeksjonProps = {
  fødselsnummer?: string;
};

export const ArbeidsgiverSeksjon = ({
  fødselsnummer,
}: ArbeidsgiverSeksjonProps) => {
  const { setValue, getValues } = useSkjemaState();
  const { organisasjonsnummer } = getRouteApi(
    "/refusjon-omsorgspenger/$organisasjonsnummer",
  ).useParams();
  const { data } = useQuery(
    hentArbeidstakerOptions(
      fødselsnummer ?? "",
      getValues("årForRefusjon"),
      organisasjonsnummer,
    ),
  );

  useEffect(() => {
    if (data?.arbeidsforhold.length === 1) {
      setValue(
        "organisasjonsnummer",
        data.arbeidsforhold[0].organisasjonsnummer,
      );
      setValue(
        "meta.organisasjonsnavn",
        data.arbeidsforhold[0].organisasjonsnavn,
      );
    }
  }, [data]);

  if (!data || data.arbeidsforhold.length === 0) return null;

  if (data.arbeidsforhold.length > 1) {
    const avsluttedeArbeidsforhold = data.arbeidsforhold.filter(
      (af) => af.ansettelsesperiode.tom,
    );
    const aktiveArbeidsforhold = data.arbeidsforhold.filter(
      (af) => !af.ansettelsesperiode.tom,
    );
    const sorterteArbeidsforhold = [
      ...aktiveArbeidsforhold.toSorted((a, b) =>
        a.organisasjonsnavn.localeCompare(b.organisasjonsnavn, "nb"),
      ),
      ...avsluttedeArbeidsforhold.toSorted((a, b) =>
        a.organisasjonsnavn.localeCompare(b.organisasjonsnavn, "nb"),
      ),
    ];

    const options = sorterteArbeidsforhold.map((af) => ({
      value: af.organisasjonsnummer,
      label: af.ansettelsesperiode.tom
        ? tekst("omsorgspenger.arbeidsforhold.avsluttet", {
            organisasjonsnavn: af.organisasjonsnavn,
            organisasjonsnummer: af.organisasjonsnummer,
            tilDato: dayjs(af.ansettelsesperiode.tom).format("DD.MM.YYYY"),
          })
        : tekst("omsorgspenger.arbeidsforhold.aktivt", {
            organisasjonsnavn: af.organisasjonsnavn,
            organisasjonsnummer: af.organisasjonsnummer,
          }),
    }));

    return (
      <ComboboxWrapped
        label={tekst("omsorgspenger.arbeidsforhold.velgArbeidsforhold")}
        name="organisasjonsnummer"
        options={options}
        onOptionSelected={(valgt) => {
          const arbeidsforhold = data.arbeidsforhold.find(
            (af) => af.organisasjonsnummer === valgt?.value,
          );
          setValue(
            "meta.organisasjonsnavn",
            arbeidsforhold?.organisasjonsnavn ?? "",
          );
        }}
      />
    );
  }

  const enkelt = data.arbeidsforhold[0];
  return (
    <div className="flex gap-4">
      <div className="flex-1">
        <Label as="p">
          {tekst("omsorgspenger.arbeidsforhold.virksomhetsnavn")}
        </Label>
        <VStack gap="space-2">
          <BodyShort>{enkelt.organisasjonsnavn}</BodyShort>
          {enkelt.ansettelsesperiode.tom && (
            <Detail>
              {tekst(
                "omsorgspenger.arbeidsforhold.arbeidsforholdetBleAvsluttet",
                {
                  tilDato: dayjs(enkelt.ansettelsesperiode.tom).format(
                    "DD.MM.YYYY",
                  ),
                },
              )}
            </Detail>
          )}
        </VStack>
      </div>
      <div className="flex-1">
        <Label as="p">
          {tekst("omsorgspenger.arbeidsforhold.orgNrForUnderenhet")}
        </Label>
        <BodyShort>{enkelt.organisasjonsnummer}</BodyShort>
      </div>
    </div>
  );
};
