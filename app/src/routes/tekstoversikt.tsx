import { createFileRoute, notFound } from "@tanstack/react-router";

import { Tekstoversikt } from "~/features/tekstoversikt/Tekstoversikt";
import { kanViseTekstoversikt } from "~/features/tekstoversikt/tilgang";

export const Route = createFileRoute("/tekstoversikt")({
  beforeLoad: () => {
    if (!kanViseTekstoversikt(globalThis.location.hostname)) {
      throw notFound();
    }
  },
  component: Tekstoversikt,
});
