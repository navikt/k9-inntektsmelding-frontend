import { ArrowLeftIcon, ArrowRightIcon } from "@navikt/aksel-icons";
import { Button, Heading } from "@navikt/ds-react";
import { Link, useLocation } from "@tanstack/react-router";
import { FormProvider, useForm } from "react-hook-form";

import { InntektsmeldingSkjemaStateAGIUnntattAaregister } from "~/features/arbeidsgiverinitiert/unntattAAregister/frontendSchemas.tsx";
import { InntektsmeldingSkjemaState } from "~/features/inntektsmelding/frontendSchemas.tsx";
import { AlleFeltMåFyllesUt } from "~/features/shared/components/AlleFeltMåFyllesUt";
import { useOpplysninger } from "~/features/shared/hooks/useOpplysninger";
import { Fremgangsindikator } from "~/features/shared/skjema-moduler/Fremgangsindikator.tsx";
import { tekst } from "~/sprak/tekster";
import {
  EndringAvInntektÅrsaker,
  Naturalytelsetype,
} from "~/types/api-schemas";
import { formatYtelsesnavn } from "~/utils";

import { useDocumentTitle } from "../../../hooks/useDocumentTitle.tsx";
import { Inntekt } from "../../Inntekt.tsx";
import { Naturalytelser } from "../../Naturalytelser.tsx";
import OmFraværetOmsorgspenger from "../../OmFraværetOmsorgspenger.tsx";
import { UtbetalingOgRefusjon } from "../../UtbetalingOgRefusjon.tsx";
import { Ytelsesperiode } from "../../Ytelsesperiode.tsx";
import { defaultValues } from "./formDefaultValues.ts";

type JaNei = "ja" | "nei";

export type InntektOgRefusjonForm = {
  meta: {
    skalKorrigereInntekt: boolean;
  };
  skalRefunderes: "JA_LIK_REFUSJON" | "JA_VARIERENDE_REFUSJON" | "NEI";
  misterNaturalytelser: JaNei;
  bortfaltNaturalytelsePerioder: NaturalytelserSomMistesForm[];
  endringAvInntektÅrsaker: EndringsÅrsakerForm[];
  fraværHeleDager: { fom: string; tom: string }[];
  fraværDelerAvDagen: { dato: string; timer: string }[];
} & Pick<
  InntektsmeldingSkjemaState,
  "refusjon" | "inntekt" | "korrigertInntekt"
>;

type EndringsÅrsakerForm = {
  årsak: EndringAvInntektÅrsaker | "";
  fom?: string;
  tom?: string;
  bleKjentFom?: string;
  ignorerTom: boolean;
};
type NaturalytelserSomMistesForm = {
  navn: Naturalytelsetype | "";
  beløp: number | string;
  fom?: string;
  tom?: string;
  inkluderTom?: JaNei;
};

export function InntektOgRefusjon({
  inntektsmeldingSkjemaState,
  onSubmit,
}: {
  inntektsmeldingSkjemaState:
    InntektsmeldingSkjemaState | InntektsmeldingSkjemaStateAGIUnntattAaregister;
  onSubmit: (skjemadata: InntektOgRefusjonForm) => void;
}) {
  const opplysninger = useOpplysninger();
  useDocumentTitle(
    tekst("inntektOgRefusjon.inntektOgRefusjonInntektsmeldingFor", {
      ytelse: formatYtelsesnavn(opplysninger.ytelse),
    }),
  );

  const formMethods = useForm<InntektOgRefusjonForm>({
    defaultValues: defaultValues(inntektsmeldingSkjemaState, opplysninger),
  });

  const location = useLocation();
  const erAGIUnntattAaregister = location.pathname.startsWith(
    "/agi-unntatt-aaregister",
  );

  const validerOgSubmit = (data: InntektOgRefusjonForm) => {
    if (
      erAGIUnntattAaregister &&
      opplysninger.ytelse === "OMSORGSPENGER" &&
      data.fraværHeleDager.length === 0 &&
      data.fraværDelerAvDagen.length === 0
    ) {
      formMethods.setError("fraværHeleDager", {
        type: "required",
        message: tekst("inntektOgRefusjon.duMaLeggeTilMinstEnFravaersperiode"),
      });
      return;
    }
    onSubmit(data);
  };

  return (
    <FormProvider {...formMethods}>
      <section className="mt-2">
        <form
          className="bg-ax-bg-default px-5 py-6 rounded-md flex gap-6 flex-col"
          onSubmit={formMethods.handleSubmit(validerOgSubmit)}
        >
          <Heading level="2" size="large">
            {tekst("inntektOgRefusjon.inntektOgRefusjon")}
          </Heading>
          <Fremgangsindikator aktivtSteg={2} />
          <AlleFeltMåFyllesUt />
          {opplysninger.ytelse !== "OMSORGSPENGER" && <Ytelsesperiode />}
          {opplysninger.ytelse === "OMSORGSPENGER" && (
            <OmFraværetOmsorgspenger />
          )}
          <hr />
          <Inntekt opplysninger={opplysninger} />
          {opplysninger.ytelse !== "OMSORGSPENGER" && (
            <>
              <UtbetalingOgRefusjon />
              <Naturalytelser opplysninger={opplysninger} />
            </>
          )}
          <div className="flex gap-4 justify-center">
            <Button
              as={Link}
              icon={<ArrowLeftIcon aria-hidden />}
              to="../dine-opplysninger"
              variant="secondary"
            >
              {tekst("inntektOgRefusjon.forrigeSteg")}
            </Button>
            <Button
              icon={<ArrowRightIcon aria-hidden />}
              iconPosition="right"
              type="submit"
              variant="primary"
            >
              {tekst("inntektOgRefusjon.nesteSteg")}
            </Button>
          </div>
        </form>
      </section>
    </FormProvider>
  );
}
