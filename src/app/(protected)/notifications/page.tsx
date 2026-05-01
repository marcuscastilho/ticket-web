import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/features/app/page-header"
import { MarkNotificationReadButton } from "@/features/notifications/mark-read-button"
import { serverApiFetch } from "@/lib/backend"
import { formatDateTime } from "@/lib/format"
import type { NotificationListItem } from "@/types/entities"

export default async function NotificationsPage() {
  const notifications = await serverApiFetch<NotificationListItem[]>("/notifications").catch(
    () => []
  )

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Pessoal"
        title="Notificações"
        description="Eventos gerados pela API para o usuário autenticado."
      />
      <Card>
        <CardHeader>
          <CardTitle>Caixa de entrada</CardTitle>
          <CardDescription>Marque como lida conforme processar os itens.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {notifications.map((notification) => (
            <div key={notification.id} className="rounded-3xl border border-border/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-foreground">{notification.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {notification.body}
                  </p>
                </div>
                {!notification.readAt ? (
                  <MarkNotificationReadButton id={notification.id} />
                ) : null}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                {formatDateTime(notification.createdAt)}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
