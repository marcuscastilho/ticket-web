import Link from "next/link"
import { redirect } from "next/navigation"
import { Bell, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import type { NotificationListItem } from "@/types/entities"
import type { AppSession } from "@/types/auth"

export function DashboardHeader({
  session,
  notifications,
}: {
  session: AppSession
  notifications: NotificationListItem[]
}) {
  async function searchAction(formData: FormData) {
    "use server"

    const query = String(formData.get("q") ?? "").trim()
    redirect(query ? `/search?q=${encodeURIComponent(query)}` : "/search")
  }

  const unread = notifications.filter((item) => !item.readAt).length

  return (
    <header className="sticky top-0 z-20 border-b border-border/80 bg-background/90 backdrop-blur rounded-t-xl">
      <div className="flex flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <SidebarTrigger />
          <div>
            <p className="text-sm text-muted-foreground">Sessão ativa</p>
            <h2 className="font-medium text-foreground">
              {session.user.name} · {session.user.role}
            </h2>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <form action={searchAction} className="flex items-center gap-2">
            <Input
              name="q"
              placeholder="Buscar ticket, usuário ou e-mail..."
              className="min-w-[260px] bg-card"
            />
            <Button type="submit" variant="secondary">
              <Search data-icon="inline-start" />
              Buscar
            </Button>
          </form>

          <Button asChild variant="outline">
            <Link href="/notifications" className="gap-2">
              <Bell data-icon="inline-start" />
              Notificações
              {unread ? <Badge variant="secondary">{unread}</Badge> : null}
            </Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
