import type { Tag, Ticket, TicketType, User } from "@/types/entities"

export const ticketApiUsers: User[] = [
  {
    id: 1,
    name: "Averbeis Seguros",
    email: "operacao@averbeis.test",
    role: "COMPANY",
    type: "INSURED",
    cnpj: "11222333000181",
    active: true,
  },
  {
    id: 2,
    name: "Marina Suporte",
    email: "marina@ticket-api.test",
    role: "TECHNICIAN",
    active: true,
  },
]

export const ticketApiTypes: TicketType[] = [
  {
    id: 10,
    name: "AVERBAÇÃO INTERROMPIDA",
    priority: "CRITICAL",
    active: true,
  },
  {
    id: 11,
    name: "INTEGRAÇÃO / API",
    priority: "HIGH",
    active: true,
  },
]

export const ticketApiTags: Tag[] = [
  {
    id: 20,
    name: "Urgente",
    active: true,
  },
  {
    id: 21,
    name: "Escalado para desenvolvimento",
    active: true,
  },
]

export const ticketApiTicket: Ticket = {
  id: 100,
  protocol: "TK-2026-0001",
  subject: "Falha no envio de averbação",
  status: "WAITING",
  priority: "CRITICAL",
  companyId: 1,
  assigneeId: 2,
  openedAt: "2026-04-30T12:00:00.000Z",
  updatedAt: "2026-04-30T13:00:00.000Z",
  type: ticketApiTypes[0],
  company: ticketApiUsers[0],
  assignee: ticketApiUsers[1],
  ticketTags: [{ tag: ticketApiTags[0] }],
  messages: [
    {
      id: 501,
      body: "XML rejeitado pela seguradora.",
      visibility: "PUBLIC",
      authorName: "Averbeis Seguros",
      authorEmail: "operacao@averbeis.test",
      edited: false,
      createdAt: "2026-04-30T12:03:00.000Z",
      author: ticketApiUsers[0],
      attachments: [],
    },
  ],
}
