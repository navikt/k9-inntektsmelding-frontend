import {
  BodyShort,
  Box,
  Button,
  Heading,
  HGrid,
  Page,
  VStack,
} from "@navikt/ds-react";
import { PageBlock } from "@navikt/ds-react/Page";

import { useDocumentTitle } from "~/features/shared/hooks/useDocumentTitle";
import { tekst } from "~/sprak/tekster";

export const OppgaveErUtgåttFeilside = () => {
  useDocumentTitle(tekst("utgåttOppgave.oppgavenErUtgatt"));

  return (
    <Page>
      <PageBlock as="main" id="maincontent" gutters width="xl">
        <Box paddingBlock="space-80 space-32">
          <HGrid columns="minmax(auto,600px)" data-aksel-template="500-v2">
            <VStack gap="space-64">
              <VStack align="start" gap="space-48">
                <div>
                  <Heading level="1" size="large" spacing>
                    {tekst("utgåttOppgave.oppgavenErUtgatt")}
                  </Heading>
                  <BodyShort spacing>
                    {tekst("utgåttOppgave.detErIkkeLengerNodvendigASende")}
                  </BodyShort>
                </div>

                <Button as="a" href="/min-side-arbeidsgiver">
                  {tekst("utgåttOppgave.gaTilMinSideArbeidsgiver")}
                </Button>
              </VStack>
            </VStack>
          </HGrid>
        </Box>
      </PageBlock>
    </Page>
  );
};
