"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import { Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { clientRequest, getClientRequestErrorState } from "@/lib/client"
import { applyServerFieldErrors, getFieldValidState } from "@/lib/form-utils"
import { toast } from "@/lib/feedback"
import type { TicketMessage } from "@/types/entities"

const messageSchema = z.object({
  body: z.string().trim().min(1, { error: "Escreva uma mensagem antes de enviar." }),
  visibility: z.enum(["PUBLIC", "INTERNAL"]),
})

type MessageFormValues = z.infer<typeof messageSchema>

export function MessageComposer({ ticketId }: { ticketId: number }) {
  const router = useRouter()
  const [attachmentFiles, setAttachmentFiles] = useState<File[]>([])
  const [attachmentInputKey, setAttachmentInputKey] = useState(0)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    control,
    formState: { errors, touchedFields, dirtyFields, isSubmitting },
  } = useForm<MessageFormValues>({
    resolver: zodResolver(messageSchema),
    mode: "onBlur",
    defaultValues: {
      body: "",
      visibility: "PUBLIC",
    },
  })

  async function onSubmit(values: MessageFormValues) {
    clearErrors("root")

    try {
      const message = await clientRequest<TicketMessage>(
        `/api/tickets/${ticketId}/messages`,
        {
          method: "POST",
          body: JSON.stringify(values),
        }
      )

      for (const file of attachmentFiles) {
        const uploadData = new FormData()
        uploadData.append("file", file)
        await clientRequest(`/api/messages/${message.id}/attachments`, {
          method: "POST",
          body: uploadData,
        })
      }

      toast.success("Mensagem enviada com sucesso.")
      router.refresh()
      reset()
      setAttachmentFiles([])
      setAttachmentInputKey((currentValue) => currentValue + 1)
    } catch (error) {
      const nextErrorState = getClientRequestErrorState(
        error,
        "Nao foi possivel enviar a mensagem."
      )

      applyServerFieldErrors(
        setError,
        nextErrorState.fieldErrors,
        nextErrorState.formError
      )
    }
  }

  const bodyValue = useWatch({ control, name: "body" })
  const visibilityValue = useWatch({ control, name: "visibility" })

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-3xl border border-border/70 bg-card p-4"
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="body">Nova mensagem</FieldLabel>
          <Textarea
            id="body"
            placeholder="Escreva o andamento, contexto tecnico ou retorno ao solicitante."
            aria-invalid={errors.body ? "true" : "false"}
            data-valid={getFieldValidState({
              value: bodyValue,
              hasError: Boolean(errors.body),
              isTouched: touchedFields.body,
              isDirty: dirtyFields.body,
            })}
            {...register("body")}
          />
          <FieldError>{errors.body?.message}</FieldError>
        </Field>
        <div className="grid gap-4 md:grid-cols-[180px_1fr]">
          <Field>
            <FieldLabel htmlFor="visibility">Visibilidade</FieldLabel>
            <select
              id="visibility"
              aria-invalid={errors.visibility ? "true" : "false"}
              data-valid={getFieldValidState({
                value: visibilityValue,
                hasError: Boolean(errors.visibility),
                isTouched: touchedFields.visibility,
                isDirty: dirtyFields.visibility,
              })}
              className="flex h-11 w-full rounded-xl border border-input bg-input/30 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 data-[valid=true]:border-success data-[valid=true]:ring-[3px] data-[valid=true]:ring-success/20 dark:aria-invalid:border-destructive dark:aria-invalid:ring-destructive/40 dark:data-[valid=true]:border-success dark:data-[valid=true]:ring-success/35"
              {...register("visibility")}
            >
              <option value="PUBLIC">Publica</option>
              <option value="INTERNAL">Interna</option>
            </select>
            <FieldError>{errors.visibility?.message}</FieldError>
          </Field>
          <Field>
            <FieldLabel htmlFor="attachments">Anexos</FieldLabel>
            <input
              key={attachmentInputKey}
              id="attachments"
              name="attachments"
              type="file"
              multiple
              onChange={(event) =>
                setAttachmentFiles(Array.from(event.target.files ?? []))
              }
              className="block h-11 w-full rounded-xl border border-input bg-input/30 px-3 py-2 text-sm"
            />
          </Field>
        </div>

        <FieldError>{errors.root?.server?.message}</FieldError>
      </FieldGroup>
      <div className="mt-4 flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          <Send data-icon="inline-start" />
          {isSubmitting ? "Enviando..." : "Enviar mensagem"}
        </Button>
      </div>
    </form>
  )
}
