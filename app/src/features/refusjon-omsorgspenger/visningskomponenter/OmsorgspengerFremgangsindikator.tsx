import { FormProgress } from "@navikt/ds-react";

import { tekst } from "~/sprak/tekster";

type FremgangsindikatorProps = {
  aktivtSteg: 1 | 2 | 3 | 4 | 5;
};
export const OmsorgspengerFremgangsindikator = ({
  aktivtSteg,
}: FremgangsindikatorProps) => {
  return (
    <FormProgress
      activeStep={aktivtSteg}
      className="col-span-2"
      interactiveSteps={false}
      totalSteps={5}
    >
      <FormProgress.Step>
        {tekst("omsorgspenger.steg.omRefusjon")}
      </FormProgress.Step>
      <FormProgress.Step>
        {tekst("omsorgspenger.steg.denAnsatteOgArbeidsgiver")}
      </FormProgress.Step>
      <FormProgress.Step>
        {tekst("omsorgspenger.steg.omsorgsdager")}
      </FormProgress.Step>
      <FormProgress.Step>
        {tekst("omsorgspenger.steg.beregnetManedslonn")}
      </FormProgress.Step>
      <FormProgress.Step>
        {tekst("omsorgspenger.steg.oppsummering")}
      </FormProgress.Step>
    </FormProgress>
  );
};
