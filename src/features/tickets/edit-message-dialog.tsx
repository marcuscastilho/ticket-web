"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { SquarePen } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { clientRequest, getClientRequestErrorState } from "@/lib/client"
import { toast } from "@/lib/feedback"
import { getFieldValidState } from "@/lib/form-utils"

export function EditMessageDialog({
  ticketId,
  messageId,
  body,
}: {
  ticketId: number
  messageId: number
  body: string
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(body)
  const [isPending, setIsPending] = useState(false)
  const [fieldError, setFieldError] = useState("")
  const [formError, setFormError] = useState("")

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (!nextOpen) {
      setFieldError("")
      setFormError("")
    }
  }

  async function handleSave() {
    const nextValue = value.trim()

    if (!nextValue) {
      setFieldError("A mensagem nao pode ficar vazia.")
      setFormError("")
      return
    }

    setIsPending(true)
    setFieldError("")
    setFormError("")

    try {
      await clientRequest(`/api/tickets/${ticketId}/messages/${messageId}`, {
        method: "PATCH",
        body: JSON.stringify({ body: nextValue }),
      })
      toast.success("Mensagem atualizada.")
      handleOpenChange(false)
      router.refresh()
    } catch (error) {
      const nextErrorState = getClientRequestErrorState(
        error,
        "Nao foi possivel atualizar a mensagem."
      )

      setFieldError(nextErrorState.fieldErrors.body ?? "")
      setFormError(nextErrorState.formError)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <SquarePen data-icon="inline-start" />
          Editar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar mensagem</DialogTitle>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor={`message-${messageId}`}>Mensagem</FieldLabel>
          <Textarea
            id={`message-${messageId}`}
            value={value}
            aria-invalid={fieldError ? "true" : "false"}
            data-valid={getFieldValidState({
              value,
              hasError: Boolean(fieldError),
              isDirty: value !== body,
              isTouched: value.length > 0,
            })}
            onChange={(event) => setValue(event.target.value)}
          />
          <FieldError>{fieldError}</FieldError>
        </Field>
        <FieldError>{formError}</FieldError>
        <DialogFooter>
          <Button type="button" onClick={handleSave} disabled={isPending}>
            {isPending ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
