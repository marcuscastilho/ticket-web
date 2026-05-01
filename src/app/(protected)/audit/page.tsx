import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/features/app/page-header"
import { serverApiFetch } from "@/lib/backend"
import { formatDateTime } from "@/lib/format"
import { canViewAudit } from "@/lib/permissions"
import { getSession } from "@/lib/session"
import type { AuditLog } from "@/types/entities"

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ entity?: string; entityId?: string; userId?: string }>
}) {
  const session = await getSession()

  if (!session || !canViewAudit(session.role)) {
    redirect("/dashboard")
  }

  const { entity, entityId, userId } = await searchParams

  let logs: AuditLog[] = []

  if (entity && entityId) {
    logs = await serverApiFetch<AuditLog[]>(
      `/audit/entity/${entity}/${entityId}`
    ).catch(() => [])
  } else if (userId) {
    logs = await serverApiFetch<AuditLog[]>(`/audit/user/${userId}`).catch(
      () => []
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Administração"
        title="Auditoria"
        description="Consulta das alterações registradas pela API por entidade ou usuário."
      />

      <Card>
        <CardHeader>
          <CardTitle>Consulta</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:grid-cols-[1fr_140px_140px_auto]">
            <input
              name="entity"
              defaultValue={entity}
              placeholder="Entidade ex.: tickets"
              className="h-11 rounded-xl border border-input bg-input/30 px-3 text-sm"
            />
            <input
              name="entityId"
              defaultValue={entityId}
              placeholder="Entity ID"
              className="h-11 rounded-xl border border-input bg-input/30 px-3 text-sm"
            />
            <input
              name="userId"
              defaultValue={userId}
              placeholder="User ID"
              className="h-11 rounded-xl border border-input bg-input/30 px-3 text-sm"
            />
            <Button type="submit">Consultar</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Eventos</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {logs.map((log) => (
            <div key={log.id} className="rounded-3xl border border-border/70 p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-medium text-foreground">{log.entity}</span>
                <span className="text-sm text-muted-foreground">
                  #{log.entityId}
                </span>
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium">
                  {log.action}
                </span>
              </div>
              <pre className="mt-4 overflow-x-auto rounded-2xl bg-muted/50 p-4 text-xs">
                {JSON.stringify(log.diff ?? {}, null, 2)}
              </pre>
              <p className="mt-3 text-xs text-muted-foreground">
                {formatDateTime(log.createdAt)}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
