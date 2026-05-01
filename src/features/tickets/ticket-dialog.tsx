"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import { Plus, SquarePen } from "lucide-react"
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
import { applyServerFieldErrors, getFieldValidState } from "@/lib/form-utils"
import { toast } from "@/lib/feedback"
import type {
  Tag,
  Ticket,
  TicketPriority,
  TicketStatus,
  TicketType,
  User,
} from "@/types/entities"

type Option = { id: number; label: string }
type SelectOption = { value: number | string; label: string }

const ticketStatuses = ["WAITING", "IN_PROGRESS", "CLOSED"] as const satisfies TicketStatus[]
const ticketPriorities = ["NORMAL", "HIGH", "CRITICAL"] as const satisfies TicketPriority[]

const ticketSchema = z.object({
  subject: z.string().trim().min(1, { error: "Informe o assunto do chamado." }),
  typeId: z.string().trim().min(1, { error: "Selecione o tipo de chamado." }),
  companyId: z.string(),
  assigneeId: z.string(),
  status: z.union([z.enum(ticketStatuses), z.literal("")]),
  priority: z.union([z.enum(ticketPriorities), z.literal("")]),
  tagIds: z.array(z.string()),
})

type TicketFormValues = z.infer<typeof ticketSchema>

function SelectField({
  id,
  label,
  options,
  value,
  error,
  isTouched,
  isDirty,
  registerProps,
}: {
  id: keyof TicketFormValues
  label: string
  options: SelectOption[]
  value?: string
  error?: string
  isTouched?: boolean
  isDirty?: boolean
  registerProps: ReturnType<ReturnType<typeof useForm<TicketFormValues>>["register"]>
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <select
        id={id}
        aria-invalid={error ? "true" : "false"}
        data-valid={getFieldValidState({
          value,
          hasError: Boolean(error),
          isTouched,
          isDirty,
        })}
        className="flex h-11 w-full rounded-xl border border-input bg-input/30 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 data-[valid=true]:border-success data-[valid=true]:ring-[3px] data-[valid=true]:ring-success/20 dark:aria-invalid:border-destructive dark:aria-invalid:ring-destructive/40 dark:data-[valid=true]:border-success dark:data-[valid=true]:ring-success/35"
        {...registerProps}
      >
        <option value="">Selecione</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <FieldError>{error}</FieldError>
    </Field>
  )
}

function getDefaultValues(ticket?: Ticket): TicketFormValues {
  return {
    subject: ticket?.subject ?? "",
    typeId: ticket?.type.id?.toString() ?? "",
    companyId: ticket?.companyId?.toString() ?? "",
    assigneeId: ticket?.assigneeId?.toString() ?? "",
    status: ticket?.status ?? "",
    priority: ticket?.priority ?? "",
    tagIds: ticket?.ticketTags.map((item) => item.tag.id.toString()) ?? [],
  }
}

function toOptionalNumber(value: string) {
  return value ? Number(value) : undefined
}

export function TicketDialog({
  ticket,
  types,
  users,
  tags,
  companies,
}: {
  ticket?: Ticket
  types: TicketType[]
  users: User[]
  tags: Tag[]
  companies: Option[]
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const defaultValues = useMemo(() => getDefaultValues(ticket), [ticket])
  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, touchedFields, dirtyFields, isSubmitting },
  } = useForm<TicketFormValues>({
    resolver: zodResolver(ticketSchema),
    mode: "onBlur",
    defaultValues,
  })

  useEffect(() => {
    reset(defaultValues)
  }, [defaultValues, reset])

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (!nextOpen) {
      clearErrors()
      reset(defaultValues)
    }
  }

  async function onSubmit(values: TicketFormValues) {
    clearErrors("root")

    const payload = {
      subject: values.subject.trim(),
      typeId: Number(values.typeId),
      assigneeId: toOptionalNumber(values.assigneeId),
      ...(ticket
        ? {
            status: values.status || ticket.status,
            priority: values.priority || ticket.priority,
            tagIds: values.tagIds.map(Number),
          }
        : {
            companyId: toOptionalNumber(values.companyId),
            tagIds: values.tagIds.map(Number),
          }),
    }

    try {
      const endpoint = ticket ? `/api/tickets/${ticket.id}` : "/api/tickets"

      await clientRequest(endpoint, {
        method: ticket ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      })

      toast.success(ticket ? "Chamado atualizado." : "Chamado criado.")
      handleOpenChange(false)
      router.refresh()
    } catch (error) {
      const nextErrorState = getClientRequestErrorState(
        error,
        "Nao foi possivel salvar o chamado."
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
        <Button variant={ticket ? "outline" : "default"}>
          {ticket ? (
            <SquarePen data-icon="inline-start" />
          ) : (
            <Plus data-icon="inline-start" />
          )}
          {ticket ? "Editar chamado" : "Novo chamado"}
        </Button>
      </DialogTrigger>
      <DialogContent className="gap-0 p-0 sm:max-w-4xl">
        <div className="flex max-h-[90vh] flex-col">
        <DialogHeader className="px-6 pt-6 pr-14 pb-4">
          <DialogTitle>{ticket ? "Editar chamado" : "Novo chamado"}</DialogTitle>
          <DialogDescription>
            Preencha o ticket usando o mesmo contrato esperado pela API.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="min-h-0 flex-1 px-6">
        <form
          id="ticket-form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-6 pb-6"
        >
          <FieldGroup>
            <div className="grid gap-4 md:grid-cols-2">
              <Field className="md:col-span-2">
                <FieldLabel htmlFor="subject">Assunto</FieldLabel>
                <Input
                  id="subject"
                  aria-invalid={errors.subject ? "true" : "false"}
                  data-valid={getFieldValidState({
                    value: watchedValues.subject,
                    hasError: Boolean(errors.subject),
                    isTouched: touchedFields.subject,
                    isDirty: dirtyFields.subject,
                  })}
                  {...register("subject")}
                />
                <FieldError>{errors.subject?.message}</FieldError>
              </Field>

              <SelectField
                id="typeId"
                label="Tipo de chamado"
                options={types.map((item) => ({ value: item.id, label: item.name }))}
                value={watchedValues.typeId ?? ""}
                isTouched={touchedFields.typeId}
                isDirty={dirtyFields.typeId}
                registerProps={register("typeId")}
                error={errors.typeId?.message}
              />
              {!ticket ? (
                <SelectField
                  id="companyId"
                  label="Empresa"
                  options={companies.map((item) => ({
                    value: item.id,
                    label: item.label,
                  }))}
                  value={watchedValues.companyId ?? ""}
                  isTouched={touchedFields.companyId}
                  isDirty={dirtyFields.companyId}
                  registerProps={register("companyId")}
                  error={errors.companyId?.message}
                />
              ) : null}
              <SelectField
                id="assigneeId"
                label="Responsavel"
                options={users.map((user) => ({ value: user.id, label: user.name }))}
                value={watchedValues.assigneeId ?? ""}
                isTouched={touchedFields.assigneeId}
                isDirty={dirtyFields.assigneeId}
                registerProps={register("assigneeId")}
                error={errors.assigneeId?.message}
              />

              {ticket ? (
                <>
                  <SelectField
                    id="status"
                    label="Status"
                    options={[
                      { value: "WAITING", label: "Aguardando" },
                      { value: "IN_PROGRESS", label: "Em andamento" },
                      { value: "CLOSED", label: "Encerrado" },
                    ]}
                        value={watchedValues.status ?? ""}
                    isTouched={touchedFields.status}
                    isDirty={dirtyFields.status}
                    registerProps={register("status")}
                    error={errors.status?.message}
                  />
                  <SelectField
                    id="priority"
                    label="Prioridade"
                    options={[
                      { value: "NORMAL", label: "Normal" },
                      { value: "HIGH", label: "Alta" },
                      { value: "CRITICAL", label: "Critica" },
                    ]}
                        value={watchedValues.priority ?? ""}
                    isTouched={touchedFields.priority}
                    isDirty={dirtyFields.priority}
                    registerProps={register("priority")}
                    error={errors.priority?.message}
                  />
                </>
              ) : null}
            </div>
          </FieldGroup>

          <div className="rounded-3xl border border-border/70 p-4">
            <p className="text-sm font-medium text-foreground">Tags</p>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {tags.map((tag) => (
                <Controller
                  key={tag.id}
                  control={control}
                  name="tagIds"
                  render={({ field }) => {
                    const tagId = tag.id.toString()
                    const checked = field.value.includes(tagId)

                    return (
                      <label className="flex items-center gap-3 rounded-2xl border border-border/70 px-4 py-3">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(value) => {
                            if (value) {
                              field.onChange([...field.value, tagId])
                              return
                            }

                            field.onChange(
                              field.value.filter((currentValue) => currentValue !== tagId)
                            )
                          }}
                        />
                        <span className="text-sm">{tag.name}</span>
                      </label>
                    )
                  }}
                />
              ))}
            </div>
            <FieldError className="mt-3">{errors.tagIds?.message}</FieldError>
          </div>

          <FieldError>{errors.root?.server?.message}</FieldError>
        </form>
        </ScrollArea>

        <DialogFooter className="border-t border-border/70 px-6 py-4">
          <Button type="submit" form="ticket-form" disabled={isSubmitting}>
            {isSubmitting ? "Salvando..." : "Salvar chamado"}
          </Button>
        </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}
