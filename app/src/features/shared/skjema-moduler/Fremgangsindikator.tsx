import { FormProgress } from "@navikt/ds-react";

import { tekst } from "~/sprak/tekster";

type FremgangsindikatorProps = {
  aktivtSteg: 1 | 2 | 3;
};
export const Fremgangsindikator = ({ aktivtSteg }: FremgangsindikatorProps) => {
  return (
    <FormProgress
      activeStep={aktivtSteg}
      className="col-span-2"
      interactiveSteps={false}
      totalSteps={3}
    >
      <FormProgress.Step>
        {tekst("inntektsmelding.steg.dineOpplysninger")}
      </FormProgress.Step>
      <FormProgress.Step>
        {tekst("inntektsmelding.steg.inntektOgRefusjon")}
      </FormProgress.Step>
      <FormProgress.Step>
        {tekst("inntektsmelding.steg.oppsummering")}
      </FormProgress.Step>
    </FormProgress>
  );
};
