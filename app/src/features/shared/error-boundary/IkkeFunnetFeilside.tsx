import {
  BodyShort,
  Box,
  Button,
  Heading,
  Page,
  VStack,
} from "@navikt/ds-react";

import { useDocumentTitle } from "~/features/shared/hooks/useDocumentTitle";
import { useErIRotLayout } from "~/features/shared/rot-layout/RotLayout";
import { tekst } from "~/sprak/tekster";

export const IkkeFunnetFeilside = () => {
  useDocumentTitle(tekst("ikkeFunnet.beklagerViFantIkkeSiden"));
  const erIRotLayout = useErIRotLayout();

  const innhold = (
    <Box data-aksel-template="404-v2" paddingBlock="space-80 space-64">
      <VStack align="start" gap="space-48">
        <div>
          <Heading level={erIRotLayout ? "2" : "1"} size="large" spacing>
            {tekst("ikkeFunnet.beklagerViFantIkkeSiden")}
          </Heading>
          <BodyShort>
            {tekst("ikkeFunnet.denneSidenKanVaereSlettetEllerFlyttet")}
          </BodyShort>
        </div>
        <Button as="a" href="https://arbeidsgiver.nav.no/min-side-arbeidsgiver">
          {tekst("ikkeFunnet.gaTilMinSideArbeidsgiver")}
        </Button>
      </VStack>
    </Box>
  );

  if (erIRotLayout) {
    return innhold;
  }

  return (
    <Page>
      <Page.Block as="main" id="maincontent" gutters width="xl">
        {innhold}
      </Page.Block>
    </Page>
  );
};
