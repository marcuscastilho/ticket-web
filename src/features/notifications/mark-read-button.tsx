"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { clientRequest } from "@/lib/client"
import { toast } from "@/lib/feedback"

export function MarkNotificationReadButton({ id }: { id: number }) {
  const router = useRouter()

  async function handleClick() {
    try {
      await clientRequest(`/api/notifications/${id}/read`, { method: "PATCH" })
      toast.success("Notificação marcada como lida.")
      router.refresh()
    } catch {
      toast.error("Não foi possível atualizar a notificação.")
    }
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleClick}>
      Marcar como lida
    </Button>
  )
}
