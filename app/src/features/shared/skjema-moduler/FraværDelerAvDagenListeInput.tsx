import { PlusIcon, TrashIcon } from "@navikt/aksel-icons";
import {
  BodyLong,
  Box,
  Button,
  Fieldset,
  Heading,
  HStack,
  Label,
  List,
  TextField,
  VStack,
} from "@navikt/ds-react";
import { useLocation } from "@tanstack/react-router";
import { useFieldArray, useFormContext } from "react-hook-form";

import { DatePickerWrapped } from "~/features/shared/react-hook-form-wrappers/DatePickerWrapped.tsx";
import { tekst } from "~/sprak/tekster";
import { validateTimer } from "~/validators";

import { HjelpetekstReadMore } from "../Hjelpetekst.tsx";
import { OmsorgspengerFravær } from "./omsorgspengerFraværSchema";

type Props = {
  overskrift: string;
  år?: number;
  overskriftsnivå?: "3" | "4";
};

function utledDefaultMonth(år: number) {
  const iDag = new Date();
  if (år === iDag.getFullYear()) {
    return iDag;
  }
  return new Date(år, 11, 31);
}

export const FraværDelerAvDagenListeInput = ({
  overskrift,
  år,
  overskriftsnivå = "3",
}: Props) => {
  const { control, register, formState, setValue, getValues } =
    useFormContext<
      Pick<OmsorgspengerFravær, "fraværDelerAvDagen" | "fraværHeleDager">
    >();
  const location = useLocation();
  const erAGIUnntattAaregister = location.pathname.startsWith(
    "/agi-unntatt-aaregister",
  );
  const { fields, append, remove } = useFieldArray({
    control,
    name: "fraværDelerAvDagen",
  });

  const defaultMonth = år === undefined ? undefined : utledDefaultMonth(år);

  return (
    <VStack gap="space-16">
      <Heading level={overskriftsnivå} size="small">
        {overskrift}
      </Heading>
      {fields.map((felt, index) => (
        <Fieldset
          key={felt.id}
          legend={tekst("fravær.delvis.delvisFravaersdag", {
            nummer: index + 1,
          })}
          hideLegend
        >
          <HStack
            align="start"
            className="border-solid border-0 border-l-4 border-ax-bg-neutral-soft pl-4 py-2"
            gap="space-16"
          >
            <DatePickerWrapped
              datepickerProps={{ defaultMonth }}
              label={tekst("fravær.delvis.dato")}
              name={`fraværDelerAvDagen.${index}.dato`}
              rules={{
                required: tekst("fravær.delvis.duMaOppgiDato"),
                validate: (dato: string) => {
                  if (!dato) return true;
                  const alleDager = getValues("fraværDelerAvDagen") as {
                    dato: string;
                    timer: string;
                  }[];
                  const duplikat = alleDager.some(
                    (d, i) => i !== index && d.dato === dato,
                  );
                  if (duplikat)
                    return tekst("fravær.delvis.datoenErAlleredeOppgitt");
                  if (!erAGIUnntattAaregister) return true;
                  const fraværHeleDager = getValues("fraværHeleDager");
                  const overlap = fraværHeleDager.some(
                    (periode) =>
                      periode.fom &&
                      periode.tom &&
                      dato >= periode.fom &&
                      dato <= periode.tom,
                  );
                  return overlap
                    ? tekst("fravær.delvis.fravaerDelerAvDagMaIkkeOverlappe")
                    : true;
                },
              }}
            />
            <TextField
              label={tekst("fravær.delvis.timerFravaer")}
              {...register(`fraværDelerAvDagen.${index}.timer`, {
                validate: validateTimer,
                onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                  const value = e.target.value;
                  const valueWithoutCommas = value.replaceAll(",", ".");
                  setValue(
                    `fraværDelerAvDagen.${index}.timer`,
                    valueWithoutCommas,
                  );
                },
              })}
              error={
                formState.touchedFields?.fraværDelerAvDagen?.[index]?.timer &&
                // eslint-disable-next-line @typescript-eslint/no-explicit-any -- generisk komponent
                (formState.errors?.fraværDelerAvDagen as any)?.[index]?.timer
                  ?.message
              }
            />
            <div>
              <Button
                aria-label={tekst("fravær.delvis.slettDag")}
                className="md:mt-10"
                icon={<TrashIcon aria-hidden />}
                onClick={() => remove(index)}
                size="small"
                type="button"
                variant="tertiary"
              >
                {tekst("fravær.delvis.slett")}
              </Button>
            </div>
          </HStack>
        </Fieldset>
      ))}
      {fields.length > 0 && (
        <>
          <BodyLong className="text-ax-text-neutral-subtle" size="small">
            {tekst("fravær.delvis.timerSkalAvrundesTilNaermesteHalveTime")}
          </BodyLong>
          <HjelpetekstReadMore
            header={tekst("fravær.delvis.eksemplerPaHvordanDuOppgirOgOmregner")}
          >
            <Label as="p">{tekst("fravær.delvis.eksempel1")}</Label>
            <BodyLong>
              {tekst("fravær.delvis.arbeidstakerJobberVanligvis75TimerPer")}
            </BodyLong>
            <Box marginBlock="space-16" asChild>
              <List data-aksel-migrated-v8>
                <List.Item className="my-8">
                  {tekst("fravær.delvis.fravaeretUtgjor375TimerSomSkal")}
                </List.Item>
              </List>
            </Box>
            <Label as="p">{tekst("fravær.delvis.eksempel2")}</Label>
            <BodyLong>
              {tekst("fravær.delvis.arbeidstakerJobberVanligvis9TimerPerDag")}
            </BodyLong>
            <Box marginBlock="space-16" asChild>
              <List data-aksel-migrated-v8>
                <List.Item className="my-8">
                  {tekst("fravær.delvis.4TimerFravaer9TimerArbeidstid0")}
                </List.Item>
              </List>
            </Box>
            <BodyLong>
              {tekst("fravær.delvis.duKanRegnePaSammeMateOm")}
            </BodyLong>
          </HjelpetekstReadMore>
        </>
      )}
      <div>
        <Button
          icon={<PlusIcon aria-hidden />}
          onClick={() =>
            append({ dato: "", timer: "" }, { shouldFocus: false })
          }
          size="small"
          type="button"
          variant="secondary"
        >
          {tekst("fravær.delvis.leggTilDag")}
        </Button>
      </div>
    </VStack>
  );
};
