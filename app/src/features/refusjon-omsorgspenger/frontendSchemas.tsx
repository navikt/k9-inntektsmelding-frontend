import { idnr } from "@navikt/fnrvalidator";
import { isBefore } from "date-fns";
import { z } from "zod";

import { PÅKREVDE_ENDRINGSÅRSAK_FELTER } from "~/features/shared/skjema-moduler/Inntekt";
import {
  FraværDelerAvDagSchema,
  FraværHeleDagSchema,
} from "~/features/shared/skjema-moduler/omsorgspengerFraværSchema";
import { tekst } from "~/sprak/tekster";
import { EndringAvInntektÅrsakerSchema } from "~/types/api-schemas";
import { beløpSchema, formatDatoKort } from "~/utils";
import { perioderOverlapper } from "~/utils/date-utils";
import { validateInntekt, validateTimer } from "~/validators";

import { datoErInnenforGyldigDatoIntervall } from "./utils";

// Create a single unified form schema
const baseSchema = z.object({
  meta: z.object({
    step: z.number().min(1).max(5),
    skalKorrigereInntekt: z.boolean(),
    harSendtSøknad: z.boolean(),
  }),
  // Steg 1 fields
  harUtbetaltLønn: z.string().catch(""),
  årForRefusjon: z.string().catch(""),

  // Steg 2 fields
  kontaktperson: z.object({
    navn: z.string(),
    telefonnummer: z.string(),
  }),
  ansattesFødselsnummer: z.string().optional(),
  ansattesFornavn: z.string().optional(),
  ansattesEtternavn: z.string().optional(),
  ansattesAktørId: z.string().optional(),
  organisasjonsnummer: z.string().optional(),
  erUnntattAaregisteret: z.boolean().optional(),
  førsteFraværsdatoForÅret: z.string().optional(),

  // Steg 3 fields
  harDekket10FørsteOmsorgsdager: z.string().catch(""),
  fraværHeleDager: z.array(FraværHeleDagSchema),
  fraværDelerAvDagen: z.array(
    FraværDelerAvDagSchema.extend({
      dato: z.string().catch(""),
      timer: z.string().catch(""),
    }),
  ),
  dagerSomSkalTrekkes: z.array(FraværHeleDagSchema),

  manglerFraværEllerTrekk: z.string().optional(),

  // Steg 4 fields
  inntekt: beløpSchema.optional(),
  korrigertInntekt: beløpSchema.optional(),
  endringAvInntektÅrsaker: z
    .array(
      z.object({
        årsak: EndringAvInntektÅrsakerSchema.or(z.literal("")),
        fom: z.string().optional(),
        tom: z.string().optional(),
        bleKjentFom: z.string().optional(),
        ignorerTom: z.boolean().optional(),
      }),
    )
    .optional(),
});

export const RefusjonOmsorgspengerSchema = baseSchema.extend({
  meta: z.object({
    step: z.number().min(1).max(5),
    skalKorrigereInntekt: z.boolean(),
    startdato: z.string().optional(),
    innsendtSøknadId: z.number().optional(),
    opprettetTidspunkt: z.string().optional(),
    organisasjonsnavn: z.string().optional(),
  }),
});

export const RefusjonOmsorgspengerSchemaMedValidering =
  RefusjonOmsorgspengerSchema.superRefine((data, ctx) => {
    // Validations for Step 1
    if (data.meta.step === 1 || data.meta.step === 5) {
      if (!data.harUtbetaltLønn) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: tekst("omsorgspenger.validering.duMaSvarePaOmDereHar"),
          path: ["harUtbetaltLønn"],
        });
      }
      if (!data.årForRefusjon) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: tekst("omsorgspenger.validering.duMaSvarePaHvilketArDu"),
          path: ["årForRefusjon"],
        });
      }
    }

    // Validations for Step 2
    if (data.meta.step === 2 || data.meta.step === 5) {
      if (!data.kontaktperson?.navn) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: tekst(
            "omsorgspenger.validering.duMaOppgiNavnPaKontaktperson",
          ),
          path: ["kontaktperson", "navn"],
        });
      }
      if (!data.kontaktperson?.telefonnummer) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: tekst(
            "omsorgspenger.validering.duMaOppgiEtTelefonnummerForKontaktpersonen",
          ),
          path: ["kontaktperson", "telefonnummer"],
        });
      }
      if (!/^(\d{8}|\+\d+)$/.test(data.kontaktperson.telefonnummer)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: tekst(
            "omsorgspenger.validering.telefonnummerMaVaere8SifferEller10",
          ),
          path: ["kontaktperson", "telefonnummer"],
        });
      }
      if (!data.ansattesFødselsnummer) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: tekst(
            "omsorgspenger.validering.duMaOppgiFodselsnummerEllerDNummer",
          ),
          path: ["ansattesFødselsnummer"],
        });
      }
      if (data.ansattesFødselsnummer) {
        const validationResult = idnr(data.ansattesFødselsnummer);
        const ugyldig = validationResult.status !== "valid";

        if (ugyldig) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: tekst(
              "omsorgspenger.validering.fodselsnummerEllerDNummerErIkkeGyldig",
            ),
            path: ["ansattesFødselsnummer"],
          });
        }
      }
      if (!data.organisasjonsnummer) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: tekst(
            "omsorgspenger.validering.duMaOppgiEtOrganisasjonsnummer",
          ),
          path: ["organisasjonsnummer"],
        });
      }
    }

    // Validations for Step 3
    if (data.meta.step === 3 || data.meta.step === 5) {
      if (!data.harDekket10FørsteOmsorgsdager) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: tekst("omsorgspenger.validering.dekketTiDagerPåkrevd"),
          path: ["harDekket10FørsteOmsorgsdager"],
        });
      }

      const hasHeleDager = data.fraværHeleDager.length > 0;
      const hasDelerAvDagen = data.fraværDelerAvDagen.length > 0;
      const hasDagerSomSkalTrekkes = data.dagerSomSkalTrekkes.length > 0;

      if (!hasHeleDager && !hasDelerAvDagen && !hasDagerSomSkalTrekkes) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: tekst(
            "omsorgspenger.validering.duMaOppgiFravaerEntenSomHele",
          ),
          path: ["manglerFraværEllerTrekk"],
        });
      }

      // Validate each item in fraværHeleDager array
      for (const [index, periode] of data.fraværHeleDager.entries()) {
        if (!periode.fom) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: tekst("omsorgspenger.validering.duMaOppgiEnFraOgMed"),
            path: ["fraværHeleDager", index, "fom"],
          });
        }
        if (!periode.tom) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: tekst("omsorgspenger.validering.duMaOppgiEnTilOgMed"),
            path: ["fraværHeleDager", index, "tom"],
          });
        }
        if (
          periode.fom &&
          !datoErInnenforGyldigDatoIntervall(
            periode.fom,
            Number(data.årForRefusjon),
          )
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message:
              Number(data.årForRefusjon) === new Date().getFullYear()
                ? tekst(
                    "omsorgspenger.validering.fraværInnenforInneværendeÅr",
                    {
                      årForRefusjon: data.årForRefusjon,
                      dato: formatDatoKort(new Date()),
                    },
                  )
                : tekst("omsorgspenger.validering.fraværInnenforValgtÅr", {
                    årForRefusjon: data.årForRefusjon,
                  }),
            path: ["fraværHeleDager", index, "fom"],
          });
        }
        if (
          periode.tom &&
          !datoErInnenforGyldigDatoIntervall(
            periode.tom,
            Number(data.årForRefusjon),
          )
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message:
              Number(data.årForRefusjon) === new Date().getFullYear()
                ? tekst(
                    "omsorgspenger.validering.fraværInnenforInneværendeÅr",
                    {
                      årForRefusjon: data.årForRefusjon,
                      dato: formatDatoKort(new Date()),
                    },
                  )
                : tekst("omsorgspenger.validering.fraværInnenforValgtÅr", {
                    årForRefusjon: data.årForRefusjon,
                  }),
            path: ["fraværHeleDager", index, "tom"],
          });
        }
        // Check for overlapping periods within fraværHeleDager
        if (periode.fom && periode.tom) {
          const otherPerioder = data.fraværHeleDager.filter(
            (_, otherIndex) => otherIndex !== index,
          );
          const overlap = perioderOverlapper([periode], otherPerioder);
          if (overlap) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: tekst(
                "omsorgspenger.validering.periodenOverlapperMedEnAnnenPeriodeI",
              ),
              path: ["fraværHeleDager", index, "fom"],
            });
          }
        }
        if (
          data.harDekket10FørsteOmsorgsdager === "ja" &&
          perioderOverlapper(
            [periode],
            [
              {
                fom: `${data.årForRefusjon}-01-01`,
                tom: `${data.årForRefusjon}-01-10`,
              },
            ],
          )
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: tekst(
              "omsorgspenger.validering.duOppgirAHaDekket10Omsorgsdager",
            ),
            path: ["fraværHeleDager", index, "fom"],
          });
        }
      }

      // Validate each item in fraværDelerAvDagen array
      for (const [index, dag] of data.fraværDelerAvDagen.entries()) {
        if (!dag.dato) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: tekst("omsorgspenger.validering.duMaOppgiEnDato"),
            path: ["fraværDelerAvDagen", index, "dato"],
          });
        }
        if (dag.dato) {
          // Check for duplicate dates within fraværDelerAvDagen
          const duplicateDates = data.fraværDelerAvDagen.filter(
            (otherDag, otherIndex) =>
              otherIndex !== index && otherDag.dato === dag.dato,
          );
          if (duplicateDates.length > 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: tekst(
                "omsorgspenger.validering.datoenErAlleredeOppgittIDelviseDager",
              ),
              path: ["fraværDelerAvDagen", index, "dato"],
            });
          }
          // Fravær deler av dag må ikke overlappe med fravær hele dager
          const overlap = perioderOverlapper(
            [{ fom: dag.dato, tom: dag.dato }],
            data.fraværHeleDager,
          );
          if (overlap) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: tekst(
                "omsorgspenger.validering.fravaerDelerAvDagMaIkkeOverlappe",
              ),
              path: ["fraværDelerAvDagen", index, "dato"],
            });
          }
          if (
            data.harDekket10FørsteOmsorgsdager === "ja" &&
            perioderOverlapper(
              [{ fom: dag.dato, tom: dag.dato }],
              [
                {
                  fom: `${data.årForRefusjon}-01-01`,
                  tom: `${data.årForRefusjon}-01-10`,
                },
              ],
            )
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: tekst(
                "omsorgspenger.validering.duOppgirAHaDekket10Omsorgsdager",
              ),
              path: ["fraværDelerAvDagen", index, "dato"],
            });
          }
        }
        if (dag.timer) {
          const feilmelding = validateTimer(dag.timer);
          if (typeof feilmelding === "string") {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: feilmelding,
              path: ["fraværDelerAvDagen", index, "timer"],
            });
          }
          // kun to desimaler
          if (dag.timer.split(".")?.[1]?.length > 2) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: tekst("omsorgspenger.validering.timerDesimaler"),
              path: ["fraværDelerAvDagen", index, "timer"],
            });
          }
        } else {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: tekst("omsorgspenger.validering.duMaOppgiAntallTimer"),
            path: ["fraværDelerAvDagen", index, "timer"],
          });
        }
        if (
          !datoErInnenforGyldigDatoIntervall(
            dag.dato,
            Number(data.årForRefusjon),
          )
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message:
              Number(data.årForRefusjon) === new Date().getFullYear()
                ? tekst(
                    "omsorgspenger.validering.fraværInnenforInneværendeÅr",
                    {
                      årForRefusjon: data.årForRefusjon,
                      dato: formatDatoKort(new Date()),
                    },
                  )
                : tekst("omsorgspenger.validering.fraværInnenforValgtÅr", {
                    årForRefusjon: data.årForRefusjon,
                  }),
            path: ["fraværDelerAvDagen", index, "dato"],
          });
        }
      }
      // Validate each item in dagerSomSkalTrekkes array
      for (const [index, dag] of data.dagerSomSkalTrekkes.entries()) {
        if (!dag.fom) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: tekst("omsorgspenger.validering.duMaOppgiEnFraOgMed"),
            path: ["dagerSomSkalTrekkes", index, "fom"],
          });
        }
        if (!dag.tom) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: tekst("omsorgspenger.validering.duMaOppgiEnTilOgMed"),
            path: ["dagerSomSkalTrekkes", index, "tom"],
          });
        }
        if (
          dag.fom &&
          dag.tom &&
          isBefore(new Date(dag.tom), new Date(dag.fom))
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: tekst("omsorgspenger.validering.fraOgMedDatoMaVaereFor"),
            path: ["dagerSomSkalTrekkes", index, "fom"],
          });
        }
        // Check for overlapping periods within dagerSomSkalTrekkes
        if (dag.fom && dag.tom) {
          const otherPerioder = data.dagerSomSkalTrekkes.filter(
            (_, otherIndex) => otherIndex !== index,
          );
          const overlap = perioderOverlapper([dag], otherPerioder);
          if (overlap) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: tekst(
                "omsorgspenger.validering.overlappendeFratrekksperioder",
              ),
              path: ["dagerSomSkalTrekkes", index, "fom"],
            });
          }
        }
        // kan ikke overlappe med fravær hele dager
        const overlap = perioderOverlapper(data.fraværHeleDager, [
          { fom: dag.fom, tom: dag.tom },
        ]);

        if (overlap) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: tekst(
              "omsorgspenger.validering.dageneKanIkkeOverlappeMedFravaerHele",
            ),
            path: ["dagerSomSkalTrekkes", index, "fom"],
          });
        }
        // kan ikke overlappe med fravær deler av dag
        const overlapDelerAvDag = data.fraværDelerAvDagen.some((v) => {
          return perioderOverlapper(
            [{ fom: v.dato, tom: v.dato }],
            [{ fom: dag.fom, tom: dag.tom }],
          );
        });
        if (overlapDelerAvDag) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: tekst(
              "omsorgspenger.validering.dageneKanIkkeOverlappeMedFravaerDeler",
            ),
            path: ["dagerSomSkalTrekkes", index, "fom"],
          });
        }
        // må være innenfor gyldig dato intervall
        if (
          !datoErInnenforGyldigDatoIntervall(
            dag.tom,
            Number(data.årForRefusjon),
          )
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message:
              Number(data.årForRefusjon) === new Date().getFullYear()
                ? tekst(
                    "omsorgspenger.validering.fraværInnenforInneværendeÅr",
                    {
                      årForRefusjon: data.årForRefusjon,
                      dato: formatDatoKort(new Date()),
                    },
                  )
                : tekst("omsorgspenger.validering.fraværInnenforValgtÅr", {
                    årForRefusjon: data.årForRefusjon,
                  }),
            path: ["dagerSomSkalTrekkes", index, "tom"],
          });
        }
      }
    }

    // Validations for Step 4
    if (data.meta.step === 4 || data.meta.step === 5) {
      if (!data.meta.skalKorrigereInntekt && !data.inntekt) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: tekst(
            "omsorgspenger.validering.manedsinntektenErSattTilKr0Dersom",
          ),
          path: ["inntekt"],
        });
      }
      if (
        data.meta.skalKorrigereInntekt &&
        (!data.korrigertInntekt || Number(data.korrigertInntekt) <= 0)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: tekst(
            "omsorgspenger.validering.manedsinntektenErSattTilKr0Dersom",
          ),
          path: ["inntekt"],
        });
      }
      if (data.korrigertInntekt) {
        const feilmelding = validateInntekt(data.korrigertInntekt, 0);
        if (typeof feilmelding === "string") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: feilmelding,
            path: ["korrigertInntekt"],
          });
        }
        if (data.endringAvInntektÅrsaker) {
          for (const [index, årsak] of data.endringAvInntektÅrsaker.entries()) {
            if (årsak.årsak) {
              // Validate required fields based on the selected årsak
              const endringsårsakRules =
                PÅKREVDE_ENDRINGSÅRSAK_FELTER[årsak.årsak];

              if (endringsårsakRules.fom && !årsak.fom) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  message: tekst(
                    "omsorgspenger.validering.duMaOppgiFraOgMedDato",
                  ),
                  path: ["endringAvInntektÅrsaker", index, "fom"],
                });
              }

              if (
                årsak.tom &&
                årsak.fom &&
                isBefore(new Date(årsak.tom), new Date(årsak.fom))
              ) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  message: tekst(
                    "omsorgspenger.validering.fraOgMedDatoMaVaereFor",
                  ),
                  path: ["endringAvInntektÅrsaker", index, "fom"],
                });
              }

              if (
                endringsårsakRules.tom &&
                !årsak.tom &&
                (!endringsårsakRules.tomErValgfritt ||
                  (endringsårsakRules.tomErValgfritt && !årsak.ignorerTom))
              ) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  message: tekst(
                    "omsorgspenger.validering.duMaOppgiTilOgMedDato",
                  ),
                  path: ["endringAvInntektÅrsaker", index, "tom"],
                });
              }
            } else {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: tekst(
                  "omsorgspenger.validering.duMaOppgiEnEndringsarsak",
                ),
                path: ["endringAvInntektÅrsaker", index, "årsak"],
              });
            }
          }
        } else {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: tekst("omsorgspenger.validering.duMaOppgiEndringsarsak"),
            path: ["endringAvInntektÅrsaker"],
          });
        }
      }
    }
  });

// Define form data type based on the schema
export type RefusjonOmsorgspengerFormData = z.infer<
  typeof RefusjonOmsorgspengerSchemaMedValidering
>;
