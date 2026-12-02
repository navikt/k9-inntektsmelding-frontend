import { captureException } from "@nais/apm";
import { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  Link,
  Outlet,
  ScrollRestoration,
} from "@tanstack/react-router";
import React from "react";

import { hentGrunnbeløpOptions } from "~/api/queries.ts";
import { GenerellFeilside } from "~/features/shared/error-boundary/GenerellFeilside";
import { VisHjelpeteksterStateProvider } from "~/features/shared/Hjelpetekst";
import { kanViseTekstoversikt } from "~/features/tekstoversikt/tilgang";
import { tekst } from "~/sprak/tekster";

const TanStackRouterDevtools = import.meta.env.PROD
  ? () => null // Render nothing in production
  : React.lazy(() =>
      // Lazy load in development
      import("@tanstack/router-devtools").then((response) => ({
        default: response.TanStackRouterDevtools,
      })),
    );

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  loader: ({ context }) => {
    // Bruker prefetch for å ikke vente på dette nettverkskallet, men gjøre det klar i cache så fort som mulig
    context.queryClient.prefetchQuery(hentGrunnbeløpOptions());
  },
  errorComponent: ({ error }) => {
    captureException(error);

    return <GenerellFeilside />;
  },

  component: () => {
    return (
      <>
        <React.Suspense fallback="">
          <TanStackRouterDevtools position="bottom-right" />
        </React.Suspense>
        <VisHjelpeteksterStateProvider>
          <Outlet />
        </VisHjelpeteksterStateProvider>
        {kanViseTekstoversikt(globalThis.location.hostname) && (
          <nav
            aria-label={tekst("tekstoversikt.tittel")}
            className="p-4 text-center"
          >
            <Link className="underline" to="/tekstoversikt">
              {tekst("tekstoversikt.lenke")}
            </Link>
          </nav>
        )}
        <ScrollRestoration />
      </>
    );
  },
});
