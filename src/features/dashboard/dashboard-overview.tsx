import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDateTime, formatPriority, formatTicketStatus } from "@/lib/format"
import type { NotificationListItem, Ticket } from "@/types/entities"

export function DashboardOverview({
  tickets,
  notifications,
}: {
  tickets: Ticket[]
  notifications: NotificationListItem[]
}) {
  const waiting = tickets.filter((ticket) => ticket.status === "WAITING").length
  const inProgress = tickets.filter(
    (ticket) => ticket.status === "IN_PROGRESS"
  ).length
  const critical = tickets.filter((ticket) => ticket.priority === "CRITICAL").length

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Chamados totais", tickets.length, "Carga operacional atual."],
          ["Aguardando", waiting, "Fila de tickets sem tratativa concluída."],
          ["Em andamento", inProgress, "Demandas com acompanhamento ativo."],
          ["Críticos", critical, "Itens com prioridade mais alta."],
        ].map(([title, value, description]) => (
          <Card key={title}>
            <CardHeader>
              <CardDescription>{title}</CardDescription>
              <CardTitle className="text-4xl">{value}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {description}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Chamados recentes</CardTitle>
            <CardDescription>Visão rápida da fila mais recente.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {tickets.slice(0, 6).map((ticket) => (
              <Link
                key={ticket.id}
                href={`/tickets/${ticket.id}`}
                className="rounded-2xl border border-border/70 bg-background/75 p-4 transition hover:border-primary/40 hover:bg-accent/40"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{ticket.protocol}</Badge>
                  <Badge variant="secondary">{formatTicketStatus(ticket.status)}</Badge>
                  <Badge>{formatPriority(ticket.priority)}</Badge>
                </div>
                <h3 className="mt-3 font-medium text-foreground">{ticket.subject}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Atualizado em {formatDateTime(ticket.updatedAt)}
                </p>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notificações recentes</CardTitle>
            <CardDescription>Itens que pedem acompanhamento imediato.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {notifications.slice(0, 6).map((notification) => (
              <div
                key={notification.id}
                className="rounded-2xl border border-border/70 bg-background/75 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-foreground">{notification.title}</p>
                  {!notification.readAt ? <Badge>Nova</Badge> : null}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {notification.body}
                </p>
                <p className="mt-3 text-xs text-muted-foreground">
                  {formatDateTime(notification.createdAt)}
                </p>
              </div>
            ))}

            <Button asChild variant="outline">
              <Link href="/notifications">Ver todas</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
