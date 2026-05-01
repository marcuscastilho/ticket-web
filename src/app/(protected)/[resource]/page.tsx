import Link from "next/link"
import { redirect } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PageHeader } from "@/features/app/page-header"
import { EntityDialog } from "@/features/entities/entity-dialog"
import { getEntityConfig } from "@/features/entities/config"
import { serverApiFetch } from "@/lib/backend"
import { formatPriority, formatRole } from "@/lib/format"
import { formatCnpj, formatPhone } from "@/lib/form-utils"
import { getSession } from "@/lib/session"

export default async function EntityListPage({
  params,
}: {
  params: Promise<{ resource: string }>
}) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  const { resource } = await params
  const config = getEntityConfig(resource)
  const fieldMap = new Map(config.fields.map((field) => [field.name, field]))

  if (!config.canAccess(session.role)) {
    redirect("/dashboard")
  }

  const records = await serverApiFetch<Array<Record<string, unknown>>>(`/${resource}`).catch(
    () => []
  )

  function formatTableValue(key: string, value: unknown) {
    if (typeof value !== "string") {
      return String(value ?? "-")
    }

    if (key === "role") {
      return formatRole(value)
    }

    if (key === "priority") {
      return formatPriority(value)
    }

    const field = fieldMap.get(key)

    if (field?.mask === "cnpj") {
      return formatCnpj(value) || "-"
    }

    if (field?.mask === "phone") {
      return formatPhone(value) || "-"
    }

    if (field?.type === "select") {
      return field.options?.find((option) => option.value === value)?.label ?? value
    }

    return value || "-"
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={config.eyebrow}
        title={config.title}
        description={config.description}
        actions={
          <EntityDialog
            resource={resource}
            triggerLabel={`Novo em ${config.title}`}
          />
        }
      />

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                {config.columns.map((column) => (
                  <TableHead key={column.key}>{column.label}</TableHead>
                ))}
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((record) => (
                <TableRow key={String(record.id)}>
                  {config.columns.map((column) => {
                    const value = record[column.key]

                    if (typeof value === "boolean") {
                      return (
                        <TableCell key={column.key}>
                          <Badge variant={value ? "secondary" : "outline"}>
                            {value ? "Ativo" : "Inativo"}
                          </Badge>
                        </TableCell>
                      )
                    }

                    if (column.key === "role") {
                      return (
                        <TableCell key={column.key}>
                          {formatRole(String(value ?? "-"))}
                        </TableCell>
                      )
                    }

                    if (column.key === "priority") {
                      return (
                        <TableCell key={column.key}>
                          {formatPriority(String(value ?? "-"))}
                        </TableCell>
                      )
                    }

                    return <TableCell key={column.key}>{formatTableValue(column.key, value)}</TableCell>
                  })}
                  <TableCell className="text-right">
                    <Link
                      href={`/${resource}/${record.id}`}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      Ver detalhes
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
