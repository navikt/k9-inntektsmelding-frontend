import { Provider } from "@navikt/ds-react";
import { nb, nn } from "@navikt/ds-react/locales";
import {
  onLanguageSelect,
  setAvailableLanguages,
} from "@navikt/nav-dekoratoren-moduler";
import { type ReactNode, useEffect } from "react";

import { erStøttetSpråk, settSpråk, STØTTEDE_SPRÅK, useSpråk } from "./sprak";

export const Språkrot = ({ children }: { children: ReactNode }) => {
  const språk = useSpråk();

  useEffect(() => {
    document.documentElement.lang = språk;
  }, [språk]);

  useEffect(() => {
    void setAvailableLanguages(
      STØTTEDE_SPRÅK.map((locale) => ({ locale, handleInApp: true })),
    );
    onLanguageSelect(({ locale }) => {
      if (erStøttetSpråk(locale)) {
        settSpråk(locale);
      }
    });
  }, []);

  return <Provider locale={språk === "nn" ? nn : nb}>{children}</Provider>;
};
