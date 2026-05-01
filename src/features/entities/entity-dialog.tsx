"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { Plus, RefreshCcw, SquarePen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { clientRequest, getClientRequestErrorState } from "@/lib/client"
import {
  applyInputMask,
  applyServerFieldErrors,
  getFieldValidState,
} from "@/lib/form-utils"
import {
  buildEntitySchema,
  getEntityConfig,
  getEntityDefaultValues,
  mapEntityFormValues,
} from "@/features/entities/config"
import { toast } from "@/lib/feedback"

type EntityDialogFormValues = Record<string, string | boolean>

export function EntityDialog({
  resource,
  entity,
  triggerLabel,
  mode = "create",
}: {
  resource: string
  entity?: Record<string, unknown>
  triggerLabel?: string
  mode?: "create" | "edit"
}) {
  const router = useRouter()
  const config = getEntityConfig(resource)
  const [open, setOpen] = useState(false)
  const [syncMode, setSyncMode] = useState(false)
  const formKey = `${resource}-${mode}-${entity?.id ?? "new"}`
  const nonBooleanFields = useMemo(
    () => config.fields.filter((field) => field.type !== "checkbox"),
    [config.fields]
  )
  const booleanFields = useMemo(
    () => config.fields.filter((field) => field.type === "checkbox"),
    [config.fields]
  )
  const title = useMemo(() => {
    return mode === "create" ? `Novo ${config.title}` : `Editar ${config.title}`
  }, [config.title, mode])
  const schema = useMemo(() => buildEntitySchema(config, mode), [config, mode])
  const defaultValues = useMemo(
    () => getEntityDefaultValues(config, entity),
    [config, entity]
  )
  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, touchedFields, dirtyFields, isSubmitting },
  } = useForm<Record<string, unknown>, unknown, EntityDialogFormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    shouldUnregister: true,
    defaultValues: defaultValues as Record<string, unknown>,
  })

  useEffect(() => {
    reset(defaultValues)
  }, [defaultValues, reset])

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (!nextOpen) {
      clearErrors()
      reset(defaultValues)
      setSyncMode(false)
    }
  }

  async function onSubmit(values: EntityDialogFormValues) {
    clearErrors("root")

    try {
      const payload = mapEntityFormValues(config, values)
      const endpoint =
        syncMode && mode === "create" && config.supportsSync
          ? `/api/${resource}/sync`
          : entity?.id
            ? `/api/${resource}/${entity.id}`
            : `/api/${resource}`

      await clientRequest(endpoint, {
        method: entity?.id ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      })

      toast.success("Registro salvo com sucesso.")
      handleOpenChange(false)
      router.refresh()
    } catch (error) {
      const nextErrorState = getClientRequestErrorState(
        error,
        "Nao foi possivel salvar o registro."
      )

      applyServerFieldErrors(
        setError,
        nextErrorState.fieldErrors,
        nextErrorState.formError
      )
    }
  }

  const watchedValues = useWatch({ control }) ?? defaultValues

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant={mode === "create" ? "default" : "outline"}>
          {mode === "create" ? (
            <Plus data-icon="inline-start" />
          ) : (
            <SquarePen data-icon="inline-start" />
          )}
          {triggerLabel ?? (mode === "create" ? "Novo registro" : "Editar")}
        </Button>
      </DialogTrigger>
      <DialogContent className="gap-0 p-0 sm:max-w-2xl">
        <div className="flex max-h-[90vh] flex-col">
        <DialogHeader className="px-6 pt-6 pr-14 pb-4">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{config.description}</DialogDescription>
        </DialogHeader>
        <ScrollArea className="min-h-0 flex-1 px-6">
        <form
          key={formKey}
          id={`${resource}-form`}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-6 pb-6"
        >
          <FieldGroup>
            <div className="grid gap-4 md:grid-cols-2">
              {nonBooleanFields.map((field) => {
                const error = errors[field.name]?.message

                if (field.type === "select") {
                  return (
                    <Field key={`${formKey}-${field.name}`}>
                      <FieldLabel htmlFor={field.name}>{field.label}</FieldLabel>
                      <select
                        id={field.name}
                        aria-invalid={error ? "true" : "false"}
                        data-valid={getFieldValidState({
                          value: watchedValues[field.name],
                          hasError: Boolean(error),
                          isTouched: touchedFields[field.name],
                          isDirty: dirtyFields[field.name],
                        })}
                        className="flex h-11 w-full rounded-xl border border-input bg-input/30 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 data-[valid=true]:border-success data-[valid=true]:ring-[3px] data-[valid=true]:ring-success/20 dark:aria-invalid:border-destructive dark:aria-invalid:ring-destructive/40 dark:data-[valid=true]:border-success dark:data-[valid=true]:ring-success/35"
                        {...register(field.name)}
                      >
                        <option value="">Selecione</option>
                        {field.options?.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <FieldError>{error}</FieldError>
                    </Field>
                  )
                }

                if (field.mask) {
                  return (
                    <Field key={`${formKey}-${field.name}`}>
                      <FieldLabel htmlFor={field.name}>{field.label}</FieldLabel>
                      <Controller
                        control={control}
                        name={field.name}
                        render={({ field: controllerField }) => (
                          <Input
                            id={field.name}
                            type={field.mask === "phone" ? "tel" : "text"}
                            inputMode="numeric"
                            value={String(controllerField.value ?? "")}
                            onBlur={controllerField.onBlur}
                            onChange={(event) =>
                              controllerField.onChange(
                                applyInputMask(event.target.value, field.mask)
                              )
                            }
                            aria-invalid={error ? "true" : "false"}
                            data-valid={getFieldValidState({
                              value: watchedValues[field.name],
                              hasError: Boolean(error),
                              isTouched: touchedFields[field.name],
                              isDirty: dirtyFields[field.name],
                            })}
                          />
                        )}
                      />
                      <FieldError>{error}</FieldError>
                    </Field>
                  )
                }

                return (
                  <Field key={`${formKey}-${field.name}`}>
                    <FieldLabel htmlFor={field.name}>{field.label}</FieldLabel>
                    <Input
                      id={field.name}
                      type={field.type === "number" ? "number" : field.type ?? "text"}
                      aria-invalid={error ? "true" : "false"}
                      data-valid={getFieldValidState({
                        value: watchedValues[field.name],
                        hasError: Boolean(error),
                        isTouched: touchedFields[field.name],
                        isDirty: dirtyFields[field.name],
                      })}
                      {...register(field.name)}
                    />
                    <FieldError>{error}</FieldError>
                  </Field>
                )
              })}
            </div>
          </FieldGroup>

          {booleanFields.length > 0 ? (
            <FieldGroup>
              <div className="flex flex-col items-start gap-3">
                {booleanFields.map((field) => {
                  const error = errors[field.name]?.message

                  return (
                    <Field key={`${formKey}-${field.name}`} className="w-full max-w-fit">
                      <div className="inline-flex min-h-11 items-center gap-3 rounded-2xl border border-border/70 px-4 py-3">
                        <Controller
                          control={control}
                          name={field.name}
                          render={({ field: controllerField }) => (
                            <Checkbox
                              id={field.name}
                              checked={Boolean(controllerField.value)}
                              onCheckedChange={(value) =>
                                controllerField.onChange(Boolean(value))
                              }
                              aria-invalid={error ? "true" : "false"}
                              data-valid={getFieldValidState({
                                value: watchedValues[field.name],
                                hasError: Boolean(error),
                                isTouched: touchedFields[field.name],
                                isDirty: dirtyFields[field.name],
                              })}
                            />
                          )}
                        />
                        <FieldLabel htmlFor={field.name}>{field.label}</FieldLabel>
                      </div>
                      <FieldError>{error}</FieldError>
                    </Field>
                  )
                })}
              </div>
            </FieldGroup>
          ) : null}

          {config.supportsSync && mode === "create" ? (
            <Field className="w-full max-w-fit">
              <div className="inline-flex min-h-11 items-center gap-3 rounded-2xl border border-border/70 px-4 py-3">
                <Checkbox
                  id="sync-mode"
                  checked={syncMode}
                  onCheckedChange={(value) => setSyncMode(Boolean(value))}
                />
                <FieldLabel htmlFor="sync-mode" className="flex items-center gap-2">
                  <RefreshCcw className="size-4" />
                  Usar sincronizacao por `externalId`
                </FieldLabel>
              </div>
            </Field>
          ) : null}

          <FieldError>{errors.root?.server?.message}</FieldError>
        </form>
        </ScrollArea>

        <DialogFooter className="border-t border-border/70 px-6 py-4">
          <Button type="submit" form={`${resource}-form`} disabled={isSubmitting}>
            {isSubmitting ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}
