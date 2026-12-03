import {
  BodyShort,
  Box,
  Button,
  Heading,
  HGrid,
  Link,
  List,
  Page,
  VStack,
} from "@navikt/ds-react";
import { PageBlock } from "@navikt/ds-react/Page";

import { useDocumentTitle } from "~/features/shared/hooks/useDocumentTitle";
import { rikTekst, tekst } from "~/sprak/tekster";

export const GenerellFeilside = () => {
  useDocumentTitle(tekst("feilside.beklagerNoeGikkGalt"));

  return (
    <Page>
      <PageBlock as="main" id="maincontent" gutters width="xl">
        <Box paddingBlock="space-80 space-32">
          <HGrid columns="minmax(auto,600px)" data-aksel-template="500-v2">
            <VStack gap="space-64">
              <VStack align="start" gap="space-48">
                <div>
                  <Heading level="1" size="large" spacing>
                    {tekst("feilside.generellFeilmelding")}
                  </Heading>
                  <BodyShort spacing>
                    {tekst("feilside.enTekniskFeilPaVareServereGjor")}
                  </BodyShort>
                  <BodyShort>{tekst("feilside.duKanProveA")}</BodyShort>
                  <Box marginBlock="space-16" asChild>
                    <List data-aksel-migrated-v8>
                      <List.Item>
                        {rikTekst("feilside.venteNoenMinutterOgLasteSidenPa", {
                          lenke: (barn) => (
                            <Link href="#" onClick={() => location.reload()}>
                              {barn}
                            </Link>
                          ),
                        })}
                      </List.Item>
                      <List.Item>
                        {globalThis.history.length > 1 && (
                          <Link href="#" onClick={() => history.back()}>
                            {tekst("feilside.gaTilbakeTilForrigeSide")}
                          </Link>
                        )}
                      </List.Item>
                    </List>
                  </Box>
                  <BodyShort>
                    {rikTekst(
                      "feilside.hvisProblemetVedvarerKanDuKontakteOss",
                      {
                        lenke: (barn) => (
                          <Link
                            href="https://nav.no/kontaktoss"
                            target="_blank"
                          >
                            {barn}
                          </Link>
                        ),
                      },
                    )}
                  </BodyShort>
                </div>

                <Button as="a" href="/min-side-arbeidsgiver">
                  {tekst("feilside.gaTilMinSideArbeidsgiver")}
                </Button>
              </VStack>

              <div lang="en">
                <Heading level="2" size="large" spacing>
                  {tekst("feilside.engelsk.tittel")}
                </Heading>
                <BodyShort spacing>
                  {tekst("feilside.engelsk.forklaring")}
                </BodyShort>
                <BodyShort>
                  {rikTekst("feilside.engelsk.kontakt", {
                    lenke: (barn) => (
                      <Link
                        href="https://www.nav.no/kontaktoss/en"
                        target="_blank"
                      >
                        {barn}
                      </Link>
                    ),
                  })}
                </BodyShort>
              </div>
            </VStack>
          </HGrid>
        </Box>
      </PageBlock>
    </Page>
  );
};
