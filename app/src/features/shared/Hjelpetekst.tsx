import { AlertProps, Page, ReadMoreProps } from "@navikt/ds-react";
import { Alert, ReadMore, Switch } from "@navikt/ds-react";
import type { ReactNode } from "react";
import { Dispatch, SetStateAction, useState } from "react";
import { createContext, useContext } from "react";
import { z } from "zod";

import { useLocalStorageState } from "~/features/shared/hooks/usePersistedState";
import { tekst } from "~/sprak/tekster";

export const VIS_HJELPETEKSTER_KEY = "vis-hjelpetekster";

type VisHjelpetekser = {
  vis: boolean;
};
type HjelpeteksterContextType = {
  visHjelpetekster: VisHjelpetekser;
  setVisHjelpetekster: Dispatch<SetStateAction<VisHjelpetekser>>;
};
const VisHjelpeteksterStateContext =
  createContext<HjelpeteksterContextType | null>(null);

export const VisHjelpeteksterStateProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [visHjelpetekster, setVisHjelpetekster] =
    useLocalStorageState<VisHjelpetekser>(
      VIS_HJELPETEKSTER_KEY,
      { vis: true },
      z.object({
        vis: z.boolean(),
      }),
    );
  return (
    <VisHjelpeteksterStateContext.Provider
      value={{
        visHjelpetekster,
        setVisHjelpetekster,
      }}
    >
      {children}
    </VisHjelpeteksterStateContext.Provider>
  );
};

export const useHjelpetekst = () => {
  const context = useContext(VisHjelpeteksterStateContext);
  if (!context) {
    throw new Error(
      "useHjelpetekst må brukes inne i en VisHjelpeteksterStateProvider",
    );
  }

  return context;
};

export function HjelpetekstToggle() {
  const { visHjelpetekster, setVisHjelpetekster } = useHjelpetekst();

  return (
    <Page.Block className="mt-2 mx-5 ax-lg:mx-0 w-auto" width="md">
      <Switch
        checked={visHjelpetekster.vis}
        onChange={(e) => {
          const bleSjekket = e.target.checked;
          setVisHjelpetekster({ vis: bleSjekket });
        }}
      >
        {tekst("hjelpetekster.visHjelpetekster")}
      </Switch>
    </Page.Block>
  );
}

export function HjelpetekstReadMore({
  header,
  children,
  size,
}: Pick<ReadMoreProps, "children" | "size"> & { header: string }) {
  const { vis } = useHjelpetekst().visHjelpetekster;
  const [åpen, setÅpen] = useState(false);
  if (!vis) {
    return null;
  }

  return (
    <ReadMore
      header={header}
      onOpenChange={(open) => {
        setÅpen(open);
      }}
      open={åpen}
      size={size}
    >
      {children}
    </ReadMore>
  );
}

export function HjelpetekstAlert({
  children,
  role,
}: Pick<AlertProps, "children" | "role">) {
  const { vis } = useHjelpetekst().visHjelpetekster;

  if (!vis) {
    return null;
  }

  return (
    <Alert role={role} variant="info">
      {children}
    </Alert>
  );
}
