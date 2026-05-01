"use client"

import { useState } from "react"
import { History } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { clientRequest } from "@/lib/client"
import { formatDateTime } from "@/lib/format"
import { toast } from "@/lib/feedback"
import type { MessageRevision } from "@/types/entities"

export function MessageRevisionsDialog({
  ticketId,
  messageId,
}: {
  ticketId: number
  messageId: number
}) {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<MessageRevision[]>([])
  const [loaded, setLoaded] = useState(false)

  async function handleOpen(nextOpen: boolean) {
    setOpen(nextOpen)

    if (nextOpen && !loaded) {
      try {
        const payload = await clientRequest<MessageRevision[]>(
          `/api/tickets/${ticketId}/messages/${messageId}/revisions`
        )
        setItems(payload)
        setLoaded(true)
      } catch {
        toast.error("Não foi possível carregar o histórico da mensagem.")
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <History data-icon="inline-start" />
          Revisões
        </Button>
      </DialogTrigger>
      <DialogContent className="gap-0 p-0 sm:max-w-2xl">
        <DialogHeader className="px-6 pt-6 pr-14 pb-4">
          <DialogTitle>Histórico de revisões</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] px-6 pb-6">
          <div className="flex flex-col gap-3">
          {items.length ? (
            items.map((item) => (
              <div key={item.id} className="rounded-2xl border border-border/70 p-4">
                <p className="text-sm text-foreground">{item.body}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {formatDateTime(item.createdAt)}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">
              Nenhuma revisão encontrada para esta mensagem.
            </p>
          )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
