"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { Controller, useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import { CircleCheckBig } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { clientRequest, getClientRequestErrorState } from "@/lib/client"
import { applyServerFieldErrors, getFieldValidState } from "@/lib/form-utils"
import { toast } from "@/lib/feedback"
import type { ClosureChecklist } from "@/types/entities"

const closureSchema = z.object({
  insuredTrained: z.boolean(),
  systemConfigured: z.boolean(),
  movimentacao: z.enum(["SEM_MOVIMENTACAO", "AVERBANDO"]),
})

type ClosureFormValues = z.infer<typeof closureSchema>

export function ClosureForm({
  ticketId,
  checklist,
}: {
  ticketId: number
  checklist?: ClosureChecklist | null
}) {
  const router = useRouter()
  const {
    control,
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, touchedFields, dirtyFields, isSubmitting },
  } = useForm<ClosureFormValues>({
    resolver: zodResolver(closureSchema),
    mode: "onBlur",
    defaultValues: {
      insuredTrained: Boolean(checklist?.insuredTrained),
      systemConfigured: Boolean(checklist?.systemConfigured),
      movimentacao: checklist?.movimentacao ?? "SEM_MOVIMENTACAO",
    },
  })

  async function onSubmit(values: ClosureFormValues) {
    clearErrors("root")

    try {
      await clientRequest(`/api/tickets/${ticketId}/closure`, {
        method: "POST",
        body: JSON.stringify(values),
      })

      toast.success("Chamado encerrado com sucesso.")
      router.refresh()
    } catch (error) {
      const nextErrorState = getClientRequestErrorState(
        error,
        "Nao foi possivel encerrar o chamado."
      )

      applyServerFieldErrors(
        setError,
        nextErrorState.fieldErrors,
        nextErrorState.formError
      )
    }
  }

  const insuredTrainedValue = useWatch({ control, name: "insuredTrained" })
  const systemConfiguredValue = useWatch({ control, name: "systemConfigured" })
  const movimentacaoValue = useWatch({ control, name: "movimentacao" })

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-3xl border border-border/70 bg-card p-4"
    >
      <FieldGroup>
        <div className="grid gap-4 md:grid-cols-2">
          <Field>
            <div className="flex flex-row items-center gap-3 rounded-2xl border border-border/70 px-4 py-3">
              <Controller
                control={control}
                name="insuredTrained"
                render={({ field }) => (
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(value) => field.onChange(Boolean(value))}
                    aria-invalid={errors.insuredTrained ? "true" : "false"}
                    data-valid={getFieldValidState({
                      value: insuredTrainedValue,
                      hasError: Boolean(errors.insuredTrained),
                      isTouched: touchedFields.insuredTrained,
                      isDirty: dirtyFields.insuredTrained,
                    })}
                  />
                )}
              />
              <FieldLabel>Segurado treinado</FieldLabel>
            </div>
            <FieldError>{errors.insuredTrained?.message}</FieldError>
          </Field>
          <Field>
            <div className="flex flex-row items-center gap-3 rounded-2xl border border-border/70 px-4 py-3">
              <Controller
                control={control}
                name="systemConfigured"
                render={({ field }) => (
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(value) => field.onChange(Boolean(value))}
                    aria-invalid={errors.systemConfigured ? "true" : "false"}
                    data-valid={getFieldValidState({
                      value: systemConfiguredValue,
                      hasError: Boolean(errors.systemConfigured),
                      isTouched: touchedFields.systemConfigured,
                      isDirty: dirtyFields.systemConfigured,
                    })}
                  />
                )}
              />
              <FieldLabel>Sistema configurado</FieldLabel>
            </div>
            <FieldError>{errors.systemConfigured?.message}</FieldError>
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="movimentacao">Movimentacao</FieldLabel>
          <select
            id="movimentacao"
            aria-invalid={errors.movimentacao ? "true" : "false"}
            data-valid={getFieldValidState({
              value: movimentacaoValue,
              hasError: Boolean(errors.movimentacao),
              isTouched: touchedFields.movimentacao,
              isDirty: dirtyFields.movimentacao,
            })}
            className="flex h-11 w-full rounded-xl border border-input bg-input/30 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 data-[valid=true]:border-success data-[valid=true]:ring-[3px] data-[valid=true]:ring-success/20 dark:aria-invalid:border-destructive dark:aria-invalid:ring-destructive/40 dark:data-[valid=true]:border-success dark:data-[valid=true]:ring-success/35"
            {...register("movimentacao")}
          >
            <option value="SEM_MOVIMENTACAO">Sem movimentacao</option>
            <option value="AVERBANDO">Com movimentacao</option>
          </select>
          <FieldError>{errors.movimentacao?.message}</FieldError>
        </Field>

        <FieldError>{errors.root?.server?.message}</FieldError>
      </FieldGroup>
      <div className="mt-4 flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          <CircleCheckBig data-icon="inline-start" />
          {isSubmitting ? "Encerrando..." : "Encerrar chamado"}
        </Button>
      </div>
    </form>
  )
}
