import { ComboboxWrapped } from "~/features/shared/react-hook-form-wrappers/ComboboxWrapped";
import { tekst } from "~/sprak/tekster";
import { SlåOppArbeidstakerResponseDto } from "~/types/api-schemas.ts";

export function VelgArbeidsgiver({
  data,
  onOptionSelected,
  description = tekst(
    "arbeidsforhold.denAnsatteHarFlereArbeidsforholdHosSamme",
  ),
}: {
  data?: SlåOppArbeidstakerResponseDto;
  onOptionSelected?: () => void;
  description?: string;
}) {
  if (!data || data.arbeidsforhold.length <= 1) {
    return null;
  }

  const options = data.arbeidsforhold
    .toSorted((a, b) =>
      a.organisasjonsnavn.localeCompare(b.organisasjonsnavn, "nb"),
    )
    .map((arbeidsforhold) => ({
      value: arbeidsforhold.organisasjonsnummer,
      label: `${arbeidsforhold.organisasjonsnavn} (${arbeidsforhold.organisasjonsnummer})`,
    }));

  return (
    <ComboboxWrapped
      data-testid="steg-0-combobox-arbeidsgiver"
      description={description}
      label={tekst("arbeidsforhold.arbeidsgiver")}
      name="organisasjonsnummer"
      onOptionSelected={onOptionSelected}
      options={options}
      rules={{
        required: tekst("arbeidsforhold.duMaVelgeArbeidsgiver"),
      }}
    />
  );
}
