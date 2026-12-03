import { MutationOptions, useMutation } from "@tanstack/react-query";
import { z } from "zod";

import { SERVER_URL } from "~/api/config";
import { tekst } from "~/sprak/tekster";
import {
  endringAvInntektDtoSchema,
  kontaktpersonDtoSchema,
  naturalytelsePerioderDtoSchema,
  refusjonDtoSchema,
  YtelsetypeSchema,
} from "~/types/api-schemas.ts";

export const RefusjonOmsorgspengerRequestDtoSchema = z.object({
  fødselsnummer: z.string(),
  arbeidsgiverIdent: z.string(),
  kontaktperson: kontaktpersonDtoSchema,
  refusjon: refusjonDtoSchema,
  startdato: z.string(),
  inntekt: z.number(),
  endringAvInntektÅrsaker: endringAvInntektDtoSchema.nonoptional(),
  bortfaltNaturalytelsePerioder: naturalytelsePerioderDtoSchema.nonoptional(),
  omsorgspenger: z.object({
    fraværHeleDager: z
      .array(z.object({ fom: z.string(), tom: z.string() }))
      .optional(),
    fraværDelerAvDagen: z
      .array(z.object({ dato: z.string(), timer: z.number() }))
      .optional(),
    harUtbetaltPliktigeDager: z.boolean(),
  }),
});

export const RefusjonOmsorgspengerResponseDtoSchema = z.object({
  aktorId: z.string(),
  ytelse: YtelsetypeSchema,
  arbeidsgiverIdent: z.string(),
  kontaktperson: kontaktpersonDtoSchema,
  refusjon: refusjonDtoSchema,
  startdato: z.string(),
  inntekt: z.number(),
  endringAvInntektÅrsaker: endringAvInntektDtoSchema,
  bortfaltNaturalytelsePerioder: naturalytelsePerioderDtoSchema,
  omsorgspenger: z.object({
    fraværHeleDager: z
      .array(z.object({ fom: z.string(), tom: z.string() }))
      .optional(),
    fraværDelerAvDagen: z
      .array(z.object({ dato: z.string(), timer: z.coerce.string() }))
      .optional(),
    harUtbetaltPliktigeDager: z.boolean(),
  }),
  id: z.number(),
  opprettetTidspunkt: z.string(),
  innsendtTidspunkt: z.string().optional(),
  foresporselUuid: z.string(),
});

export type RefusjonOmsorgspengerDto = z.infer<
  typeof RefusjonOmsorgspengerRequestDtoSchema
>;

export type RefusjonOmsorgspengerResponseDto = z.infer<
  typeof RefusjonOmsorgspengerResponseDtoSchema
>;

export const sendInntektsmeldingOmsorgspengerRefusjonMutation = (
  options: MutationOptions<
    RefusjonOmsorgspengerResponseDto,
    Error,
    RefusjonOmsorgspengerDto
  >,
) =>
  useMutation<
    RefusjonOmsorgspengerResponseDto,
    Error,
    RefusjonOmsorgspengerDto
  >({
    mutationFn: async (request: RefusjonOmsorgspengerDto) => {
      const response = await fetch(
        `${SERVER_URL}/imdialog/send-inntektsmelding/omsorgspenger-refusjon/v2`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            RefusjonOmsorgspengerRequestDtoSchema.parse(request),
          ),
        },
      );
      if (!response.ok) {
        throw new Error(tekst("feilmeldinger.innsending"));
      }
      return RefusjonOmsorgspengerResponseDtoSchema.parse(
        await response.json(),
      );
    },
    ...options,
  });
