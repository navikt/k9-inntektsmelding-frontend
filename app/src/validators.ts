import { tekst } from "~/sprak/tekster";

import { formatStrengTilTall } from "./utils";

export const ugyldigDatoFeilmelding = () =>
  tekst("validering.datoenErIkkeGyldigSkrivDenSom");

export const validateInntekt = (
  v: string | number,
  min?: number,
  max?: number,
) => {
  const asNumber = formatStrengTilTall(v);
  if (Number.isNaN(asNumber)) {
    return tekst("validering.maVaereEtTall");
  }

  // Backend aksepterer tall med maks 20 siffer. Velger MAX_SAFE_INTEGER som grense for å være under 20 siffer
  if (asNumber > Number.MAX_SAFE_INTEGER) {
    return tekst("validering.belopetErForStort");
  }

  if (asNumber < (min ?? -Infinity)) {
    return tekst("validering.beløp.minimum", { min: min });
  }

  if (asNumber > (max ?? Infinity)) {
    return tekst("validering.beløp.maksimum", { max: max });
  }

  return true;
};

export const validateTimer = (v: string | number) => {
  if (!v) {
    return tekst("validering.duMaOppgiAntallTimer");
  }
  if (Number.isNaN(Number(v))) {
    return tekst("validering.antallTimerMaVaereEtTall");
  }
  if (Number(v) < 0) {
    return tekst("validering.antallTimerMaVaere0EllerHoyere");
  }
  if (Number(v) > 24) {
    return tekst("validering.antallTimerKanIkkeVaereMerEnn");
  }

  return true;
};
