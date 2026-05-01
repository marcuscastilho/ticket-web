import Link from "next/link"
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
import { TicketDialog } from "@/features/tickets/ticket-dialog"
import { TicketFilters } from "@/features/tickets/ticket-filters"
import { serverApiFetch } from "@/lib/backend"
import { formatDateTime, formatPriority, formatTicketStatus } from "@/lib/format"
import type { Tag, Ticket, TicketType, User } from "@/types/entities"

type SearchParams = {
  status?: string
  assigneeId?: string
}

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const filters = await searchParams

  const [tickets, users, types, tags] = await Promise.all([
    serverApiFetch<Ticket[]>("/tickets", { searchParams: filters }).catch(() => []),
    serverApiFetch<User[]>("/users").catch(() => []),
    serverApiFetch<TicketType[]>("/ticket-types").catch(() => []),
    serverApiFetch<Tag[]>("/tags").catch(() => []),
  ])
  const companies = users.filter((user) => user.role === "COMPANY")

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Operação"
        title="Chamados"
        description="Lista central da operação, com filtros, criação e acesso ao detalhe completo do ticket."
        actions={
          <TicketDialog
            types={types}
            users={users}
            tags={tags}
            companies={companies.map((item) => ({
              id: item.id,
              label: item.name,
            }))}
          />
        }
      />

      <TicketFilters
        users={users}
        status={filters.status}
        assigneeId={filters.assigneeId}
      />

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Protocolo</TableHead>
                <TableHead>Assunto</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Prioridade</TableHead>
                <TableHead>Responsável</TableHead>
                <TableHead>Atualizado</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {tickets.map((ticket) => (
                <TableRow key={ticket.id}>
                  <TableCell>
                    <Badge variant="outline">{ticket.protocol}</Badge>
                  </TableCell>
                  <TableCell>{ticket.subject}</TableCell>
                  <TableCell>{formatTicketStatus(ticket.status)}</TableCell>
                  <TableCell>{formatPriority(ticket.priority)}</TableCell>
                  <TableCell>{ticket.assignee?.name ?? "-"}</TableCell>
                  <TableCell>{formatDateTime(ticket.updatedAt)}</TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/tickets/${ticket.id}`}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      Abrir ticket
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
