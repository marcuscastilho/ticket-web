import { PageHeader } from "@/features/app/page-header"
import { DashboardOverview } from "@/features/dashboard/dashboard-overview"
import { serverApiFetch } from "@/lib/backend"
import type { NotificationListItem, Ticket } from "@/types/entities"

export default async function DashboardPage() {
  const [tickets, notifications] = await Promise.all([
    serverApiFetch<Ticket[]>("/tickets").catch(() => []),
    serverApiFetch<NotificationListItem[]>("/notifications").catch(() => []),
  ])

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Central"
        title="Dashboard operacional"
        description="Resumo vivo da fila, das notificações e do volume de atendimento para o time de suporte."
      />
      <DashboardOverview tickets={tickets} notifications={notifications} />
    </div>
  )
}
