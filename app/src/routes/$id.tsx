import { BodyShort, Loader } from "@navikt/ds-react";
import { createFileRoute } from "@tanstack/react-router";

import { hentOpplysningerData } from "~/api/queries";
import { hentEksisterendeInntektsmeldinger } from "~/features/inntektsmelding/api/queries";
import { OppgaveErUtgåttFeilside } from "~/features/shared/error-boundary/OppgaveErUtgåttFeilside";
import { InntektsmeldingRoot } from "~/features/shared/rot-layout/InntektsmeldingRootLayout";
import { RotLayout } from "~/features/shared/rot-layout/RotLayout";
import { tekst } from "~/sprak/tekster";

enum FEILKODER {
  OPPGAVE_ER_UTGÅTT = "OPPGAVE_ER_UTGÅTT",
}

export const Route = createFileRoute("/$id")({
  component: InntektsmeldingRoot,
  pendingMs: 0,
  errorComponent: ({ error }) => {
    if (
      error instanceof Error &&
      error.message === FEILKODER.OPPGAVE_ER_UTGÅTT
    ) {
      return <OppgaveErUtgåttFeilside />;
    }

    throw error;
  },
  pendingComponent: () => (
    <RotLayout
      medHvitBoks={true}
      tittel={tekst("inntektsmelding.lasting.inntektsmelding")}
      undertittel={null}
    >
      <div className="my-6 flex flex-col items-center gap-4">
        <Loader className="mx-auto" size="2xlarge" />
        <BodyShort className="text-center">
          {tekst("inntektsmelding.lasting.henterOpplysninger")}
        </BodyShort>
      </div>
    </RotLayout>
  ),
  loader: async ({ params }) => {
    const opplysninger = await hentOpplysningerData(params.id);

    if (
      opplysninger.forespørselType === "ARBEIDSGIVERINITIERT_NYANSATT" ||
      opplysninger.forespørselType === "ARBEIDSGIVERINITIERT_UREGISTRERT"
    ) {
      return { opplysninger, eksisterendeInntektsmeldinger: [] };
    }

    const eksisterendeInntektsmeldinger =
      await hentEksisterendeInntektsmeldinger(params.id);

    if (
      opplysninger.forespørselStatus === "UTGÅTT" &&
      eksisterendeInntektsmeldinger.length === 0
    ) {
      throw new Error(FEILKODER.OPPGAVE_ER_UTGÅTT);
    }

    return { opplysninger, eksisterendeInntektsmeldinger };
  },
});
