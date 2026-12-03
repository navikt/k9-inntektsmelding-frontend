import { useNavigate } from "@tanstack/react-router";

import { useDocumentTitle } from "~/features/shared/hooks/useDocumentTitle";
import { useOpplysninger } from "~/features/shared/hooks/useOpplysninger";
import { useStartPåNyttSteg } from "~/features/shared/hooks/useStartPåNyttSteg";
import { InntektOgRefusjon } from "~/features/shared/skjema-moduler/steg/InntektOgRefusjon/InntektOgRefusjon.tsx";
import { tekst } from "~/sprak/tekster";
import {
  EndringAvInntektÅrsaker,
  Naturalytelsetype,
} from "~/types/api-schemas";
import { formatYtelsesnavn } from "~/utils";

import { InntektsmeldingSkjemaStateAGIUnntattAaregister } from "../frontendSchemas.tsx";
import { useInntektsmeldingSkjemaAGIUnntattAaRegister } from "../SkjemaStateContext.tsx";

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
  InntektsmeldingSkjemaStateAGIUnntattAaregister,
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

export const Steg2InntektOgRefusjon = () => {
  useStartPåNyttSteg();
  const { inntektsmeldingSkjemaState, setInntektsmeldingSkjemaState } =
    useInntektsmeldingSkjemaAGIUnntattAaRegister();

  const opplysninger = useOpplysninger();
  useDocumentTitle(
    tekst("unntattAaRegister.inntekt.inntektOgRefusjonInntektsmeldingFor", {
      ytelse: formatYtelsesnavn(opplysninger.ytelse),
    }),
  );
  const navigate = useNavigate();

  const onSubmit = (skjemadata: InntektOgRefusjonForm) => {
    const { refusjon, skalRefunderes, inntekt, korrigertInntekt } = skjemadata;

    const misterNaturalytelser = skjemadata.misterNaturalytelser === "ja";
    const bortfaltNaturalytelsePerioder = misterNaturalytelser
      ? skjemadata.bortfaltNaturalytelsePerioder.map((naturalYtelse) => ({
          ...naturalYtelse,
          inkluderTom: naturalYtelse.inkluderTom === "ja",
        }))
      : [];
    const endringAvInntektÅrsaker = korrigertInntekt
      ? skjemadata.endringAvInntektÅrsaker
      : [];

    setInntektsmeldingSkjemaState((prev) => ({
      ...prev,
      inntekt,
      korrigertInntekt,
      endringAvInntektÅrsaker,
      refusjon,
      skalRefunderes,
      misterNaturalytelser,
      bortfaltNaturalytelsePerioder,
      fraværHeleDager: skjemadata.fraværHeleDager,
      fraværDelerAvDagen: skjemadata.fraværDelerAvDagen,
    }));
    navigate({
      from: "/agi-unntatt-aaregister/$id/inntekt-og-refusjon",
      to: "/agi-unntatt-aaregister/$id/oppsummering",
    });
  };

  return (
    <InntektOgRefusjon
      inntektsmeldingSkjemaState={inntektsmeldingSkjemaState}
      onSubmit={onSubmit}
    />
  );
};
