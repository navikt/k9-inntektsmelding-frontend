import { Heading, Radio, RadioGroup } from "@navikt/ds-react";
import { getRouteApi } from "@tanstack/react-router";
import { FormProvider, useForm } from "react-hook-form";

import { AlleFeltMåFyllesUt } from "~/features/shared/components/AlleFeltMåFyllesUt";
import { useDocumentTitle } from "~/features/shared/hooks/useDocumentTitle";
import { tekst } from "~/sprak/tekster";
import { formatYtelsesnavn } from "~/utils.ts";

import { AnnenÅrsak } from "./AnnenÅrsak";
import { NyAnsattForm } from "./NyAnsattForm";
import { FormType } from "./types";
import { UnntattAaregRegistreringForm } from "./UnntattAaregRegistreringForm";

export const HentOpplysninger = () => {
  const route = getRouteApi("/opprett");
  const { ytelseType } = route.useSearch();
  useDocumentTitle(
    tekst("inngang.opprettInntektsmeldingFor", {
      ytelse: formatYtelsesnavn(ytelseType),
    }),
  );

  const formMethods = useForm<FormType>({
    defaultValues: {
      fødselsnummer: "",
      årsak: "",
      organisasjonsnummer: "",
    },
  });

  const { name, ...radioGroupProps } = formMethods.register("årsak", {
    required: tekst("inngang.duMaSvarePaDetteSporsmalet"),
  });

  return (
    <FormProvider {...formMethods}>
      <section className="mt-2">
        <div className="bg-ax-bg-default px-5 py-6 rounded-md flex flex-col gap-6">
          <Heading level="2" size="large">
            {tekst("inngang.opprettManuellInntektsmelding")}
          </Heading>
          <AlleFeltMåFyllesUt />
          <RadioGroup
            error={formMethods.formState.errors.årsak?.message}
            legend={tekst("inngang.arsakTilAtDuVilOppretteInntektsmelding")}
            name={name}
          >
            {ytelseType !== "OMSORGSPENGER" && (
              <Radio value="ny_ansatt" {...radioGroupProps}>
                {tekst("inngang.nyAnsattSomMottarYtelseFraNav")}
              </Radio>
            )}
            <Radio
              description={tekst(
                "inngang.ambassadepersonellFiskereOgInternasjonaleOrganisasjoner",
              )}
              value="unntatt_aaregister"
              {...radioGroupProps}
            >
              {tekst("inngang.unntattRegistreringIAaRegisteret")}
            </Radio>
            <Radio value="annen_årsak" {...radioGroupProps}>
              {tekst("inngang.annenArsak")}
            </Radio>
          </RadioGroup>
          {formMethods.watch("årsak") === "ny_ansatt" && (
            <NyAnsattForm ytelseType={ytelseType} />
          )}
          {formMethods.watch("årsak") === "unntatt_aaregister" && (
            <UnntattAaregRegistreringForm ytelseType={ytelseType} />
          )}
          {formMethods.watch("årsak") === "annen_årsak" && <AnnenÅrsak />}
        </div>
      </section>
    </FormProvider>
  );
};
