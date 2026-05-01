export type Role = "ADMIN" | "COMPANY" | "TECHNICIAN"

export type TicketStatus = "WAITING" | "IN_PROGRESS" | "CLOSED"
export type TicketPriority = "CRITICAL" | "HIGH" | "NORMAL"
export type MessageVisibility = "PUBLIC" | "INTERNAL"
export type MovimentacaoStatus = "SEM_MOVIMENTACAO" | "AVERBANDO"

export type AuthUserSummary = {
  id: number
  name: string
  email: string
}

export type User = AuthUserSummary & {
  role: Role
  type?: string | null
  cnpj?: string | null
  companyId?: number | null
  company?: Pick<AuthUserSummary, "id" | "name"> | null
  active?: boolean
  createdAt?: string
  updatedAt?: string
}

export type TicketType = {
  id: number
  name: string
  priority: TicketPriority
  active?: boolean
}

export type Tag = {
  id: number
  name: string
  active?: boolean
}

export type Attachment = {
  id: number
  fileName: string
  contentType: string
  sizeBytes: number
  objectKey: string
  createdAt: string
}

export type MessageRevision = {
  id: number
  body: string
  editedBy?: number | null
  createdAt: string
}

export type TicketMessage = {
  id: number
  body: string
  visibility: MessageVisibility
  authorName?: string | null
  authorEmail?: string | null
  edited: boolean
  editedAt?: string | null
  createdAt: string
  author?: { id: number; name: string } | null
  attachments: Attachment[]
}

export type ClosureChecklist = {
  id: number
  ticketId: number
  insuredTrained: boolean
  systemConfigured: boolean
  movimentacao: MovimentacaoStatus
  closedById?: number | null
  closedAt: string
}

export type NotificationType =
  | "NEW_MESSAGE"
  | "TICKET_ASSIGNED"
  | "TICKET_CLOSED"
  | "NEW_TICKET"

export type NotificationListItem = {
  id: number
  type: NotificationType
  title: string
  body: string
  createdAt: string
  readAt?: string | null
  ticketId?: number | null
}

export type Ticket = {
  id: number
  protocol: string
  subject: string
  status: TicketStatus
  priority: TicketPriority
  companyId?: number | null
  openedAt: string
  updatedAt: string
  closedAt?: string | null
  assigneeId?: number | null
  type: TicketType
  company?: Pick<User, "id" | "name" | "email" | "type"> | null
  assignee?: AuthUserSummary | null
  ticketTags: Array<{ tag: Tag }>
  messages?: TicketMessage[]
  closureChecklist?: ClosureChecklist | null
}

export type AuditLog = {
  id: number
  entity: string
  entityId: number
  action: string
  userId?: number | null
  ticketId?: number | null
  diff?: Record<string, unknown> | null
  createdAt: string
}

export type GlobalSearchResult = {
  tickets: Array<Pick<Ticket, "id" | "protocol" | "subject" | "status">>
  users: Array<Pick<User, "id" | "name" | "email" | "role" | "type">>
}

export type TicketListFilters = {
  status?: TicketStatus | ""
  assigneeId?: number
}

export type EntityFormData = Record<string, string | number | boolean | null>

export type CloseTicketFormData = {
  insuredTrained?: boolean
  systemConfigured?: boolean
  movimentacao: MovimentacaoStatus
}

export type CreateMessageFormData = {
  body: string
  visibility: MessageVisibility
}

export type AttachmentUploadInput = {
  messageId: number
  file: File
}
