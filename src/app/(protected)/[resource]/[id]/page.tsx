import { redirect } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { PageHeader } from "@/features/app/page-header"
import { EntityDangerAction } from "@/features/entities/entity-danger-action"
import { EntityDialog } from "@/features/entities/entity-dialog"
import { getEntityConfig } from "@/features/entities/config"
import { serverApiFetch } from "@/lib/backend"
import { formatPriority, formatRole } from "@/lib/format"
import { formatCnpj, formatPhone } from "@/lib/form-utils"
import { getSession } from "@/lib/session"

function stringifyValue(value: unknown) {
  if (typeof value === "object" && value !== null) {
    return JSON.stringify(value)
  }

  return String(value ?? "-")
}

export default async function EntityDetailPage({
  params,
}: {
  params: Promise<{ resource: string; id: string }>
}) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  const { resource, id } = await params
  const config = getEntityConfig(resource)

  if (!config.canAccess(session.role)) {
    redirect("/dashboard")
  }

  const record = await serverApiFetch<Record<string, unknown>>(`/${resource}/${id}`)
  const fieldLabels = new Map(config.fields.map((field) => [field.name, field.label]))
  const columnLabels = new Map(config.columns.map((column) => [column.key, column.label]))
  const allowedKeys = Array.from(
    new Set([...config.fields.map((field) => field.name), ...config.columns.map((column) => column.key)])
  )
  const detailEntries = allowedKeys
    .filter((key) => key in record)
    .map((key) => [key, record[key]] as const)

  function getFieldLabel(key: string) {
    return fieldLabels.get(key) ?? columnLabels.get(key) ?? key
  }

  function formatFieldValue(key: string, value: unknown) {
    if (typeof value === "boolean") {
      return value ? "Sim" : "Nao"
    }

    if (typeof value !== "string") {
      return stringifyValue(value)
    }

    if (key === "role") {
      return formatRole(value)
    }

    if (key === "priority") {
      return formatPriority(value)
    }

    const fieldConfig = config.fields.find((field) => field.name === key)

    if (fieldConfig?.mask === "cnpj") {
      return formatCnpj(value) || "-"
    }

    if (fieldConfig?.mask === "phone") {
      return formatPhone(value) || "-"
    }

    if (fieldConfig?.type === "select") {
      return fieldConfig.options?.find((option) => option.value === value)?.label ?? value
    }

    return value || "-"
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        backHref={`/${resource}`}
        eyebrow={config.eyebrow}
        title={String(
          record.name ??
            record.razaoSocial ??
            record.nomeFantasia ??
            record.email ??
            config.title
        )}
        description={`Detalhe e acoes administrativas de ${config.title.toLowerCase()}.`}
        actions={
          <>
            <EntityDialog resource={resource} entity={record} mode="edit" />
            {config.canDelete(session.role) ? (
              <EntityDangerAction resource={resource} id={Number(id)} />
            ) : null}
          </>
        }
      />

      <Card>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {detailEntries.map(([key, value]) => (
            <div key={key} className="rounded-2xl border border-border/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                {getFieldLabel(key)}
              </p>
              <div className="mt-3">
                {typeof value === "boolean" ? (
                  <Badge variant={value ? "secondary" : "outline"}>
                    {formatFieldValue(key, value)}
                  </Badge>
                ) : (
                  <p className="wrap-break-word text-sm text-foreground">
                    {formatFieldValue(key, value)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
