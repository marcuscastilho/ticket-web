import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/features/app/page-header"
import { ClosureForm } from "@/features/tickets/closure-form"
import { EditMessageDialog } from "@/features/tickets/edit-message-dialog"
import { MessageComposer } from "@/features/tickets/message-composer"
import { MessageRevisionsDialog } from "@/features/tickets/message-revisions-dialog"
import { TicketDialog } from "@/features/tickets/ticket-dialog"
import { serverApiFetch } from "@/lib/backend"
import {
  formatBytes,
  formatDateTime,
  formatPriority,
  formatTicketStatus,
} from "@/lib/format"
import type { ClosureChecklist, Tag, Ticket, TicketType, User } from "@/types/entities"

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const [ticket, users, types, tags, closureChecklist] = await Promise.all([
    serverApiFetch<Ticket>(`/tickets/${id}`),
    serverApiFetch<User[]>("/users").catch(() => []),
    serverApiFetch<TicketType[]>("/ticket-types").catch(() => []),
    serverApiFetch<Tag[]>("/tags").catch(() => []),
    serverApiFetch<ClosureChecklist>(`/tickets/${id}/closure`).catch(() => null),
  ])
  const companies = users.filter((user) => user.role === "COMPANY")

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        backHref="/tickets"
        eyebrow={ticket.protocol}
        title={ticket.subject}
        description="Detalhe operacional completo do chamado, com timeline, anexos e ficha de encerramento."
        actions={
          <TicketDialog
            ticket={ticket}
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

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardTitle>Contexto do chamado</CardTitle>
            <CardDescription>
              Status, responsáveis e vínculo do chamado.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {[
              ["Status", formatTicketStatus(ticket.status)],
              ["Prioridade", formatPriority(ticket.priority)],
              ["Responsável", ticket.assignee?.name ?? "-"],
              ["Tipo", ticket.type.name],
              ["Empresa", ticket.company?.name ?? "-"],
              ["Abertura", formatDateTime(ticket.openedAt)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-border/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                  {label}
                </p>
                <p className="mt-3 text-sm text-foreground">{value}</p>
              </div>
            ))}

            <div className="rounded-2xl border border-border/70 p-4 md:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                Tags
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ticket.ticketTags.length ? (
                  ticket.ticketTags.map((item) => (
                    <Badge key={item.tag.id} variant="secondary">
                      {item.tag.name}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">
                    Sem tags vinculadas.
                  </span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Encerramento</CardTitle>
            <CardDescription>
              Checklist final e mudança de status do chamado.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ClosureForm ticketId={ticket.id} checklist={closureChecklist} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardTitle>Timeline</CardTitle>
            <CardDescription>
              Mensagens, revisões e anexos do atendimento.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <MessageComposer ticketId={ticket.id} />

            {ticket.messages?.map((message) => (
              <div key={message.id} className="rounded-3xl border border-border/70 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      message.visibility === "INTERNAL" ? "outline" : "secondary"
                    }
                  >
                    {message.visibility}
                  </Badge>
                  <Badge variant="outline">
                    {message.author?.name ?? message.authorName ?? "Sistema"}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(message.createdAt)}
                  </span>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-foreground">
                  {message.body}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <EditMessageDialog
                    ticketId={ticket.id}
                    messageId={message.id}
                    body={message.body}
                  />
                  <MessageRevisionsDialog
                    ticketId={ticket.id}
                    messageId={message.id}
                  />
                </div>

                {message.attachments.length ? (
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {message.attachments.map((attachment) => (
                      <div
                        key={attachment.id}
                        className="rounded-2xl border border-border/70 bg-background/70 p-4"
                      >
                        <p className="font-medium text-foreground">
                          {attachment.fileName}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {attachment.contentType} ·{" "}
                          {formatBytes(attachment.sizeBytes)}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resumo técnico</CardTitle>
            <CardDescription>
              Visão concentrada para acompanhamento rápido.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-border/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                Última atualização
              </p>
              <p className="mt-3 text-sm text-foreground">
                {formatDateTime(ticket.updatedAt)}
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                Encerrado em
              </p>
              <p className="mt-3 text-sm text-foreground">
                {formatDateTime(ticket.closedAt)}
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                Volume da conversa
              </p>
              <p className="mt-3 text-sm text-foreground">
                {ticket.messages?.length ?? 0} mensagem(ns)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
