const maskerLenker = (tekst: string) =>
  tekst
    .replaceAll(
      /(\/refusjon-omsorgspenger\/)[^/?#\s"'<>[\]\\]+/g,
      "$1[redacted]",
    )
    .replaceAll(
      /([?&](?:orgnr|organisasjonsnummer)=)[^&#\s"'<>[\]\\]+/gi,
      "$1[redacted]",
    );

export const maskerOrganisasjonsnummerITelemetri = <T extends object>(
  telemetri: T,
): T => {
  const kopi = structuredClone(telemetri);
  const besøkt = new WeakSet<object>();

  const masker = (objekt: object) => {
    if (besøkt.has(objekt)) return;
    besøkt.add(objekt);

    for (const [nøkkel, verdi] of Object.entries(objekt)) {
      if (typeof verdi === "string") {
        const maskert = maskerLenker(verdi);
        if (maskert !== verdi) Reflect.set(objekt, nøkkel, maskert);
      } else if (verdi !== null && typeof verdi === "object") {
        masker(verdi);
      }
    }
  };

  masker(kopi);
  return kopi;
};
